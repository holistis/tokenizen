import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SCAN_DOWN, ScanDownNotice } from "@/components/pages/scan-service";
import { isServiceUp } from "@/lib/deep-scan-api";

describe("the scan service notice", () => {
  it.each(["en", "nl"] as const)("says in %s that nothing can be ordered and where to turn after paying", (locale) => {
    const html = renderToStaticMarkup(<ScanDownNotice locale={locale} />);
    expect(html).toContain(SCAN_DOWN[locale]);
    expect(SCAN_DOWN[locale]).toContain("info@tokenizen.nl");
  });

  it("takes anything but a good answer of the health route as down", async () => {
    const asked: string[] = [];
    const ok = (async (url: string) => (asked.push(url), new Response("{}", { status: 200 }))) as unknown as typeof fetch;
    expect(await isServiceUp(ok)).toBe(true);
    expect(asked[0]).toMatch(/\/v1\/health$/);
    expect(await isServiceUp((async () => new Response("", { status: 502 })) as unknown as typeof fetch)).toBe(false);
    expect(await isServiceUp((async () => Promise.reject(new Error("no route"))) as unknown as typeof fetch)).toBe(false);
  });
});
