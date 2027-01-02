// report-mail.ts — the free repository check, sent by email with the fix for every point that is not visible.
//
// THE RULE: nobody gets a report they did not ask for. A request only sends a short confirmation mail; the report goes out after the
// reader of that mailbox presses the button behind the link. The link carries the token after a "#", so it does not land in a server
// log, and opening it does nothing by itself (a mail scanner that follows links confirms nothing).
//
// WHAT IS KEPT: the address and the repository name, in memory only, until the report is sent or for 24 hours. Nothing on disk and
// no address in a log. A restart forgets every open request.
//
// ABUSE: a limit per caller sits in front of the route (app.ts). Behind it: a few mails per address per day, a ceiling for all mails
// per day, and a ceiling for open requests. The only text a caller controls that reaches a mail is the repository name, which
// parseRepo restricts to the GitHub alphabet.

import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import type { Request as ExpressRequest, Response as ExpressResponse } from "express";
import { craToDutch } from "./cra-nl.js";
import type { CraChecker } from "./cra-check.js";
import { parseRepo, type RepoReport } from "./cra-repo-check.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const PENDING_TTL_MS = DAY_MS;
const MAX_PENDING = 2000;
const MAX_PER_ADDRESS_PER_DAY = 3;
/**
 * Every mail counts, confirmations and reports alike. The free tier of the mail provider allows 100 a day for the whole account,
 * and that account sends other mail too, so this feature takes less than half.
 */
const DEFAULT_MAX_MAILS_PER_DAY = 40;

export interface Mail {
  to: string;
  subject: string;
  text: string;
}
/** Resolves true when the provider accepted the mail. Never throws. */
export type MailSender = (mail: Mail) => Promise<boolean>;

/** Sends through Resend's HTTP API. The host is fixed; nothing a caller sends chooses where the request goes. */
export function resendSender(apiKey: string, from: string, fetchImpl: typeof fetch = fetch): MailSender {
  return async (mail) => {
    try {
      const response = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) console.error("[report-mail] the mail provider refused a mail, status", response.status);
      return response.ok;
    } catch (error) {
      console.error("[report-mail] sending failed:", (error as Error)?.name ?? "unknown");
      return false;
    }
  };
}

// One plain address: no spaces, no line breaks, no list, no display name.
const ADDRESS_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?){1,8}$/;

type Language = "en" | "nl";

const SIGNATURE = "Abdellah\ngithub.com/holistis\ntokenizen.nl";

export function confirmMail(to: string, repo: string, link: string, lang: Language): Mail {
  if (lang === "nl") {
    return {
      to,
      subject: `Bevestig: gratis rapport voor ${repo}`,
      text: `Hallo,\n\nIemand, hopelijk jij, vroeg op tokenizen.nl om het gratis controlerapport van ${repo} op dit adres.\n\nOpen deze link en druk op de knop, dan sturen we het rapport:\n${link}\n\nDe link werkt 24 uur. Heb je dit niet gevraagd? Doe dan niets. Je krijgt verder niets van ons en we bewaren je adres niet langer dan die 24 uur.\n\nGroet,\n${SIGNATURE}\n`,
    };
  }
  return {
    to,
    subject: `Please confirm: free report for ${repo}`,
    text: `Hello,\n\nSomeone, hopefully you, asked on tokenizen.nl for the free check report of ${repo} at this address.\n\nOpen this link and press the button, and we send the report:\n${link}\n\nThe link works for 24 hours. Did you not ask for this? Then do nothing. You will get nothing else from us and we keep your address no longer than those 24 hours.\n\nBest regards,\n${SIGNATURE}\n`,
  };
}

/** Asks the scan service whether it answers. The mail offers the paid scan only then: no offer for what cannot be delivered. */
export function deepScanProbe(baseUrl: string, fetchImpl: typeof fetch = fetch): () => Promise<boolean> {
  const url = `${baseUrl.replace(/\/+$/, "")}/v1/health`;
  return async () => {
    try {
      return (await fetchImpl(url, { signal: AbortSignal.timeout(3_000) })).ok;
    } catch {
      return false;
    }
  };
}

function readableDate(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Amsterdam" }).format(date);
}

