#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { checkScoreboard } = await import("./agi-scoreboard-check.mjs");

const mk = (over = {}) => ({
  updated: "2026-12-10",
  tests: [1, 2, 3, 4, 5].map((id) => ({
    id, name: `T${id}`, status: "off", label: "Not yet", question: "q", how: "h",
    evidence: [{ text: "e" }],
  })),
  ...over,
});
let n = 0;
function check(name, fn) { fn(); n += 1; console.log(`ok - ${name}`); }

check("valid board has no problems", () => assert.deepEqual(checkScoreboard(mk()), []));

check("pass without https link is refused", () => {
  const b = mk(); b.tests[0].status = "pass";
  assert.ok(checkScoreboard(b).includes("test 1: pass needs a linked proof"));
  b.tests[0].evidence = [{ text: "x", link: "http://insecure.example" }];
  assert.ok(checkScoreboard(b).includes("test 1: pass needs a linked proof"));
});

check("pass with https link is accepted", () => {
  const b = mk(); b.tests[2].status = "pass";
  b.tests[2].evidence = [{ text: "x", link: "https://example.com/proof" }];
  assert.deepEqual(checkScoreboard(b), []);
});

check("status outside off/part/pass is a problem", () => {
  const b = mk(); b.tests[1].status = "done";
  assert.ok(checkScoreboard(b).length > 0);
});

check("ids must be exactly 1-5", () => {
  const b = mk(); b.tests[4].id = 6;
  assert.ok(checkScoreboard(b).length > 0);
  const c = mk(); c.tests.pop();
  assert.ok(checkScoreboard(c).length > 0);
  const d = mk(); d.tests[4].id = 1;
  assert.ok(checkScoreboard(d).length > 0);
});

check("non-object input is a problem, not a crash", () => {
  assert.ok(checkScoreboard(null).length > 0);
  assert.ok(checkScoreboard({}).length > 0);
});

check("index.html has the unavailable message", () => {
  const html = readFileSync(fileURLToPath(new URL("../public/agi/index.html", import.meta.url)), "utf8");
  assert.ok(html.includes("Scoreboard data unavailable"));
});

check("shipped scoreboard.json is valid", () => {
  const j = JSON.parse(readFileSync(fileURLToPath(new URL("../public/agi/scoreboard.json", import.meta.url)), "utf8"));
  assert.deepEqual(checkScoreboard(j), []);
});

console.log(`${n} checks passed`);
