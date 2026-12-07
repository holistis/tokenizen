#!/usr/bin/env node
// openssf-badge-check: the footer of tokenizen.nl shows the OpenSSF Best Practices logo next to the words "Badge level for project Tokenizen (17511) is passing".
// This check reads the official project page and goes red when those words would no longer be true: the level is not passing any more, or the
// page belongs to another repository. Read only: one GET request to www.bestpractices.dev, nothing is sent, no token.
//
// Three outcomes: groen (read and right), rood (read and wrong), onbekend (could not be read; never counted as green).
//
//   node scripts/openssf-badge-check.mjs        exit 0 when nothing is red, 1 when something is red

import { fileURLToPath } from "node:url";

export const GROEN = "groen";
export const ROOD = "rood";
export const ONBEKEND = "onbekend";

export const PROJECT_JSON = "https://www.bestpractices.dev/en/projects/17511.json";
export const REPO_URL = "https://github.com/holistis/tokenizen";

const uitslag = (id, stand, reden = "") => ({ id, stand, reden });

/** Judges the answer of the official project page. `ant` is { status, tekst } or { fout }. */
export function oordeelProject(ant) {
  if (!ant || ant.fout) return uitslag("project", ONBEKEND, "niet te lezen");
  if (ant.status === 404) return uitslag("project", ROOD, "het project bestaat niet meer");
  if (ant.status !== 200) return uitslag("project", ONBEKEND, `status ${ant.status}`);
  let j;
  try {
    j = JSON.parse(ant.tekst);
  } catch {
    return uitslag("project", ROOD, "geen leesbaar antwoord");
  }
  if (j?.repo_url !== REPO_URL) return uitslag("project", ROOD, `de pagina hoort bij ${j?.repo_url ?? "niets"}, niet bij ${REPO_URL}`);
  if (j?.badge_level !== "passing") return uitslag("project", ROOD, `het niveau is ${j?.badge_level ?? "onbekend"}, niet passing`);
  return uitslag("project", GROEN);
}

export async function haal(url, { fetcher = fetch } = {}) {
  try {
    const res = await fetcher(url, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "tokenizen-openssf-badge-check (read only)" } });
    return { status: res.status, tekst: await res.text() };
  } catch (e) {
    return { fout: e instanceof Error ? e.message : String(e) };
  }
}

export async function pruef(deps = {}) {
  const lees = deps.haal ?? haal;
  return [oordeelProject(await lees(PROJECT_JSON))];
}

async function main() {
  const uit = await pruef();
  for (const u of uit) console.log(`${u.stand.toUpperCase()}  ${u.id}${u.reden ? `  ${u.reden}` : ""}`);
  process.exit(uit.some((u) => u.stand === ROOD) ? 1 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