function deepScanOffer(siteUrl: string, nl: boolean): string[] {
  return [
    nl ? "VERDER KIJKEN (betaald, alleen voor Solidity)" : "GOING FURTHER (paid, Solidity only)",
    nl
      ? `Staat er Solidity in je project? De diepe scan leest de contracten en meldt mogelijke zwakke plekken. Je ziet de prijs vooraf en betaalt met iDEAL of kaart. Voorwaarden en terugbetaling: ${siteUrl}/nl/deep-scan`
      : `Is there Solidity in your project? The deep scan reads the contracts and reports possible weak spots. You see the price first and pay with iDEAL or card. Terms and refunds: ${siteUrl}/deep-scan`,
    nl
      ? `Liever crypto? De scan is ook te koop in USDC op Base (x402), met vaste prijsklassen: ${siteUrl}/nl/scan`
      : `Prefer crypto? The scan is also sold in USDC on Base (x402), in fixed price tiers: ${siteUrl}/scan`,
    "",
  ];
}

export function reportMail(to: string, report: RepoReport, siteUrl: string, lang: Language, offerDeepScan = false): Mail {
  const nl = lang === "nl";
  const tr = nl ? craToDutch : (text: string) => text;
  const missing = report.controls.filter((c) => c.status === "not_visible");
  const seen = report.controls.filter((c) => c.status === "visible");
  const unknown = report.controls.filter((c) => c.status === "not_measured");
  const lines: string[] = [];
  lines.push(
    nl ? "Hallo," : "Hello,",
    "",
    nl
      ? `Hier is je gratis rapport voor ${report.repo}, gemeten op ${readableDate(report.measuredAt, lang)}.`
      : `Here is your free report for ${report.repo}, measured on ${readableDate(report.measuredAt, lang)}.`,
    "",
    nl
      ? `Zichtbaar: ${seen.length}. Niet zichtbaar: ${missing.length}. Niet te meten: ${unknown.length}.`
      : `Visible: ${seen.length}. Not visible: ${missing.length}. Not measured: ${unknown.length}.`,
    "",
  );
  if (missing.length) {
    lines.push(nl ? "WAT JE KUNT VERBETEREN" : "WHAT YOU CAN IMPROVE", "");
    missing.forEach((c, i) => {
      lines.push(`${i + 1}. ${tr(c.topic)}`, tr(c.explanation), ...(c.fix ? [`${nl ? "Oplossing" : "Fix"}: ${tr(c.fix)}`] : []), "");
    });
  }
  if (seen.length) lines.push(nl ? "WAT AL GOED ZICHTBAAR IS" : "ALREADY VISIBLE", ...seen.map((c) => `- ${tr(c.topic)}`), "");
  if (unknown.length) lines.push(nl ? "NIET GEMETEN" : "NOT MEASURED", ...unknown.map((c) => `- ${tr(c.topic)}`), "");
  lines.push(tr(report.notice), "");
  if (offerDeepScan) lines.push(...deepScanOffer(siteUrl, nl));
  lines.push(
    nl
      ? "Dit is eenmalig, je staat niet op een lijst. Vragen? Antwoord gewoon op deze mail."
      : "This is a one-off mail, you are not on a list. Questions? Just reply to this mail.",
    "",
    nl ? "Groet," : "Best regards,",
    SIGNATURE,
    "",
  );
  return { to, subject: nl ? `Je rapport voor ${report.repo}` : `Your report for ${report.repo}`, text: lines.join("\n") };
}

export interface ReportMailOptions {
  /** Absent means the feature is off: the routes answer 503 and the website does not offer the form. */
  send?: MailSender;
  siteUrl?: string;
  maxMailsPerDay?: number;
  now?: () => number;
  /** Is the paid scan for sale right now? Absent means no, and the report mail then does not mention it. */
  deepScanUp?: () => Promise<boolean>;
}

interface Pending {
  to: string;
  repo: string;
  lang: Language;
  at: number;
  busy: boolean;
}

const RequestBody = z.object({ repo: z.string().min(1).max(300), email: z.string().min(3).max(254), lang: z.enum(["en", "nl"]).default("en") });
const ConfirmBody = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) });

