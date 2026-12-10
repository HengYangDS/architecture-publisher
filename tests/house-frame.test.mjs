import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { HOUSE, HOUSE_BODY, HOUSE_FRAME, bodyOf, frameOf } from "../src/house.mjs";
import { liveAreaOf } from "../src/overview/checks.mjs";
import { code, modules, root } from "./fixtures/source.mjs";

// Every position on a page follows from the page's size: the house tokens state the page's width and height and how
// far each line of a page's foot stands above the page's bottom edge, and the body, the key's line, the rule over the
// foot, the foot's line and the overview check's area are derived from them, so that a page of another size needs
// only its size declared. No page is typeset here.

/** The house's tokens with another page's size: the portrait page's width, at the reference tablet's height. */
const portrait = Object.freeze({
  ...HOUSE,
  page: Object.freeze({ ...HOUSE.page, width: 1200, height: 1600 }),
});

test("the house's own page keeps every position it has always had", () => {
  assert.deepEqual(
    { ...HOUSE_FRAME, body: { ...HOUSE_FRAME.body } },
    {
      width: 1600,
      height: 900,
      body: { x: 48, y: 112, width: 1504, height: 714 },
      key: 850,
      rule: 866,
      foot: 886,
    },
  );
  assert.deepEqual(frameOf(HOUSE), HOUSE_FRAME);
  assert.equal(HOUSE_BODY, HOUSE_FRAME.body);
  assert.ok(Object.isFrozen(HOUSE_FRAME) && Object.isFrozen(HOUSE_FRAME.body));
  assert.deepEqual({ ...liveAreaOf(HOUSE) }, { left: 48, right: 1552, top: 16, bottom: 892 });
});

test("a page of another size moves the body, the key, the rule, the foot and the check's area with it", () => {
  const frame = frameOf(portrait);
  const { width, height, margin } = portrait.page;
  // Each line of the foot keeps its distance from the page's bottom edge; the body keeps its top and its margins.
  const lower = height - HOUSE.page.height;
  assert.deepEqual([frame.width, frame.height], [width, height]);
  assert.deepEqual(
    { ...frame.body },
    {
      x: margin,
      y: HOUSE_BODY.y,
      width: width - 2 * margin,
      height: HOUSE_BODY.height + lower,
    },
  );
  assert.deepEqual(
    [frame.key, frame.rule, frame.foot],
    [HOUSE_FRAME.key + lower, HOUSE_FRAME.rule + lower, HOUSE_FRAME.foot + lower],
  );
  assert.deepEqual(bodyOf(portrait), frame.body);
  const live = liveAreaOf(HOUSE);
  assert.deepEqual(
    { ...liveAreaOf(portrait) },
    { left: margin, right: width - margin, top: live.top, bottom: live.bottom + lower },
  );
});

/**
 * The positions the class, the drawing and the colophon page wrote for the 1600 by 900 point page before they were
 * derived from it: the frame's body bottom, key, rule and foot, and the title page's title band, question, summary
 * band and byline. The bands' height, 640, is left out: the colophon page's scope is 640 points wide, a measure.
 */
const WRITTEN_FOR_ONE_PAGE = Object.freeze([826, 850, 866, 886, 900, 860, 992, 760, 796, 822, 846]);

/** Each such position a Typst file writes as a length, as `<file> writes <number>pt`. */
const writtenForOnePage = (found) =>
  found.flatMap(({ file, code: text }) =>
    WRITTEN_FOR_ONE_PAGE.filter((number) =>
      new RegExp(`(?<![\\w.])${number}pt\\b`, "u").test(text),
    ).map((number) => `${file} writes ${number}pt`),
  );

test("no Typst file writes a position of the 1600 by 900 point page that the page's size gives", async () => {
  assert.deepEqual(writtenForOnePage(await modules([".typ"])), []);
  const found = (text) => writtenForOnePage([{ file: "src/scratch.typ", code: code(text) }]);
  assert.deepEqual(found("hrule(760pt)\ntx(x, 1796pt, y)"), ["src/scratch.typ writes 760pt"]);
  assert.deepEqual(found("// the rule at 760pt\nblock(width: 640pt)"), []);
});

/** The class's derivation of the frame: each line's name and the distance above the page's bottom edge it reads. */
const typstFrame = (text) => {
  const block = /^#let _frame = \(\n([^)]*)\n\)$/mu.exec(text);
  assert.ok(block, "the class derives no _frame");
  const lines = block[1].split("\n");
  const read = lines.map((line) =>
    /^ {2}([\w-]+): page-height - _house\.edition\.fromBottom\.(\w+) \* 1pt,$/u.exec(line),
  );
  assert.ok(read.every(Boolean), `a line of _frame is not a distance above the page's bottom edge`);
  return Object.fromEntries(read.map((match) => [match?.[1], match?.[2]]));
};

test("the class derives each line of its frame as frameOf does: from the token of its name, up from the bottom edge", async () => {
  const typ = await fs.readFile(`${root}/src/overview/house.typ`, "utf8");
  assert.match(typ, /^#let page-height = _house\.page\.height \* 1pt$/mu);
  const lines = typstFrame(typ);
  // The body's bottom reads the body's distance; every other line reads the token of its own name.
  assert.deepEqual(lines, { "body-bottom": "body", key: "key", rule: "rule", foot: "foot" });
  assert.deepEqual(Object.values(lines).sort(), Object.keys(HOUSE.edition.fromBottom).sort());
  const own = Object.keys(HOUSE_FRAME).filter(
    (name) => !["width", "height", "body"].includes(name),
  );
  assert.deepEqual(
    own,
    Object.keys(lines).filter((name) => name !== "body-bottom"),
  );
});
