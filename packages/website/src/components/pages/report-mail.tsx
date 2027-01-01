// report-mail.tsx — "mail me this report" under the free repository check, and the button behind the confirmation link.
// Nothing is offered unless the server says it can send mail, so this page never promises a mail that will not come.

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import type { Locale } from "@/i18n/context";
import { confirmReport, mailStatus, requestReport } from "@/lib/report-api";

const COPY = {
  en: {
    title: "Get this report by email, free",
    hint: "The report with the fix for every point that is not visible. First we send a short mail with a link, so that nobody can sign you up.",
    label: "Your email address",
    button: "Mail me the report",
    sent: "Check your mailbox: we sent a link. Press the button behind it and the report follows. Nothing there? Look in your spam folder.",
    privacy: "We use your address only for this report and do not put you on a list. It is forgotten once the report is sent, or after 24 hours.",
    confirmTitle: "Send my report",
    confirmHint: "You asked for the free report of a repository. Press the button and we send it to your address.",
    confirmButton: "Yes, send the report",
    done: (repo: string) => `Sent. The report for ${repo} is on its way to your mailbox.`,
    errors: {
      bad_email: "That email address does not look right.",
      unknown_or_used: "This link was already used or is older than 24 hours. Ask for a new one below.",
      repo_not_found: "That repository was not found, or it is not public.",
      busy_today: "We reached today's limit for mails. Please try again tomorrow.",
      other: "That did not work. Please try again in a moment.",
    },
  },
  nl: {
    title: "Ontvang dit rapport gratis per mail",
    hint: "Het rapport met bij elk punt dat niet zichtbaar is de oplossing. Eerst sturen we een korte mail met een link, zodat niemand jou kan aanmelden.",
    label: "Jouw e-mailadres",
    button: "Mail mij het rapport",
    sent: "Kijk in je mailbox: we hebben een link gestuurd. Druk op de knop achter de link en het rapport volgt. Niets gezien? Kijk in je spammap.",
    privacy: "We gebruiken je adres alleen voor dit rapport en zetten je niet op een lijst. Het wordt vergeten zodra het rapport is verstuurd, of na 24 uur.",
    confirmTitle: "Stuur mijn rapport",
    confirmHint: "Je vroeg om het gratis rapport van een repository. Druk op de knop en we sturen het naar je adres.",
    confirmButton: "Ja, stuur het rapport",
    done: (repo: string) => `Verstuurd. Het rapport van ${repo} is onderweg naar je mailbox.`,
    errors: {
      bad_email: "Dat e-mailadres klopt niet.",
      unknown_or_used: "Deze link is al gebruikt of ouder dan 24 uur. Vraag hieronder een nieuwe aan.",
      repo_not_found: "Die repository is niet gevonden, of hij is niet openbaar.",
      busy_today: "De grens voor mails van vandaag is bereikt. Probeer het morgen opnieuw.",
      other: "Dat is niet gelukt. Probeer het zo nog eens.",
    },
  },
} as const;

function errorText(locale: Locale, code: string): string {
  const errors: Record<string, string> = COPY[locale].errors;
  return errors[code] ?? COPY[locale].errors.other;
}

/** True once the server has said that it can send mail. */
export function useMailAvailable(): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let alive = true;
    void mailStatus().then((on) => alive && setAvailable(on));
    return () => {
      alive = false;
    };
  }, []);
  return available;
}

export function ReportByMail({ repo, locale }: { repo: string; locale: Locale }) {
  const copy = COPY[locale];
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const answer = await requestReport(repo, email.trim(), locale);
    setBusy(false);
    if (answer.ok) setSent(true);
    else setError(errorText(locale, answer.error));
  }

  return (
    <Card className="mt-6" data-testid="report-by-mail">
      <h2 className="font-display text-lg font-semibold leading-snug">{copy.title}</h2>
      <CardDescription>{copy.hint}</CardDescription>
      <CardContent>
        {sent ? (
          <p className="text-sm" role="status">
            {copy.sent}
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <label htmlFor="report-email" className="block font-mono text-xs uppercase tracking-wide text-muted-foreground">
              {copy.label}
            </label>
            <input
              id="report-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
            {error ? (
              <p className="text-sm text-rule-red" role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {copy.button}
            </Button>
            <p className="text-xs text-muted-foreground">{copy.privacy}</p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

/** The token of the confirmation link (#confirm=...), or "" when the address carries none. */
export function confirmTokenFromHash(hash: string): string {
  const raw = new URLSearchParams(hash.replace(/^#/, "")).get("confirm") ?? "";
  return /^[A-Za-z0-9_-]{43}$/.test(raw) ? raw : "";
}

export function ReportConfirm({ token, locale }: { token: string; locale: Locale }) {
  const copy = COPY[locale];
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function press() {
    setError(null);
    setBusy(true);
    const answer = await confirmReport(token);
    setBusy(false);
    if (answer.ok) setDone(answer.repo ?? "");
    else setError(errorText(locale, answer.error));
  }

  return (
    <Card className="mt-8" data-testid="report-confirm">
      <h2 className="font-display text-lg font-semibold leading-snug">{copy.confirmTitle}</h2>
      <CardDescription>{copy.confirmHint}</CardDescription>
      <CardContent>
        {done !== null ? (
          <p className="text-sm" role="status">
            {copy.done(done)}
          </p>
        ) : (
          <div className="space-y-3">
            {error ? (
              <p className="text-sm text-rule-red" role="alert">
                {error}
              </p>
            ) : null}
            <Button type="button" onClick={press} disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {copy.confirmButton}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
