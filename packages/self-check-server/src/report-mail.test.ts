import { afterEach, describe, expect, it } from "vitest";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { craToDutch } from "./cra-nl.js";
import { createApp } from "./app.js";
import { confirmMail, createReportMail, deepScanProbe, reportMail, resendSender, type Mail } from "./report-mail.js";
import { assessRepo } from "./cra-repo-check.js";

let server: Server | undefined;
afterEach(() => server?.close());

const report = assessRepo({ repo: "a/b", now: Date.parse("2027-01-01"), files: [], filesKnown: true, orgPolicyKnown: true, releases: [], workflowTexts: {}, workflowState: "none", advisories: 0, requested: [], unknown: [], workflows: [], policy: null } as never);

/** The checker talks to GitHub through fetchImpl; a 404 means "no such repository", which is all these tests need besides a stub. */
async function start(options: Record<string, unknown> = {}) {
  const mails: Mail[] = [];
  let accept = true;
  const app = createApp({
    identity: { ownershipSecret: "x".repeat(40) } as never,
    seller: null,
    craCheck: { fetchImpl: (async () => new Response("{}", { status: 404 })) as typeof fetch, rateLimit: { windowMs: 1000, max: 100 } },
    reportMail: { send: async (m: Mail) => (accept ? (mails.push(m), true) : false), rateLimit: { windowMs: 60_000, max: 100 }, ...options },
  });
  server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server!.once("listening", r));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const post = async (path: string, body: unknown) => {
    const res = await fetch(url + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  const ask = (email = "you@example.org", repo = "a/b") => post("/api/report/request", { repo, email });
  const token = () => /#confirm=([A-Za-z0-9_-]{43})/.exec(mails.at(-1)!.text)![1]!;
  return { url, mails, post, ask, token, refuseMail: () => (accept = false) };
}

describe("report by mail", () => {
  it("is off without a sender and says so", async () => {
    const t = await start({ send: undefined });
    expect(await (await fetch(`${t.url}/api/report/status`)).json()).toEqual({ ok: true, mail: false });
    expect((await t.ask()).status).toBe(503);
  });

  it("a request sends only a confirmation, never the report", async () => {
    const t = await start();
    expect((await t.ask()).status).toBe(200);
    expect(t.mails).toHaveLength(1);
    expect(t.mails[0]!.subject).toContain("confirm");
    expect(t.mails[0]!.text).toContain("https://tokenizen.nl/cra-check#confirm=");
  });

  it.each(["", "a", "a@b", "a b@c.org", "a@c.org, d@e.org", "a@c.org\r\nBcc: x@y.org", "<a@c.org>"])("refuses the address %j", async (email) => {
    const t = await start();
    expect((await t.ask(email)).status).toBe(400);
    expect(t.mails).toHaveLength(0);
  });

  it("refuses a repository name that is not one", async () => {
    const t = await start();
    expect((await t.ask("you@example.org", "https://evil.example/x")).status).toBe(400);
    expect(t.mails).toHaveLength(0);
  });

  it("sends at most three mails a day to one address and answers the same after that", async () => {
    const t = await start();
    for (let i = 0; i < 5; i++) expect((await t.ask(i % 2 ? "You@Example.org" : "you@example.org")).body).toEqual({ ok: true });
    expect(t.mails).toHaveLength(3);
  });

  it("stops at the ceiling for all mails", async () => {
    const t = await start({ maxMailsPerDay: 3 });
    expect((await t.ask("a@example.org")).status).toBe(200);
    expect((await t.ask("b@example.org")).status).toBe(200);
    expect((await t.ask("c@example.org")).status).toBe(429);
  });

  it("limits the caller", async () => {
    const t = await start({ rateLimit: { windowMs: 60_000, max: 1 } });
    await t.ask();
    expect((await t.ask("other@example.org")).status).toBe(429);
  });

  it("reports a refused mail instead of claiming it was sent", async () => {
    const t = await start();
    t.refuseMail();
    expect((await t.ask()).status).toBe(502);
  });

  it("an unknown token gets nothing; a repository that does not exist ends the request", async () => {
    const t = await start();
    expect((await t.post("/api/report/confirm", { token: "A".repeat(43) })).status).toBe(404);
    await t.ask();
    const token = t.token();
    expect((await t.post("/api/report/confirm", { token })).body.error).toBe("repo_not_found");
    expect((await t.post("/api/report/confirm", { token })).body.error).toBe("unknown_or_used");
    expect(t.mails).toHaveLength(1);
  });

  it("forgets a request after 24 hours", async () => {
    let time = 0;
    const t = await start({ now: () => time });
    await t.ask();
    time = 24 * 3600 * 1000;
    expect((await t.post("/api/report/confirm", { token: t.token() })).body.error).toBe("unknown_or_used");
  });

  it("the report carries every missing point with its fix, and no dashes or markdown", () => {
    for (const lang of ["en", "nl"] as const) {
      const mail = reportMail("you@example.org", report, "https://tokenizen.nl", lang);
      const missing = report.controls.filter((c) => c.status === "not_visible");
      expect(missing.length).toBeGreaterThan(0);
      const tr = lang === "nl" ? craToDutch : (text: string) => text;
      for (const c of missing) expect(mail.text).toContain(tr(c.fix!));
      for (const c of missing) expect(mail.text).toContain(tr(c.topic));
      // a Dutch mail is Dutch: no English sentence of a missing point is left in it
      if (lang === "nl") for (const c of missing) for (const english of [c.topic, c.explanation, c.fix!]) if (craToDutch(english) !== english) expect(mail.text).not.toContain(english);
      for (const m of [mail, confirmMail("you@example.org", "a/b", "https://x", lang)]) expect(m.subject + m.text).not.toMatch(/\*\*|\u2014|\u2013/);
    }
  });

  it("the sender reports failure instead of throwing", async () => {
    const mail = { to: "a@b.org", subject: "s", text: "t" };
    expect(await resendSender("k", "f", (async () => { throw new Error("x"); }) as typeof fetch)(mail)).toBe(false);
    expect(await resendSender("k", "f", (async () => new Response("", { status: 401 })) as typeof fetch)(mail)).toBe(false);
    expect(await resendSender("k", "f", (async () => new Response("{}")) as typeof fetch)(mail)).toBe(true);
  });
});

describe("confirming", () => {
  const response = () => {
    const out = { code: 0, body: null as unknown };
    const res = { setHeader() {}, status(c: number) { out.code = c; return res; }, json(b: unknown) { out.body = b; } };
    return { out, res: res as never };
  };

  it("sends the report once, even when the button is pressed twice", async () => {
    const mails: Mail[] = [];
    const service = createReportMail({ enabled: true, check: async () => ({ kind: "done", report, cached: false }) }, { send: async (m) => (mails.push(m), true) });
    const asked = response();
    await service.request({ body: { repo: "a/b", email: "you@example.org", lang: "nl" } } as never, asked.res);
    expect(mails[0]!.text).toContain("https://tokenizen.nl/nl/cra-check#confirm=");
    const token = /#confirm=([A-Za-z0-9_-]{43})/.exec(mails[0]!.text)![1]!;
    const first = response();
    const second = response();
    await Promise.all([service.confirm({ body: { token } } as never, first.res), service.confirm({ body: { token } } as never, second.res)]);
    expect([first.out.code, second.out.code]).toEqual([200, 409]);
    expect(mails).toHaveLength(2);
    expect(mails[1]!.to).toBe("you@example.org");
  });

  it("keeps the request when sending the report fails", async () => {
    let up = true;
    const mails: Mail[] = [];
    const service = createReportMail({ enabled: true, check: async () => ({ kind: "done", report, cached: false }) }, { send: async (m) => (up ? (mails.push(m), true) : false) });
    await service.request({ body: { repo: "a/b", email: "you@example.org" } } as never, response().res);
    const token = /#confirm=([A-Za-z0-9_-]{43})/.exec(mails[0]!.text)![1]!;
    up = false;
    const failed = response();
    await service.confirm({ body: { token } } as never, failed.res);
    expect(failed.out.code).toBe(502);
    up = true;
    const again = response();
    await service.confirm({ body: { token } } as never, again.res);
    expect(again.out.code).toBe(200);
  });
});

describe("the paid scan in the report mail", () => {
  it("is not offered unless the scan service is said to be up", () => {
    const quiet = reportMail("you@example.org", report, "https://tokenizen.nl", "nl");
    expect(quiet.text).not.toContain("/deep-scan");
    expect(quiet.text).not.toContain("x402");
    const offering = reportMail("you@example.org", report, "https://tokenizen.nl", "nl", true);
    expect(offering.text).toContain("https://tokenizen.nl/nl/deep-scan");
    expect(offering.text).toContain("https://tokenizen.nl/nl/scan");
  });

  it.each([
    ["answers", async () => true, true],
    ["does not answer", async () => false, false],
    ["breaks", async () => Promise.reject(new Error("down")), false],
  ])("follows the service that %s", async (_name, deepScanUp, offered) => {
    const mails: Mail[] = [];
    const service = createReportMail({ enabled: true, check: async () => ({ kind: "done", report, cached: false }) }, { send: async (m) => (mails.push(m), true), deepScanUp });
    const res = { setHeader() {}, status() { return res; }, json() {} };
    await service.request({ body: { repo: "a/b", email: "you@example.org" } } as never, res as never);
    const token = /#confirm=([A-Za-z0-9_-]{43})/.exec(mails[0]!.text)![1]!;
    await service.confirm({ body: { token } } as never, res as never);
    expect(mails).toHaveLength(2);
    expect(mails[1]!.text.includes("/deep-scan")).toBe(offered);
  });

  it("asks the health route and treats every failure as down", async () => {
    const asked: string[] = [];
    const up = deepScanProbe("https://scan.example/", (async (url: string) => (asked.push(url), new Response("{}", { status: 200 }))) as unknown as typeof fetch);
    expect(await up()).toBe(true);
    expect(asked).toEqual(["https://scan.example/v1/health"]);
    expect(await deepScanProbe("https://scan.example", (async () => new Response("", { status: 502 })) as unknown as typeof fetch)()).toBe(false);
    expect(await deepScanProbe("https://scan.example", (async () => Promise.reject(new Error("no route"))) as unknown as typeof fetch)()).toBe(false);
  });

  it("writes the date as a date a person reads", () => {
    const text = reportMail("you@example.org", { ...report, measuredAt: "2027-01-02T07:30:30.636Z" }, "https://tokenizen.nl", "nl").text;
    expect(text).toContain("gemeten op 2 januari 2027.");
  });
});
