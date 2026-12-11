// The rules that keep the site usable on a phone. A phone is where most first visits happen, and each of these was measured as a fault
// on the live site (see the notes in index.css): input fields under 16 px make iOS Safari zoom the whole page, buttons under 44 px are
// missed by a thumb, and text under 12 px cannot be read. Every check below is also run against a copy of the stylesheet or the source
// with the rule planted away, and must fail there: a check that cannot fail would say nothing.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import header from "../components/header.tsx?raw";

// Read from disk: vitest hands an empty string for a stylesheet imported with ?raw.
const css = readFileSync(join(__dirname, "../index.css"), "utf8");

const sources = import.meta.glob("../**/*.tsx", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

// The text of the first block that starts with `opener` (for example "@media (max-width: 767px) {"), braces balanced.
function block(text: string, opener: string, from = 0): string | null {
  const start = text.indexOf(opener, from);
  if (start < 0) return null;
  let depth = 0;
  for (let i = start + opener.length - 1; i < text.length; i++) {
    if (text[i] === "{") depth++;
    if (text[i] === "}" && --depth === 0) return text.slice(start, i + 1);
  }
  return null;
}

// Every block with this opener, because the stylesheet has several @media blocks for the same width.
function blocks(text: string, opener: string): string[] {
  const found: string[] = [];
  let at = 0;
  for (;;) {
    const b = block(text, opener, at);
    if (!b) return found;
    found.push(b);
    at = text.indexOf(opener, at) + opener.length;
  }
}

// The opener of the block for every touch screen: a phone, or any device where you point with a finger (an iPad held upright is 768 px wide).
const TOUCH = "@media (max-width: 767px), (pointer: coarse) {";

function inputsAre16px(text: string): boolean {
  return blocks(text, TOUCH).some((b) => /textarea,\s*select\s*{\s*font-size:\s*16px/.test(b));
}

function thumbSizedByDefault(text: string): boolean {
  const base = /\.seg-h\s*{\s*height:\s*2\.75rem;\s*min-width:\s*2\.75rem;?\s*}\s*\.seg-sq\s*{\s*width:\s*2\.75rem;\s*height:\s*2\.75rem;?\s*}/.test(text);
  // Only a desktop with a mouse (fine pointer, wide screen) may make them small again.
  const shrink = block(text, "@media (min-width: 640px) and (pointer: fine) {");
  return base && shrink !== null && /1\.75rem/.test(shrink);
}

function standaloneLinksAreThumbSized(text: string): boolean {
  const b = block(text, "@media (pointer: coarse) {");
  return b !== null && /main a:where\(\.inline-flex, \.flex, \.block, \.inline-block\)/.test(b) && /min-height:\s*2\.75rem/.test(b);
}

function smallLabelsAre12px(text: string): boolean {
  return blocks(text, TOUCH).some((b) => /\.proof-flag,\s*\.coin-featured-label,\s*\.coin-face--back\s*{\s*font-size:\s*0\.75rem/.test(b));
}

// The page edge of the cinema pages is clipped (overflow-x: clip), so whatever sticks out on the right is cut off and cannot be reached:
// the page does not scroll sideways, the text is just gone. Two things made text stick out on a phone, both seen on the live site:
// a wide code block stretched the single grid column of the text blocks to 822 px (the agents page), and a 42 character address without a
// space ran out of its paragraph (a note page). The column may now be narrower than its content, and a long word breaks at the box edge.
function textColumnCanShrink(text: string): boolean {
  const b = block(text, ".cinema-body {");
  return b !== null && /grid-template-columns:\s*minmax\(0,\s*1fr\)/.test(b);
}

function longWordsBreak(text: string): boolean {
  return /body\s*{[^}]*overflow-wrap:\s*break-word/.test(text);
}

function noTextUnder12px(files: Record<string, string>): string[] {
  return Object.entries(files)
    .filter(([name]) => !name.includes(".test."))
    .filter(([, text]) => /text-\[(?:9|10|11)px\]/.test(text))
    .map(([name]) => name);
}

describe("the phone rules of the stylesheet", () => {
  it("make every input field 16 px on a phone, so iOS Safari does not zoom the page", () => {
    expect(inputsAre16px(css)).toBe(true);
    expect(inputsAre16px(css.replace("font-size: 16px;", "font-size: 14px;"))).toBe(false);
    expect(inputsAre16px(css.replace(/textarea,\s*select\s*{/, "select {"))).toBe(false);
  });

  it("make the language and theme buttons thumb-sized, and only a mouse on a wide screen may shrink them", () => {
    expect(thumbSizedByDefault(css)).toBe(true);
    expect(thumbSizedByDefault(css.replace(/\.seg-sq\s*{\s*width:\s*2\.75rem;/, ".seg-sq {\n  width: 1.75rem;"))).toBe(false);
    expect(thumbSizedByDefault(css.replace("(min-width: 640px) and (pointer: fine)", "(min-width: 0px)"))).toBe(false);
  });

  it("make the loose links and buttons of a page at least 44 px high on a touch screen", () => {
    expect(standaloneLinksAreThumbSized(css)).toBe(true);
    expect(standaloneLinksAreThumbSized(css.replace("@media (pointer: coarse) {", "@media (pointer: fine) {"))).toBe(false);
    const coarse = block(css, "@media (pointer: coarse) {") ?? "";
    expect(standaloneLinksAreThumbSized(css.replace(coarse, coarse.replace("min-height: 2.75rem;", "min-height: 1rem;")))).toBe(false);
  });

  it("keep the small labels (muntlabel, proof flag, back of a coin) at 12 px on a phone", () => {
    expect(smallLabelsAre12px(css)).toBe(true);
    expect(smallLabelsAre12px(css.replace(/(\.coin-face--back\s*{\s*font-size:\s*)0\.75rem/, "$10.65rem"))).toBe(false);
  });

  it("drop the blurred glass on a phone, which makes scrolling stutter", () => {
    const phone = blocks(css, "@media (max-width: 767px) {").find((b) => b.includes(".glass,"));
    expect(phone).toBeDefined();
    expect(phone).toMatch(/backdrop-filter:\s*none/);
    expect(phone).toMatch(/\.hero-media\s*{\s*animation:\s*none/);
  });
});

describe("text that must not run off the screen", () => {
  it("lets the column of the text blocks be narrower than a wide code block inside it", () => {
    expect(textColumnCanShrink(css)).toBe(true);
    expect(textColumnCanShrink(css.replace("grid-template-columns: minmax(0, 1fr);", "grid-template-columns: auto;"))).toBe(false);
    expect(textColumnCanShrink(css.replace(".cinema-body {", ".cinema-body-x {"))).toBe(false);
  });

  it("breaks a long word that has no space in it at the edge of its box", () => {
    expect(longWordsBreak(css)).toBe(true);
    expect(longWordsBreak(css.replace("overflow-wrap: break-word;", "overflow-wrap: normal;"))).toBe(false);
    expect(longWordsBreak(css.replace("overflow-wrap: break-word;", ""))).toBe(false);
  });
});

describe("the source", () => {
  it("has no text smaller than 12 px", () => {
    expect(noTextUnder12px(sources)).toEqual([]);
    expect(noTextUnder12px({ "x.tsx": '<p className="font-mono text-[11px]">a</p>' })).toEqual(["x.tsx"]);
    expect(noTextUnder12px({ "x.tsx": '<p className="font-mono text-[10px]">a</p>' })).toEqual(["x.tsx"]);
  });

  it("keeps the theme choice reachable on a phone: in the menu, because the header has no room for it", () => {
    // Once as the small group of the header (from the sm breakpoint) and once as a row of the phone menu (hidden from sm).
    expect(header.match(/<ThemeToggle \/>/g)?.length).toBe(2);
    expect(header).toMatch(/className="hidden sm:block">\s*<ThemeToggle \/>/);
    expect(header).toMatch(/sm:hidden">[\s\S]*?<ThemeToggle \/>/);
    expect(header.replace(/<ThemeToggle \/>/g, "").match(/<ThemeToggle \/>/g)).toBeNull();
  });
});
