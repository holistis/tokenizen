// A public list of sealed dossiers: for a security report that is still under embargo it shows that we had it on a date, and shows nothing of it.
//
// A line holds one commitment: the SHA-256 of a secret random salt and the dossier. Nothing else about the report is in the list: not the program,
// the title, the receiver, the severity, or the day we filed it. While the report is under embargo nobody can learn anything from a line. Without
// the salt nobody can guess the dossier from it either: a short or predictable text would be easy to guess against a plain hash, which is why the
// salt is there. When the fix is out we publish the dossier and the salt; anyone recomputes the commitment, finds the line and sees when the line
// was written.
//
// WHAT A LINE PROVES: a dossier with exactly this commitment existed no later than the moment the head of the chain was timestamped outside our
// control (OpenTimestamps, see bench/dossier-seals.mjs). The time in the line (`sealedAt`) is our own clock until that timestamp is confirmed.
// WHAT IT DOES NOT PROVE: that the report was filed, when, or with whom; that it is right; that it is the only report we have; or anything about a
// report that was sealed before this list existed (it has no line, and a timestamp cannot be made backwards). Until a timestamp is confirmed,
// nothing here may be called "anchored".
//
// WHICH REPORTS MAY BE ON THE LIST is not decided here but by the rules of the party we report to: some platforms forbid saying anything about a
// report, its existence included, without written permission. The files side (src/dossier-seals-files.ts) therefore refuses to seal without a
// stated basis, and the list holds nothing that could name the receiver.
//
// Pure functions only: no clock, no network, no files, no randomness. The caller passes the time, the salt and writes the text.

import { createHash } from "node:crypto";

import { GENESIS, canonicalJson } from "./cra-log.js";

export const SEAL_LOG_VERSION = 1;
export { GENESIS };

/** Put in front of the salt and the dossier, so a commitment made for this list cannot be mistaken for a hash made for anything else. */
export const SEAL_DOMAIN = "tokenizen-dossier-seal/1\n";

const HEX64 = /^[0-9a-f]{64}$/;
/** The only members a line may have. A line with anything more (a title, a program, a note) does not verify. */
const MEMBERS = ["commitment", "hash", "prev", "sealedAt", "seq", "v"] as const;

export interface SealEntry {
  v: number;
  seq: number;
  /** SHA-256 (hex) of SEAL_DOMAIN, the 32 salt bytes and the dossier. */
  commitment: string;
  /** When we wrote this line. */
  sealedAt: string;
  prev: string;
  hash: string;
}

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

/** A salt is 32 random bytes written as 64 hex characters. */
export const isSalt = (value: unknown): value is string => typeof value === "string" && HEX64.test(value);

export const isCommitment = (value: unknown): value is string => typeof value === "string" && HEX64.test(value);

/** The commitment of a dossier. Throws for a salt that is not 32 bytes: a short salt would defeat what it is for. */
export function commitmentOf(salt: string, dossier: Uint8Array | string): string {
  if (!isSalt(salt)) throw new Error("the salt must be 64 hex characters (32 random bytes)");
  const bytes = typeof dossier === "string" ? Buffer.from(dossier, "utf8") : Buffer.from(dossier);
  return createHash("sha256").update(SEAL_DOMAIN).update(Buffer.from(salt, "hex")).update(bytes).digest("hex");
}

export function sealEntryHash(entry: Omit<SealEntry, "hash">): string {
  return sha256(canonicalJson(entry));
}

export interface SealHead {
  seq: number;
  hash: string;
  sealedAt: string;
}

export interface SealCheck {
  ok: boolean;
  /** Lines that were fine before the first problem. */
  entries: number;
  head: SealHead | null;
  error?: { line: number; reason: string };
}

