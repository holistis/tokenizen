import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { GROEN, ONBEKEND, ROOD, controles, oordeel, pruef } from "./track-record-check.mjs";

const data = JSON.parse(readFileSync(new URL("../packages/website/src/data/track-record.json", import.meta.url), "utf8"));
const antwoord = (j, status = 200) => ({ status, tekst: JSON.stringify(j) });

test("an others quote with raw:true is treated as raw by controles(), same as a readings quote", () => {
  const fake = { readings: [], others: [{ id: "fake-raw-other", quote: { api: "repos/x/y/contents/FILE.md", by: "someone", text: "hello", raw: true } }], mistakes: [] };
  const lijst = controles(fake);
  assert.equal(lijst.length, 1);
  assert.equal(lijst[0].raw, true, "an others quote must pass its own raw flag through, not silently drop it");
});

test("a quote with a field override is passed through by controles(), for both readings and others", () => {
  const fake = {
    readings: [{ id: "fake-reading", quotes: [{ api: "repos/x/y/commits/abc", by: "someone", text: "hello", field: "commit.message" }] }],
    others: [{ id: "fake-other", quote: { api: "repos/x/y/commits/def", by: "someone", text: "hello", field: "commit.message" } }],
    mistakes: [],
  };
  const lijst = controles(fake);
  assert.equal(lijst.length, 2);
  for (const c of lijst) assert.equal(c.field, "commit.message", `${c.id} must pass its own field override through, not silently drop it`);
});

test("oordeel() reads a quote's custom field, so a commit message can be quoted and not just a comment body", () => {
  const controle = { id: "t", api: "repos/x/y/commits/abc", login: "someone", contains: "hello", field: "commit.message" };
  const antwoord = { status: 200, tekst: JSON.stringify({ author: { login: "someone" }, commit: { message: "say hello to the world" } }) };
  assert.equal(oordeel(controle, antwoord).stand, GROEN);
  const verkeerd = { status: 200, tekst: JSON.stringify({ author: { login: "someone" }, commit: { message: "goodbye" } }) };
  assert.equal(oordeel(controle, verkeerd).stand, ROOD);
});

test("every quote and every evidence line on the page is turned into a check", () => {
  const lijst = controles(data);
  const quotes = [...data.readings.flatMap((r) => r.quotes), ...data.others.map((o) => o.quote)];
  for (const q of quotes) assert.ok(lijst.some((c) => c.quote && c.contains === q.text && c.login === q.by), `quote of ${q.by} has no check`);
  const bewijs = [...data.readings, ...data.mistakes].flatMap((x) => x.evidence ?? []);
  for (const e of bewijs) assert.ok(lijst.some((c) => c.api === e.api && c.contains === e.contains), `evidence ${e.api} has no check`);
});

// Green, red, green: a planted fault of every kind must turn the check red.
const c = { id: "t", api: "repos/x/y/issues/comments/1", login: "holistis", contains: "48 of 48" };
const goed = { user: { login: "holistis" }, body: "Go track re-run at base 65719d4: **48 of 48**." };

test("a right answer is green, also when the page text sits in bold or code", () => {
  assert.equal(oordeel(c, antwoord(goed)).stand, GROEN);
  assert.equal(oordeel({ ...c, contains: "48 of 48" }, antwoord({ ...goed, body: "result `48 of 48`" })).stand, GROEN);
});

test("planted faults turn the check red", () => {
  assert.equal(oordeel(c, antwoord({ ...goed, body: "47 of 48" })).stand, ROOD, "other number");
  assert.equal(oordeel(c, antwoord({ ...goed, user: { login: "someone" } })).stand, ROOD, "other author");
  assert.equal(oordeel(c, antwoord({ ...goed, body: "" })).stand, ROOD, "emptied");
  assert.equal(oordeel(c, antwoord({ ...goed, body: null })).stand, ROOD, "no body");
  assert.equal(oordeel(c, { status: 404, tekst: "" }).stand, ROOD, "removed");
  assert.equal(oordeel(c, { status: 200, tekst: "<html>" }).stand, ROOD, "not JSON");
  assert.equal(oordeel({ ...c, field: "commit.message" }, antwoord({ user: { login: "holistis" }, commit: { message: "other" } })).stand, ROOD, "nested field changed");
  assert.equal(oordeel({ ...c, raw: true, login: undefined }, { status: 200, tekst: "47 of 48" }).stand, ROOD, "raw file changed");
});

test("a read that failed is onbekend, never green", () => {
  assert.equal(oordeel(c, { fout: "timeout" }).stand, ONBEKEND);
  assert.equal(oordeel(c, { status: 403, tekst: "rate limit" }).stand, ONBEKEND);
});

test("the whole page data goes through pruef: one changed quote turns exactly that check red", async () => {
  const bron = (ctl) => {
    const q = controles(data).find((x) => x.api === ctl.api);
    return Promise.resolve(ctl.raw ? { status: 200, tekst: ctl.contains } : antwoord({ user: { login: ctl.login ?? "x" }, title: ctl.contains, body: ctl.contains, commit: { message: ctl.contains } }));
  };
  const alles = await pruef(data, { haal: bron });
  assert.equal(alles.filter((x) => x.stand !== GROEN).length, 0, "a perfect world is all green");
  const kapot = await pruef(data, { haal: (ctl) => (ctl.quote && ctl.login === "eltociear" ? Promise.resolve(antwoord({ user: { login: "eltociear" }, body: "something else" })) : bron(ctl)) });
  assert.deepEqual(kapot.filter((x) => x.stand === ROOD).map((x) => x.id), ["pqam"]);
});
