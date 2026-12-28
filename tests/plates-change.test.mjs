import assert from "node:assert/strict";
import test from "node:test";
import { changeOf } from "../src/plates/change.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";
import { evalPlates, plateOf } from "./fixtures/plates-typeset.mjs";
import { PAGE, factsWith, measured, modelWith } from "./fixtures/opened-part.mjs";

// The change page's record: the cards the author states in their order, each its name, title, why, what and the
// labels of the parts it names; the previous release read from the checkout and named in the answer. A part id
// naming no component refuses the build; no changes or no earlier release gives no page.

const words = () => platesWordsOf("en").change;

const modelFor = (changes = []) =>
  modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
    ...(changes.length ? { changes } : {}),
  });

const earlier = {
  earlier: { name: "v0.1.0", commit: "0".repeat(40) },
  later: { release: "v0.2.0", commit: "1".repeat(40) },
};

test("the cards stand in the stated order with their parts' labels and the answer names the previous release", () => {
  const model = modelFor([
    {
      name: "cli-surface",
      title: "A command line's surface",
      why: "The contract said nothing.",
      what: "A CLI surface section.",
      parts: ["a", "b"],
    },
    { name: "no-parts", title: "A change with no parts", why: "Why.", what: "What." },
  ]);
  const c = changeOf(model, earlier, words());
  assert.equal(c.title, "Change between two pins");
  assert.equal(c.question, "What changed from the release before to the pinned commit, and why?");
  assert.equal(c.answer, "2 changes since v0.1.0: why each happened and what it changed.");
  assert.deepEqual(c.cards, [
    {
      name: "cli-surface",
      title: "A command line's surface",
      why: "The contract said nothing.",
      what: "A CLI surface section.",
      parts: ["Alpha", "Beta"],
    },
    { name: "no-parts", title: "A change with no parts", why: "Why.", what: "What.", parts: [] },
  ]);
  assert.deepEqual(c.labels, { why: "Why", what: "What changed", parts: "Parts" });
});

test("a part the model does not hold is refused; no changes or no earlier release gives no page", () => {
  const bad = modelFor([{ name: "x", title: "X", why: "Y", what: "Z", parts: ["nope"] }]);
  assert.throws(
    () => changeOf(bad, earlier, words()),
    (error) => error.code === "model_changes_part_unknown",
  );
  assert.equal(changeOf(modelFor([]), earlier, words()), null);
  assert.equal(
    changeOf(modelFor([{ name: "x", title: "X", why: "Y", what: "Z" }]), null, words()),
    null,
  );
});

test("the page stands after the history page and before the index, bookmarked and listed", async (t) => {
  const model = modelWith({
    components: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ],
    relations: [],
    changes: [
      {
        name: "cli-surface",
        title: "A command line's surface",
        why: "The contract said nothing.",
        what: "A CLI surface section.",
        parts: ["a"],
      },
      { name: "second", title: "Second card", why: "Why.", what: "What." },
    ],
  });
  const facts = factsWith({ a: measured({ "a.mjs": 10 }), b: measured({ "b.mjs": 10 }) });
  const history = { releases: [], tags: {} };
  const set = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["a", "b"])], facts, history, change: earlier },
    PAGE,
  );
  const page = set.headings.find(({ label }) => label === "archpub-change")?.page;
  const opened = set.headings.find(({ label }) => label === "archpub-opened")?.page;
  const index = set.headings.find(({ label }) => label === "archpub-index")?.page;
  assert.ok(opened < page && page < index, `${opened} ${page} ${index}`);
  const texts = set.boxes.filter(({ page: at }) => at === page).map(({ text }) => text);
  for (const said of [
    "Repository 4/4",
    words().title,
    words().question,
    words().answer({ changes: 2, earlier: "v0.1.0" }),
    "cli-surface",
    "A command line's surface",
    "WHY",
    "The contract said nothing.",
    "WHAT CHANGED",
    "A CLI surface section.",
    "PARTS",
    "Alpha",
  ])
    assert.ok(
      texts.some((text) => text.includes(said)),
      `${said}: ${texts.join(" | ")}`,
    );
});

test("every language sets its change page in its words", async (t) => {
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const model = modelWith({
      locale,
      components: [{ id: "a", label: "Alpha" }],
      relations: [],
      changes: [{ name: "x", title: "Title", why: "Why.", what: "What." }],
    });
    const facts = factsWith({ a: measured({ "a.mjs": 10 }) });
    const set = await evalPlates(
      t,
      {
        model,
        plates: [plateOf(1, ["a"])],
        facts,
        history: { releases: [], tags: {} },
        change: earlier,
      },
      PAGE,
    );
    const page = set.headings.find(({ label }) => label === "archpub-change")?.page;
    const texts = set.boxes.filter(({ page: at }) => at === page).map(({ text }) => text);
    assert.ok(texts.includes(platesWordsOf(locale).change.title), locale);
  }
});
