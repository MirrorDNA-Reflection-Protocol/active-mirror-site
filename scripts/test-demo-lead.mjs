#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { buildWhatsAppUrl, WHATSAPP, MAX_PROBLEM } = await import("../public/demo/lead.js");
const PREFIX = "https://wa.me/917756858857?text=";
const decode = (u) => decodeURIComponent(u.slice(PREFIX.length));
let n = 0;
function check(name, fn) { fn(); n += 1; console.log(`ok - ${name}`); }

check("constants", () => { assert.equal(WHATSAPP, "917756858857"); assert.equal(MAX_PROBLEM, 1500); });

check("url starts with the wa.me prefix", () => assert.ok(buildWhatsAppUrl("p", "n", "o").startsWith(PREFIX)));

check("5000-char problem is capped to <=1800 chars and ends with the email note", () => {
  const url = buildWhatsAppUrl("x".repeat(5000), "Asha", "Co-op");
  const text = decode(url);
  assert.ok(text.length <= 1800, `length ${text.length}`);
  const problem = text.split("Problem: ")[1].split("\nName: ")[0];
  assert.ok(problem.endsWith("… (more by email)"), problem.slice(-30));
  assert.ok(problem.length <= MAX_PROBLEM);
});

check("huge name and org cannot push the message past 1800", () => {
  const text = decode(buildWhatsAppUrl("x".repeat(5000), "n".repeat(5000), "o".repeat(5000)));
  assert.ok(text.length <= 1800, `length ${text.length}`);
});

check("short problem is untouched", () => {
  const text = decode(buildWhatsAppUrl("short one", "A", "B"));
  assert.ok(text.includes("Problem: short one\n"));
  assert.ok(!text.includes("more by email"));
});

check("empty or blank name/org become -", () => {
  const text = decode(buildWhatsAppUrl("p", "", "   "));
  assert.ok(text.includes("Name: -\n") && text.endsWith("Organisation: -"));
});

check("&, # and newlines survive decodeURIComponent", () => {
  const p = "a&b #1\nline2 100% ?x=1";
  const url = buildWhatsAppUrl(p, "N&M", "O#1");
  assert.ok(!url.slice(PREFIX.length).includes("&") && !url.slice(PREFIX.length).includes("#"));
  const text = decode(url);
  assert.ok(text.includes(p) && text.includes("N&M") && text.includes("O#1"));
});

check("page loads lead.js as a module and lists the seven offers in order", () => {
  const html = readFileSync(fileURLToPath(new URL("../public/demo/index.html", import.meta.url)), "utf8");
  assert.ok(/<script type="module"/.test(html) && html.includes("./lead.js"));
  const order = ["Software and dashboards", "Private AI on your own machine", "Your own AI team", "AI that proves what it did", "AI video ads", "Scam protection", "Something else"];
  const cards = [...html.matchAll(/<div class="offer"><b>([^<]+)<\/b>/g)].map((m) => m[1]);
  assert.deepEqual(cards, order);
  assert.ok(html.includes("Runs inside your office, so your data stays with you."));
  assert.ok(html.includes("Every step recorded so you can check it. We also test AI tools before you trust them."));
});

check("page carries the privacy note: what is kept, who sees it, how to delete", () => {
  const html = readFileSync(fileURLToPath(new URL("../public/demo/index.html", import.meta.url)), "utf8");
  const m = html.match(/<p class="alt privacy">([\s\S]*?)<\/p>/);
  assert.ok(m, "no privacy note");
  const note = m[1];
  assert.ok(note.includes("We keep only what you send here"));
  assert.ok(note.includes("to build your demo and reply"));
  assert.ok(note.includes("deleted"));
  assert.ok(note.includes('href="/privacy/"'));
  assert.ok(html.indexOf('class="alt privacy"') < html.indexOf("</form>"), "note must sit inside the form");
});

console.log(`${n} checks passed`);
