import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import assert from "node:assert/strict";

import { BADGE_URL, GROEN, LABEL, LOCAL_COPY, ONBEKEND, PROJECT_JSON, REPO_URL, ROOD, haal, labelVan, oordeelPlaatje, oordeelProject, pruef } from "./openssf-badge-check.mjs";

const kopie = readFileSync(fileURLToPath(new URL(`../${LOCAL_COPY}`, import.meta.url)), "utf8");
const project = (o = {}) => ({ status: 200, tekst: JSON.stringify({ badge_level: "passing", repo_url: REPO_URL, ...o }) });
const plaatje = (label = LABEL) => ({ status: 200, tekst: `<svg xmlns="http://www.w3.org/2000/svg" width="184" height="20" role="img" aria-label="${label}"></svg>` });

test("our own copy of the badge says what the check expects", () => {
  assert.equal(labelVan(kopie), LABEL);
});

test("a project that is passing and ours is green", () => {
  assert.equal(oordeelProject(project()).stand, GROEN);
});

// Planted mistakes: every one of them must turn the check red or unknown, never green.
test("a lower level, another repository, a missing project and garbage are not green", () => {
  assert.equal(oordeelProject(project({ badge_level: "in_progress" })).stand, ROOD);
  assert.equal(oordeelProject(project({ badge_level: undefined })).stand, ROOD);
  assert.equal(oordeelProject(project({ repo_url: "https://github.com/someone/else" })).stand, ROOD);
  assert.equal(oordeelProject(project({ repo_url: undefined })).stand, ROOD);
  assert.equal(oordeelProject({ status: 404, tekst: "" }).stand, ROOD);
  assert.equal(oordeelProject({ status: 200, tekst: "not json" }).stand, ROOD);
  assert.equal(oordeelProject({ status: 200, tekst: "null" }).stand, ROOD);
});

test("a page that cannot be read is unknown, never green", () => {
  assert.equal(oordeelProject({ fout: "timeout" }).stand, ONBEKEND);
  assert.equal(oordeelProject({ status: 503, tekst: "" }).stand, ONBEKEND);
  assert.equal(oordeelProject(undefined).stand, ONBEKEND);
  assert.equal(oordeelPlaatje({ fout: "timeout" }, kopie).stand, ONBEKEND);
  assert.equal(oordeelPlaatje({ status: 500, tekst: "" }, kopie).stand, ONBEKEND);
});

test("the image is green only when the official badge and our copy both say passing", () => {
  assert.equal(oordeelPlaatje(plaatje(), kopie).stand, GROEN);
  assert.equal(oordeelPlaatje(plaatje("openssf best practices: in progress 80%"), kopie).stand, ROOD, "official badge dropped");
  assert.equal(oordeelPlaatje(plaatje(), plaatje("openssf best practices: gold").tekst).stand, ROOD, "our copy claims more than the official badge");
  assert.equal(oordeelPlaatje(plaatje(), "<svg></svg>").stand, ROOD, "our copy lost its label");
  assert.equal(oordeelPlaatje(plaatje(), "").stand, ROOD, "our copy is empty");
  assert.equal(oordeelPlaatje({ status: 200, tekst: "<html>login</html>" }, kopie).stand, ROOD, "the official address no longer gives a badge");
});

test("pruef reads both addresses and returns one answer for each", async () => {
  const gelezen = [];
  const uit = await pruef(kopie, {
    haal: async (url) => {
      gelezen.push(url);
      return url === PROJECT_JSON ? project() : plaatje();
    },
  });
  assert.deepEqual(gelezen, [PROJECT_JSON, BADGE_URL]);
  assert.deepEqual(uit.map((u) => u.stand), [GROEN, GROEN]);
  const rood = await pruef(kopie, { haal: async (url) => (url === PROJECT_JSON ? project({ badge_level: "in_progress" }) : plaatje()) });
  assert.deepEqual(rood.map((u) => u.stand), [ROOD, GROEN]);
});

test("haal turns a network error into an answer, not a crash", async () => {
  const ant = await haal("https://www.bestpractices.dev/x", { fetcher: async () => { throw new Error("offline"); } });
  assert.equal(ant.fout, "offline");
});
