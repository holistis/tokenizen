// The files side of the sealed dossiers (see dossier-seals.ts for what the list proves and what it does not).
//
// TWO FILES. The PUBLIC list holds one commitment per line and nothing else. The PRIVATE register holds, for every sealed dossier, the secret salt,
// the hash of the dossier, and the basis on which this report may be on the list at all. The register is the only way to open a seal later; it is
// never published and never goes into a git repository. The salt is the whole secret: whoever has it and the dossier can prove the line is ours,
// and whoever lacks it learns nothing from the list.
//
// ORDER OF WRITING. The register is written first and the list second. If the second step fails after the first, the register has a line for a
// seal that is not public yet, which costs nothing: running the same command again publishes that very commitment. The other order could leave a
// public line whose salt was never saved, a seal nobody can ever open. Both files are written to a temporary file and renamed, so a crash cannot
// leave half a line in either.
//
// BASIS. Whether a report may be on a public list is decided by the rules of the party we report to. Some platforms forbid saying anything about a
// report, its existence included, without written permission. Sealing therefore needs a stated basis, kept in the register, and the default is no.

import { createHash, randomBytes } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

import { appendSeals, commitmentOf, isCommitment, isSalt, verifySealChain, type SealEntry } from "./dossier-seals.js";

/** The shortest basis that can say something: "direct report to the maintainers by email, no platform rules" is 57 characters. */
export const MIN_BASIS_LENGTH = 20;

export interface RegisterLine {
  commitment: string;
  salt: string;
  dossierSha256: string;
  dossierFile: string;
  basis: string;
  registeredAt: string;
}

const sha256 = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

/** Write to a temporary file in the same folder, then rename: a crash cannot leave half a file. The mode keeps the register to its owner. */
function writeAtomic(path: string, text: string, mode = 0o644): void {
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, text, { mode });
  renameSync(tmp, path);
}

function readOrEmpty(path: string): string {
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

/** True when the path is inside a git work tree: the register must never be where a `git add .` could take it. */
export function isInsideGitWorkTree(path: string): boolean {
  let dir = dirname(resolve(path));
  for (;;) {
    if (existsSync(join(dir, ".git"))) return true;
    const parent = dirname(dir);
    if (parent === dir) return false;
    dir = parent;
  }
}

export function parseRegister(text: string): RegisterLine[] {
  return text
    .split("\n")
    .filter(Boolean)
    .map((line, i) => {
      let r: Partial<RegisterLine>;
      try {
        r = JSON.parse(line) as Partial<RegisterLine>;
      } catch {
        throw new Error(`the register is not valid JSON on line ${i + 1}; not touching it`);
      }
      if (!isCommitment(r.commitment) || !isSalt(r.salt) || !isCommitment(r.dossierSha256) || typeof r.basis !== "string" || typeof r.registeredAt !== "string") {
        throw new Error(`the register line ${i + 1} is not what this tool writes; not touching it`);
      }
      return r as RegisterLine;
    });
}

/** One writer at a time: two seals at once would both read the same list and one would overwrite the other. */
function withLock<T>(listPath: string, work: () => T): T {
  const lock = `${listPath}.lock`;
  let fd: number;
  try {
    fd = openSync(lock, "wx");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error(`another seal is being written (${lock} exists). If nothing is running, remove that file and run the command again`);
    }
    throw e;
  }
  try {
    return work();
  } finally {
    closeSync(fd);
    try {
      unlinkSync(lock);
    } catch {
      /* already gone */
    }
  }
}

export interface SealRequest {
  dossierPath: string;
  basis: string;
  listPath: string;
  registerPath: string;
  now: Date;
  /** For tests. Left out, 32 random bytes are drawn. */
  salt?: string;
  /** For tests: stands in for the atomic file write, to show what happens when the second write fails. */
  writeFile?: (path: string, text: string, mode?: number) => void;
}

export interface SealResult {
  entry: SealEntry;
  /** True when the register already held this dossier from an earlier run that stopped before the list was written, and that run was completed. */
  resumed: boolean;
}

