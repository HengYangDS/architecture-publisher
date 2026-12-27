import assert from "node:assert/strict";
import test from "node:test";
import { historyOf } from "../src/plates/history.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";
import { validateModel } from "../src/model/load.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { evalPlates, plateOf, recordOf } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import { PAGE, factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The history in time page: the releases reachable from the pin, oldest first, each with its date, a bar for the
// commits since the release before and the files changed. The rows take the pages they need as the index's do; no
// checkout or no release gives no page.

const wordsOf = (locale) => platesWordsOf(locale).history;

const releases = (count) =>
  Array.from({ length: count }, (_, i) => ({
    name: `v0.${i + 1}.0`,
    commit: String(i).padStart(40, "0"),
    date: `2026-01-${String((i % 28) + 1).padStart(2, "0")}`,
    time: 1767225600 + i * 86400,
    commits: i + 1,
    files: (i + 1) * 2,
  }));

const history = (count = 2) => ({ releases: releases(count) });

const partModel = () =>
  modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: ["src/a.mjs"] }],
  });

const partFacts = () =>
  factsWith({ a: measured({ "src/a.mjs": 2048 }), b: measured({ "src/b.mjs": 1024 }) });

test("the record lists the releases oldest first with their texts, families, day positions and declared scale", () => {
  const words = wordsOf("en");
  const o = historyOf(history(), words);
  assert.equal(o.title, words.title);
  assert.equal(o.lead, words.lead);
  assert.equal(o.question, words.question);
  assert.equal(
    o.answer,
    "2 releases over 2 days, in 2 families; the first is cumulative and the rest count from the release before.",
  );
  assert.deepEqual(o.rows, [
    {
      name: "v0.1.0",
      date: "2026-01-01",
      commitsText: "1 commit",
      filesText: "2 files",
      day: 0,
      time: 1767225600,
      family: "v0.1",
      commits: 1,
      files: 2,
      cumulative: true,
      slot: 0,
      slots: 1,
    },
    {
      name: "v0.2.0",
      date: "2026-01-02",
      commitsText: "2 commits",
      filesText: "4 files",
      day: 1,
      time: 1767312000,
      family: "v0.2",
      commits: 2,
      files: 4,
      cumulative: false,
      slot: 0,
      slots: 1,
    },
  ]);
  assert.deepEqual(o.families, [
    { name: "v0.1", count: 1, from: "2026-01-01", to: "2026-01-01" },
    { name: "v0.2", count: 1, from: "2026-01-02", to: "2026-01-02" },
  ]);
  assert.deepEqual(o.scale, { kind: "linear", max: 2, ticks: [0, 2] });
  assert.equal(o.days, 1);
  assert.equal(o.scaleText, "Linear scale: 0 2");
  assert.equal(historyOf(null, words), null);
  assert.equal(historyOf({ releases: [] }, words), null);
  assert.equal(historyOf(undefined, words), null);
});

test("the page stands after the opened part page and before the index, bookmarked and listed in the contents", async (t) => {
  const model = partModel();
  const facts = partFacts();
  const set = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["a", "b"])], facts, history: history() },
    PAGE,
  );
  // Title page, contents, the reading page, the plate, the two structure pages, the opened part page, the
  // history page, the index.
  assert.equal(set.pages, 9);
  assert.deepEqual(
    set.headings.find(({ label }) => label === "archpub-history"),
    { label: "archpub-history", outlined: false, bookmarked: true, page: 8 },
  );
  assert.equal(set.headings.find(({ label }) => label === "archpub-opened")?.page, 7);
  assert.equal(set.headings.find(({ label }) => label === "archpub-index")?.page, 9);
  assert.ok(
    set.links.some(({ page, to }) => page === 2 && to === "archpub-history"),
    "the contents lists the history page's row",
  );
  const texts = set.boxes.filter(({ page }) => page === 8).map(({ text }) => text);
  const words = wordsOf("en");
  for (const said of [
    words.title,
    words.lead,
    words.question,
    "v0.1.0",
    "v0.2.0",
    "2026-01-01",
    "2026-01-02",
    "1 commit",
    "2 commits",
    "2 files",
    "4 files",
  ])
    assert.ok(texts.includes(said), `${said}: ${texts.join(" | ")}`);
});

test("many releases continue on further pages under the same head and before the index", async (t) => {
  const model = partModel();
  const facts = partFacts();
  const count = 80;
  const set = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["a", "b"])], facts, history: history(count) },
    PAGE,
  );
  const indexPage = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(indexPage > 8, `expected the history to take pages, index on ${indexPage}`);
  // The last release stands on a page after the first history page.
  const last = releases(count).at(-1);
  const lastBox = set.boxes.find(({ text }) => text === last.name);
  assert.ok(lastBox && lastBox.page > 7 && lastBox.page < indexPage, JSON.stringify(lastBox));
  // The continued page repeats the head's title and lead.
  assert.ok(
    set.boxes.some(({ page, text }) => page === lastBox.page && text === wordsOf("en").title),
    "the continued page carries the head",
  );
});

