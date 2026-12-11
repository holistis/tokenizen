import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { commitmentOf, findSeal, verifySealChain } from "./dossier-seals.js";
import { isInsideGitWorkTree, MIN_BASIS_LENGTH, openSeal, parseRegister, sealDossier } from "./dossier-seals-files.js";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const SALT = (i: number) => sha(`salt ${i}`);
const BASIS = "Sent straight to the maintainers by email; no platform rules apply.";
const NOW = new Date("2026-12-11T10:00:00.000Z");

/** A folder with a dossier in it, and the places for the list and the register. The folder is not inside a git repository. */
function setup(dossier = "A dossier about a prompt injection in an issue workflow. Short, so it would be easy to guess.") {
  const dir = mkdtempSync(join(tmpdir(), "dossier-seals-files-"));
  const dossierPath = join(dir, "dossier.md");
  writeFileSync(dossierPath, dossier);
  return { dir, dossierPath, listPath: join(dir, "list.jsonl"), registerPath: join(dir, "private", "register.jsonl") };
}

describe("sealDossier", () => {
  it("writes a public line that verifies and holds none of the secrets, and a private register line that can open it", () => {
    const { dir, dossierPath, listPath, registerPath } = setup();
    const { entry, resumed } = sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW, salt: SALT(1) });
    expect(resumed).toBe(false);
    expect(entry).toMatchObject({ seq: 1, sealedAt: NOW.toISOString() });

    const list = readFileSync(listPath, "utf8");
    expect(verifySealChain(list)).toMatchObject({ ok: true, entries: 1 });
    expect(list).not.toContain(SALT(1));
    expect(list).not.toContain("dossier.md");
    expect(list).not.toContain("maintainers");
    expect(list).not.toContain("prompt injection");

    const [line] = parseRegister(readFileSync(registerPath, "utf8"));
    expect(line).toMatchObject({ salt: SALT(1), basis: BASIS, dossierFile: "dossier.md", dossierSha256: sha(readFileSync(dossierPath, "utf8")) });
    expect(line!.commitment).toBe(commitmentOf(SALT(1), readFileSync(dossierPath)));
    expect(findSeal(list, line!.salt, readFileSync(dossierPath))).toMatchObject({ seq: 1 });
    if (process.platform !== "win32") expect(statSync(registerPath).mode & 0o777).toBe(0o600);
    expect(existsSync(`${listPath}.lock`), "the lock is gone").toBe(false);
    expect(dir).toBeTruthy();
  });

  it("draws a fresh 32 byte salt when none is given, and two dossiers get two different ones", () => {
    const a = setup("dossier A, with enough words in it to be a dossier");
    const b = setup("dossier B, with enough words in it to be a dossier");
    sealDossier({ ...a, basis: BASIS, now: NOW });
    sealDossier({ ...b, basis: BASIS, now: NOW });
    const [la] = parseRegister(readFileSync(a.registerPath, "utf8"));
    const [lb] = parseRegister(readFileSync(b.registerPath, "utf8"));
    expect(la!.salt).toMatch(/^[0-9a-f]{64}$/);
    expect(la!.salt).not.toBe(lb!.salt);
  });

  it("numbers the lines of one list in order, and the register keeps one line per dossier", () => {
    const first = setup("dossier one, with enough words in it to be a dossier");
    const second = setup("dossier two, with enough words in it to be a dossier");
    sealDossier({ ...first, basis: BASIS, now: NOW, salt: SALT(1) });
    const later = new Date(NOW.getTime() + 3_600_000);
    const { entry } = sealDossier({ ...second, listPath: first.listPath, registerPath: first.registerPath, basis: BASIS, now: later, salt: SALT(2) });
    expect(entry.seq).toBe(2);
    expect(verifySealChain(readFileSync(first.listPath, "utf8"))).toMatchObject({ ok: true, entries: 2 });
    expect(parseRegister(readFileSync(first.registerPath, "utf8"))).toHaveLength(2);
  });

  it("writes the register first: when the second write fails the salt is already safe, and the same command later publishes that same commitment", () => {
    const { dossierPath, listPath, registerPath } = setup();
    const failing = (path: string, text: string, mode?: number) => {
      if (path === listPath) throw new Error("disk full");
      writeFileSync(path, text, { mode });
    };
    expect(() => sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW, salt: SALT(1), writeFile: failing })).toThrow(/disk full/);
    expect(existsSync(listPath), "nothing public was written").toBe(false);
    expect(existsSync(`${listPath}.lock`), "the lock is gone after a failure").toBe(false);
    const [before] = parseRegister(readFileSync(registerPath, "utf8"));
    expect(before).toMatchObject({ salt: SALT(1) });

    const { entry, resumed } = sealDossier({ dossierPath, basis: "another basis that is long enough", listPath, registerPath, now: NOW, salt: SALT(2) });
    expect(resumed).toBe(true);
    expect(entry.commitment).toBe(before!.commitment);
    const register = parseRegister(readFileSync(registerPath, "utf8"));
    expect(register, "the register did not get a second line").toHaveLength(1);
    expect(register[0]!.salt, "the salt of the first run is the one that counts").toBe(SALT(1));
    expect(verifySealChain(readFileSync(listPath, "utf8"))).toMatchObject({ ok: true, entries: 1 });
  });

  it("refuses to seal the same dossier twice, and leaves list and register as they were", () => {
    const { dossierPath, listPath, registerPath } = setup();
    sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW, salt: SALT(1) });
    const list = readFileSync(listPath, "utf8");
    const register = readFileSync(registerPath, "utf8");
    expect(() => sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW, salt: SALT(2) })).toThrow(/already sealed/);
    expect(readFileSync(listPath, "utf8")).toBe(list);
    expect(readFileSync(registerPath, "utf8")).toBe(register);
  });

  it("refuses without a basis, because the rules of the receiver decide whether a report may be listed and the default is no", () => {
    const { dossierPath, listPath, registerPath } = setup();
    for (const basis of ["", "   ", "ok", "x".repeat(MIN_BASIS_LENGTH - 1)]) {
      expect(() => sealDossier({ dossierPath, basis, listPath, registerPath, now: NOW }), JSON.stringify(basis)).toThrow(/basis/);
    }
    expect(existsSync(listPath)).toBe(false);
    expect(existsSync(registerPath)).toBe(false);
    expect(() => sealDossier({ dossierPath, basis: "x".repeat(MIN_BASIS_LENGTH), listPath, registerPath, now: NOW })).not.toThrow();
  });

  it("refuses an empty dossier, the same file for list and register, and a missing dossier, and writes nothing", () => {
    const { dir, dossierPath, listPath, registerPath } = setup("");
    expect(() => sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW })).toThrow(/empty/);
    const real = setup();
    expect(() => sealDossier({ dossierPath: real.dossierPath, basis: BASIS, listPath: real.listPath, registerPath: real.listPath, now: NOW })).toThrow(/two different files/);
    expect(() => sealDossier({ dossierPath: join(dir, "nope.md"), basis: BASIS, listPath, registerPath, now: NOW })).toThrow();
    expect(existsSync(listPath)).toBe(false);
    expect(existsSync(registerPath)).toBe(false);
  });

  it("refuses a register inside a git repository, where a `git add .` would publish the salts, and writes nothing", () => {
    const { dir, dossierPath, listPath } = setup();
    const repo = join(dir, "some-repo");
    mkdirSync(join(repo, ".git"), { recursive: true });
    const registerPath = join(repo, "notes", "register.jsonl");
    expect(isInsideGitWorkTree(registerPath)).toBe(true);
    expect(() => sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW })).toThrow(/git repository/);
    expect(existsSync(registerPath)).toBe(false);
    expect(existsSync(listPath)).toBe(false);
    expect(isInsideGitWorkTree(join(dir, "private", "register.jsonl"))).toBe(false);
  });

  it("refuses a list that does not verify and does not touch the register", () => {
    const { dossierPath, listPath, registerPath } = setup();
    sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW, salt: SALT(1) });
    const other = setup("another dossier, with enough words in it to be a dossier");
    const damaged = readFileSync(listPath, "utf8").replace('"seq":1', '"seq":7');
    writeFileSync(listPath, damaged);
    const register = readFileSync(registerPath, "utf8");
    expect(() => sealDossier({ ...other, listPath, registerPath, basis: BASIS, now: NOW })).toThrow(/does not verify/);
    expect(readFileSync(registerPath, "utf8")).toBe(register);
    expect(readFileSync(listPath, "utf8")).toBe(damaged);
  });

  it("writes one seal at a time: a lock file stops a second one and stays, and a seal removes its own lock", () => {
    const { dossierPath, listPath, registerPath } = setup();
    const lock = `${listPath}.lock`;
    writeFileSync(lock, "");
    expect(() => sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW })).toThrow(/another seal/);
    expect(existsSync(registerPath), "nothing was written while locked").toBe(false);
    expect(existsSync(lock), "a lock that is not ours stays").toBe(true);
    unlinkSync(lock);
    sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW });
    expect(existsSync(lock)).toBe(false);
  });
});

