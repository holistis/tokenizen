// The footer shows the OpenSSF Best Practices logo from a copy on our own host, next to the words of the official badge.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { Footer, OPENSSF_BADGE_SRC, OPENSSF_PROJECT_URL } from "@/components/footer";
import { LocaleProvider, type Locale } from "@/i18n/context";
import { en } from "@/i18n/en";
import { nl } from "@/i18n/nl";

const PUBLIC = fileURLToPath(new URL("../../public/", import.meta.url));
const WORDS = "Badge level for project Tokenizen (17511) is passing";

describe("the OpenSSF badge in the footer", () => {
  const g = globalThis as unknown as { window?: unknown };
  const original = g.window;
  afterAll(() => {
    g.window = original;
  });
  const render = (locale: Locale) => {
    g.window = { location: { pathname: "/", search: "", hash: "", href: "https://tokenizen.nl/", origin: "https://tokenizen.nl" }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
    return renderToStaticMarkup(
      <LocaleProvider locale={locale}>
        <Footer />
      </LocaleProvider>,
    );
  };

  it("links the logo and the words to the official project page, opening safely, and loads the logo from our own host", () => {
    expect(OPENSSF_PROJECT_URL).toBe("https://www.bestpractices.dev/projects/17511");
    expect(OPENSSF_BADGE_SRC.startsWith("/")).toBe(true);
    for (const locale of ["en", "nl"] as const) {
      const html = render(locale);
      const link = html.match(/<a [^>]*href="https:\/\/www\.bestpractices\.dev\/projects\/17511"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";
      expect(link, locale).toContain('rel="noreferrer noopener"');
      expect(link, locale).toContain('target="_blank"');
      expect(link, locale).toContain(`src="${OPENSSF_BADGE_SRC}"`);
      expect(link, locale).toContain(WORDS);
      expect(html, locale).not.toMatch(/<img[^>]*src="https?:/);
    }
  });

  it("uses the words of the official badge in both languages", () => {
    expect(en.footer.badgeText).toBe(WORDS);
    expect(nl.footer.badgeText).toBe(WORDS);
  });

  it("serves the logo as a plain picture with a see-through background: no script, no outside address, no white page behind it", () => {
    const svg = readFileSync(`${PUBLIC}${OPENSSF_BADGE_SRC.slice(1)}`, "utf8");
    expect(svg).toMatch(/<svg\b/);
    expect(svg).not.toMatch(/<script|<image|href="http|xlink:href="http|<foreignObject/i);
    expect(svg.length).toBeLessThan(200_000);
    // a white page behind the logo would be a rectangle that covers the whole picture
    expect(svg).not.toMatch(/<rect[^>]*width="1000"[^>]*height="1000"[^>]*fill="#?(fff|ffffff)"/i);
  });
});
