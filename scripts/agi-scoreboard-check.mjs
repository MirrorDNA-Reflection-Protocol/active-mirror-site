#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const STATUSES = ["off", "part", "pass"];

export function checkScoreboard(obj) {
  const problems = [];
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return ["board must be an object"];
  if (typeof obj.updated !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(obj.updated)) problems.push("updated must be YYYY-MM-DD");
  if (!Array.isArray(obj.tests)) return [...problems, "tests must be a list"];
  const ids = obj.tests.map((t) => t && t.id);
  if (obj.tests.length !== 5 || [1, 2, 3, 4, 5].some((id) => ids.filter((x) => x === id).length !== 1)) {
    problems.push("test ids must be exactly 1 to 5");
  }
  for (const t of obj.tests) {
    if (!t || typeof t !== "object") { problems.push("a test entry is not an object"); continue; }
    const p = `test ${t.id}`;
    if (!STATUSES.includes(t.status)) problems.push(`${p}: status must be off, part or pass`);
    for (const k of ["name", "label", "question", "how"]) {
      if (typeof t[k] !== "string" || !t[k].trim()) problems.push(`${p}: ${k} is missing`);
    }
    if (!Array.isArray(t.evidence) || t.evidence.length === 0) { problems.push(`${p}: evidence is missing`); continue; }
    for (const e of t.evidence) {
      if (!e || typeof e.text !== "string" || !e.text.trim()) problems.push(`${p}: an evidence item has no text`);
      if (e && e.link !== undefined && !(typeof e.link === "string" && e.link.startsWith("https://"))) problems.push(`${p}: evidence link must start with https://`);
    }
    if (t.status === "pass" && !t.evidence.some((e) => e && typeof e.link === "string" && e.link.startsWith("https://"))) {
      problems.push(`${p}: pass needs a linked proof`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) { console.error("usage: agi-scoreboard-check.mjs FILE"); process.exit(1); }
  let obj;
  try { obj = JSON.parse(readFileSync(file, "utf8")); } catch (e) { console.error(`cannot read ${file}: ${e.message}`); process.exit(1); }
  const problems = checkScoreboard(obj);
  if (problems.length) { for (const p of problems) console.error(p); process.exit(1); }
  console.log("Scoreboard OK");
}
