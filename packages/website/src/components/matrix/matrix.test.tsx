import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DEEP_SCAN_PAUSED, SCAN_DOWN_SHORT } from "@/components/pages/scan-service";
import { BUSINESS_LINE } from "@/components/footer";
import { HomePage, legacyAnchorTarget, movedAnchorTarget } from "@/components/home/home-page";
import { offerHref, WhatWeDo } from "@/components/home/home-sections";
import { chainHashes, DEMO_LINES, firstBreak } from "@/components/matrix/chain-demo";
import { gridCells, visibleShare } from "@/components/matrix/measure-grid";
import { SCAN_FOUND, SCAN_KNOWN } from "@/components/matrix/miss-strip";
import { repoFromHash } from "@/components/pages/cra-check-page";
import { AboutPage, ChecksPage, ConsultancyPage, ScanPage, SecurityPage, ToolsPage } from "@/components/pages/offer-pages";
import { ProofPage } from "@/components/pages/proof-page";
import { BENCHMARK_REPOSITORIES, BENCHMARK_SIGNALS } from "@/data/cra-benchmark";
import { findPostByPath } from "@/data/blog-posts";
import { ADVISORY_URL, CINEMA, CONTACT_EMAIL, HOME, MERGED_NOTE_PATH, MERGED_PR_URL, OFFERS } from "@/data/home-copy";
import { highlightRows, PROOF_COPY, PROOF_HIGHLIGHTS } from "@/data/proof-matrix";
import { VERIFIED_FINDS, VERIFIED_FINDS_COPY } from "@/data/verified-finds";
import { CHECKED_LIST_URL, EVIDENCE_URL } from "@/lib/evidence";
import { SCORE_RUNS } from "@/data/scoreboard";
import { LocaleProvider, type Locale } from "@/i18n/context";
import { readableText } from "@/test-utils/readable-text";
import { cellPath, hashMarkCells } from "@/lib/hash-mark";

import blogPosts from "@/data/blog-posts.ts?raw";
import privacyText from "@/data/legal/privacy.txt?raw";
import signalLogText from "@/data/legal/signal-log.txt?raw";
import termsText from "@/data/legal/terms.txt?raw";
import llms from "../../../public/llms.txt?raw";
import sitemap from "../../../public/sitemap.xml?raw";

// Vitest hands back an empty string for a css import, so the stylesheet is read as a plain file.
const css = readFileSync(fileURLToPath(new URL("../../index.css", import.meta.url)), "utf8");

const LONG_DASH = /[–—]/;

const page = (locale: Locale, node: JSX.Element) => renderToStaticMarkup(<LocaleProvider locale={locale}>{node}</LocaleProvider>);

describe("the measurement data", () => {
  it("adds up to the 109 repositories for every signal", () => {
    expect(BENCHMARK_REPOSITORIES).toBe(109);
    expect(BENCHMARK_SIGNALS).toHaveLength(8);
    for (const s of BENCHMARK_SIGNALS) expect(s.visible + s.notVisible + s.notMeasured, s.key).toBe(109);
  });

  // The picture and the published note must say the same. The note carries "17 of 106", "4 of 101" and so on for each signal.
  it("gives for every signal the same count as the published note", () => {
    for (const s of BENCHMARK_SIGNALS) {
      expect(blogPosts, s.key).toContain(`value: "${s.visible} of ${s.visible + s.notVisible}"`);
    }
  });

  it("rounds the shares the way the note does", () => {
    const shares = Object.fromEntries(BENCHMARK_SIGNALS.map((s) => [s.key, visibleShare(s)]));
    expect(shares["vulnerability-policy"]).toBe(16);
    expect(shares["sbom"]).toBe(4);
    expect(shares["release-provenance"]).toBe(5);
    expect(shares["pinned-dependencies"]).toBe(70);
    expect(shares["dependency-updates"]).toBe(34);
    expect(shares["maintenance"]).toBe(81);
    expect(shares["license"]).toBe(78);
  });

  it("draws 110 places per grid: one square per repository and the empty place for the reader", () => {
    for (const s of BENCHMARK_SIGNALS) {
      const cells = gridCells(s);
      expect(cells, s.key).toHaveLength(110);
      expect(cells.filter((c) => c === "visible")).toHaveLength(s.visible);
      expect(cells.filter((c) => c === "hidden")).toHaveLength(s.notVisible);
      expect(cells.filter((c) => c === "none")).toHaveLength(s.notMeasured);
      expect(cells[109]).toBe("you");
    }
  });

  it("uses the scan numbers of the scoreboard for the miss strip", () => {
    expect(SCORE_RUNS.some((r) => r.found === SCAN_FOUND && r.known === SCAN_KNOWN)).toBe(true);
  });
});

