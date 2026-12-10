import assert from "node:assert/strict";
import test from "node:test";
import { headOf } from "../src/edition/head.mjs";
import { validateModel } from "../src/model/load.mjs";
import { loadTypefaces } from "../src/poster/text.mjs";
import { SET, evalEdition, plateOf, recordOf } from "./fixtures/edition-typeset.mjs";
import { minimalModel } from "./fixtures/models.mjs";

// The queue item `edition-map`: every plate prints the answer to its question in one place.
const SUMMARY = "Alpha calls Beta, which answers.";
const model = validateModel(
  minimalModel({
    views: [
      { id: "view-1", title: "View 1", question: "What does view 1 show?", members: ["a", "b"] },
    ],
  }),
);
/** A plate whose figure keeps the full body and sets no summary above it, its view's summary given. */
const silent = (summary) => ({ ...plateOf(1), reading: "omitted", summary });

test("a plate whose figure keeps the full body sets its answer in its head, right of the question", async (t) => {
  const set = await evalEdition(t, { model, plates: [silent(SUMMARY)] }, SET);
  const page = Math.max(
    ...set.boxes.filter((box) => box.text === "View 1").map(({ page }) => page),
  );
  const on = (said) => set.boxes.find((box) => box.page === page && box.text === said);
  const [question, answer] = [on("What does view 1 show?"), on(SUMMARY)];
  assert.ok(answer, "the plate sets no answer");
  assert.equal(answer.b, 52, "the answer begins on the title's baseline");
  assert.ok(answer.x >= question.x + question.w + 48, "the answer stands clear of the question");
  assert.ok(answer.y + answer.h <= 112, "the answer runs into the body");
});

test("an answer is set in the lines the engine measured for the head, and more lines than the head holds are refused", async (t) => {
  const lines = [SUMMARY];
  const set = await evalEdition(
    t,
    { model, plates: [{ ...silent(SUMMARY), head: { lines } }] },
    SET,
  );
  assert.ok(
    set.boxes.some((box) => box.text === SUMMARY),
    "the plate sets no answer",
  );
  const four = { ...silent(SUMMARY), head: { lines: [SUMMARY, SUMMARY, SUMMARY, SUMMARY] } };
  await assert.rejects(evalEdition(t, { model, plates: [four] }, SET), (error) =>
    /edition_reading_too_long/u.test(String(/** @type {any} */ (error).stderr ?? error)),
  );
});

test("an answer longer than three lines of the head is refused", async (t) => {
  const long = `${SUMMARY} `.repeat(40).trim();
  await assert.rejects(evalEdition(t, { model, plates: [silent(long)] }, SET), (error) =>
    /edition_reading_too_long/u.test(String(/** @type {any} */ (error).stderr ?? error)),
  );
});

test("an answer stands where the engine measured the head, beside a question of Han and Latin letters", async (t) => {
  // Typst sets the question's Latin letters in the house sans and its Han in the CJK face, a quarter em between the
  // two; the engine measures it so (`headOf`), or the head it plans is wider than the page's and its lines overrun.
  const typefaces = await loadTypefaces();
  const question = "AIGW客户端的请求经过哪些Adapter和Router才到达上游服务？";
  const zh = validateModel(
    minimalModel({
      locale: "zh-CN",
      views: [{ id: "view-1", title: "请求", question, members: ["a", "b"] }],
    }),
  );
  const view = { id: "view-1", title: "请求", question, summary: "客户端经网关到达上游。" };
  const head = headOf(typefaces, zh, view);
  assert.ok(head.lines, "the head holds the summary");
  const plate = {
    ...silent(view.summary),
    title: view.title,
    question,
    head: { lines: head.lines },
  };
  const set = await evalEdition(t, { model: zh, plates: [plate] }, SET);
  const answer = set.boxes.find((box) => box.text === view.summary);
  assert.ok(answer, "the plate sets no answer");
  assert.ok(
    Math.abs(answer.x - head.x) <= 0.5,
    `the answer stands at ${answer.x}, the engine measured ${head.x}`,
  );
});

test("the record hands the page the head's lines of a plate that keeps the full body, and no lines to any other", () => {
  const lines = [SUMMARY];
  const two = validateModel(
    minimalModel({
      views: [1, 2].map((n) => ({
        id: `view-${n}`,
        title: `View ${n}`,
        question: `What does view ${n} show?`,
        members: ["a", "b"],
      })),
    }),
  );
  const record = recordOf({
    model: two,
    plates: [
      { ...silent(SUMMARY), head: { lines } },
      { ...plateOf(2), reading: "set" },
    ],
  });
  assert.deepEqual(
    record.plates.map((plate) => plate.answerLines),
    [lines, null],
  );
});
