import assert from "node:assert/strict";
import test from "node:test";
import { historyOf } from "../src/plates/history.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";
import { evalPlates, plateOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The history page's record: the key nodes the author states in order, each with the date of its release tag read
// from the checkout and the change the author names, split into three reaches (two when six or fewer); the first
// reach runs left to right, the second right to left, the third left to right. A release not at the pin's history
// refuses the build; no key nodes or no checkout gives no page.

const words = () => platesWordsOf("en").history;

const tags = (...dates) => ({
  releases: [],
  tags: Object.fromEntries(
    dates.map(([name, date], at) => [name, { commit: String(at).repeat(40), date }]),
  ),
});

const nodes = (count) =>
  Array.from({ length: count }, (_, i) => ({
    name: `Node ${i + 1}`,
    release: `v0.${i + 1}.0`,
    change: `The change ${i + 1}.`,
  }));

const datesOf = (count) =>
  Array.from({ length: count }, (_, i) => [
    `v0.${i + 1}.0`,
    `2026-01-${String(i + 1).padStart(2, "0")}`,
  ]);

const modelFor = (count) =>
  modelWith({
    ...(count ? { history: nodes(count) } : {}),
    components: [{ id: "a", label: "Alpha" }],
    relations: [],
  });

test("the record draws each key node with its date and change and splits three reaches above six", () => {
  const model = modelFor(7);
  const h = historyOf(model, tags(...datesOf(7)), words());
  assert.equal(h.title, "History in time");
  assert.equal(h.question, "Which turns did the work take up to the pinned commit?");
  assert.equal(h.answer, "7 key nodes from 2026-01-01 to 2026-01-07, along the river.");
  assert.deepEqual(
    h.reaches.map((reach) => ({
      direction: reach.direction,
      from: reach.from,
      to: reach.to,
      names: reach.nodes.map((node) => node.name),
    })),
    [
      {
        direction: "right",
        from: "2026-01-01",
        to: "2026-01-03",
        names: ["Node 1", "Node 2", "Node 3"],
      },
      { direction: "left", from: "2026-01-04", to: "2026-01-05", names: ["Node 5", "Node 4"] },
      { direction: "right", from: "2026-01-06", to: "2026-01-07", names: ["Node 6", "Node 7"] },
    ],
  );
  assert.deepEqual(h.reaches[0].nodes[0], {
    name: "Node 1",
    date: "2026-01-01",
    change: "The change 1.",
  });
  assert.deepEqual(
    h.legend.map((entry) => entry.mark),
    ["dot"],
  );
});

test("six key nodes make two reaches and one makes one", () => {
  const six = historyOf(modelFor(6), tags(...datesOf(6)), words());
  assert.deepEqual(
    six.reaches.map((reach) => [reach.direction, reach.nodes.length]),
    [
      ["right", 3],
      ["left", 3],
    ],
  );
  const one = historyOf(modelFor(1), tags(...datesOf(1)), words());
  assert.deepEqual(
    one.reaches.map((reach) => [reach.direction, reach.nodes.length]),
    [["right", 1]],
  );
});

test("a release not reachable from the pin refuses the build; no key nodes or no checkout gives no page", () => {
  const model = modelFor(2);
  assert.throws(
    () => historyOf(model, tags(["v0.1.0", "2026-01-01"]), words()),
    (error) => error.code === "model_history_release_unknown",
  );
  assert.equal(historyOf(modelFor(0), tags(), words()), null);
  assert.equal(historyOf(model, null, words()), null);
});

test("the page stands after the opened part page and before the index, bookmarked and listed", async (t) => {
  const model = modelFor(4);
  const facts = factsWith({ a: measured({ "a.mjs": 10 }) });
  const history = tags(...datesOf(4));
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a"])], facts, history }, PAGE);
  const page = set.headings.find(({ label }) => label === "archpub-history")?.page;
  const opened = set.headings.find(({ label }) => label === "archpub-opened")?.page;
  const index = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(opened < page && page < index, `${opened} ${page} ${index}`);
  const texts = set.boxes.filter(({ page: at }) => at === page).map(({ text }) => text);
  for (const said of [
    "Repository 3/4",
    words().title,
    words().question,
    words().answer({ nodes: 4, from: "2026-01-01", to: "2026-01-04" }),
    "Node 1",
    "2026-01-01",
    "The change 1.",
    "2026-01-01 – 2026-01-02",
    "2026-01-03 – 2026-01-04",
    words().legend.dot,
  ])
    assert.ok(
      texts.some((text) => text.includes(said)),
      `${said}: ${texts.join(" | ")}`,
    );
});

test("every language sets its history page in its words", async (t) => {
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const model = modelWith({
      locale,
      history: nodes(4),
      components: [{ id: "a", label: "Alpha" }],
      relations: [],
    });
    const facts = factsWith({ a: measured({ "a.mjs": 10 }) });
    const set = await evalPlates(
      t,
      { model, plates: [plateOf(1, ["a"])], facts, history: tags(...datesOf(4)) },
      PAGE,
    );
    const page = set.headings.find(({ label }) => label === "archpub-history")?.page;
    const texts = set.boxes.filter(({ page: at }) => at === page).map(({ text }) => text);
    assert.ok(texts.includes(platesWordsOf(locale).history.title), locale);
  }
});
