// The work-with-us page holds itself to the rules of the other offer pages: no price, no word that claims more than we can show, plain text,
// public links only. It also holds one rule of its own: a number about the engineers who checked our work is never typed into the page.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { COPY, WorkWithUsPage } from "@/components/pages/work-with-us-page";
import { LocaleProvider, type Locale } from "@/i18n/context";
import llms from "../../../public/llms.txt?raw";
import headers from "../../../public/_headers?raw";
import sitemap from "../../../public/sitemap.xml?raw";

const PRICE = /(€|\$|£|\b(eur|euro|euros|usd|usdc|dollars?|price|prices|pricing|fee|fees|rate|rates|quote|invoice)\b|\bper (hour|day|month|year|report|run)\b)/i;
const FORBIDDEN = /\b(independent|independently|neutral|certif\w*|guarantee\w*|audit\w*|proves?|proven|secure|verified by)\b/i;
// What the site says about customers. The page must not hint at any, in either direction.
const CUSTOMERS = /\b(customers?|clients?|klanten?|opdrachtgevers?|trusted by|used by|testimonials?)\b/i;

function visibleText(html: string): string {
  if (/<script/i.test(html)) throw new Error("the page markup holds a script element");
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

describe("the page's own checks", () => {
  it("catch planted prices, planted claims and planted talk of customers", () => {
    for (const bad of ["from 500 euro", "a fee", "our rates", "$900", "per month"]) expect(PRICE.test(bad), bad).toBe(true);
    for (const bad of ["an independent check", "certified", "we guarantee", "an audit", "this proves it"]) expect(FORBIDDEN.test(bad), bad).toBe(true);
    for (const bad of ["our customers", "a client", "onze klanten", "trusted by many"]) expect(CUSTOMERS.test(bad), bad).toBe(true);
    for (const ok of ["a scoped proposal", "two working days", "other engineers checked it"]) {
      expect(PRICE.test(ok) || FORBIDDEN.test(ok) || CUSTOMERS.test(ok), ok).toBe(false);
    }
  });
});

describe("WorkWithUsPage", () => {
  const g = globalThis as unknown as { window?: unknown };
  const original = g.window;
  afterAll(() => {
    g.window = original;
  });
  const render = (locale: Locale) => {
    g.window = {
      location: { pathname: "/work-with-us", search: "", hash: "", href: "https://tokenizen.nl/work-with-us", origin: "https://tokenizen.nl" },
      matchMedia: () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }),
    };
    return renderToStaticMarkup(
      <LocaleProvider locale={locale}>
        <WorkWithUsPage />
      </LocaleProvider>,
    );
  };

  for (const locale of ["en", "nl"] as const) {
    describe(locale, () => {
      it("has no price on the page, in the title or in the description", () => {
        expect(visibleText(render(locale))).not.toMatch(PRICE);
        expect(COPY[locale].metaTitle).not.toMatch(PRICE);
        expect(COPY[locale].metaDescription).not.toMatch(PRICE);
      });

      it("claims nothing it cannot show and says nothing about customers", () => {
        const text = visibleText(render(locale));
        expect(FORBIDDEN.test(text)).toBe(false);
        expect(CUSTOMERS.test(text)).toBe(false);
      });

      it("is plain text with no long dashes and no double asterisks", () => {
        const text = visibleText(render(locale));
        expect(text).not.toMatch(/[^\x20-\x7e]/);
        expect(text).not.toMatch(/[–—]/);
        expect(text).not.toContain("**");
      });

      it("never types the number of engineers into the page: the number is only there once it is read from the file", () => {
        const text = visibleText(render(locale));
        expect(text).not.toMatch(/\b\d+\s+(other )?(engineers|andere engineers)\b/i);
        expect(text).not.toMatch(/\bmore than \d+\b|\bmeer dan \d+\b/i);
        // Before the file has been read there is a placeholder and no figure, and what stays is the sentence that is true whatever the count is.
        expect(text).toContain(COPY[locale].proof.always);
      });

      it("says what we do, how we stay honest, the proof, what we work on and how to start", () => {
        const text = visibleText(render(locale));
        const c = COPY[locale];
        for (const part of [c.what.label, c.how.label, c.proof.label, c.work.label, c.hire.label]) expect(text).toContain(part);
        for (const step of c.how.steps) expect(text).toContain(step);
      });

      it("links the proof: the full list and the profile, and every outside link opens safely", () => {
        const html = render(locale);
        const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
        expect(hrefs).toContain("https://github.com/holistis/holistis/blob/main/checked-by-others.md");
        expect(hrefs).toContain("https://github.com/holistis");
        for (const h of hrefs) {
          const ok = h.startsWith("/") || /^https:\/\/(github\.com|tokenizen\.nl|longevityai\.nl|www\.cve\.org)(\/|$)/.test(h) || h.startsWith("mailto:info@tokenizen.nl");
          expect(ok, h).toBe(true);
        }
        const external = html.match(/<a [^>]*href="https:\/\/(?!tokenizen\.nl)[^"]*"[^>]*>/g) ?? [];
        expect(external.length).toBeGreaterThan(4);
        for (const a of external) expect(a).toContain('rel="noreferrer noopener"');
      });

      it("shows who is behind us: both portraits with a description, the roles, and Abdellah as the one to write to", () => {
        const html = render(locale);
        const c = COPY[locale].people;
        for (const person of [c.abdellah, c.ahmed]) {
          expect(html).toContain(`src="${person.photo}"`);
          expect(html).toContain(`alt="${person.alt}"`);
          expect(visibleText(html)).toContain(person.name);
          expect(visibleText(html)).toContain(person.role);
        }
        expect(html.indexOf(c.abdellah.name)).toBeLessThan(html.indexOf(c.ahmed.name));
        expect(html).toContain(`mailto:info@tokenizen.nl?subject=${encodeURIComponent(c.subject)}`);
        expect(visibleText(html)).toContain(c.write);
        // The people block comes before the description of what we do: a visitor sees who they would work with first.
        expect(html.indexOf(c.label)).toBeLessThan(html.indexOf(COPY[locale].what.label));
      });

      it("labels the illustrations as made with AI, like the homepage does", () => {
        expect(visibleText(render(locale))).toContain(locale === "nl" ? "illustraties, met AI gemaakt" : "illustrations made with AI");
      });
    });
  }

  it("has the two portrait files, small, as webp with a transparent corner and without hidden metadata", () => {
    for (const person of [COPY.en.people.abdellah, COPY.en.people.ahmed]) {
      const bytes = readFileSync(join(__dirname, "../../../public", person.photo));
      expect(bytes.length, person.photo).toBeLessThan(80000);
      expect(bytes.subarray(0, 4).toString("latin1")).toBe("RIFF");
      expect(bytes.subarray(8, 12).toString("latin1")).toBe("WEBP");
      // No EXIF block (it can hold a location), and no XMP block.
      expect(bytes.includes(Buffer.from("EXIF")), person.photo + " has EXIF").toBe(false);
      expect(bytes.includes(Buffer.from("XMP ")), person.photo + " has XMP").toBe(false);
      // The alpha channel is there: the photo is round and the corners are transparent, so no dark background can show.
      expect(bytes.includes(Buffer.from("ALPH")) || bytes.includes(Buffer.from("VP8L")), person.photo + " has no alpha").toBe(true);
    }
  });

  it("is findable: in the sitemap in both languages and in llms.txt", () => {
    expect(sitemap).toContain("<loc>https://tokenizen.nl/work-with-us</loc>");
    expect(sitemap).toContain("<loc>https://tokenizen.nl/nl/work-with-us</loc>");
    expect(llms).toContain("https://tokenizen.nl/work-with-us");
  });

  it("is allowed to read the one public file it needs, and nothing wider", () => {
    const connect = /connect-src ([^;]*)/.exec(headers)?.[1] ?? "";
    expect(connect.split(/\s+/)).toContain("https://raw.githubusercontent.com");
    expect(connect).not.toMatch(/\*|https:(\s|$)|githubusercontent\.com\//);
  });
});
