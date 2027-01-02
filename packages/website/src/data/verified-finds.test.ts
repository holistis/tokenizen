import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CARD_LAYOUT } from "@/components/ui/finding-coin";
import { VERIFIED_FINDS } from "@/data/verified-finds";

// A count like stars changes by itself and goes stale unnoticed: the autoharness coin said 10,442 stars while GitHub said 8,102.
const GOES_STALE = /\bstars?\b|\bsterren\b|\bdownloads?\b/i;

const css = readFileSync(join(__dirname, "../index.css"), "utf8");
const cardRule = new RegExp(`@media ${CARD_LAYOUT.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{\\s*\\.coin-more`);

describe("the coin facts", () => {
  it("name no count that goes stale on its own, in either language", () => {
    for (const f of VERIFIED_FINDS) for (const fact of [...f.facts.en, ...f.facts.nl]) expect(fact, f.id).not.toMatch(GOES_STALE);
    // the check can fail
    expect("95,828 stars").toMatch(GOES_STALE);
    expect("meer dan 10.000 sterren").toMatch(GOES_STALE);
  });

  it("say as many things in Dutch as in English", () => {
    for (const f of VERIFIED_FINDS) expect(f.facts.nl.length, f.id).toBe(f.facts.en.length);
  });

  it("become cards under the same condition in the stylesheet and in the component", () => {
    expect(css).toMatch(cardRule);
    expect(css.replace("(pointer: coarse) {\n  .coin-more", "(pointer: fine) {\n  .coin-more").replace("(pointer: coarse) {\r\n  .coin-more", "(pointer: fine) {\r\n  .coin-more")).not.toMatch(cardRule);
  });
});