export function createReportMail(checker: CraChecker, options: ReportMailOptions = {}) {
  const now = options.now ?? (() => Date.now());
  const siteUrl = (options.siteUrl ?? "https://tokenizen.nl").replace(/\/+$/, "");
  const maxMails = options.maxMailsPerDay ?? DEFAULT_MAX_MAILS_PER_DAY;
  const send = options.send;
  const enabled = Boolean(send) && checker.enabled;

  const pending = new Map<string, Pending>();
  const perAddress = new Map<string, number[]>();
  let sent: number[] = [];

  const addressKey = (to: string) => createHash("sha256").update(to.toLowerCase()).digest("hex");

  function sweep(t: number): void {
    for (const [token, p] of pending) if (t - p.at >= PENDING_TTL_MS) pending.delete(token);
    for (const [key, list] of perAddress) if (list.every((s) => t - s >= DAY_MS)) perAddress.delete(key);
    sent = sent.filter((s) => t - s < DAY_MS);
  }

  function status(_req: ExpressRequest, res: ExpressResponse): void {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ ok: true, mail: enabled });
  }

  async function request(req: ExpressRequest, res: ExpressResponse): Promise<void> {
    res.setHeader("Cache-Control", "no-store");
    const refuse = (code: number, error: string) => void res.status(code).json({ ok: false, error });
    if (!enabled || !send) return refuse(503, "mail_off");
    const parsed = RequestBody.safeParse(req.body);
    if (!parsed.success) return refuse(400, "bad_request");
    const repo = parseRepo(parsed.data.repo);
    if (!repo) return refuse(400, "bad_repo");
    const to = parsed.data.email.trim();
    if (!ADDRESS_RE.test(to)) return refuse(400, "bad_email");

    const t = now();
    sweep(t);
    // One slot is kept for the report that follows this confirmation.
    if (sent.length + 1 >= maxMails || pending.size >= MAX_PENDING) return refuse(429, "busy_today");
    const key = addressKey(to);
    const recent = (perAddress.get(key) ?? []).filter((s) => t - s < DAY_MS);
    // The same answer as a sent mail: a caller learns nothing about what somebody else asked for this address.
    if (recent.length >= MAX_PER_ADDRESS_PER_DAY) return void res.status(200).json({ ok: true });
    perAddress.set(key, [...recent, t]);
    sent.push(t);

    const token = randomBytes(32).toString("base64url");
    pending.set(token, { to, repo, lang: parsed.data.lang, at: t, busy: false });
    const path = parsed.data.lang === "nl" ? "/nl/cra-check" : "/cra-check";
    const ok = await send(confirmMail(to, repo, `${siteUrl}${path}#confirm=${token}`, parsed.data.lang));
    if (!ok) {
      pending.delete(token);
      return refuse(502, "send_failed");
    }
    res.status(200).json({ ok: true });
  }

  async function confirm(req: ExpressRequest, res: ExpressResponse): Promise<void> {
    res.setHeader("Cache-Control", "no-store");
    const refuse = (code: number, error: string) => void res.status(code).json({ ok: false, error });
    if (!enabled || !send) return refuse(503, "mail_off");
    const parsed = ConfirmBody.safeParse(req.body);
    if (!parsed.success) return refuse(400, "bad_request");
    const t = now();
    sweep(t);
    const entry = pending.get(parsed.data.token);
    if (!entry) return refuse(404, "unknown_or_used");
    if (entry.busy) return refuse(409, "already_sending");
    if (sent.length >= maxMails) return refuse(429, "busy_today");
    entry.busy = true;
    try {
      const outcome = await checker.check(entry.repo);
      if (outcome.kind === "not_found" || outcome.kind === "moved") {
        pending.delete(parsed.data.token);
        return refuse(404, "repo_not_found");
      }
      if (outcome.kind !== "done") return refuse(503, "check_unavailable");
      const offer = options.deepScanUp ? await options.deepScanUp().catch(() => false) : false;
      sent.push(t);
      if (!(await send(reportMail(entry.to, outcome.report, siteUrl, entry.lang, offer)))) return refuse(502, "send_failed");
      pending.delete(parsed.data.token);
      res.status(200).json({ ok: true, repo: entry.repo });
    } finally {
      entry.busy = false;
    }
  }

  return { enabled, status, request, confirm };
}
