// The track record page is a claim about us, so its words are held to the same rules as the checks we publish: only public links, no word
// that claims more than we can show, a "what it does not show" line on every reading, and a quote only when it names who said it and where.
import { afterAll, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { PAGE_DESCRIPTION, PAGE_TITLE, PAID_LINE, TrackRecordPage } from "@/components/pages/track-record-page";
import record from "@/data/track-record.json";
import { LocaleProvider, type Locale } from "@/i18n/context";
import llms from "../../public/llms.txt?raw";
import sitemap from "../../public/sitemap.xml?raw";

// Words we never use about our own work. Quotes are other people's words and are not scanned; our own fields are.
const FORBIDDEN = /\b(independent|independently|neutral|certif\w*|guarantee\w*|audit\w*|proves?|proven|secure|verified by)\b/i;
const ALLOWED_HOSTS = new Set(["github.com", "tokenizen.nl"]);

interface Link {
  label: string;
  href: string;
}

function ourOwnText(): string[] {
  const out: string[] = [];
  for (const r of record.readings) out.push(r.subject, r.kind, r.did, r.result, r.notShown, ...r.links.map((l) => l.label));
  for (const o of record.others) out.push(o.text, ...o.links.map((l) => l.label));
  for (const m of record.mistakes) out.push(m.text, ...m.links.map((l) => l.label));
  return out;
}

function allLinks(): Link[] {
  return [
    ...record.readings.flatMap((r) => [...r.links, ...r.quotes.map((q) => ({ label: q.by, href: q.href }))]),
    ...record.others.flatMap((o) => [...o.links, { label: o.id, href: o.quote.href }]),
    ...record.mistakes.flatMap((m) => m.links),
  ];
}

describe("track-record.json", () => {
  it("has every part a reader needs: readings, others, mistakes", () => {
    expect(record.readings.length).toBeGreaterThanOrEqual(5);
    expect(record.others.length).toBeGreaterThanOrEqual(1);
    expect(record.mistakes.length).toBeGreaterThanOrEqual(3);
  });

  it("gives every reading a date, a result, a 'does not show' line and at least two public links", () => {
    for (const r of record.readings) {
      expect(r.date, r.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(r.kind.length, r.id).toBeGreaterThan(10);
      expect(r.result.length, r.id).toBeGreaterThan(40);
      expect(r.notShown.length, r.id).toBeGreaterThan(40);
      expect(r.links.length, r.id).toBeGreaterThanOrEqual(2);
      expect(r.evidence.length, `${r.id} needs something the checker can read`).toBeGreaterThanOrEqual(1);
    }
  });

  it("uses only https links to github.com or tokenizen.nl, with a comment, pull request, commit, release, issue or file behind a quote", () => {
    for (const l of allLinks()) {
      const u = new URL(l.href);
      expect(u.protocol, l.href).toBe("https:");
      expect(ALLOWED_HOSTS.has(u.hostname), l.href).toBe(true);
    }
    const quotes = [...record.readings.flatMap((r) => r.quotes), ...record.others.map((o) => o.quote)];
    for (const q of quotes) {
      expect(q.by.length, q.href).toBeGreaterThan(0);
      expect(q.text.length, q.href).toBeGreaterThan(10);
      expect(q.href, q.href).toMatch(/issuecomment-\d+$|\/blob\/|\/commit\/|\/issues\/\d+$/);
    }
  });

  it("keeps words out of our own text that claim more than we can show", () => {
    // the word may be named, in single quotes, where we say we stopped using it
    const hits = ourOwnText().filter((t) => FORBIDDEN.test(t.replace(/'independent'/g, "")));
    expect(hits).toEqual([]);
  });

  it("is plain ASCII with no long dashes and no double asterisks in our own text and in the quotes", () => {
    const quotes = [...record.readings.flatMap((r) => r.quotes), ...record.others.map((o) => o.quote)].map((q) => q.text);
    for (const t of [...ourOwnText(), ...quotes]) {
      expect(t).not.toMatch(/[^\x20-\x7e]/);
      expect(t).not.toContain("**");
    }
  });

  it("gives every fix by a maker a source for the issue and for the change", () => {
    for (const o of record.others) expect(o.links.length, o.id).toBeGreaterThanOrEqual(2);
  });

  it("lists readings newest first or equal, so the page does not hide a recent miss under old wins", () => {
    const dates = record.readings.map((r) => r.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe("the forbidden-word scan itself", () => {
  it("catches planted phrases and lets plain ones through", () => {
    for (const bad of ["an independent review", "Independently checked", "a neutral party", "certified by us", "we guarantee it", "audited code", "this proves it", "a secure design"]) expect(FORBIDDEN.test(bad), bad).toBe(true);
    for (const ok of ["an outside check by one party", "we recomputed the vectors", "the maker fixed it"]) expect(FORBIDDEN.test(ok), ok).toBe(false);
  });
});

describe("TrackRecordPage", () => {
  const g = globalThis as unknown as { window?: unknown };
  const original = g.window;
  afterAll(() => {
    g.window = original;
  });
  const render = (locale: Locale) => {
    g.window = { location: { pathname: "/track-record", search: "", hash: "", href: "https://tokenizen.nl/track-record", origin: "https://tokenizen.nl" }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
    return renderToStaticMarkup(
      <LocaleProvider locale={locale}>
        <TrackRecordPage />
      </LocaleProvider>,
    );
  };

  it("shows every reading, every mistake and the paid-report line, with every link opening safely", () => {
    const html = render("en");
    for (const r of record.readings) expect(html).toContain(r.subject.replace(/&/g, "&amp;"));
    for (const m of record.mistakes) expect(html).toContain(m.text.slice(0, 30).replace(/'/g, "&#x27;"));
    expect(html).toContain(PAID_LINE);
    expect(html).toContain("There are no paid reports yet.");
    const external = html.match(/<a [^>]*href="https:\/\/(?!tokenizen\.nl)[^"]*"[^>]*>/g) ?? [];
    expect(external.length).toBeGreaterThan(20);
    for (const a of external) expect(a).toContain('rel="noreferrer noopener"');
  });

  it("gives a Dutch reader the Dutch note and the English text", () => {
    expect(render("nl")).toContain("alleen in het Engels");
    expect(render("en")).not.toContain("alleen in het Engels");
  });

  it("is findable: in the sitemap and in llms.txt", () => {
    expect(sitemap).toContain("<loc>https://tokenizen.nl/track-record</loc>");
    expect(llms).toContain("https://tokenizen.nl/track-record");
    expect(PAGE_TITLE).toContain("Track record");
    expect(PAGE_DESCRIPTION.length).toBeGreaterThan(40);
  });
});
