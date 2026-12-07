// The footer shows the OpenSSF Best Practices badge from a copy on our own host, next to a line that says what the badge is and is not.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { Footer, OPENSSF_BADGE_SRC, OPENSSF_PROJECT_URL } from "@/components/footer";
import { LocaleProvider, type Locale } from "@/i18n/context";
import { en } from "@/i18n/en";
import { nl } from "@/i18n/nl";

const PUBLIC = fileURLToPath(new URL("../../public/", import.meta.url));
const FORBIDDEN = /\b(independent|independently|neutral|certif\w*|guarantee\w*|audit\w*|proves?|proven|secure|verified by)\b/i;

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

  it("links the image to the official project page, opening safely, and loads it from our own host", () => {
    expect(OPENSSF_PROJECT_URL).toBe("https://www.bestpractices.dev/projects/17511");
    expect(OPENSSF_BADGE_SRC.startsWith("/")).toBe(true);
    for (const locale of ["en", "nl"] as const) {
      const html = render(locale);
      const link = html.match(/<a [^>]*href="https:\/\/www\.bestpractices\.dev\/projects\/17511"[^>]*>/)?.[0] ?? "";
      expect(link, locale).toContain('rel="noreferrer noopener"');
      expect(link, locale).toContain('target="_blank"');
      expect(html, locale).toContain(`src="${OPENSSF_BADGE_SRC}"`);
      expect(html, locale).not.toMatch(/<img[^>]*src="https?:/);
    }
  });

  it("serves a real badge file that says passing, so the page policy (images from our own host) is enough", () => {
    const svg = readFileSync(`${PUBLIC}${OPENSSF_BADGE_SRC.slice(1)}`, "utf8");
    expect(svg).toMatch(/aria-label="openssf best practices: passing"/i);
    expect(svg).not.toMatch(/<script|href="http|xlink:href="http/i);
  });

  it("says in both languages that it is a self-filled checklist, and uses none of the words we keep out of our own text", () => {
    expect(render("en")).toContain(en.footer.badgeNote);
    expect(render("nl")).toContain(nl.footer.badgeNote.replace(/'/g, "&#x27;"));
    expect(en.footer.badgeNote).toMatch(/ourselves/);
    expect(nl.footer.badgeNote).toMatch(/zelf/);
    for (const t of [en.footer.badgeNote, en.footer.badgeAlt, nl.footer.badgeNote, nl.footer.badgeAlt]) {
      expect(FORBIDDEN.test(t), t).toBe(false);
      expect(t).not.toMatch(/[^\x20-\x7e]/);
    }
  });
});
