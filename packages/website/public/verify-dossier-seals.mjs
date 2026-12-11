#!/usr/bin/env node
// verify-dossier-seals.mjs: checks the public list of sealed dossiers from its text alone. No installs, no network, no files except the ones you name.
// Source and licence: https://github.com/holistis/tokenizen (MIT), made by tokenizen.nl.
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Abdellah Ouadoudi. The full licence text is the LICENSE file in the repository above.
//
//   node verify-dossier-seals.mjs dossier-seals.jsonl                          is the whole list intact?
//   node verify-dossier-seals.mjs dossier-seals.jsonl <dossier file> <salt>    was THIS dossier sealed in it, and when was the line written?
//
// Every line holds the hash of the line before it. Change, remove or reorder an old line and every hash after it stops matching; this file says
// which line is the first that does not. It is the same check as `verifySealChain` in packages/self-check-server/src/dossier-seals.ts, and a test
// makes sure the two always agree.
//
// A line holds a commitment: the SHA-256 of "tokenizen-dossier-seal/1\n", the 32 bytes of a secret salt and the dossier. When a dossier is
// published, its salt is published with it; the second command recomputes the commitment from the two and looks for it in the list.
//
// What it does NOT prove: that the list was written at the time it says (a chain can be rebuilt from the start; the timestamp of its head is what
// dates it, see `ots verify`), that the report was filed or with whom, that it is right, or anything about a report that was sealed before the
// list existed.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const LOG_VERSION = 1;
const GENESIS = "0".repeat(64);
const HEX64 = /^[0-9a-f]{64}$/;
const DOMAIN = "tokenizen-dossier-seal/1\n";
const MEMBERS = ["commitment", "hash", "prev", "sealedAt", "seq", "v"].join(",");

/** JSON with sorted keys and no spaces: the same value always gives the same bytes. Undefined members are left out. */
export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v === undefined ? null : v)).join(",")}]`;
  const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}`;
}

export const sha256 = (text) => createHash("sha256").update(text).digest("hex");

/** The commitment of a dossier (bytes or text) and its salt (64 hex characters). */
export function commitmentOf(salt, dossier) {
  if (typeof salt !== "string" || !HEX64.test(salt)) throw new Error("the salt must be 64 hex characters (32 random bytes)");
  return createHash("sha256").update(DOMAIN).update(Buffer.from(salt, "hex")).update(typeof dossier === "string" ? Buffer.from(dossier, "utf8") : Buffer.from(dossier)).digest("hex");
}

/** Checks a whole list from its text. The first problem stops the check and says on which line. */
export function verifySealChain(text) {
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  let head = null;
  const seen = new Set();
  for (let i = 0; i < lines.length; i++) {
    const line = i + 1;
    const fail = (reason) => ({ ok: false, entries: i, head, error: { line, reason } });
    let entry;
    try {
      entry = JSON.parse(lines[i] ?? "");
    } catch {
      return fail("not valid JSON (a line that was only partly written?)");
    }
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) return fail("not an object");
    if (Object.keys(entry).sort().join(",") !== MEMBERS) return fail("the line has members it should not have, or lacks some");
    if (entry.v !== LOG_VERSION) return fail(`unknown version ${String(entry.v)}`);
    if (entry.seq !== i + 1) return fail(`line number in the chain is ${String(entry.seq)}, expected ${i + 1} (a line was removed, added or moved)`);
    if (typeof entry.commitment !== "string" || !HEX64.test(entry.commitment)) return fail("the commitment is missing or malformed");
    if (typeof entry.sealedAt !== "string" || Number.isNaN(Date.parse(entry.sealedAt)) || new Date(entry.sealedAt).toISOString() !== entry.sealedAt) {
      return fail("the time the line was written is missing or not written the way this list writes it");
    }
    if (head && Date.parse(entry.sealedAt) < Date.parse(head.sealedAt)) return fail("time goes backwards");
    if (seen.has(entry.commitment)) return fail("this commitment is in the list twice");
    seen.add(entry.commitment);
    if (entry.prev !== (head ? head.hash : GENESIS)) return fail("does not follow the line before it");
    if (typeof entry.hash !== "string" || !HEX64.test(entry.hash)) return fail("hash is missing or malformed");
    const { hash, ...body } = entry;
    if (sha256(canonicalJson(body)) !== hash) return fail("the line was changed after it was written (its hash no longer matches)");
    head = { seq: entry.seq, hash, sealedAt: entry.sealedAt };
  }
  return { ok: true, entries: lines.length, head };
}

/** The line a published dossier belongs to, or null. A broken line is skipped: verifySealChain names it. */
export function findSeal(text, salt, dossier) {
  const commitment = commitmentOf(salt, dossier);
  for (const line of text.split("\n")) {
    if (!line) continue;
    try {
      const entry = JSON.parse(line);
      if (entry.commitment === commitment) return entry;
    } catch {
      /* skipped */
    }
  }
  return null;
}

function main() {
  const [file, dossierFile, salt] = process.argv.slice(2);
  if (!file || (dossierFile && !salt)) {
    console.error("usage: node verify-dossier-seals.mjs dossier-seals.jsonl [<dossier file> <salt>]");
    process.exit(2);
  }
  const text = readFileSync(file, "utf8");
  const result = verifySealChain(text);
  if (!result.ok) {
    console.log(`NOT OK at line ${result.error.line}: ${result.error.reason} (${result.entries} lines before it were fine)`);
    process.exit(1);
  }
  console.log(`ok: ${result.entries} lines, head ${result.head ? `${result.head.seq} ${result.head.hash}` : "none (empty list)"}`);
  console.log("This shows the lines belong together and were not changed. When they were written is shown by the timestamp of the head.");
  if (dossierFile) {
    let entry;
    try {
      entry = findSeal(text, salt, readFileSync(dossierFile));
    } catch (e) {
      console.log(`YOUR DOSSIER: ${e instanceof Error ? e.message : e}`);
      process.exit(2);
    }
    if (!entry) {
      console.log("YOUR DOSSIER: not sealed in this list (the file or the salt differs from what was sealed).");
      process.exit(1);
    }
    console.log(`YOUR DOSSIER: sealed in line ${entry.seq}, written ${entry.sealedAt}. Until the timestamp of the head is confirmed this time is our own clock.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
