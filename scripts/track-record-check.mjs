#!/usr/bin/env node
// track-record-check: re-reads every claim on the track record page from GitHub itself. Read only, GET requests to api.github.com.
// Each entry in packages/website/src/data/track-record.json lists the public places that back it: a comment, a pull request, a file or a commit,
// the account that wrote it, and a phrase that has to be in it. Every quote on the page must be found word for word in the comment or file it links to.
// Three outcomes per check: groen (read and right), rood (read and wrong), onbekend (could not be read; never counted as green).
//
//   node scripts/track-record-check.mjs        exit 0 when nothing is red, 1 when something is red, 2 when the data cannot be read
//
// A token (GITHUB_TOKEN or GH_TOKEN) is used when present, only to raise the rate limit, and is sent to api.github.com only.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const GROEN = "groen";
export const ROOD = "rood";
export const ONBEKEND = "onbekend";

const flat = (s) => String(s ?? "").replace(/[*_`]/g, "").replace(/\s+/g, " ").toLowerCase();

/** The things to read: the evidence lines and one line per quote. */
export function controles(data) {
  const lijst = [];
  for (const r of data.readings ?? []) {
    for (const e of r.evidence ?? []) lijst.push({ id: r.id, ...e });
    for (const q of r.quotes ?? []) lijst.push({ id: r.id, api: q.api, login: q.by, contains: q.text, raw: q.raw === true, field: q.field, quote: true });
  }
  for (const o of data.others ?? []) if (o.quote) lijst.push({ id: o.id, api: o.quote.api, login: o.quote.by, contains: o.quote.text, raw: o.quote.raw === true, field: o.quote.field, quote: true });
  for (const m of data.mistakes ?? []) for (const e of m.evidence ?? []) lijst.push({ id: m.id, ...e });
  return lijst;
}

/** Judges one answer from GitHub. `ant` is { status, tekst } or { fout }. A raw file has no author to compare. */
export function oordeel(controle, ant) {
  const basis = { id: controle.id, api: controle.api };
  if (!ant || ant.fout) return { ...basis, stand: ONBEKEND, reden: "niet te lezen" };
  if (ant.status === 404) return { ...basis, stand: ROOD, reden: "bestaat niet meer" };
  if (ant.status !== 200) return { ...basis, stand: ONBEKEND, reden: `status ${ant.status}` };
  let tekst = ant.tekst;
  if (!controle.raw) {
    let j;
    try {
      j = JSON.parse(ant.tekst);
    } catch {
      return { ...basis, stand: ROOD, reden: "geen leesbaar antwoord" };
    }
    if (controle.login) {
      const schrijver = j.user?.login ?? j.author?.login ?? "";
      if (schrijver.toLowerCase() !== controle.login.toLowerCase()) return { ...basis, stand: ROOD, reden: `geschreven door ${schrijver || "iemand anders"}, niet door ${controle.login}` };
    }
    const veld = controle.field ?? "body";
    tekst = veld.split(".").reduce((x, k) => (x == null ? x : x[k]), j);
  }
  if (typeof tekst !== "string" || !flat(tekst).includes(flat(controle.contains))) return { ...basis, stand: ROOD, reden: `de woorden staan er niet: ${controle.contains.slice(0, 50)}` };
  return { ...basis, stand: GROEN, reden: "" };
}

export async function haal(controle, { fetcher = fetch, token = "" } = {}) {
  const url = `https://api.github.com/${controle.api}`;
  try {
    const res = await fetcher(url, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "tokenizen-track-record-check (read only)", accept: controle.raw ? "application/vnd.github.raw" : "application/vnd.github+json", ...(token ? { authorization: `Bearer ${token}` } : {}) } });
    return { status: res.status, tekst: await res.text() };
  } catch (e) {
    return { fout: e instanceof Error ? e.message : String(e) };
  }
}

export async function pruef(data, deps = {}) {
  const uit = [];
  for (const c of controles(data)) uit.push(oordeel(c, await (deps.haal ?? ((x) => haal(x, { token: process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN ?? "" })))(c)));
  return uit;
}

async function main() {
  let data;
  try {
    data = JSON.parse(readFileSync(fileURLToPath(new URL("../packages/website/src/data/track-record.json", import.meta.url)), "utf8"));
  } catch {
    console.error("STOP: track-record.json is not readable.");
    process.exit(2);
  }
  const uit = await pruef(data);
  for (const x of uit) console.log(`${x.stand.toUpperCase().padEnd(9)} ${x.id}  ${x.api}${x.reden ? `  (${x.reden})` : ""}`);
  const rood = uit.filter((x) => x.stand === ROOD);
  const onbekend = uit.filter((x) => x.stand === ONBEKEND);
  console.log(`\n${uit.length} checks: ${uit.length - rood.length - onbekend.length} green, ${rood.length} red, ${onbekend.length} unknown`);
  if (rood.length) process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
