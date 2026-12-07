#!/usr/bin/env node
// openssf-badge-check: the footer of tokenizen.nl shows the OpenSSF Best Practices badge from a copy kept on our own host. This check reads the
// official project page and the official badge and goes red when the copy would say something the official badge no longer says.
// Read only: two GET requests to www.bestpractices.dev, nothing is sent, no token.
//
// Three outcomes per check: groen (read and right), rood (read and wrong), onbekend (could not be read; never counted as green).
//
//   node scripts/openssf-badge-check.mjs        exit 0 when nothing is red, 1 when something is red, 2 when the local copy cannot be read

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const GROEN = "groen";
export const ROOD = "rood";
export const ONBEKEND = "onbekend";

export const PROJECT_JSON = "https://www.bestpractices.dev/en/projects/17511.json";
export const BADGE_URL = "https://www.bestpractices.dev/projects/17511/badge";
export const REPO_URL = "https://github.com/holistis/tokenizen";
export const LABEL = "openssf best practices: passing";
export const LOCAL_COPY = "packages/website/public/badges/openssf-best-practices-passing.svg";

const uitslag = (id, stand, reden = "") => ({ id, stand, reden });

/** The label a badge says about itself (its aria-label), or "" when it has none. */
export function labelVan(svg) {
  return /<svg\b[^>]*\baria-label="([^"]*)"/i.exec(String(svg ?? ""))?.[1]?.trim().toLowerCase() ?? "";
}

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

/** Judges the official badge image against our copy: both must say the same words, and those must be the words the footer promises. */
export function oordeelPlaatje(live, lokaal) {
  if (!live || live.fout) return uitslag("plaatje", ONBEKEND, "niet te lezen");
  if (live.status !== 200) return uitslag("plaatje", ONBEKEND, `status ${live.status}`);
  const officieel = labelVan(live.tekst);
  const eigen = labelVan(lokaal);
  if (officieel !== LABEL) return uitslag("plaatje", ROOD, `het officiele plaatje zegt "${officieel || "niets"}"`);
  if (eigen !== LABEL) return uitslag("plaatje", ROOD, `onze kopie zegt "${eigen || "niets"}"`);
  return uitslag("plaatje", GROEN);
}

export async function haal(url, { fetcher = fetch } = {}) {
  try {
    const res = await fetcher(url, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "tokenizen-openssf-badge-check (read only)" } });
    return { status: res.status, tekst: await res.text() };
  } catch (e) {
    return { fout: e instanceof Error ? e.message : String(e) };
  }
}

export async function pruef(lokaal, deps = {}) {
  const lees = deps.haal ?? haal;
  return [oordeelProject(await lees(PROJECT_JSON)), oordeelPlaatje(await lees(BADGE_URL), lokaal)];
}

async function main() {
  let lokaal;
  try {
    lokaal = readFileSync(fileURLToPath(new URL(`../${LOCAL_COPY}`, import.meta.url)), "utf8");
  } catch {
    console.error("STOP: the local badge copy is not readable.");
    process.exit(2);
  }
  const uit = await pruef(lokaal);
  for (const u of uit) console.log(`${u.stand.toUpperCase()}  ${u.id}${u.reden ? `  ${u.reden}` : ""}`);
  process.exit(uit.some((u) => u.stand === ROOD) ? 1 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
