import { test } from "node:test";
import assert from "node:assert/strict";

import { GROEN, ONBEKEND, PROJECT_JSON, REPO_URL, ROOD, haal, oordeelProject, pruef } from "./openssf-badge-check.mjs";

const project = (o = {}) => ({ status: 200, tekst: JSON.stringify({ badge_level: "passing", repo_url: REPO_URL, ...o }) });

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
});

test("pruef reads the official project address and returns one answer", async () => {
  const gelezen = [];
  const uit = await pruef({
    haal: async (url) => {
      gelezen.push(url);
      return project();
    },
  });
  assert.deepEqual(gelezen, [PROJECT_JSON]);
  assert.deepEqual(uit.map((u) => u.stand), [GROEN]);
  const rood = await pruef({ haal: async () => project({ badge_level: "in_progress" }) });
  assert.deepEqual(rood.map((u) => u.stand), [ROOD]);
});

test("haal turns a network error into an answer, not a crash", async () => {
  const ant = await haal("https://www.bestpractices.dev/x", { fetcher: async () => { throw new Error("offline"); } });
  assert.equal(ant.fout, "offline");
});
