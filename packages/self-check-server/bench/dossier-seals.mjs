#!/usr/bin/env node
// dossier-seals.mjs: keeps the public list of sealed dossiers (see src/dossier-seals.ts for what the list proves and what it does not).
//
//   node bench/dossier-seals.mjs seal <dossier> --basis="<why this report may be on a public list>" --list=<list.jsonl> --register=<register.jsonl>
//   node bench/dossier-seals.mjs open <dossier> --register=<register.jsonl> [--list=<list.jsonl>]     the salt to publish with the dossier
//   node bench/dossier-seals.mjs verify <list.jsonl>                                                    check the list from its text, exit 1 on a problem
//   node bench/dossier-seals.mjs head --list=<list.jsonl> --out=<head.txt>                              verify, then write the one line that gets the timestamp
//
// THE BASIS. Whether a report may be on a public list is decided by the rules of the party we report to. Some platforms forbid saying anything about
// a report, its existence included, without written permission (Intigriti's community code of conduct does). Do not seal such a report unless both
// the platform and the company have said yes in writing, and write down who said it and when. A report sent straight to the maintainers, outside any
// platform, can be sealed on that basis. When in doubt, do not seal.
//
// THE REGISTER holds the secret salts and must stay out of git and off the web: the tool refuses a register that sits inside a git repository.
// The list is public. The timestamp outside our control is a separate step on head.txt:  ots stamp head.txt   (OpenTimestamps, only a hash leaves
// the machine). A stamp is "pending" at first and is confirmed by a Bitcoin block some hours later; until then it is not an anchor.

import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { sealHeadFile, verifySealChain } from "../dist/dossier-seals.js";
import { openSeal, sealDossier } from "../dist/dossier-seals-files.js";

const [command, ...rest] = process.argv.slice(2);
/** `--name=value` (the value may hold more `=` signs). */
const flags = Object.fromEntries(
  rest
    .filter((a) => a.startsWith("--"))
    .map((a) => {
      const at = a.indexOf("=");
      return at === -1 ? [a.slice(2), ""] : [a.slice(2, at), a.slice(at + 1)];
    }),
);
const positional = rest.filter((a) => !a.startsWith("--"));

function writeAtomic(path, text) {
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, path);
}

function seal() {
  const [dossier] = positional;
  if (!dossier || !flags.list || !flags.register) throw new Error('use: seal <dossier> --basis="..." --list=<list.jsonl> --register=<register.jsonl>');
  const { entry, resumed } = sealDossier({ dossierPath: resolve(dossier), basis: flags.basis ?? "", listPath: resolve(flags.list), registerPath: resolve(flags.register), now: new Date() });
  console.log(`${resumed ? "completed an earlier run: " : ""}sealed in line ${entry.seq}, written ${entry.sealedAt}, commitment ${entry.commitment}`);
  console.log("The salt is in the register and nowhere else. Next: write the head and timestamp it (head, then ots stamp).");
}

function open() {
  const [dossier] = positional;
  if (!dossier || !flags.register) throw new Error("use: open <dossier> --register=<register.jsonl> [--list=<list.jsonl>]");
  const result = openSeal({ dossierPath: resolve(dossier), registerPath: resolve(flags.register), listPath: flags.list ? resolve(flags.list) : undefined });
  console.log(`salt ${result.salt}`);
  console.log(result.line ? `in the list: line ${result.line.seq}, written ${result.line.sealedAt}` : "not in the list yet (give --list to see where)");
  console.log("Publish the dossier and this salt together, only when the fix is out. A reader checks with:  node verify-dossier-seals.mjs <list.jsonl> <dossier> <salt>");
}

function verify() {
  const [file] = positional;
  if (!file) throw new Error("give the file to check");
  const check = verifySealChain(readFileSync(file, "utf8"));
  if (check.ok) {
    console.log(`ok: ${check.entries} lines, head ${check.head ? `${check.head.seq} ${check.head.hash}` : "(empty)"}`);
    return;
  }
  console.error(`NOT OK at line ${check.error.line}: ${check.error.reason} (${check.entries} lines before it were fine)`);
  process.exit(1);
}

function head() {
  if (!flags.list || !flags.out) throw new Error("give --list=<list.jsonl> and --out=<head.txt>");
  const check = verifySealChain(readFileSync(flags.list, "utf8"));
  if (!check.ok) {
    console.error(`NOT OK at line ${check.error.line}: ${check.error.reason}; no head file written`);
    process.exit(1);
  }
  writeAtomic(flags.out, sealHeadFile(check.head));
  console.log(`head ${check.head.seq} ${check.head.hash} written to ${flags.out}`);
}

try {
  if (command === "seal") seal();
  else if (command === "open") open();
  else if (command === "verify") verify();
  else if (command === "head") head();
  else throw new Error("use: seal | open | verify | head");
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(2);
}
