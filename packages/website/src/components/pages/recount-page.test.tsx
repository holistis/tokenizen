// The recount page is an offer, and we hold it to the rules of the rest of the site: no price on the page (we talk about terms when someone asks),
// no word that claims more than we can show, only public links, plain ASCII, and the line that any paid report starts with who commissioned and paid it.
import { afterAll, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { ASK, PAGE_DESCRIPTION, PAGE_TITLE, PAID_LINE, RecountPage } from "@/components/pages/recount-page";
import { LocaleProvider, type Locale } from "@/i18n/context";
import llms from "../../../public/llms.txt?raw";
import sitemap from "../../../public/sitemap.xml?raw";

// Money in any form: a symbol, a currency word, a currency code, or a rate such as "per month".
export const PRICE = /(€|\$|£|\b(eur|euro|euros|usd|usdc|dollars?|price|prices|pricing|fee|fees|rate|rates|quote|invoice)\b|\bper (hour|day|month|year|report|run)\b|\b\d+\s?(k|,\d{3})\b)/i;
// Words we never use about our own work. The one sentence that says we do not use two of them is cut out before the scan.
const FORBIDDEN = /\b(independent|independently|neutral|certif\w*|guarantee\w*|audit\w*|proves?|proven|secure|verified by)\b/i;
const NEGATION = "We do not call it neutral or certified.";

function visibleText(html: string): string {
  // The page has no script of its own; if one ever appears in the markup, this test should stop and say so instead of reading its code as text.
  if (/<script/i.test(html)) throw new Error("the page markup holds a script element");
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&ldquo;|&rdquo;|“|”/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

describe("the price scan itself", () => {
  it("catches planted prices and lets plain sentences through", () => {
    for (const bad of ["from 500 euro", "EUR 400", "$900", "a fee of one report", "per month", "our rates", "send an invoice", "a quote on request", "2,500 for a set", "1k"]) expect(PRICE.test(bad), bad).toBe(true);
    for (const ok of ["a recount of one day of receipts", "what it would take", "we answer with what we can recount", "the totals and the scripts"]) expect(PRICE.test(ok), ok).toBe(false);
  });

  it("catches planted claims and lets the plain negation through", () => {
    for (const bad of ["an independent check", "certified recount", "we guarantee the result", "an audit of your code", "this proves it"]) expect(FORBIDDEN.test(bad.replace(NEGATION, "")), bad).toBe(true);
    expect(FORBIDDEN.test(`It is an outside check by one party. ${NEGATION}`.replace(NEGATION, ""))).toBe(false);
  });
});

describe("RecountPage", () => {
  const g = globalThis as unknown as { window?: unknown };
  const original = g.window;
  afterAll(() => {
    g.window = original;
  });
  const render = (locale: Locale) => {
    g.window = { location: { pathname: "/recount", search: "", hash: "", href: "https://tokenizen.nl/recount", origin: "https://tokenizen.nl" }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
    return renderToStaticMarkup(
      <LocaleProvider locale={locale}>
        <RecountPage />
      </LocaleProvider>,
    );
  };

  it("has no price on the page, in the title or in the description", () => {
    const text = visibleText(render("en"));
    expect(text).not.toMatch(PRICE);
    expect(PAGE_TITLE).not.toMatch(PRICE);
    expect(PAGE_DESCRIPTION).not.toMatch(PRICE);
  });

  it("claims nothing it cannot show, apart from the one sentence that says what we do not call it", () => {
    const text = visibleText(render("en"));
    expect(text).toContain(NEGATION);
    expect(FORBIDDEN.test(text.replace(NEGATION, ""))).toBe(false);
  });

  it("says what you get, how it goes, what it is not, the paid-report line and the first question", () => {
    const text = visibleText(render("en"));
    for (const part of ["What you get", "How it goes", "What it is not", "Start with a question"]) expect(text).toContain(part);
    expect(text).toContain(`"${PAID_LINE}"`);
    expect(text).toContain("There are no paid reports yet.");
    expect(text).toContain(ASK);
    expect(text).toContain("what the recount does not show");
  });

  it("is plain text with no long dashes and no double asterisks", () => {
    const text = visibleText(render("en"));
    expect(text).not.toMatch(/[^\x20-\x7e]/);
    expect(text).not.toMatch(/[–—]/);
    expect(text).not.toContain("**");
  });

  it("links only to GitHub, tokenizen.nl and the contact address, and external links open safely", () => {
    const html = render("en");
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(2);
    for (const h of hrefs) expect(h.startsWith("/") || /^https:\/\/(github\.com|tokenizen\.nl)\//.test(h) || h.startsWith("mailto:info@tokenizen.nl")).toBe(true);
    const external = html.match(/<a [^>]*href="https:\/\/(?!tokenizen\.nl)[^"]*"[^>]*>/g) ?? [];
    expect(external.length).toBeGreaterThan(0);
    for (const a of external) expect(a).toContain('rel="noreferrer noopener"');
  });

  it("gives a Dutch reader the Dutch note and the English text", () => {
    expect(render("nl")).toContain("alleen in het Engels");
    expect(render("en")).not.toContain("alleen in het Engels");
  });

  it("is findable: in the sitemap and in llms.txt", () => {
    expect(sitemap).toContain("<loc>https://tokenizen.nl/recount</loc>");
    expect(llms).toContain("https://tokenizen.nl/recount");
    expect(PAGE_TITLE).toContain("recount");
    expect(PAGE_DESCRIPTION.length).toBeGreaterThan(40);
  });
});
