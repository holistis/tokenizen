import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import { appendSeals, commitmentOf, findSeal, isSalt, SEAL_DOMAIN, sealHeadFile, verifySealChain } from "./dossier-seals.js";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const SALT = (i: number) => sha(`salt ${i}`);
/** A short, guessable text: exactly the kind that a plain hash would give away and a salt protects. */
const DOSSIER = (i: number) => `dossier ${i}: prompt injection in the issue workflow`;
const commit = (i: number) => commitmentOf(SALT(i), DOSSIER(i));
const T0 = "2026-12-11T10:00:00.000Z";

describe("commitmentOf", () => {
  it("is the SHA-256 of the domain, the 32 salt bytes and the dossier, and nothing else", () => {
    const expected = createHash("sha256").update(SEAL_DOMAIN).update(Buffer.from(SALT(1), "hex")).update(Buffer.from(DOSSIER(1), "utf8")).digest("hex");
    expect(commit(1)).toBe(expected);
    expect(commit(1)).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is the same for the same salt and dossier, text or bytes, and differs when either changes by one character", () => {
    expect(commitmentOf(SALT(1), Buffer.from(DOSSIER(1)))).toBe(commit(1));
    expect(commitmentOf(SALT(2), DOSSIER(1))).not.toBe(commit(1));
    expect(commitmentOf(SALT(1), `${DOSSIER(1)}.`)).not.toBe(commit(1));
    expect(commitmentOf(SALT(1), DOSSIER(1).slice(1))).not.toBe(commit(1));
  });

  it("cannot be guessed from the dossier alone: a plain hash of it, or of the salt and the dossier written one after the other, is not the commitment", () => {
    expect(commit(1)).not.toBe(sha(DOSSIER(1)));
    expect(commit(1)).not.toBe(sha(SALT(1) + DOSSIER(1)));
    expect(commit(1)).not.toBe(createHash("sha256").update(Buffer.from(SALT(1), "hex")).update(DOSSIER(1)).digest("hex"));
  });

  it("refuses a salt that is not 32 bytes of lowercase hex", () => {
    for (const bad of ["", "abc", "g".repeat(64), SALT(1).toUpperCase(), SALT(1).slice(2), `${SALT(1)}00`]) {
      expect(isSalt(bad), bad).toBe(false);
      expect(() => commitmentOf(bad, DOSSIER(1)), bad).toThrow(/64 hex/);
    }
    expect(isSalt(SALT(1))).toBe(true);
  });
});