describe("openSeal", () => {
  it("gives the salt for the dossier that was sealed, and where its line is when the list is given", () => {
    const { dossierPath, listPath, registerPath } = setup();
    sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW, salt: SALT(1) });
    expect(openSeal({ dossierPath, registerPath })).toMatchObject({ salt: SALT(1), line: null });
    expect(openSeal({ dossierPath, registerPath, listPath }).line).toMatchObject({ seq: 1, sealedAt: NOW.toISOString() });
  });

  it("refuses a file that is not the dossier that was sealed, even when it differs by one character", () => {
    const { dir, dossierPath, listPath, registerPath } = setup();
    sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW, salt: SALT(1) });
    const edited = join(dir, "edited.md");
    writeFileSync(edited, `${readFileSync(dossierPath, "utf8")} `);
    expect(() => openSeal({ dossierPath: edited, registerPath })).toThrow(/not a dossier that was sealed/);
  });

  it("notices a register line that was changed after it was written", () => {
    const { dossierPath, listPath, registerPath } = setup();
    sealDossier({ dossierPath, basis: BASIS, listPath, registerPath, now: NOW, salt: SALT(1) });
    writeFileSync(registerPath, readFileSync(registerPath, "utf8").replace(SALT(1), SALT(2)));
    expect(() => openSeal({ dossierPath, registerPath })).toThrow(/does not match/);
  });
});

describe("parseRegister", () => {
  it("refuses a register that is not what this tool writes, and says on which line", () => {
    expect(parseRegister("")).toEqual([]);
    expect(() => parseRegister("{not json}\n")).toThrow(/line 1/);
    expect(() => parseRegister('{"commitment":"abc"}\n')).toThrow(/line 1/);
    const good = JSON.stringify({ commitment: sha("c"), salt: SALT(1), dossierSha256: sha("d"), dossierFile: "d.md", basis: BASIS, registeredAt: NOW.toISOString() });
    expect(parseRegister(`${good}\n`)).toHaveLength(1);
    expect(() => parseRegister(`${good}\n{"x":1}\n`)).toThrow(/line 2/);
  });
});