test("every language sets its history page in its words", async (t) => {
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const words = wordsOf(locale);
    const model = validateModel(minimalModel({ locale }));
    const facts = recordFacts({ date: "2026-11-10" });
    const set = await evalPlates(
      t,
      { model, plates: [plateOf(1, ["a", "b"])], facts, history: history() },
      PAGE,
    );
    const historyPage = set.headings.find(({ label }) => label === "archpub-history")?.page;
    assert.ok(historyPage, locale);
    const texts = set.boxes.filter(({ page }) => page === historyPage).map(({ text }) => text);
    for (const said of [
      words.title,
      words.lead,
      words.commits(1),
      words.commits(2),
      words.files(2),
      words.files(4),
    ])
      assert.ok(texts.includes(said), `${locale}: ${said}`);
    // The lead stands on one line within the body's width.
    const lead = set.boxes.find(({ page, text }) => page === historyPage && text === words.lead);
    assert.ok(lead, `${locale}: no lead box`);
    assert.ok(lead.x + lead.w <= 1600 - 48 + 0.5, `${locale}: the lead ends at ${lead.x + lead.w}`);
  }
});

test("a release that brings no commit draws no bar and keeps its row", async (t) => {
  const words = wordsOf("en");
  const empty = {
    releases: [
      {
        name: "v0.1.0",
        commit: "0".repeat(40),
        date: "2026-01-01",
        time: 1767225600,
        commits: 0,
        files: 0,
      },
    ],
  };
  const [row] = historyOf(empty, words).rows;
  assert.equal(row.cumulative, true);
  assert.equal(row.commits, 0);
  assert.equal(row.commitsText, "0 commits");
  assert.equal(row.filesText, "0 files");
  const set = await evalPlates(
    t,
    { model: partModel(), plates: [plateOf(1, ["a", "b"])], facts: partFacts(), history: empty },
    PAGE,
  );
  assert.equal(set.pages, 9);
  assert.ok(set.boxes.some(({ page, text }) => page === 8 && text === "v0.1.0"));
});

test("a delivery at a checkout with a release tag records the history; one without a checkout or a tag has none", () => {
  const model = partModel();
  const facts = partFacts();
  const recorded = recordOf({ model, plates: [], facts, history: history() }).history;
  assert.deepEqual(recorded, {
    ...historyOf(history(), wordsOf("en")),
    section: "Repository 3/4",
    continued: "Repository 3/4 cont.",
  });
  assert.equal(recordOf({ model, plates: [], facts }).history, null);
  assert.equal(recordOf({ model, plates: [], facts, history: { releases: [] } }).history, null);
  assert.equal(recordOf({ model, plates: [], facts: recordFacts() }).history, null);
});

test("two releases of one family share one lane, from the first date to the last", () => {
  const words = wordsOf("en");
  const h = historyOf(
    {
      releases: [
        {
          name: "v1.1",
          commit: "0".repeat(40),
          date: "2026-01-01",
          time: 1767225600,
          commits: 0,
          files: 0,
        },
        {
          name: "v1.2",
          commit: "1".repeat(40),
          date: "2026-01-03",
          time: 1767398400,
          commits: 4,
          files: 2,
        },
        {
          name: "v2.1",
          commit: "2".repeat(40),
          date: "2026-01-05",
          time: 1767571200,
          commits: 2,
          files: 1,
        },
      ],
    },
    words,
  );
  assert.deepEqual(h.families, [
    { name: "v1", count: 2, from: "2026-01-01", to: "2026-01-03" },
    { name: "v2", count: 1, from: "2026-01-05", to: "2026-01-05" },
  ]);
  assert.deepEqual(
    h.rows.map((row) => row.family),
    ["v1", "v1", "v2"],
  );
  // A release named by its date alone keeps its whole name as its family.
  const dated = historyOf(
    {
      releases: [
        {
          name: "20260101",
          commit: "0".repeat(40),
          date: "2026-01-01",
          time: 1767225600,
          commits: 0,
          files: 0,
        },
      ],
    },
    words,
  );
  assert.equal(dated.rows[0].family, "20260101");
});

test("more than twelve families group their lanes by series", () => {
  const words = wordsOf("en");
  const releases = Array.from({ length: 13 }, (_, i) => ({
    name: `v0.${i + 1}.0`,
    commit: String(i).repeat(40).slice(0, 40),
    date: `2026-01-${String(i + 1).padStart(2, "0")}`,
    time: 1767225600 + i * 86400,
    commits: i + 1,
    files: i + 1,
  }));
  const h = historyOf({ releases }, words);
  assert.deepEqual(h.families, [{ name: "v0", count: 13, from: "2026-01-01", to: "2026-01-13" }]);
  assert.ok(h.rows.every((row) => row.family === "v0"));
  assert.match(h.answer, /in 1 family;/u);
  const mixed = historyOf(
    {
      releases: [
        ...Array.from({ length: 7 }, (_, i) => ({
          name: `v0.${i + 1}`,
          commit: String(i).repeat(40).slice(0, 40),
          date: "2026-01-01",
          time: 1767225600,
          commits: 0,
          files: 0,
        })),
        ...Array.from({ length: 7 }, (_, i) => ({
          name: `v1.${i + 1}`,
          commit: String(i + 7)
            .repeat(40)
            .slice(0, 40),
          date: "2026-01-02",
          time: 1767312000,
          commits: 1,
          files: 1,
        })),
      ],
    },
    words,
  );
  assert.deepEqual([...new Set(mixed.rows.map((row) => row.family))], ["v0", "v1"]);
});