describe("appendSeals and verifySealChain", () => {
  const build = (n: number) => appendSeals("", Array.from({ length: n }, (_, i) => commit(i + 1)), T0).text;
  const lines = (n: number) => build(n).trimEnd().split("\n");
  const mutate = (i: number, change: (e: Record<string, unknown>) => void) => {
    const copy = lines(4);
    const entry = JSON.parse(copy[i]!) as Record<string, unknown>;
    change(entry);
    copy[i] = JSON.stringify(entry);
    return copy.join("\n") + "\n";
  };

  it("builds a chain that verifies, in the order given", () => {
    const text = appendSeals("", [commit(3), commit(1), commit(2)], T0).text;
    expect(verifySealChain(text)).toMatchObject({ ok: true, entries: 3 });
    const found = text.trimEnd().split("\n").map((l) => (JSON.parse(l) as { commitment: string }).commitment);
    expect(found).toEqual([commit(3), commit(1), commit(2)]);
  });

  it("accepts an empty list and gives no head to timestamp", () => {
    expect(verifySealChain("")).toMatchObject({ ok: true, entries: 0, head: null });
    expect(() => sealHeadFile(null)).toThrow(/empty/);
  });

  it("writes the head as one line", () => {
    const check = verifySealChain(build(2));
    expect(sealHeadFile(check.head)).toBe(`dossier-seals 2 ${check.head!.hash}\n`);
  });

  it("adds only what is new and says what it left out", () => {
    const first = appendSeals("", [commit(1), commit(2)], T0);
    const second = appendSeals(first.text, [commit(1), commit(2), commit(3), commit(3)], "2026-12-11T11:00:00.000Z");
    expect(second.added.map((e) => e.seq)).toEqual([3]);
    expect(second.alreadySealed).toBe(2);
    expect(verifySealChain(second.text)).toMatchObject({ ok: true, entries: 3 });
  });

  it("holds the commitment and nothing else: no dossier, no salt, no program, no title, no basis", () => {
    const text = build(3);
    expect(text).not.toContain(SALT(1));
    expect(text).not.toContain("dossier 1");
    expect(text).not.toMatch(/github|http|program|title|basis|severity|report/i);
    expect(Object.keys(JSON.parse(text.split("\n")[0]!) as object).sort()).toEqual(["commitment", "hash", "prev", "sealedAt", "seq", "v"]);
  });

  it("names the first line that was changed", () => {
    expect(verifySealChain(mutate(1, (e) => (e.commitment = commit(9))))).toMatchObject({ ok: false, error: { line: 2 } });
    expect(verifySealChain(mutate(2, (e) => (e.sealedAt = "2026-12-12T10:00:00.000Z")))).toMatchObject({ ok: false, error: { line: 3 } });
  });

  it("notices a removed line, a swapped pair, a wrong previous hash and a half written line", () => {
    const l = lines(4);
    expect(verifySealChain([l[0], l[2], l[3]].join("\n") + "\n")).toMatchObject({ ok: false, error: { line: 2 } });
    expect(verifySealChain([l[0], l[2], l[1], l[3]].join("\n") + "\n")).toMatchObject({ ok: false, error: { line: 2 } });
    expect(verifySealChain(mutate(1, (e) => (e.prev = "f".repeat(64))))).toMatchObject({ ok: false, error: { line: 2, reason: expect.stringContaining("does not follow") } });
    expect(verifySealChain(build(2) + '{"v":1,"seq":3,')).toMatchObject({ ok: false, error: { line: 3 } });
  });

  it("notices time going backwards, an unknown version, a missing hash, a time not written the canonical way and a commitment twice", () => {
    expect(verifySealChain(mutate(3, (e) => (e.sealedAt = "2026-01-01T00:00:00.000Z")))).toMatchObject({ ok: false, error: { line: 4 } });
    expect(verifySealChain(mutate(0, (e) => (e.v = 2)))).toMatchObject({ ok: false, error: { line: 1 } });
    expect(verifySealChain(mutate(0, (e) => delete e.hash))).toMatchObject({ ok: false, error: { line: 1 } });
    expect(verifySealChain(mutate(0, (e) => (e.sealedAt = "2026-12-11 10:00:00")))).toMatchObject({ ok: false, error: { line: 1 } });
    const once = appendSeals("", [commit(1)], T0).text;
    expect(verifySealChain(once + once.replace('"seq":1', '"seq":2')).ok).toBe(false);
  });

  it("notices a forged line added at the end, even one that follows the last line and has a well formed hash", () => {
    const last = JSON.parse(lines(4)[3]!) as { hash: string };
    const forged = { v: 1, seq: 5, commitment: commit(9), sealedAt: "2026-12-11T10:00:00.000Z", prev: last.hash, hash: "a".repeat(64) };
    expect(verifySealChain(`${build(4)}${JSON.stringify(forged)}\n`)).toMatchObject({ ok: false, error: { line: 5, reason: expect.stringContaining("changed after") } });
  });

  it("notices a member the list does not write and a member that is missing: a title or a note cannot be slipped into a line", () => {
    expect(verifySealChain(mutate(1, (e) => (e.title = "pymc-marketing")))).toMatchObject({ ok: false, error: { line: 2, reason: expect.stringContaining("members") } });
    expect(verifySealChain(mutate(1, (e) => delete e.commitment))).toMatchObject({ ok: false, error: { line: 2 } });
    expect(verifySealChain(mutate(1, (e) => (e.commitment = commit(2).toUpperCase())))).toMatchObject({ ok: false, error: { line: 2 } });
  });

  it("never extends a list that does not verify, and refuses a time older than the list or a commitment that is not one", () => {
    expect(() => appendSeals(mutate(1, (e) => (e.commitment = commit(9))), [commit(5)], T0)).toThrow(/does not verify/);
    expect(() => appendSeals(build(1), [commit(5)], "2026-12-10T00:00:00.000Z")).toThrow(/older than the last line/);
    expect(() => appendSeals("", [commit(1)], "not a time")).toThrow(/not a time/);
    expect(() => appendSeals("", ["abc"], T0)).toThrow(/64 hex/);
    expect(() => appendSeals("", [sha("x").toUpperCase()], T0)).toThrow(/64 hex/);
  });
});

describe("findSeal", () => {
  const text = appendSeals("", [commit(1), commit(2), commit(3)], T0).text;

  it("finds the line of a dossier from its salt and nothing else", () => {
    expect(findSeal(text, SALT(2), DOSSIER(2))).toMatchObject({ seq: 2, commitment: commit(2), sealedAt: T0 });
  });

  it("finds nothing for another salt, a dossier that differs by one character, or a dossier of another line", () => {
    expect(findSeal(text, SALT(9), DOSSIER(2))).toBeNull();
    expect(findSeal(text, SALT(2), `${DOSSIER(2)} `)).toBeNull();
    expect(findSeal(text, SALT(2), DOSSIER(1))).toBeNull();
  });

  it("skips a broken line instead of failing, and still refuses a salt that is not a salt", () => {
    expect(findSeal(`${text}{"half`, SALT(3), DOSSIER(3))).toMatchObject({ seq: 3 });
    expect(() => findSeal(text, "short", DOSSIER(1))).toThrow(/64 hex/);
  });
});
