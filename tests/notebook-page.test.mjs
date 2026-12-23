import assert from "node:assert/strict";
import test from "node:test";
import { handArrow, handRect, handStroke, hatch } from "../src/poster/hand.mjs";
import { HOUSE } from "../src/house.mjs";
import { styledView } from "../src/poster/compose/plates/compositions.mjs";
import { compositionOf } from "../src/poster/compose/composition.mjs";
import { platesRecord } from "../src/plates/record.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { minimalModel } from "./fixtures/models.mjs";

const HAND = Object.freeze({
  amp: 1.65,
  pitch: 39,
  second: 0.55,
  gap: 10.5,
  hatchWidth: 0.13,
  hatchOpacity: 0.7,
});

test("the hand-drawn strokes are deterministic, in two passes, and wobble off the straight line", () => {
  const a = handRect(0, 0, 100, 60, 7, HAND);
  const b = handRect(0, 0, 100, 60, 7, HAND);
  assert.deepEqual(a, b);
  assert.deepEqual(
    a.map(({ share }) => share),
    [1, 0.55],
  );
  // The ends stay where the points put them; the points between are moved off the line by the wobble.
  const points = (d) =>
    d
      .split(/[ML]/)
      .filter(Boolean)
      .map((pair) => pair.trim().split(" ").map(Number));
  const [first] = points(a[0].d);
  assert.deepEqual(first, [-2, 0]);
  assert.notDeepEqual(a[0].d, a[1].d);
  assert.ok(points(a[0].d).some(([x, y]) => Math.abs(y - (x + 2) * (1 / 101)) > 0.2));
  // A different seed draws a different stroke.
  assert.notEqual(handRect(0, 0, 100, 60, 8, HAND)[0].d, a[0].d);
  // An arrowhead is two strokes of two passes, each from the tip to a base corner.
  const head = handArrow([10, 10], [0, 5], [0, 15], 3, HAND);
  assert.equal(head.length, 4);
  assert.ok(head[0].d.startsWith("M10 10"));
  assert.ok(head[2].d.startsWith("M10 10"));
  assert.equal(
    handStroke(
      [
        [0, 0],
        [50, 0],
      ],
      1,
      HAND,
    ).length,
    2,
  );
});

test("the hatch fills a field with 45-degree lines at its gap, clipped to the field", () => {
  const lines = hatch(0, 0, 100, 50, HAND);
  assert.ok(lines.length > 0);
  for (const { d, width, opacity } of lines) {
    const [[xa, ya], [xb, yb]] = d
      .replace(/^M/, "")
      .split(" L")
      .map((pair) => pair.split(" ").map(Number));
    assert.ok(xa >= 0 && xb <= 100 && ya >= 0 && yb <= 50);
    assert.ok(Math.abs(xb - xa - (ya - yb)) < 0.21);
    assert.equal(width, 10.5 * 0.13);
    assert.equal(opacity, 0.7);
  }
});

test("a style that names a composition draws every view it can in it, and the rules decide only where none is named", () => {
  const style = { tokens: { style: { figure: { composition: "tiers" } } } };
  const shapes = { ring: () => null, path: () => null };
  // A dense view whose figure in tiers has many route defects: the matrix's rule takes it as a matrix, and a style
  // that names tiers draws it in tiers in both languages; a view its author names keeps its own name.
  const dense = {
    id: "v",
    components: Array.from({ length: 9 }, (_, index) => ({ id: `c${index}` })),
    relations: [],
  };
  assert.equal(compositionOf(dense, 5, shapes), "matrix");
  assert.equal(styledView(dense, style).composition, "tiers");
  assert.equal(compositionOf(styledView(dense, style), 5, shapes), "tiers");
  assert.equal(styledView({ ...dense, composition: "matrix" }, style).composition, "matrix");
});

test("a page's regions give its figure and its side column one top, one bottom and the page's margins", () => {
  const { width, height } = HOUSE.page;
  for (const [name, at] of [
    ["notebook", "right"],
    ["swiss", "left"],
  ]) {
    const { regions, body, side } = HOUSE.styles[name].page;
    assert.equal(regions.side.at, at);
    assert.deepEqual([body.top, body.bottom], [regions.top, height - regions.bottom]);
    assert.deepEqual([side.top, side.bottom], [body.top, body.bottom]);
    assert.equal(side.right - side.left, regions.side.width);
    const [first, second] = at === "right" ? [body, side] : [side, body];
    assert.deepEqual([first.left, second.right], [regions.margin, width - regions.margin]);
    assert.equal(second.left - first.right, regions.side.gutter);
  }
  assert.equal(HOUSE.styles.register.page?.side, undefined);
});

test("the notebook record holds the summary's first sentence, the plate's place, its key's samples and the foot's facts", () => {
  const model = minimalModel({
    locale: "en",
    title: "Work",
    license: "MIT",
    editors: [{ name: "Yang HENG" }],
    groups: [],
    kinds: [
      { id: "admission", label: "Admission", category: "security" },
      { id: "store", label: "Store", category: "database" },
    ],
    components: [
      { id: "a", label: "Alpha", kind: "admission", details: [] },
      { id: "b", label: "Beta", kind: "store", details: [] },
      { id: "c", label: "Gamma", kind: "store", details: [] },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
  });
  const plate = {
    page: 1,
    views: ["view-1"],
    width: 100,
    height: 100,
    extent: { x: 0, y: 0, width: 100, height: 100 },
    title: "View 1",
    question: "What does view 1 show?",
    summary: "First fact; second fact. Third fact.",
    legend: [],
    samples: [{ svg: "<svg/>", width: 72, height: 48, kinds: [{ label: "Store", count: 2 }] }],
    runs: [{ component: "a" }, { component: "b" }, { component: "c" }],
    report: { paths: [] },
  };
  const facts = recordFacts({ owned: new Map([["a", ["x.mjs"]]]) });
  const { plates } = platesRecord({
    model,
    plates: [plate],
    icons: new Set(),
    facts,
    reading: { specimen: { id: "specimen", regions: {} }, relation: null, kinds: [] },
    publisher: "0.30.0",
    typst: "0",
    overview: false,
    page: "index.html",
    time: null,
  });
  const [{ notebook, samples }] = plates;
  assert.deepEqual(samples, plate.samples);
  assert.equal(notebook.note, "First fact.");
  assert.equal(notebook.plate, "Plate 01 of 1");
  assert.equal(notebook.key, "Key");
  assert.equal(notebook.foot.work, "Work");
  assert.equal(notebook.foot.publisher, "Architecture Publisher 0.30.0");
  assert.equal(notebook.foot.license, "MIT");
});
