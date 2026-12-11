import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

import { appendSeals, commitmentOf, findSeal, verifySealChain } from "./dossier-seals.js";

// The file a reader downloads (served from the website) must judge a list exactly like the checker of the server does.
const FILE = resolve(import.meta.dirname, "../../website/public/verify-dossier-seals.mjs");
const standalone = (await import(pathToFileURL(FILE).href)) as {
  verifySealChain: (text: string) => unknown;
  findSeal: (text: string, salt: string, dossier: Uint8Array | string) => { seq: number } | null;
  commitmentOf: (salt: string, dossier: Uint8Array | string) => string;
};

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const SALT = (i: number) => sha(`salt ${i}`);
const DOSSIER = (i: number) => `dossier ${i}: prompt injection in the issue workflow`;
const commit = (i: number) => commitmentOf(SALT(i), DOSSIER(i));

const good = appendSeals("", [1, 2, 3, 4].map(commit), "2026-12-11T10:00:00.000Z").text;
const lines = good.trimEnd().split("\n");
const mutate = (i: number, change: (e: Record<string, unknown>) => void) => {
  const copy = [...lines];
  const entry = JSON.parse(copy[i]!) as Record<string, unknown>;
  change(entry);
  copy[i] = JSON.stringify(entry);
  return copy.join("\n") + "\n";
};

describe("verify-dossier-seals.mjs, the file a reader downloads", () => {
  const cases: Array<[string, string]> = [
    ["a good list", good],
    ["an empty list", ""],
    ["no final newline", good.trimEnd()],
    ["a changed commitment", mutate(1, (e) => (e.commitment = commit(9)))],
    ["a changed time", mutate(2, (e) => (e.sealedAt = "2026-12-12T10:00:00.000Z"))],
    ["a changed hash", mutate(0, (e) => (e.hash = "0".repeat(64)))],
    ["a removed line", [lines[0], lines[2], lines[3]].join("\n") + "\n"],
    ["a swapped pair of lines", [lines[0], lines[2], lines[1], lines[3]].join("\n") + "\n"],
    ["a wrong previous hash", mutate(1, (e) => (e.prev = "f".repeat(64)))],
    ["a half written line", good + '{"v":1,"seq":5,'],
    ["time going backwards", mutate(3, (e) => (e.sealedAt = "2026-01-01T00:00:00.000Z"))],
    ["an unknown version", mutate(0, (e) => (e.v = 2))],
    ["a time not written the canonical way", mutate(0, (e) => (e.sealedAt = "2026-12-11 10:00:00"))],
    ["a missing hash", mutate(0, (e) => delete e.hash)],
    ["a member the list does not write", mutate(1, (e) => (e.title = "a program name"))],
    ["a missing commitment", mutate(1, (e) => delete e.commitment)],
    ["an upper case commitment", mutate(1, (e) => (e.commitment = commit(2).toUpperCase()))],
    ["not an object", '"hello"\n'],
    ["a commitment twice", good + good.split("\n")[0]!.replace('"seq":1', '"seq":5') + "\n"],
    ["a forged line added at the end", good + JSON.stringify({ v: 1, seq: 5, commitment: commit(9), sealedAt: "2026-12-11T10:00:00.000Z", prev: (JSON.parse(lines[3]!) as { hash: string }).hash, hash: "a".repeat(64) }) + "\n"],
  ];
  for (const [name, text] of cases) {
    it(`gives the same answer as the checker of the server for ${name}`, () => {
      expect(standalone.verifySealChain(text)).toEqual(verifySealChain(text));
    });
  }

  it("makes the same commitment as the server and finds a line by it, text or bytes", () => {
    for (const i of [1, 2, 3]) {
      expect(standalone.commitmentOf(SALT(i), DOSSIER(i))).toBe(commit(i));
      expect(standalone.commitmentOf(SALT(i), Buffer.from(DOSSIER(i)))).toBe(commit(i));
    }
    expect(standalone.findSeal(good, SALT(2), DOSSIER(2))?.seq).toBe(findSeal(good, SALT(2), DOSSIER(2))?.seq);
    expect(standalone.findSeal(good, SALT(2), DOSSIER(2))?.seq).toBe(2);
    expect(standalone.findSeal(good, SALT(9), DOSSIER(2))).toBeNull();
    expect(() => standalone.commitmentOf("short", "x")).toThrow(/64 hex/);
  });

  it("answers on the command line: 0 for a good list and your own dossier, 1 for a changed list, another dossier or another salt, 2 for wrong use", () => {
    const dir = mkdtempSync(join(tmpdir(), "dossier-seals-"));
    const list = join(dir, "list.jsonl");
    const bad = join(dir, "bad.jsonl");
    const mine = join(dir, "dossier.md");
    const other = join(dir, "other.md");
    writeFileSync(list, good);
    writeFileSync(bad, mutate(1, (e) => (e.commitment = commit(9))));
    writeFileSync(mine, DOSSIER(2));
    writeFileSync(other, `${DOSSIER(2)} edited`);
    const run = (...args: string[]) => spawnSync(process.execPath, [FILE, ...args], { encoding: "utf8" });

    expect(execFileSync(process.execPath, [FILE, list], { encoding: "utf8" })).toContain("ok: 4 lines");
    const ok = run(list, mine, SALT(2));
    expect(ok.status).toBe(0);
    expect(ok.stdout).toContain("YOUR DOSSIER: sealed in line 2, written 2026-12-11T10:00:00.000Z");
    expect(run(list, other, SALT(2))).toMatchObject({ status: 1 });
    expect(run(list, other, SALT(2)).stdout).toContain("not sealed in this list");
    expect(run(list, mine, SALT(9))).toMatchObject({ status: 1 });
    expect(run(list, mine, "short").status).toBe(2);
    const broken = run(bad);
    expect(broken.status).toBe(1);
    expect(broken.stdout).toContain("NOT OK at line 2");
    expect(run().status).toBe(2);
    expect(run(list, mine).status).toBe(2);
  });
});