/** Checks a whole list from its text. The first problem stops the check and says on which line. */
export function verifySealChain(text: string): SealCheck {
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  let head: SealHead | null = null;
  const seen = new Set<string>();
  for (let i = 0; i < lines.length; i++) {
    const line = i + 1;
    const fail = (reason: string): SealCheck => ({ ok: false, entries: i, head, error: { line, reason } });
    let entry: SealEntry;
    try {
      entry = JSON.parse(lines[i] ?? "") as SealEntry;
    } catch {
      return fail("not valid JSON (a line that was only partly written?)");
    }
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) return fail("not an object");
    if (Object.keys(entry).sort().join(",") !== MEMBERS.join(",")) return fail("the line has members it should not have, or lacks some");
    if (entry.v !== SEAL_LOG_VERSION) return fail(`unknown version ${String(entry.v)}`);
    if (entry.seq !== i + 1) return fail(`line number in the chain is ${String(entry.seq)}, expected ${i + 1} (a line was removed, added or moved)`);
    if (!isCommitment(entry.commitment)) return fail("the commitment is missing or malformed");
    if (typeof entry.sealedAt !== "string" || Number.isNaN(Date.parse(entry.sealedAt)) || new Date(entry.sealedAt).toISOString() !== entry.sealedAt) {
      return fail("the time the line was written is missing or not written the way this list writes it");
    }
    if (head && Date.parse(entry.sealedAt) < Date.parse(head.sealedAt)) return fail("time goes backwards");
    if (seen.has(entry.commitment)) return fail("this commitment is in the list twice");
    seen.add(entry.commitment);
    if (entry.prev !== (head ? head.hash : GENESIS)) return fail("does not follow the line before it");
    if (typeof entry.hash !== "string" || !HEX64.test(entry.hash)) return fail("hash is missing or malformed");
    const { hash, ...body } = entry;
    if (sealEntryHash(body) !== hash) return fail("the line was changed after it was written (its hash no longer matches)");
    head = { seq: entry.seq, hash, sealedAt: entry.sealedAt };
  }
  return { ok: true, entries: lines.length, head };
}

/**
 * Adds commitments that are not in the list yet, in the order given, each stamped with `sealedAt`. A list that does not verify is never
 * extended: writing a new line behind a broken one would make the break look like history. A commitment that is in the list already is counted
 * and not written again.
 */
export function appendSeals(text: string, commitments: string[], sealedAt: string): { text: string; added: SealEntry[]; alreadySealed: number } {
  const check = verifySealChain(text);
  if (!check.ok) throw new Error(`the list does not verify (line ${check.error?.line}: ${check.error?.reason}); not extending it`);
  if (Number.isNaN(Date.parse(sealedAt))) throw new Error("sealedAt is not a time");
  if (check.head && Date.parse(sealedAt) < Date.parse(check.head.sealedAt)) throw new Error("sealedAt is older than the last line of the list");
  for (const c of commitments) if (!isCommitment(c)) throw new Error("a commitment is not 64 hex characters");

  const known = new Set(text.split("\n").filter(Boolean).map((l) => (JSON.parse(l) as SealEntry).commitment));
  const inThisBatch = new Set<string>();
  let head = check.head;
  let out = text === "" || text.endsWith("\n") ? text : `${text}\n`;
  const added: SealEntry[] = [];
  let alreadySealed = 0;
  for (const commitment of commitments) {
    if (known.has(commitment)) {
      alreadySealed++;
      continue;
    }
    // The same commitment twice in one call is one line, and not "already sealed": it was not in the list before this call.
    if (inThisBatch.has(commitment)) continue;
    inThisBatch.add(commitment);
    const body: Omit<SealEntry, "hash"> = {
      v: SEAL_LOG_VERSION,
      seq: head ? head.seq + 1 : 1,
      commitment,
      sealedAt: new Date(sealedAt).toISOString(),
      prev: head ? head.hash : GENESIS,
    };
    const entry: SealEntry = { ...body, hash: sealEntryHash(body) };
    out += `${JSON.stringify(entry)}\n`;
    added.push(entry);
    head = { seq: entry.seq, hash: entry.hash, sealedAt: entry.sealedAt };
  }
  return { text: out, added, alreadySealed };
}

/** The line a published dossier belongs to: recompute the commitment from the salt and the dossier and look for it. Null when there is none. */
export function findSeal(text: string, salt: string, dossier: Uint8Array | string): SealEntry | null {
  const commitment = commitmentOf(salt, dossier);
  for (const line of text.split("\n")) {
    if (!line) continue;
    try {
      const entry = JSON.parse(line) as SealEntry;
      if (entry.commitment === commitment) return entry;
    } catch {
      /* a broken line is for verifySealChain to name; looking for a commitment skips it */
    }
  }
  return null;
}

/** The file that gets the timestamp: one line with the head of the chain. */
export function sealHeadFile(head: SealHead | null): string {
  if (!head) throw new Error("an empty list has no head to timestamp");
  return `dossier-seals ${head.seq} ${head.hash}\n`;
}
