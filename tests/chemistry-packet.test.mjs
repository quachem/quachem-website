// Tests for scripts/chemistry-packet.mjs, which reads the chemistry checks list into the data
// behind the chemistry review page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parsePacket } from "../scripts/chemistry-packet.mjs";

const OPTIONS = { appBlob: "https://github.com/o/r/blob/v1", issuesUrl: "https://github.com/o/r/issues" };
const fixture = readFileSync(new URL("./fixtures/checks.md", import.meta.url), "utf8");
const parse = (text) => parsePacket(text, OPTIONS);
const item = (code) => parse(fixture).groups.flatMap((g) => g.items).find((i) => i.code === code);

test("the fixture parses into two groups with their item codes in order", () => {
  const { groups } = parse(fixture);
  assert.deepEqual(groups.map((g) => [g.title, g.items.map((i) => i.code)]), [
    ["Methods and basis sets", ["A1", "A2"]],
    ["Numerical settings", ["B1"]],
  ]);
});

test("an item's fields are read as given", () => {
  const a1 = item("A1");
  assert.equal(a1.label, "Default method");
  assert.equal(a1.priority, true);
  assert.equal(a1.now, "r2SCAN-3c (def2-mTZVPP), CPU only");
  assert.equal(a1.check, "Is r2SCAN-3c a sensible default?");
  assert.equal(a1.setInHtml, "<code>core/defaults.py</code>");
});

test("an item without a Priority line is not a priority item", () => {
  assert.equal(item("A2").priority, false);
});

test("'Checked by: nobody yet' gives an empty credit list", () => {
  assert.deepEqual(item("A1").checkedBy, []);
});

test("'Checked by' credits are split on semicolons and link their issue", () => {
  assert.deepEqual(item("A2").checkedBy, [
    { name: "A. Chemist, Example University", issue: 12, url: "https://github.com/o/r/issues/12" },
    { name: "B. Chemist", issue: null, url: null },
  ]);
});

test("details render paragraphs, a bold update line and a relative link into the app's docs", () => {
  assert.equal(
    item("A1").detailsHtml,
    '<p>Every job that keeps the default uses this method. See <a href="https://github.com/o/r/blob/v1/docs/evidence/run.md">the evidence</a>.</p>\n' +
      "<ul><li><strong>Update 2026-12-01:</strong> GPU support is merged upstream.</li></ul>",
  );
});

test("details escape HTML and join a list item's indented continuation line", () => {
  assert.equal(
    item("A2").detailsHtml,
    "<p>The notes read:</p>\n" +
      "<ul><li>r2SCAN-3c: &quot;fast &lt;and&gt; cheap&quot; and accurate.</li><li>HF: no correlation.</li></ul>",
  );
});

test("the Notes section is not read as a group", () => {
  assert.equal(parse(fixture).groups.some((g) => g.title === "Notes"), false);
});

test("an item without a Now line fails with the item's code and line", () => {
  assert.throws(() => parse(fixture.replace("- Now: def2-TZVP\n", "")), { message: 'item A2 (line 19): no "- Now:" line' });
});

test("an item code used twice fails", () => {
  assert.throws(() => parse(fixture.replace("### A2. Default basis set", "### A1. Default basis set")), /item A1 appears twice/);
});

test("a heading without a code fails", () => {
  assert.throws(() => parse(fixture.replace("### A2. Default basis set", "### Default basis set")), /must read "### A1. Label"/);
});

test("an item whose letter differs from its group's fails", () => {
  assert.throws(() => parse(fixture.replace("### A2.", "### C2.")), /item C2 is in the group of A items/);
});

test("a group's introduction is kept, and a group without one has an empty introduction", () => {
  const text = fixture.replace("## Numerical settings\n", "## Numerical settings\n\nThese cover the `grid`.\n");
  assert.deepEqual(parse(text).groups.map((g) => [g.intro, g.introHtml]), [
    ["", ""],
    ["These cover the `grid`.", "<p>These cover the <code>grid</code>.</p>"],
  ]);
});

test("a field before a group's first item heading fails", () => {
  assert.throws(() => parse(fixture.replace("### B1. DFT grid\n", "")), /a list in group "Numerical settings" before its first item/);
});

test("a group with no items fails", () => {
  assert.throws(() => parse(fixture.replace("## Numerical settings", "## Empty group\n\n## Numerical settings")), /group "Empty group" \(line \d+\) has no items/);
});

test("a Priority value other than yes fails", () => {
  assert.throws(() => parse(fixture.replace("- Priority: yes", "- Priority: no")), /"- Priority:" must be "yes"/);
});

test("a field line after the fields without a blank line fails", () => {
  assert.throws(() => parse(fixture.replace("- Checked by: nobody yet\n\nEvery", "- Checked by: nobody yet\n- Notes: x\nEvery")), /fields must be followed by a blank line/);
});

test("a table in the details fails", () => {
  assert.throws(() => parse(fixture.replace("The notes read:", "| a | b |")), /item A2 .*tables/);
});

test("a nested list in the details fails", () => {
  assert.throws(() => parse(fixture.replace("  and accurate.", "  - nested")), /nested lists are not supported/);
});

test("a second Check line in an item fails", () => {
  assert.throws(() => parse(fixture.replace("- Check: Is def2-TZVP", "- Check: x\n- Check: Is def2-TZVP")), /second "- Check:" line/);
});
