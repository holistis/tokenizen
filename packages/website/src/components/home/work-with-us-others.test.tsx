import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, describe, expect, it } from "vitest";

import App from "@/App";
import { LocaleProvider, type Locale } from "@/i18n/context";
import { readableText } from "@/test-utils/readable-text";

// The proof page names three public pages written by other people. Each link and each number is pinned here, inside its phrase, so a change that
// no longer matches the original fails here and not in front of a reader. The originals were opened without a login and their wording read on
// 21 November 2026. The block used to sit in the "Work with us" box on the homepage; it moved to the proof page when the homepage was made short.
// Technical work goes through "Contact us": no person is named in the block.
const ORIGINALS: { href: string; en: string[]; nl: string[] }[] = [
  {
    href: "https://github.com/nirium-protocol/nirium/pull/398",
    en: ["merged our 21 outside test vectors", "(pull request 398)"],
    nl: ["nam onze 21 testgevallen van buitenaf op", "(pull request 398)"],
  },
  {
    href: "https://github.com/jrosgren/x402-decision-record/blob/main/CHANGELOG.md",
    en: ["passed all 70 cases"],
    nl: ["alle 70 gevallen haalde"],
  },
  {
    href: "https://github.com/x402-foundation/x402/pull/4215#issuecomment-7046859777",
    en: ["on x402 pull request 4215 with Python"],
    nl: ["op x402 pull request 4215 zelfstandig na met Python"],
  },
];

const globalWithWindow = globalThis as unknown as { window?: unknown };
const originalWindow = globalWithWindow.window;
afterAll(() => {
  globalWithWindow.window = originalWindow;
});

function proofPage(locale: Locale): string {
  const path = locale === "nl" ? "/nl/proof" : "/proof";
  globalWithWindow.window = {
    location: { pathname: path, search: "", hash: "", href: `https://tokenizen.nl${path}`, origin: "https://tokenizen.nl" },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  };
  return renderToStaticMarkup(
    <LocaleProvider locale={locale}>
      <App />
    </LocaleProvider>,
  );
}

/** The part of the page text from the heading of the block up to the heading of the block after it. */
function block(locale: Locale): string {
  const text = readableText(proofPage(locale));
  const from = text.indexOf(locale === "nl" ? "Wat anderen over ons werk schreven" : "What others wrote about our work");
  const to = text.indexOf(locale === "nl" ? "Bij onze getallen staat waar je ze nagaat." : "Our numbers say where to check them.");
  expect(from, "the heading of the block is on the proof page").toBeGreaterThan(-1);
  expect(to, "the block after it is on the proof page").toBeGreaterThan(from);
  return text.slice(from, to);
}

describe("what others wrote about our work, on the proof page", () => {
  for (const locale of ["en", "nl"] as const) {
    it(`links the three originals and states their numbers in ${locale}`, () => {
      const html = proofPage(locale);
      const text = block(locale);
      for (const o of ORIGINALS) {
        expect(html).toContain(`href="${o.href}"`);
        for (const phrase of o[locale]) expect(text).toContain(phrase);
      }
      expect(text).toContain(locale === "nl" ? "21 november 2026" : "21 November 2026");
      expect(text).toMatch(locale === "nl" ? /geen aanbevelingen/ : /not recommendations/);
    });

    it(`names no person, has no dash that gives away machine-written text and no praise word of ours in ${locale}`, () => {
      const text = block(locale);
      expect(text).not.toMatch(/Ahmed|Abdellah|holistis|Ouadoudi/i);
      expect(text).not.toMatch(/[–—]/);
      expect(text).not.toMatch(/\*\*/);
      expect(text.toLowerCase()).not.toMatch(/\b(best|leading|trusted|world-class|beste|toonaangevend)\b/);
    });

    it(`is no longer on the homepage in ${locale}, which only links to the proof page`, () => {
      const path = locale === "nl" ? "/nl" : "/";
      globalWithWindow.window = {
        location: { pathname: path, search: "", hash: "", href: `https://tokenizen.nl${path}`, origin: "https://tokenizen.nl" },
        matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
      };
      const html = renderToStaticMarkup(
        <LocaleProvider locale={locale}>
          <App />
        </LocaleProvider>,
      );
      for (const o of ORIGINALS) expect(html).not.toContain(o.href);
      expect(html).toContain(`href="${locale === "nl" ? "/nl" : ""}/proof"`);
    });
  }
});
