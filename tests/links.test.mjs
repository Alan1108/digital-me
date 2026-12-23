// Catches typos in lib/links.json before they are published.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const links = JSON.parse(readFileSync(new URL("../lib/links.json", import.meta.url), "utf8"));

test("every link is complete and has a unique, safe URL", () => {
  assert.ok(links.length > 0);
  for (const l of links) {
    assert.ok(["projects", "social", "contact"].includes(l.section), `bad section: ${l.url}`);
    assert.ok(l.title_en && l.title_es, `missing title: ${l.url}`);
    assert.equal(typeof l.note_en, "string", `missing note_en: ${l.url}`);
    assert.equal(typeof l.note_es, "string", `missing note_es: ${l.url}`);
    assert.match(l.url, /^(https:\/\/|mailto:)/);
  }
  assert.equal(new Set(links.map((l) => l.url)).size, links.length, "duplicated URL");
});
