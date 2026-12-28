import assert from "node:assert/strict";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { historyOf } from "../src/plates/history.mjs";
import { whereaboutsOf } from "../src/plates/whereabouts.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { factsWith, measured, wordsOf } from "./fixtures/whereabouts.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";

// Edge cases of the model's statement checks and the carrier records: a bad history or changes list, an empty or
// repeated parts list, a bad status, a named repository, equal labels and a history with no tags map.

const problemsOf = (extra) => {
  try {
    validateModel(minimalModel(extra));
    return [];
  } catch (error) {
    return error.problems.map((problem) => problem.code);
  }
};

test("a bad history or changes list is refused with its own code", () => {
  assert.ok(problemsOf({ history: [] }).includes("model_history_invalid"));
  assert.ok(problemsOf({ history: "nodes" }).includes("model_history_invalid"));
  assert.ok(problemsOf({ changes: [] }).includes("model_changes_invalid"));
  assert.ok(
    problemsOf({ changes: [{ name: "x", title: "t", why: "w", what: "d", parts: [] }] }).includes(
      "model_references_invalid",
    ),
  );
  assert.ok(
    problemsOf({ changes: [{ name: "x", title: "t", why: "w", what: "d", parts: "a" }] }).includes(
      "model_references_invalid",
    ),
  );
  assert.ok(
    problemsOf({
      changes: [{ name: "x", title: "t", why: "w", what: "d", parts: ["a", "a"] }],
    }).includes("model_reference_duplicate"),
  );
  assert.ok(
    problemsOf({ components: [{ id: "a", label: "A", status: "nope" }] }).includes(
      "model_status_invalid",
    ),
  );
});

test("the root box names the repository, and equal labels and equal chips order without error", () => {
  const model = validateModel(
    minimalModel({
      locale: "en",
      repository: { name: "demo", url: "https://github.com/o/demo.git", revision: "a".repeat(40) },
      components: [
        { id: "a", label: "Same" },
        { id: "b", label: "Same" },
      ],
      relations: [],
    }),
  );
  const facts = factsWith({ a: measured({ "x/a.mjs": 1 }), b: measured({ "x/b.mjs": 1 }) });
  const w = whereaboutsOf(model, facts, wordsOf("en"));
  assert.equal(w.root.label, "demo/");
  assert.deepEqual(w.root.chips, ["Same"]);
});

test("a history without its tags map has no node date to read", () => {
  const model = validateModel(
    minimalModel({
      locale: "en",
      history: [{ name: "n", release: "v1", change: "c" }],
      relations: [],
    }),
  );
  assert.throws(
    () => historyOf(model, { releases: [] }, platesWordsOf("en").history),
    (error) => error.code === "model_history_release_unknown",
  );
});
