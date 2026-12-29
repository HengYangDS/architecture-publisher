import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..");

/** A quotation of conversation set in corner brackets. */
const QUOTES_CONVERSATION = /「|」/u;

/** A decision attributed to what the owner said, preferred or asked. */
const ATTRIBUTES_TO_SAYING =
  /\bthe owner(?:'s)? (?:words?|rulings?|remarks?|sentences?|preference|delegation|delegate|own)\b|\bthe owner (?:said|asked|chose|decided|approved|ruled|directed|agreed|restated|widened|named|rejected|preferred|consented|wrote|answered|confirmed|requested|required|wanted|selected|picked|spoke|told)\b/iu;

/**
 * The lines of a documentation text that quote conversation or attribute a decision to what a person said,
 * counted from one.
 * @param {string} text
 * @returns {number[]}
 */
function nonObjectiveLines(text) {
  return text
    .split("\n")
    .flatMap((line, index) =>
      QUOTES_CONVERSATION.test(line) || ATTRIBUTES_TO_SAYING.test(line) ? [index + 1] : [],
    );
}

test("a quotation or an attribution to what the owner said is found on its line", () => {
  assert.deepEqual(
    nonObjectiveLines("The result stands.\nThe owner said the page is too full.\n"),
    [2],
  );
  assert.deepEqual(nonObjectiveLines("It follows the owner's ruling of 2026-11-19."), [1]);
  assert.deepEqual(nonObjectiveLines("A block reads 「作品定位」."), [1]);
  for (const fine of [
    "The owner of the rule decides.",
    "The owner's environment holds a session.",
    "The decision of 2026-11-19 stands.",
  ])
    assert.deepEqual(nonObjectiveLines(fine), [], fine);
});

test("no page under docs quotes conversation or attributes a decision to what the owner said", async () => {
  const found = [];
  const entries = await fs
    .readdir(path.join(root, "docs"), { withFileTypes: true, recursive: true })
    .catch(() => []);
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
    const relative = path.relative(root, path.join(entry.parentPath, entry.name));
    const text = await fs.readFile(path.join(root, relative), "utf8");
    for (const line of nonObjectiveLines(text)) found.push(`${relative}:${line}`);
  }
  assert.deepEqual(found, []);
});
