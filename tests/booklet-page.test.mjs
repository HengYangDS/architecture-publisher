import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { flags, recordOf, stage, typeset } from "./fixtures/booklet-work.mjs";

/**
 * The view page as the class sets it: one page a view (ASKS 150), the page's words giving way to its figure down to
 * plate-min, the trimmed page's hint naming the pages its parts stand on, and a view whose words do not fit refused
 * rather than flowed to a continuation page. The facts are read from the typeset document through the labels its
 * headings and part entries carry and the range its trimmed hint records.
 */

/** The pages the record's labels stand on, and the trimmed hints' recorded ranges, as the document states them. */
const factsOf = (record) => {
  const dict = (ids, prefix) =>
    `(${ids.map((id) => `"${id}": query(<${prefix}${id}>).first().location().page()`).join(", ")})`;
  const views = record.views.map((view) => view.id);
  const parts = record.kinds.flatMap((kind) => kind.parts.map((one) => one.id));
  const here = record.views.flatMap((view) => view.shown.map((one) => one.id));
  return (
    `(views: ${dict(views, "view-")}, parts: ${dict(parts, "part-")}, here: ${dict(here, "here-")}, ` +
    "trimmed: query(<booklet-trimmed>).map((one) => one.value))"
  );
};

test("a view is set on one page, and its trimmed hint names the pages its parts stand on", async () => {
  const record = recordOf();
  const dir = await stage(record);
  try {
    await typeset(dir, [
      "compile",
      ...flags(dir),
      path.join(dir, "booklet.typ"),
      path.join(dir, "booklet.pdf"),
    ]);
    const { stdout } = await typeset(dir, [
      "eval",
      factsOf(record),
      "--in",
      path.join(dir, "booklet.typ"),
      ...flags(dir),
      "--format",
      "json",
    ]);
    const facts = JSON.parse(stdout);
    // One page a view: the views run on page by page, and every part a page first shows stands on it.
    const pages = record.views.map((view) => facts.views[view.id]);
    for (let at = 1; at < pages.length; at++)
      assert.equal(
        pages[at],
        pages[at - 1] + 1,
        `view ${record.views[at].number} starts on page ${pages[at]}, after view ${record.views[at - 1].number} stands on page ${pages[at - 1]}`,
      );
    for (const view of record.views)
      for (const shown of view.shown)
        assert.equal(
          facts.here[shown.id],
          facts.views[view.id],
          `${shown.id} is set on page ${facts.here[shown.id]}, off its view's page ${facts.views[view.id]}`,
        );
    // A page whose entries carry only their first details names where the rest stands, and the pages are the pages
    // its parts stand on in the parts chapter.
    assert.ok(facts.trimmed.length > 0, "no view trimmed, so the hint is not tried");
    for (const hint of facts.trimmed) {
      const view = record.views.find((one) => one.number === hint.view);
      const stood = view.shown.map((shown) => facts.parts[shown.id]);
      const lo = Math.min(...stood);
      const hi = Math.max(...stood);
      assert.deepEqual(
        { from: hint.from, to: hint.to, range: hint.range },
        { from: lo, to: hi, range: lo === hi ? String(lo) : `${lo}–${hi}` },
        `view ${hint.view} names pages ${hint.range}, and its parts stand on ${stood.join(", ")}`,
      );
      for (const page of stood)
        assert.ok(
          page > facts.views[view.id],
          `a part stands on page ${page}, before its view's page`,
        );
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("a view whose words do not fit its page is refused, and no continuation page is set", async () => {
  const record = recordOf((one) => {
    one.views[0].summary = "A sentence that will not fit on one page. ".repeat(400);
    return one;
  });
  const dir = await stage(record);
  try {
    await assert.rejects(
      typeset(dir, [
        "compile",
        ...flags(dir),
        path.join(dir, "booklet.typ"),
        path.join(dir, "booklet.pdf"),
      ]),
      (error) => {
        assert.match(String(error.stderr), /booklet_view_overflow: view 01 /u);
        return true;
      },
    );
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