describe("the hash chain demonstration", () => {
  it("breaks every line from the changed one onwards and leaves the lines before it alone", async () => {
    const sealed = await chainHashes(DEMO_LINES);
    expect(sealed).toHaveLength(4);
    expect(firstBreak(sealed, await chainHashes(DEMO_LINES))).toBe(-1);

    const third = [...DEMO_LINES];
    third[2] = third[2].replace("visible", "hidden");
    const now = await chainHashes(third);
    expect(now[0]).toBe(sealed[0]);
    expect(now[1]).toBe(sealed[1]);
    expect(now[2]).not.toBe(sealed[2]);
    expect(now[3]).not.toBe(sealed[3]);
    expect(firstBreak(sealed, now)).toBe(2);

    const first = [...DEMO_LINES];
    first[0] += "x";
    const all = await chainHashes(first);
    expect(all.every((h, i) => h !== sealed[i])).toBe(true);
  });

  it("is a real SHA-256 chain: 64 hex characters per line", async () => {
    for (const h of await chainHashes(DEMO_LINES)) expect(h).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("the pattern made from a text", () => {
  it("gives the same pattern for the same text and another one for another text", () => {
    expect(hashMarkCells("Abdellah Ouadoudi")).toEqual(hashMarkCells("Abdellah Ouadoudi"));
    expect(hashMarkCells("Abdellah Ouadoudi")).not.toEqual(hashMarkCells("Ahmed Ouadoudi"));
  });

  it("is mirrored left to right and 6 by 6", () => {
    const cells = hashMarkCells("Security research, with receipts.");
    expect(cells).toHaveLength(6);
    const mirror = { 0: 0, 1: 2, 2: 1, 3: 4, 4: 3 } as const;
    for (const row of cells) {
      expect(row).toHaveLength(6);
      for (let c = 0; c < 3; c++) expect(row[5 - c]).toBe(mirror[row[c]]);
    }
  });

  it("makes a path only for filled cells", () => {
    expect(cellPath(0, 0, 0, 10)).toBe("");
    for (const k of [1, 2, 3, 4] as const) expect(cellPath(k, 0, 0, 10)).toMatch(/^M.*z$/);
  });
});

describe("the repository named in the address fragment", () => {
  it("takes over a plain owner/name or a github.com address and nothing else", () => {
    expect(repoFromHash("#repo=holistis/tokenizen")).toBe("holistis/tokenizen");
    expect(repoFromHash("#repo=https%3A%2F%2Fgithub.com%2Fholistis%2Ftokenizen")).toBe("https://github.com/holistis/tokenizen");
    expect(repoFromHash("")).toBe("");
    expect(repoFromHash("#repo=")).toBe("");
    expect(repoFromHash("#repo=javascript:alert(1)")).toBe("");
    expect(repoFromHash("#repo=a/b/c")).toBe("");
    expect(repoFromHash("#repo=https%3A%2F%2Fevil.example%2Fa%2Fb")).toBe("");
    expect(repoFromHash("#repo=" + "a".repeat(200) + "/b")).toBe("");
  });

  // A query would put the name into a request to our host. The homepage must send it in the fragment and the check page must not read a query.
  it("is the only way the name travels: no query anywhere", () => {
    const home = page("en", <HomePage />);
    expect(home).not.toContain('method="get"');
    expect(home).not.toContain("?repo=");
  });
});

describe("the words", () => {
  it("contain no long dashes and no markdown in either language", () => {
    const text = JSON.stringify([HOME, OFFERS, CINEMA]);
    expect(text).not.toMatch(LONG_DASH);
    expect(text).not.toContain("**");
  });

  it("give every offer its promise, its way to check it and its limit, in both languages", () => {
    for (const locale of ["en", "nl"] as const) {
      // Six offers with data; the seventh card on the homepage is the work-with-us block, counted in the homepage test.
      expect(OFFERS[locale]).toHaveLength(6);
      for (const o of OFFERS[locale]) {
        expect(o.gets.length, `${locale} ${o.id} gets`).toBeGreaterThan(20);
        expect(o.verify.length, `${locale} ${o.id} verify`).toBeGreaterThan(20);
        expect(o.not.length, `${locale} ${o.id} not`).toBeGreaterThan(20);
      }
    }
  });

  // The red reader of 28 October 2026 found sentences that said more than we can show. They stay out.
  it("keep out the claims that the red reader took out", () => {
    const all = (
      JSON.stringify([HOME, OFFERS, CINEMA]) +
      page("en", <SecurityPage />) +
      page("en", <ScanPage />) +
      page("en", <HomePage />) +
      page("nl", <HomePage />) +
      page("en", <ChecksPage />) +
      page("nl", <ChecksPage />) +
      page("en", <ToolsPage />) +
      page("nl", <ToolsPage />) +
      page("nl", <SecurityPage />) +
      page("nl", <ScanPage />)
    ).toLowerCase();
    const forbidden = [
      "nobody can",
      "niemand kan",
      "four well-known",
      "vier bekende",
      "same code",
      "dezelfde code",
      "with receipts",
      "beveiligingsonderzoek, met bewijs",
      "on a sealed set, in one run",
      "any change to the past shows",
      "pinned dependencies",
      "each row linking to the rule",
      "elke rij linkt naar de regel",
      // the second review of 29 October 2026: sentences that said more than we can show
      "we cannot move",
      "niet kunnen verschuiven",
      "hundreds of thousands",
      "honderdduizenden",
      "with proof for each",
      "met bewijs bij elke",
      "comprehensive test",
      "nobody records",
      "niemand legt",
      "cannot be changed afterwards",
      "niet achteraf te wijzigen",
      "status, honestly",
      "we say that plainly",
      "marketing-truc",
      "current version 0.2.0",
      "currently at 0.7.0",
      "article 14 in effect",
      "niet meer worden veranderd",
      "uit negen domeinscans",
    ];
    for (const phrase of forbidden) expect(all.includes(phrase), phrase).toBe(false);
  });

  it("give the scan number together with its caveats and the prices", () => {
    const en = OFFERS.en.find((o) => o.id === "scan");
    const nl = OFFERS.nl.find((o) => o.id === "scan");
    expect(en?.verify).toContain("8 of 105");
    expect(en?.verify).toContain("first 15 hypotheses");
    expect(en?.verify).toContain("no longer secret");
    expect(en?.verify).toContain("two changes at once");
    expect(nl?.verify).toContain("8 van de 105");
    expect(nl?.verify).toContain("niet meer geheim");
    expect(en?.price).toContain("1 dollar");
    expect(en?.price).toContain("5 dollars");
    for (const locale of ["en", "nl"] as const) {
      for (const id of ["security"] as const) {
        const offer = OFFERS[locale].find((o) => o.id === id);
        expect(offer?.price, `${locale} ${id}`).toMatch(/No fixed offer yet|Nog geen vast aanbod/);
      }
    }
  });

  it("name the same prices as the approved offer page", () => {
    const en = OFFERS.en.find((o) => o.id === "signal-log");
    expect(en?.price).toBe("9.95 or 29.95 euro per month, VAT included");
  });
});

// The numbers are typed by hand: they must not be read back from the data file. Rows 0, 3 and 6 of the table are the three on the homepage.
const MATRIX = [
  {
    locale: "en" as const,
    heading: "What we measured, and how you can check it",
    numbers: ["7 audits", "3 of 3", "2 of 2", "109", "0 of 600", "1 payment", "97 of 105"],
    dates: ["Measured 2 Nov 2026", "Measured 17 Oct 2026", "Measured 18 Nov 2026", "Measured 28 Oct 2026", "Measured 15 Oct 2026", "Measured 23 Oct 2026", "Measured 25 Oct 2026"],
    chips: ["Our own measurement", "Checked by someone outside our team", "On-chain", "A limit we publish", "Test network", "Our own test"],
    columns: ["Number", "What it says", "Checked by", "Measured", "Check"],
    check: "Check it yourself",
    stale: "Older than 60 days: due for a new measurement",
    all: "All 7 numbers, with their sources",
    proofHref: "/proof",
  },
  {
    locale: "nl" as const,
    heading: "Wat we maten, en hoe je het zelf nagaat",
    numbers: ["7 audits", "3 van 3", "2 van 2", "109", "0 van 600", "1 betaling", "97 van 105"],
    dates: ["Gemeten 2 nov 2026", "Gemeten 17 okt 2026", "Gemeten 18 nov 2026", "Gemeten 28 okt 2026", "Gemeten 15 okt 2026", "Gemeten 23 okt 2026", "Gemeten 25 okt 2026"],
    chips: ["Eigen meting", "Nagekeken door iemand buiten ons team", "Op de keten", "Een grens die we zelf publiceren", "Testnetwerk", "Eigen test"],
    columns: ["Getal", "Wat het zegt", "Nagekeken door", "Gemeten", "Check"],
    check: "Ga het zelf na",
    stale: "Ouder dan 60 dagen: tijd voor een nieuwe meting",
    all: "Alle 7 getallen, met hun bronnen",
    proofHref: "/nl/proof",
  },
];
const ON_HOME = [0, 3, 6];

// The homepage answers four questions: what do they do, what can I do right now, can I trust them, how do I reach them. It stays short. The check
// below counts the blocks and the characters, and a planted extra block or wall of text must fail it: a check that cannot fail would say nothing.
// Trust has two blocks (who checked our work with the numbers, and the coins of the confirmed findings), so there are five blocks.
const MAX_HOME_BLOCKS = 5;
const MAX_HOME_CHARACTERS = 4500; // measured on 11 December 2026: 3,977 in English, 4,218 in Dutch (the coin backs hold about 1,900 of it)

function homeStaysShort(html: string): boolean {
  const blocks = html.match(/<section/g)?.length ?? 0;
  return blocks <= MAX_HOME_BLOCKS && readableText(html).length <= MAX_HOME_CHARACTERS;
}

describe("the homepage", () => {
  it.each(["en", "nl"] as const)("renders in %s with one h1 and the five blocks in order: introduction, what we do, the numbers, the coins, the conversation", (locale) => {
    const html = page(locale, <HomePage />);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain(HOME[locale].hero.h1a);
    const at = ["top", "aanbod", "bewijs", "bevestigd", "praat"].map((id) => html.indexOf(`id="${id}"`));
    expect(at.every((i) => i > -1)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(html).not.toMatch(LONG_DASH);
    expect(html).not.toContain("**");
  });

  it("stays short, and the check that says so fails on a planted extra block and on a planted wall of text", () => {
    for (const locale of ["en", "nl"] as const) expect(homeStaysShort(page(locale, <HomePage />)), locale).toBe(true);
    const html = page("en", <HomePage />);
    expect(homeStaysShort(`${html}<section>one more block</section>`)).toBe(false);
    expect(homeStaysShort(html.replace("</section>", `<p>${"word ".repeat(900)}</p></section>`))).toBe(false);
  });

  // The count of the engineers who checked our work is read live, so no digit may stand in front of its label in the page itself. A number typed
  // into the copy would go stale the day someone is added, which is what the live reading is there to prevent.
  const typedCount = (html: string, locale: "en" | "nl") => {
    const label = PROOF_COPY[locale].teaser.checked.numberLabel;
    return new RegExp(String.raw`\d[\d.,]*\s*(<[^>]+>\s*)*${label.slice(0, 20)}`).test(html);
  };

  it.each(["en", "nl"] as const)("shows the count of engineers who checked our work as a live reading with its source and the list, never a typed number, in %s", (locale) => {
    const html = page(locale, <HomePage />);
    const c = PROOF_COPY[locale].teaser.checked;
    const slot = html.slice(html.indexOf('id="bewijs"'), html.indexOf('id="bevestigd"'));
    // before the file is read the visitor sees dots and no number, and the saved page text leaves the slot out
    expect(slot).toContain('aria-busy="true"');
    expect(slot).toContain("data-capture-skip");
    expect(readableText(slot)).toContain(c.source);
    expect(slot).toContain(`href="${CHECKED_LIST_URL}"`);
    expect(typedCount(html, locale)).toBe(false);
    // the check can fail: a count typed in front of the label is caught
    expect(typedCount(`<span>74</span><span>${c.numberLabel}</span>`, locale)).toBe(true);
    expect(typedCount(`74 ${c.numberLabel}`, locale)).toBe(true);
    // the file it reads is the one that fills the GitHub profile
    expect(EVIDENCE_URL).toBe("https://raw.githubusercontent.com/holistis/holistis/main/data/evidence.json");
  });

  it.each(["en", "nl"] as const)("shows the coins of the confirmed findings: the most recent one larger, the ten newest in a row and one coin to the full list, in %s", (locale) => {
    const html = page(locale, <HomePage />);
    const scene = html.slice(html.indexOf('id="bevestigd"'), html.indexOf('id="praat"'));
    const c = VERIFIED_FINDS_COPY[locale];
    // typed by hand: there are more than ten findings, so the row is full and the rest sits behind the last coin
    expect(VERIFIED_FINDS.filter((f) => !f.featured).length).toBeGreaterThanOrEqual(10);
    expect(scene.match(/role="button"/g)).toHaveLength(1 + 10);
    expect(scene.match(/data-featured="true"/g)?.length).toBeGreaterThanOrEqual(1);
    expect(scene).toContain(`aria-label="${c.viewAllLabel}"`);
    expect(scene).toContain('href="https://github.com/holistis"');
    expect(readableText(scene)).toContain(c.heading);
    // the newest findings come first
    const newest = [...VERIFIED_FINDS.filter((f) => !f.featured)].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 10);
    const places = newest.map((f) => scene.indexOf(`>${f.project}</span>`));
    expect(places.every((i) => i > -1)).toBe(true);
    expect([...places].sort((a, b) => a - b)).toEqual(places);
    // the check can fail: a row with one coin missing is not ten
    expect(scene.replace(/role="button"/, "").match(/role="button"/g)).toHaveLength(10);
  });

  // The words below are typed by hand on purpose: they must not be read back from the copy file.
  const HERO = [
    { locale: "en" as const, primary: "Check your repository, free", secondary: "Talk to us", primaryHref: "/cra-check" },
    { locale: "nl" as const, primary: "Check jouw repository, gratis", secondary: "Praat met ons", primaryHref: "/nl/cra-check" },
  ];

  it.each(HERO)("offers the free check first and the conversation second in the introduction, in $locale", ({ locale, primary, secondary, primaryHref }) => {
    const html = page(locale, <HomePage />);
    const intro = html.slice(html.indexOf('id="top"'), html.indexOf('id="aanbod"'));
    expect(readableText(intro)).toContain(primary);
    expect(readableText(intro)).toContain(secondary);
    expect(intro).toContain(`href="${primaryHref}"`);
    expect(intro).toContain('href="#praat"');
    expect(intro.indexOf(primary)).toBeLessThan(intro.indexOf(secondary));
  });

  it.each(["en", "nl"] as const)("shows three things we do, each offer in exactly one of them and one click from the homepage, in %s", (locale) => {
    const html = page(locale, <HomePage />);
    const groups = CINEMA[locale].whatWeDo.groups;
    expect(groups).toHaveLength(3);
    for (const g of groups) expect(html, g.id).toContain(`id="aanbod-${g.id}"`);
    expect(groups.flatMap((g) => g.items).sort()).toEqual(OFFERS[locale].map((o) => o.id).sort());
    for (const offer of OFFERS[locale]) {
      const href = offerHref(offer, locale);
      expect(html, offer.id).toContain(`href="${href}"`);
      // While ordering is paused the scan tile says so instead of naming a price.
      expect(html, offer.id).toContain(offer.id === "scan" && DEEP_SCAN_PAUSED ? SCAN_DOWN_SHORT[locale] : CINEMA[locale].tilePrice[offer.id]);
      const path = href.replace(/^\/nl(?=\/)/, "");
      if (path.startsWith("/notes/")) expect(findPostByPath(path), path).toBeDefined();
      else expect(sitemap, path).toContain(`<loc>https://tokenizen.nl${path}</loc>`);
    }
  });

  it("names the group of an offer that does not exist as an error, not as a silent gap", () => {
    expect(() => page("en", <WhatWeDo locale="en" />)).not.toThrow();
    const groups = CINEMA.en.whatWeDo.groups;
    const real = groups[0].items;
    groups[0].items = ["nope" as never];
    try {
      expect(() => page("en", <WhatWeDo locale="en" />)).toThrow(/does not exist/);
    } finally {
      groups[0].items = real;
    }
  });


  afterEach(() => vi.useRealTimers());

  it.each(MATRIX)("shows three of the numbers as cards, each with its date, who checked it and a link to run it again, and no table, in $locale", (m) => {
    const html = page(m.locale, <HomePage />);
    const text = readableText(html);
    expect(html).not.toContain("<table");
    expect(html.match(/class="proof-card"/g)).toHaveLength(3);
    for (const i of ON_HOME) {
      expect(text, m.numbers[i]).toContain(m.numbers[i]);
      expect(text, m.dates[i]).toContain(m.dates[i]);
    }
    for (const i of [1, 2, 4, 5]) expect(text, m.numbers[i]).not.toContain(m.numbers[i]);
    expect(text).toContain(m.chips[1]);
    expect(text).toContain(m.chips[0]);
    expect(text).toContain(m.chips[3]);
    const links = [...html.matchAll(/<a [^>]*class="proof-link"[^>]*>([\s\S]*?)<\/a>/g)].map((x) => readableText(x[1], { gap: "" }).trim());
    expect(links).toEqual(Array(3).fill(m.check));
    expect(html.match(/\(\d+ (days|dagen) (ago|geleden)\)/g)).toHaveLength(3);
    expect(text).toContain(m.all);
    expect(html).toContain(`href="${m.proofHref}"`);
  });

  it.each(MATRIX)("says on the homepage too which of the three numbers are old, and only those, in $locale", (m) => {
    // 10 January 2027: the three numbers are 69, 74 and 77 days old, all past their limit of 60. On 18 November 2026 none of them is.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-10T09:00:00Z"));
    expect(page(m.locale, <HomePage />).match(new RegExp(m.stale, "g"))).toHaveLength(3);
    vi.setSystemTime(new Date("2026-11-18T09:00:00Z"));
    expect(page(m.locale, <HomePage />)).not.toContain(m.stale);
  });

  it("takes the three numbers from the rows of the table, and an id that is not a row is an error", () => {
    expect(highlightRows().map((r) => r.id)).toEqual(PROOF_HIGHLIGHTS.slice());
    expect(highlightRows(["recount", "payment"]).map((r) => r.id)).toEqual(["recount", "payment"]);
    expect(() => highlightRows(["recount", "no-such-row"])).toThrow(/not a row/);
  });

  // The words below are typed by hand on purpose: they must not be read back from the copy file.
  const PEOPLE_ON_HOME = [
    {
      locale: "en" as const,
      names: ["Abdellah Ouadoudi", "Ahmed Ouadoudi"],
      roles: ["Founder and director", "Co-director, management"],
      alts: ["Portrait of Abdellah Ouadoudi", "Portrait of Ahmed Ouadoudi"],
      button: "Write to us",
      subject: "A conversation",
    },
    {
      locale: "nl" as const,
      names: ["Abdellah Ouadoudi", "Ahmed Ouadoudi"],
      roles: ["Oprichter en directeur", "Co-directeur, management"],
      alts: ["Portret van Abdellah Ouadoudi", "Portret van Ahmed Ouadoudi"],
      button: "Schrijf ons",
      subject: "Een gesprek",
    },
  ];

  it.each(PEOPLE_ON_HOME)("shows the two people with their photographs, their roles and a way to write to us, in $locale", ({ locale, names, roles, alts, button, subject }) => {
    const html = page(locale, <HomePage />);
    const text = readableText(html);
    for (const piece of [...names, ...roles, button]) expect(text, piece).toContain(piece);
    for (const alt of alts) expect(html, alt).toContain(`alt="${alt}"`);
    expect(html).toContain('src="/media/site/people/abdellah-ouadoudi.webp"');
    expect(html).toContain('src="/media/site/people/ahmed-ouadoudi.webp"');
    expect(html).toContain(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`);
    expect(html).toContain(`href="${locale === "nl" ? "/nl" : ""}/about"`);
  });

  // The hero heading is one heading in one serif, in the colour of the page text: no gradient, no capitals, no second typeface. Its sizes live in the stylesheet.
  it.each(["en", "nl"] as const)("sets both sentences of the hero heading in one style, in %s", (locale) => {
    const html = page(locale, <HomePage />);
    const open = /<h1([^>]*)>/.exec(html);
    expect(open, "the hero has an h1").not.toBeNull();
    const attributes = open?.[1] ?? "";
    expect(attributes).toContain("hero-title");
    expect(attributes).toContain("font-display");
    for (const banned of ["glow-text", "font-signage", "uppercase", "tracking-tight", "font-bold"]) expect(attributes, banned).not.toContain(banned);
    const inner = html.slice(html.indexOf(open?.[0] ?? "") + (open?.[0].length ?? 0), html.indexOf("</h1>"));
    // Two plain spans, one per sentence, with a space between them so the sentences also read right when they sit on one line.
    expect(inner).toMatch(/^<span>[^<]+<\/span> <span>[^<]+<\/span>$/);
    expect(readableText(inner)).toContain(HOME[locale].hero.h1a);
    expect(readableText(inner)).toContain(HOME[locale].hero.h1b);
  });

  // What the stylesheet does with it: the column is the container the sizes are taken from, each sentence is one wide line from 36 rem of room,
  // both sentences sit next to each other on one line from 68 rem, and the sentences get no style of their own.
  it("sets the hero heading in wide lines in the stylesheet", () => {
    expect(css).toMatch(/\.hero-copy\s*\{[^}]*container-type:\s*inline-size/);
    expect(css).toMatch(/@container \(min-width: 36rem\)\s*\{\s*\.hero-title\s*\{[^}]*white-space:\s*nowrap/);
    expect(css).toMatch(/@container \(min-width: 68rem\)\s*\{[^@]*\.hero-title > span\s*\{[^}]*display:\s*inline;/);
    expect(css.match(/font-size:\s*clamp\([^;]*100cqw[^;]*\)/g), "both wide sizes are taken from the width of the column").toHaveLength(2);
    const own = [...css.matchAll(/\.hero-title[^{]*\{([^}]*)\}/g)].map((m) => m[1]).join(";");
    for (const banned of ["gradient", "text-transform", "font-family", "font-weight", "letter-spacing", "color", "background"]) expect(own, banned).not.toContain(banned);
  });

  // The three cards of the homepage must look like a row of the table on a phone, and the rules that only belong to the table must stay with the table.
  function tableRulesStayWithTable(text: string): boolean {
    // The last rule is the one that let the link run 6 px over the edge of a card from 1180 px: a link that may not wrap needs the room of a table cell.
    const scoped = [".proof-table .proof-measured-word {", ".proof-table .proof-check {", ".proof-table .proof-by {", ".proof-table .proof-by > * {", ".proof-table .proof-link {"].every((r) => text.includes(r));
    const leaked = /\n  \.proof-by \{\n    display: table-cell;|\n  \.proof-check \{\n    max-width: none;|\n  \.proof-measured-word \{\n    display: none;|\n  \.proof-link \{\n    white-space: nowrap;/.test(text);
    return scoped && !leaked;
  }

  // Measured on the live site: from 960 to 1180 px the big figures ("0 of 600", "97 of 105") ran 20 to 29 px over their column into the text beside
  // them. The figures of the table now scale with the width of the panel they sit in, and the first column has room for the widest one.
  function figuresScaleWithTheirPanel(text: string): boolean {
    const scales = /\.proof-table \.proof-number\s*\{\s*font-size:\s*clamp\([^;]*cqw[^;]*\)/.test(text);
    const panel = /\.proof-panel\s*\{[^}]*container-type:\s*inline-size/.test(text);
    const firstColumn = /\.proof-head th:nth-child\(1\)\s*\{\s*width:\s*(\d+)%/.exec(text)?.[1];
    return scales && panel && Number(firstColumn) >= 20;
  }

  it("scales the figures of the table with their panel so a wide figure never runs into the text beside it", () => {
    expect(figuresScaleWithTheirPanel(css)).toBe(true);
    expect(figuresScaleWithTheirPanel(css.replace(/\.proof-table \.proof-number\s*\{\s*font-size:\s*clamp\([^;]*\);/, ".proof-table .proof-number {\n    font-size: 3.6rem;"))).toBe(false);
    expect(figuresScaleWithTheirPanel(css.replace("container-type: inline-size;\n    border-radius: 1.25rem;", "border-radius: 1.25rem;"))).toBe(false);
    expect(figuresScaleWithTheirPanel(css.replace(/(\.proof-head th:nth-child\(1\)\s*\{\s*width:\s*)20%/, "$116%"))).toBe(false);
  });

  it("keeps the table rules for the table and gives the cards of the homepage their own", () => {
    expect(css).toMatch(/\.proof-row,\s*\.proof-card\s*\{[^}]*display:\s*grid/);
    expect(css).toMatch(/\.proof-cards\s*\{[^}]*display:\s*grid/);
    expect(css).toMatch(/@media \(min-width: 960px\)\s*\{\s*\.proof-cards\s*\{[^}]*repeat\(3/);
    expect(tableRulesStayWithTable(css)).toBe(true);
    expect(tableRulesStayWithTable(css.replace(".proof-table .proof-by {", ".proof-by {"))).toBe(false);
    expect(tableRulesStayWithTable(css.replace(".proof-table .proof-check {", ".proof-check {"))).toBe(false);
    expect(tableRulesStayWithTable(css.replace(".proof-table .proof-measured-word {", ".proof-measured-word {"))).toBe(false);
    expect(tableRulesStayWithTable(css.replace(".proof-table .proof-link {", ".proof-link {"))).toBe(false);
    expect(css.replace(".proof-row,\n.proof-card {", ".proof-row {")).not.toMatch(/\.proof-row,\s*\.proof-card\s*\{/);
  });

  it("uses only the pictures that exist, with a size, an empty alt, and the first one loaded at once", () => {
    const html = page("en", <HomePage />);
    const imgs = (html.match(/<img [^>]*>/g) ?? []).filter((tag) => !tag.includes("/media/site/people/") && !tag.includes("/media/scenes/"));
    expect(imgs.length).toBeGreaterThanOrEqual(2);
    imgs.forEach((tag, i) => {
      expect(tag).toContain('alt=""');
      expect(tag).toContain('width="1376"');
      expect(tag).toContain('height="768"');
      expect(tag).toMatch(/srcSet="[^"]*-768\.webp 768w/);
      expect(tag.includes('loading="eager"')).toBe(i === 0);
      expect(tag.includes('loading="lazy"')).toBe(i !== 0);
      const file = tag.match(/src="\/media\/site\/([a-z0-9-]+\.webp)"/)?.[1];
      expect(file, tag).toBeTruthy();
      expect(existsSync(fileURLToPath(new URL(`../../../public/media/site/${file}`, import.meta.url))), `${file} exists`).toBe(true);
    });
    // the rendered scene: the loop and its still both have to exist
    for (const file of ["bord.mp4", "bord.jpg"]) {
      expect(html).toContain(`/media/scenes/${file}`);
      expect(existsSync(fileURLToPath(new URL(`../../../public/media/scenes/${file}`, import.meta.url))), file).toBe(true);
    }
    for (const photo of ["abdellah-ouadoudi", "ahmed-ouadoudi"]) {
      expect(existsSync(fileURLToPath(new URL(`../../../public/media/site/people/${photo}.webp`, import.meta.url))), photo).toBe(true);
    }
  });

  it("says that the pictures are illustrations made with AI, in both languages", () => {
    expect(page("en", <HomePage />)).toContain("illustrations made with AI");
    expect(page("nl", <HomePage />)).toContain("illustraties, met AI gemaakt");
  });

  it("keeps the moving parts behind the reduced-motion setting", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*\.hero-media[\s\S]*animation: none/);
    expect(css).toMatch(/prefers-reduced-motion: no-preference\)[\s\S]*\.tilt/);
  });
});

// What left the homepage must still be on the site. The words below are typed by hand: they must not be read back from the copy file.
describe("the proof page, and the pages that took over what left the homepage", () => {
  afterEach(() => vi.useRealTimers());

  it.each(MATRIX)("shows the whole proof matrix as a table with a caption, headers, seven rows and a check link in $locale", (m) => {
    const html = page(m.locale, <ProofPage />);
    const text = readableText(html);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/<table/g)).toHaveLength(1);
    expect(html).toMatch(/<caption[^>]*>/);
    expect(html.match(/scope="col"/g)).toHaveLength(5);
    expect(html.match(/scope="row"/g)).toHaveLength(7);
    expect(html.match(/class="proof-row"/g)).toHaveLength(7);
    for (const piece of [m.heading, ...m.numbers, ...m.dates, ...m.chips, ...m.columns]) expect(text, piece).toContain(piece);
    const links = [...html.matchAll(/<a [^>]*class="proof-link"[^>]*>([\s\S]*?)<\/a>/g)].map((x) => readableText(x[1], { gap: "" }).trim());
    expect(links).toEqual(Array(7).fill(m.check));
    // The days since the measurement are worked out by the page: a number, not a word.
    expect(html.match(/\(\d+ (days|dagen) (ago|geleden)\)/g)).toHaveLength(7);
    expect(html).not.toMatch(LONG_DASH);
  });

  it.each(MATRIX)("says which rows are older than their limit, and only those, in $locale", (m) => {
    // 20 December 2026: the sample (15 Oct) is 66 days old and the second checker (17 Oct) 64; the others are 48 to 58.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T09:00:00Z"));
    const html = page(m.locale, <ProofPage />);
    expect(html.match(new RegExp(m.stale, "g"))).toHaveLength(2);
    expect(html).toContain(m.locale === "en" ? "(66 days ago)" : "(66 dagen geleden)");
    expect(html).toContain(m.locale === "en" ? "(48 days ago)" : "(48 dagen geleden)");
    // On 18 November nothing is old yet.
    vi.setSystemTime(new Date("2026-11-18T09:00:00Z"));
    expect(page(m.locale, <ProofPage />)).not.toContain(m.stale);
    expect(page(m.locale, <ProofPage />)).toContain(m.locale === "en" ? "(21 days ago)" : "(21 dagen geleden)");
  });

  it.each(["en", "nl"] as const)("holds the misses, how a number is made checkable and what others wrote, in %s", (locale) => {
    const html = page(locale, <ProofPage />);
    const text = readableText(html);
    expect(html).toContain('id="onbekend"');
    for (const piece of [HOME[locale].unknowns.heading, HOME[locale].unknowns.scan, HOME[locale].unknowns.pinned, HOME[locale].unknowns.warnings]) expect(text, piece).toContain(piece);
    for (const pillar of CINEMA[locale].pillars) {
      expect(text, pillar.id).toContain(pillar.title);
      for (const point of pillar.points) expect(text, point).toContain(point);
      if (pillar.source) {
        expect(html, pillar.id).toContain(`href="${pillar.source.href}"`);
        expect(findPostByPath(pillar.source.href.replace(/^\/nl/, "")), pillar.source.href).toBeDefined();
      }
    }
    expect(CINEMA[locale].pillars.filter((p) => p.source).length, "the reliability pillar links the ERC-3643 note").toBe(1);
    expect(text).toContain(CINEMA[locale].others.lead);
  });

  it.each(["en", "nl"] as const)("holds the coins of the confirmed findings on the security page and mission and vision on the about page, in %s", (locale) => {
    const security = page(locale, <SecurityPage />);
    expect(security).toContain('id="bevestigd"');
    expect(security).toContain("coin");
    expect(security).toContain(ADVISORY_URL);
    const about = page(locale, <AboutPage />);
    expect(about).toContain('id="missie"');
    expect(readableText(about)).toContain(CINEMA[locale].mission.mission.title);
    expect(readableText(about)).toContain(CINEMA[locale].mission.vision.title);
  });

  it.each(["en", "nl"] as const)("keeps the merged pull request on the proof page with its caveat and a link to the original and to the note, in %s", (locale) => {
    const html = page(locale, <ProofPage />);
    const text = readableText(html);
    // typed by hand: the sentence that used to sit in the introduction of the homepage, now with the limit that the note names
    expect(text).toMatch(locale === "nl" ? /20 van de 68 gevallen naar 4/ : /20 of 68 cases to 4/);
    expect(text).toMatch(locale === "nl" ? /alleen de functie die sleutels verbergt/ : /only the function that hides keys/);
    expect(text).toMatch(locale === "nl" ? /AWS-sleutel van 40 tekens/ : /40-character AWS key/);
    expect(html).toContain('href="https://github.com/tigerless-labs/autoharness/pull/278"');
    expect(html).toContain(`href="${locale === "nl" ? "/nl" : ""}/notes/check-pay-prove"`);
    // the homepage no longer carries it
    expect(readableText(page(locale, <HomePage />))).not.toMatch(/20 (of|van de) 68/);
    // the address is the one the note links, so the two cannot drift apart
    expect(blogPosts).toContain(MERGED_PR_URL);
    expect(MERGED_PR_URL).toBe("https://github.com/tigerless-labs/autoharness/pull/278");
    expect(findPostByPath(MERGED_NOTE_PATH)).toBeDefined();
  });

  it("sends an old link to a block that moved to the page that holds it now, and leaves the other anchors alone", () => {
    expect(movedAnchorTarget("#beveiliging", "en")).toBe("/security");
    expect(movedAnchorTarget("#missie", "en")).toBe("/about#missie");
    expect(movedAnchorTarget("#onbekend", "nl")).toBe("/nl/proof#onbekend");
    expect(movedAnchorTarget("#betrouwbaarheid", "en")).toBe("/proof");
    expect(movedAnchorTarget("#nagaan", "en")).toBe("/cra-check");
    // #bevestigd is on the homepage again, so it must stay there
    for (const hash of ["", "#", "#top", "#aanbod", "#bewijs", "#bevestigd", "#praat", "#unknown", "#repo=a/b"]) expect(movedAnchorTarget(hash, "en"), hash).toBeNull();
  });
});

describe("links to the sections of the old homepage", () => {
  it("lead to the same section on the tools page, in the reader's language", () => {
    expect(legacyAnchorTarget("#hoe-het-werkt", "en")).toBe("/tools#hoe-het-werkt");
    expect(legacyAnchorTarget("#status", "nl")).toBe("/nl/tools#status");
    for (const id of ["probleem", "waarom-nu", "product", "controle", "ontwerpgrenzen", "open-source"]) {
      expect(legacyAnchorTarget(`#${id}`, "en"), id).toBe(`/tools#${id}`);
    }
  });

  it("leave the anchors of the new homepage and anything else alone", () => {
    for (const hash of ["", "#", "#top", "#aanbod", "#nagaan", "#bewijs", "#unknown", "#repo=a/b"]) expect(legacyAnchorTarget(hash, "en"), hash).toBeNull();
  });

  it("find every old id on the tools page", () => {
    const html = page("en", <ToolsPage />);
    for (const id of ["probleem", "waarom-nu", "product", "controle", "hoe-het-werkt", "ontwerpgrenzen", "open-source", "status"]) {
      expect(html, id).toContain(`id="${id}"`);
    }
  });
});

describe("the offer pages", () => {
  const pages: Array<[string, () => JSX.Element]> = [
    ["checks", ChecksPage],
    ["security", SecurityPage],
    ["scan", ScanPage],
    ["tools", ToolsPage],
    ["consultancy", ConsultancyPage],
    ["about", AboutPage],
    ["proof", ProofPage],
  ];

  it.each(pages)("%s renders with one h1 and without long dashes", (_name, Page) => {
    const html = page("en", <Page />);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).not.toMatch(LONG_DASH);
    expect(html).not.toContain("**");
  });

  // The grids and the log demonstration left the homepage; they are the evidence behind the free checks.
  it("shows the eight grids and the log demonstration on the checks page", () => {
    const html = page("en", <ChecksPage />);
    expect(html.match(/<figure/g)).toHaveLength(8);
    expect(html).toContain("2026-10-28.6");
    expect(html).toContain(HOME.en.proof.body);
  });

  it("names the public advisory on the security page and the contact on the conversation page", () => {
    expect(page("en", <SecurityPage />)).toContain(ADVISORY_URL);
    expect(page("en", <ConsultancyPage />)).toContain("mailto:info@tokenizen.nl");
  });

  it("keeps the content of the old homepage reachable on the tools page", () => {
    expect(page("en", <ToolsPage />)).toContain('id="controle"');
  });

  it("lists every new page in the sitemap and in llms.txt", () => {
    for (const slug of ["checks", "security", "scan", "tools", "consultancy", "about", "proof"]) {
      expect(sitemap, slug).toContain(`<loc>https://tokenizen.nl/${slug}</loc>`);
      expect(sitemap, `${slug} in Dutch`).toContain(`<loc>https://tokenizen.nl/nl/${slug}</loc>`);
      expect(llms, slug).toContain(`https://tokenizen.nl/${slug}`);
    }
  });
});

// WCAG AA wants 4.5 to 1 for text. The yellow of the rings and the warning text was 4.42 and was raised.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const token = (name: string, from = 0) => {
  const i = css.indexOf(`${name}:`, from);
  return css.slice(i + name.length + 1, css.indexOf(";", i)).trim();
};

describe("the Dutch site", () => {
  const internalHrefs = (html: string) => [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);

  const dutch: Array<[string, () => JSX.Element, string[], string[]]> = [
    ["home", HomePage, ["Wat wij doen.", "Getallen die je kunt nagaan.", "Praat met ons"], ["What we do.", "Numbers you can check.", "Talk to us"]],
    ["proof", ProofPage, ["Onze getallen, en hoe je ze nagaat", "Wat we niet weten, en waar we misten", "Wat anderen over ons werk schreven"], ["Our numbers, and how to check them", "What we do not know", "What others wrote about our work"]],
    ["checks", ChecksPage, ["De drie checks", "Wat we maten", "Wat ze niet zijn"], ["The three checks", "What we measured", "What they are not"]],
    ["security", SecurityPage, ["Wat we doen", "Het hele dossier", "Schrijf ons"], ["What we do", "The whole record", "Write to us"]],
    ["scan", ScanPage, ["Wat je krijgt", "Zo ga je het na", "Open het scorebord"], ["What you get", "How you check it", "Open the scoreboard"]],
    ["tools", ToolsPage, ["Het gereedschap", "Op npm", "Geen score, geen oordeel"], ["The tools", "On npm", "No score, no verdict"]],
    ["consultancy", ConsultancyPage, ["Praat met ons", "Schrijf ons", "Zo ga je het na"], ["Talk to us", "Write to us", "How you check it"]],
    ["about", AboutPage, ["Twee broers, één bedrijf", "Oprichter en directeur", "Missie en visie", "Voorwaarden"], ["Two brothers, one company", "Founder and director", "Mission and vision", "Terms:"]],
  ];

  it.each(dutch)("%s speaks Dutch: Dutch headings, no English ones left, one h1, no long dashes", (_name, Page, inDutch, notInDutch) => {
    const html = page("nl", <Page />);
    for (const text of inDutch) expect(html, text).toContain(text);
    for (const text of notInDutch) expect(html, text).not.toContain(text);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).not.toMatch(LONG_DASH);
  });

  // A Dutch reader who follows a link must stay on the Dutch site, an English reader on the English one.
  it.each(dutch)("%s keeps every internal link in the language of the reader", (_name, Page) => {
    for (const href of internalHrefs(page("nl", <Page />))) {
      if (href.startsWith("/media/") || href.startsWith("/assets/")) continue;
      expect(href.startsWith("/nl"), `nl ${href}`).toBe(true);
    }
    for (const href of internalHrefs(page("en", <Page />))) {
      if (href.startsWith("/media/") || href.startsWith("/assets/")) continue;
      expect(href.startsWith("/nl") || href.startsWith("/en"), `en ${href}`).toBe(false);
    }
  });

  it("gives the English pages the same structure as the Dutch ones", () => {
    for (const [name, Page] of dutch) {
      const count = (locale: Locale) => (page(locale, <Page />).match(/<h2/g) ?? []).length;
      expect(count("nl"), name).toBe(count("en"));
    }
  });
});

describe("the street address", () => {
  // The owner ordered on 29 October 2026 that only the place and the country are named: no street, no house number, no postcode.
  it("is nowhere on the site: only Eindhoven and the Netherlands are named", () => {
    const corpus = [page("en", <AboutPage />), page("nl", <AboutPage />), BUSINESS_LINE, termsText, privacyText, signalLogText, llms, blogPosts].join(" ");
    expect(corpus).not.toMatch(/Lochemstraat/i);
    expect(corpus).not.toMatch(/\b5651\b/);
    expect(page("en", <AboutPage />)).toContain("Eindhoven, the Netherlands");
    expect(page("nl", <AboutPage />)).toContain("Eindhoven, Nederland");
  });
});

describe("the colours", () => {
  it("keep the yellow text readable on the paper background", () => {
    expect(contrast(token("--rule-yellow"), token("--background"))).toBeGreaterThanOrEqual(4.5);
  });

  it("keep the muted text, the green and the cyan readable on the dark panel", () => {
    const panel = css.indexOf(".panel {");
    const bg = token("--background", panel);
    expect(contrast(token("--muted-foreground", panel), bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("--cell-visible", panel), bg)).toBeGreaterThanOrEqual(3);
    expect(contrast(token("--cell-hidden", panel), bg)).toBeGreaterThanOrEqual(3);
    expect(contrast(token("--cell-none", panel), bg)).toBeGreaterThanOrEqual(3);
    expect(contrast(token("--primary", panel), bg)).toBeGreaterThanOrEqual(4.5);
  });
});