/** Seals one dossier: register first, list second. Nothing is written when anything is wrong. */
export function sealDossier(req: SealRequest): SealResult {
  const write = req.writeFile ?? writeAtomic;
  const basis = req.basis.trim();
  if (basis.length < MIN_BASIS_LENGTH) {
    throw new Error(`give the basis on which this report may be on a public list (at least ${MIN_BASIS_LENGTH} characters): the rules of the party we report to decide that, and the default is no`);
  }
  if (resolve(req.registerPath) === resolve(req.listPath)) throw new Error("the register and the list must be two different files");
  if (isInsideGitWorkTree(req.registerPath)) {
    throw new Error("the register holds the secret salts and must not be inside a git repository (a `git add .` would publish them); keep it somewhere else");
  }
  const dossier = readFileSync(req.dossierPath);
  if (dossier.length === 0) throw new Error("the dossier file is empty");
  const dossierSha256 = sha256(dossier);

  return withLock(req.listPath, () => {
    const listText = readOrEmpty(req.listPath);
    const check = verifySealChain(listText);
    if (!check.ok) throw new Error(`the list does not verify (line ${check.error?.line}: ${check.error?.reason}); not extending it`);
    const registerText = readOrEmpty(req.registerPath);
    const register = parseRegister(registerText);
    const inList = new Set(listText.split("\n").filter(Boolean).map((l) => (JSON.parse(l) as SealEntry).commitment));

    const earlier = register.find((r) => r.dossierSha256 === dossierSha256);
    if (earlier && inList.has(earlier.commitment)) throw new Error("this dossier is already sealed (its line is in the list); open that seal instead of sealing it again");

    let line: RegisterLine;
    if (earlier) {
      line = earlier;
    } else {
      const salt = req.salt ?? randomBytes(32).toString("hex");
      line = {
        commitment: commitmentOf(salt, dossier),
        salt,
        dossierSha256,
        dossierFile: basename(req.dossierPath),
        basis,
        registeredAt: req.now.toISOString(),
      };
      // Step one: the secret is saved before anything about it is public.
      mkdirSync(dirname(resolve(req.registerPath)), { recursive: true });
      write(req.registerPath, `${registerText === "" || registerText.endsWith("\n") ? registerText : `${registerText}\n`}${JSON.stringify(line)}\n`, 0o600);
    }

    // Step two: the public line.
    const { text, added } = appendSeals(listText, [line.commitment], req.now.toISOString());
    write(req.listPath, text);
    const written = verifySealChain(readFileSync(req.listPath, "utf8"));
    if (!written.ok || added.length !== 1) throw new Error("the list was written but does not verify afterwards; do not publish it");
    return { entry: added[0]!, resumed: earlier !== undefined };
  });
}

export interface OpenResult {
  commitment: string;
  salt: string;
  /** Where the line is in the public list, when the list was given and has it. */
  line: SealEntry | null;
}

/**
 * Opens a seal: gives the salt for a dossier, after checking that this file is the dossier that was sealed. The salt is published together with the
 * dossier when the fix is out; before that it stays in the register.
 */
export function openSeal(req: { dossierPath: string; registerPath: string; listPath?: string }): OpenResult {
  const dossier = readFileSync(req.dossierPath);
  const register = parseRegister(readOrEmpty(req.registerPath));
  const line = register.find((r) => r.dossierSha256 === sha256(dossier));
  if (!line) throw new Error("this file is not a dossier that was sealed with this register");
  if (commitmentOf(line.salt, dossier) !== line.commitment) throw new Error("the register line does not match the dossier; the register was changed");
  let entry: SealEntry | null = null;
  if (req.listPath) {
    for (const l of readOrEmpty(req.listPath).split("\n").filter(Boolean)) {
      try {
        const e = JSON.parse(l) as SealEntry;
        if (e.commitment === line.commitment) entry = e;
      } catch {
        /* a broken line is the verifier's to name; opening only looks for its own */
      }
    }
  }
  return { commitment: line.commitment, salt: line.salt, line: entry };
}
