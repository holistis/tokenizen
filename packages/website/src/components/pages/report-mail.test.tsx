import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { confirmReport, mailStatus, requestReport } from "@/lib/report-api";
import { confirmTokenFromHash, ReportByMail, ReportConfirm } from "./report-mail";

afterEach(() => vi.unstubAllGlobals());

const answer = (status: number, body: unknown) => vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify(body), { status }));

describe("report by mail", () => {
  it("sends the address in the body, never in the url", async () => {
    const fetchMock = answer(200, { ok: true });
    vi.stubGlobal("fetch", fetchMock);
    expect(await requestReport("a/b", "you@example.org", "en")).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).not.toContain("example.org");
    expect(JSON.parse(init!.body as string)).toEqual({ repo: "a/b", email: "you@example.org", lang: "en" });
  });

  it("passes on why it did not work, and offers nothing when the server cannot be asked", async () => {
    vi.stubGlobal("fetch", answer(404, { ok: false, error: "unknown_or_used" }));
    expect(await confirmReport("A".repeat(43))).toEqual({ ok: false, error: "unknown_or_used" });
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    expect(await mailStatus()).toBe(false);
    vi.stubGlobal("fetch", answer(200, { ok: true, mail: false }));
    expect(await mailStatus()).toBe(false);
  });

  it("shows the form and the button in both languages, and asks nothing by itself", () => {
    const fetchMock = answer(200, { ok: true });
    vi.stubGlobal("fetch", fetchMock);
    expect(renderToStaticMarkup(<ReportByMail repo="a/b" locale="en" />)).toContain("Mail me the report");
    expect(renderToStaticMarkup(<ReportConfirm token={"A".repeat(43)} locale="nl" />)).toContain("Ja, stuur het rapport");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("takes only a well formed token from the address", () => {
    expect(confirmTokenFromHash(`#confirm=${"a".repeat(43)}`)).toBe("a".repeat(43));
    for (const bad of ["", "#confirm=abc", `#confirm=${"a".repeat(44)}`, "#repo=a/b"]) expect(confirmTokenFromHash(bad)).toBe("");
  });
});
