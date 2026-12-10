import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BUSINESS_LINE } from "@/components/footer";
import { HomePage, legacyAnchorTarget } from "@/components/home/home-page";
import { chainHashes, DEMO_LINES, firstBreak } from "@/components/matrix/chain-demo";
import { gridCells, visibleShare } from "@/components/matrix/measure-grid";
import { SCAN_FOUND, SCAN_KNOWN } from "@/components/matrix/miss-strip";
import { repoFromHash } from "@/components/pages/cra-check-page";
import { AboutPage, ChecksPage, ConsultancyPage, ScanPage, SecurityPage, ToolsPage } from "@/components/pages/offer-pages";
import { BENCHMARK_REPOSITORIES, BENCHMARK_SIGNALS } from "@/data/cra-benchmark";
import { findPostByPath } from "@/data/blog-posts";
import { ADVISORY_URL, CINEMA, CONTACT_EMAIL, HOME, OFFERS } from "@/data/home-copy";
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

describe("the homepage", () => {
  it.each(["en", "nl"] as const)("renders in %s with one h1, the seven offers and the reliability section", (locale) => {
    const html = page(locale, <HomePage />);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/id="aanbod-/g)).toHaveLength(7);
    expect(html).toContain(HOME[locale].hero.h1a);
    expect(html).toContain(ADVISORY_URL);
    for (const pillar of CINEMA[locale].pillars) {
      expect(html, pillar.id).toContain(pillar.title);
      for (const point of pillar.points) expect(html, point).toContain(point.replace(/'/g, "&#x27;"));
      if (pillar.source) {
        expect(html, pillar.id).toContain(`href="${pillar.source.href}"`);
        expect(html, pillar.id).toContain(pillar.source.label);
        expect(findPostByPath(pillar.source.href.replace(/^\/nl/, "")), pillar.source.href).toBeDefined();
      }
    }
    expect(CINEMA[locale].pillars.filter((p) => p.source).length, "the reliability pillar links the ERC-3643 note").toBe(1);
    expect(html).not.toContain('action="/en/cra-check"');
    expect(html).not.toMatch(LONG_DASH);
  });

  // The visitor asked for: reliability, technique, what is unique, mission and vision, all on the homepage, each with its own picture.
  it("shows the pillars, security, mission and vision in order, between the offers and the conversation", () => {
    const html = page("en", <HomePage />);
    const at = ["top", "aanbod", "bewijs", "betrouwbaarheid", "beveiliging", "missie", "nagaan", "onbekend", "praat"].map((id) => html.indexOf(`id="${id}"`));
    expect(at.every((i) => i > -1)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(html).toContain(CINEMA.en.mission.mission.title);
    expect(html).toContain(CINEMA.en.mission.vision.title);
  });

  // The block that replaced the conversation card. The words below are typed by hand on purpose: they must not be read back from the copy file.
  const WORK_WITH_US = [
    {
      locale: "en" as const,
      title: "Work with us",
      button: "Contact us",
      reply: "We reply within two working days with a scoped proposal and a fixed price.",
      steps: ["Receipt check.", "Failure review.", "Repository check.", "Implementation check."],
    },
    {
      locale: "nl" as const,
      title: "Werk met ons",
      button: "Neem contact op",
      reply: "Binnen twee werkdagen krijg je een afgebakend voorstel met een vaste prijs.",
      steps: ["Bonnetjescontrole.", "Foutenonderzoek.", "Repositorycontrole.", "Implementatiecontrole."],
    },
  ];

  it.each(WORK_WITH_US)("replaces the conversation card with the work-with-us block in $locale", ({ locale, title, button, reply, steps }) => {
    const html = page(locale, <HomePage />);
    for (const text of [title, button, reply, ...steps]) expect(html, text).toContain(text);
    expect(html).toContain(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(title)}`);
    expect(html.match(/id="aanbod-talk"/g)).toHaveLength(1);
    // The old card's price line is gone; the Security research card keeps its own sentence.
    expect(html.match(/No fixed offer yet|Nog geen vast aanbod/g)).toHaveLength(1);
    // No price in the block. The three pages that others wrote about our work carry numbers of their own (cases, pull requests, a date), so for
    // them only the words for money are barred; every other part of the block stays free of any digit.
    const { others, othersLead, othersOpen, othersNote, ...ownText } = CINEMA[locale].workWithUs;
    expect(JSON.stringify(ownText)).not.toMatch(/\d|€|\beuro\b|dollar/i);
    expect(JSON.stringify([others, othersLead, othersOpen, othersNote])).not.toMatch(/€|\beuro\b|dollar|\bprice\b|\bprijs\b/i);
    expect(others).toHaveLength(3);
    expect(CINEMA[locale].workWithUs.steps).toHaveLength(4);
  });

  // The proof matrix replaced the five tiles of the hero. The words below are typed by hand: they must not be read back from the data file.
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
    },
  ];

  afterEach(() => vi.useRealTimers());

  it.each(MATRIX)("shows the proof matrix as a table with a caption, headers, seven rows and a check link in $locale", (m) => {
    const html = page(m.locale, <HomePage />);
    const text = readableText(html);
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

  it("puts the proof matrix between the seven offers and the reliability section, and keeps the five tiles out of the hero", () => {
    for (const locale of ["en", "nl"] as const) {
      const html = page(locale, <HomePage />);
      expect(html.indexOf('id="aanbod-talk"'), locale).toBeLessThan(html.indexOf('id="bewijs"'));
      expect(html.indexOf('id="bewijs"'), locale).toBeLessThan(html.indexOf('id="betrouwbaarheid"'));
      expect(html, locale).not.toContain("chip-glass");
      expect("chips" in HOME[locale].hero, locale).toBe(false);
    }
  });

  it.each(MATRIX)("says which rows are older than their limit, and only those, in $locale", (m) => {
    // 20 December 2026: the sample (15 Oct) is 66 days old and the second checker (17 Oct) 64; the others are 48 to 58.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T09:00:00Z"));
    const html = page(m.locale, <HomePage />);
    expect(html.match(new RegExp(m.stale, "g"))).toHaveLength(2);
    expect(html).toContain(m.locale === "en" ? "(66 days ago)" : "(66 dagen geleden)");
    expect(html).toContain(m.locale === "en" ? "(48 days ago)" : "(48 dagen geleden)");
    // Today, nothing is old yet.
    vi.setSystemTime(new Date("2026-11-18T09:00:00Z"));
    expect(page(m.locale, <HomePage />)).not.toContain(m.stale);
    expect(page(m.locale, <HomePage />)).toContain(m.locale === "en" ? "(21 days ago)" : "(21 dagen geleden)");
  });

  // Who we are belongs on the About page. The homepage does not name the owners and shows no portrait.
  it("does not name the two owners or show their portraits", () => {
    for (const locale of ["en", "nl"] as const) {
      const html = page(locale, <HomePage />);
      expect(html, locale).not.toContain("Ouadoudi");
      expect(html, locale).not.toContain("Abdellah");
      expect(html, locale).not.toContain("Ahmed");
      expect(html, locale).not.toContain("twee broers");
      expect(html, locale).not.toContain("two brothers");
    }
    expect(page("en", <AboutPage />)).toContain("Ouadoudi");
  });

  it("uses only the pictures that exist, with a size, an empty alt, and the first one loaded at once", () => {
    const html = page("en", <HomePage />);
    const imgs = html.match(/<img [^>]*>/g) ?? [];
    expect(imgs.length).toBeGreaterThanOrEqual(6);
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
    for (const slug of ["checks", "security", "scan", "tools", "consultancy", "about"]) {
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
    ["home", HomePage, ["Wat wij doen.", "Betrouwbaarheid", "Missie en visie"], ["What we do.", "Reliability", "Mission and vision"]],
    ["checks", ChecksPage, ["De drie checks", "Wat we maten", "Wat ze niet zijn"], ["The three checks", "What we measured", "What they are not"]],
    ["security", SecurityPage, ["Wat we doen", "Het hele dossier", "Schrijf ons"], ["What we do", "The whole record", "Write to us"]],
    ["scan", ScanPage, ["Wat je krijgt", "Zo ga je het na", "Open het scorebord"], ["What you get", "How you check it", "Open the scoreboard"]],
    ["tools", ToolsPage, ["Het gereedschap", "Op npm", "Geen score, geen oordeel"], ["The tools", "On npm", "No score, no verdict"]],
    ["consultancy", ConsultancyPage, ["Praat met Ahmed", "Schrijf Ahmed", "Zo ga je het na"], ["Talk to Ahmed", "Write to Ahmed", "How you check it"]],
    ["about", AboutPage, ["Twee broers, één bedrijf", "Techniek en metingen", "Voorwaarden"], ["Two brothers, one company", "Technology and measurements", "Terms:"]],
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
