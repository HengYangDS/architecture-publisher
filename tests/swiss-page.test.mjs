import assert from "node:assert/strict";
import test from "node:test";
import { platesRecord } from "../src/plates/record.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { STANDS } from "./fixtures/plates-typeset.mjs";

test("the swiss record counts a cut wire's relation once and a path two parts claim once", () => {
  const model = minimalModel({
    editors: [{ name: "Yang HENG" }],
    groups: [],
    kinds: [{ id: "service", label: "Service" }],
    components: [
      { id: "a", label: "Alpha", kind: "service", details: [] },
      { id: "b", label: "Beta", kind: "service", details: [] },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
  });
  const plate = {
    page: 1,
    views: ["view-1"],
    width: 100,
    height: 100,
    ...STANDS,
    extent: { x: 0, y: 0, width: 100, height: 100 },
    title: "View 1",
    question: "What does view 1 show?",
    legend: [],
    runs: [{ component: "a" }, { component: "b" }],
    // A wire cut at a crossing is stroked in two runs, each naming the same relation.
    report: {
      paths: [{ relations: [{ id: "a-b" }] }, { relations: [{ id: "a-b" }] }],
    },
  };
  const facts = recordFacts({
    owned: new Map([
      ["a", ["x.mjs"]],
      ["b", ["x.mjs", "y.mjs"]],
    ]),
  });
  const { plates } = platesRecord({
    model,
    plates: [plate],
    icons: new Set(),
    facts,
    reading: { specimen: { id: "specimen", regions: {} }, relation: null, kinds: [] },
    publisher: "0",
    typst: "0",
    overview: false,
    page: "index.html",
    time: null,
  });
  const swiss = plates[0].swiss;
  assert.equal(swiss.counts.parts, 2);
  assert.equal(swiss.counts.relations, 1);
  assert.equal(swiss.counts.paths, 2);
});
