import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { bookletWordsOf } from "../src/booklet/words.mjs";
import { HOUSE } from "../src/house.mjs";
import { flags, recordOf, stage, typeset } from "./fixtures/booklet-work.mjs";
import { code, root } from "./fixtures/source.mjs";

/**
 * The view page as the class sets it: one page a view (ASKS 150), the page's words giving way to its figure down to
 * the answer's small role, the figure set at the block's width with its height the drawing's, and the answer closing
 * on the block's foot — the parts' chapter is the one place a view's parts are listed. A view whose words do not fit
 * its page is refused rather than flowed to a continuation page. The facts are read from the typeset document through
 * the labels its headings and part entries carry and the band marks the page writes.
 */

/** The pages the record's labels stand on, as the document states them. */
const factsOf = (record) => {
  const dict = (ids, prefix) =>
    `(${ids.map((id) => `"${id}": query(<${prefix}${id}>).first().location().page()`).join(", ")})`;
  const views = record.views.map((view) => view.id);
  const parts = record.kinds.flatMap((kind) => kind.parts.map((one) => one.id));
  return `(views: ${dict(views, "view-")}, parts: ${dict(parts, "part-")})`;
};

test("a view is set on one page, and every part it shows stands in the parts chapter", async () => {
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
    // Every part a view shows stands in the parts chapter, after the view's page, and the chapter runs in order: a
    // part the chapter sets before another stands on a page no later than it.
    const stood = record.views.flatMap((view) =>
      view.shown.map((shown) => ({
        id: shown.id,
        page: facts.parts[shown.id],
        view: facts.views[view.id],
      })),
    );
    for (const part of stood)
      assert.ok(
        part.page > part.view,
        `part ${part.id} stands on page ${part.page}, not after its view's page ${part.view}`,
      );
    for (const part of stood)
      assert.ok(Number.isInteger(part.page), `part ${part.id} has no page in the parts chapter`);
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
/** The page's bands, and the form each view took, as the document states them. */
const PAGE_FACTS =
  "(bands: query(<booklet-band>).map((it) => it.value), " +
  "forms: query(<booklet-form>).map((it) => it.value))";

const { book } = HOUSE;
const onGrid = (value) => Math.abs(value - Math.round(value / book.grid) * book.grid) < 0.01;
/** The body's own end: the answer closes on it, the foot's block setting the paper's bottom. */
const bodyEnd = book.page.height - book.page.foot;

test("a view page sets its bands in order on the grid, and a light page's figure stands flush under its words", async () => {
  // The second view's figure is short: it stands at its own height under the answer, and the paper it leaves falls
  // above the foot, not around the figure (the holder, 2026-12-05: a page is set as a book sets it).
  const record = recordOf((one) => {
    one.views[1].figure = { ...one.views[1].figure, width: 400, height: 200 };
    return one;
  });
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
      PAGE_FACTS,
      "--in",
      path.join(dir, "booklet.typ"),
      ...flags(dir),
      "--format",
      "json",
    ]);
    const { bands, forms } = JSON.parse(stdout);
    const stated = bands.filter((one) => !Array.isArray(one));
    const marks = (name) =>
      bands
        .filter((one) => Array.isArray(one) && one[0] === name)
        .map((one) => ({ page: one[1], top: one[2] }));
    for (const view of record.views) {
      const band = (name) => stated.find((one) => one.band === name && one.view === view.number);
      const statement = band("statement");
      assert.ok(statement, `view ${view.number} sets no statement band`);
      const figure = band("figure");
      assert.ok(figure, `view ${view.number} sets no figure band`);
      const answer = band("answer");
      const head = marks("head").find((one) => one.page === statement.page);
      const foot = marks("foot").find((one) => one.page === statement.page);
      assert.ok(head && foot, `page ${statement.page} sets no head or foot band`);
      const tops = [head.top, statement.top, figure.top, answer ? answer.top : foot.top, foot.top];
      assert.deepEqual(
        [...tops].sort((a, b) => a - b),
        tops,
        `page ${statement.page} sets its bands out of order: ${tops.join(", ")}`,
      );
      for (const top of tops.slice(0, -1))
        assert.ok(
          onGrid(top),
          `page ${statement.page} begins a band at ${top} pt, off the ${book.grid} pt grid`,
        );
      // The drawing fills the block's width and stands at its own height: no band is held open around it.
      assert.ok(
        Math.abs(figure.drawn - figure.height) < 0.01,
        `page ${statement.page} draws ${figure.drawn} pt in a ${figure.height} pt band`,
      );
      assert.equal(
        figure.offset,
        0,
        `page ${statement.page} sets its drawing ${figure.offset} pt into its band`,
      );
      if (answer) {
        // The answer follows the figure at the rule's gap or further down, and closes on the block's foot: the paper
        // the page does not use stands between the figure and the answer.
        assert.ok(
          answer.top >= figure.top + figure.drawn + book.gaps.m - 0.51,
          `page ${statement.page} sets its answer ${answer.top - figure.top - figure.drawn} pt under the figure, inside the ${book.gaps.m} pt gap`,
        );
        assert.ok(
          Math.abs(answer.top + answer.height - bodyEnd) <= book.grid,
          `page ${statement.page} closes its answer at ${answer.top + answer.height} pt, the body ends at ${bodyEnd} pt`,
        );
      }
    }
    // The short figure keeps its own height, and the paper the page does not use stands between the figure and the
    // answer, not above the foot.
    const lightFigure = stated.find(
      (one) => one.band === "figure" && one.view === record.views[1].number,
    );
    const lightAnswer = stated.find(
      (one) => one.band === "answer" && one.view === record.views[1].number,
    );
    assert.ok(
      lightFigure.drawn > 0 && Math.abs(lightFigure.height - lightFigure.drawn) < 0.01,
      "the short figure is enlarged to its band, so the test does not try a light page",
    );
    assert.ok(
      lightAnswer.top - lightFigure.top - lightFigure.drawn > book.gaps.m + 1,
      "the light page's answer follows the figure at the gap alone, so the paper does not stand between them",
    );
    // Each view names the one form it took: the role its answer is set in, or none where it first shows no part.
    for (const view of record.views) {
      const mine = forms.filter((one) => one.view === view.number);
      assert.equal(mine.length, 1, `view ${view.number} names ${mine.length} forms`);
      const [form] = mine;
      assert.ok(
        ["reading", "small", "none"].includes(form.form),
        `view ${view.number} names the form ${form.form}`,
      );
      // A view that first shows no part takes no form of its own.
      assert.equal(
        form.form === "none",
        view.shown.length === 0,
        `view ${view.number} names ${form.form} with ${view.shown.length} parts`,
      );
      if (form.form === "none") continue;
      const role = form.form === "reading" ? book.sizes.answer : book.sizes.answerSmall;
      assert.equal(
        form.size,
        role.size,
        `view ${view.number} sets its answer at ${form.size} pt, the ${form.form} role's ${role.size} pt`,
      );
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("a view that keeps no figure takes no figure band, and its answer follows the statement", async () => {
  // The composer refuses this view at every measure (figures.mjs), so the record keeps no figure for it; its page
  // sets the paper the words leave above the foot, not between the statement and the reference band.
  const record = recordOf((one) => {
    one.views[1].figure = null;
    return one;
  });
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
      PAGE_FACTS,
      "--in",
      path.join(dir, "booklet.typ"),
      ...flags(dir),
      "--format",
      "json",
    ]);
    const { bands } = JSON.parse(stdout);
    const stated = bands.filter((one) => !Array.isArray(one));
    const view = record.views[1];
    const band = (name) => stated.find((one) => one.band === name && one.view === view.number);
    assert.equal(
      band("figure"),
      undefined,
      `view ${view.number} keeps a figure band with no figure`,
    );
    const statement = band("statement");
    const answer = band("answer");
    assert.ok(statement && answer, `view ${view.number} sets no statement or answer band`);
    const foot = bands
      .filter((one) => Array.isArray(one) && one[0] === "foot")
      .find((one) => one[1] === statement.page);
    assert.ok(foot, `page ${statement.page} sets no foot band`);
    assert.ok(
      answer.top >= statement.top + book.gaps.l + book.gaps.m - 0.51,
      `page ${statement.page} sets its answer ${answer.top - statement.top} pt under the statement, inside the two gaps`,
    );
    assert.ok(
      Math.abs(answer.top + answer.height - bodyEnd) <= book.grid,
      `page ${statement.page} closes its answer at ${answer.top + answer.height} pt, the body ends at ${bodyEnd} pt`,
    );
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("a card whose part has no entry stands unlinked, and the page still compiles", async () => {
  // The chapter is made to lose one part a later view's figure draws; its card must point nowhere rather than at a
  // label the document does not set.
  const record = recordOf((one) => {
    for (const kind of one.kinds) kind.parts = kind.parts.filter((part) => part.id !== "three");
    return one;
  });
  const dir = await stage(record);
  try {
    await typeset(dir, [
      "compile",
      ...flags(dir),
      path.join(dir, "booklet.typ"),
      path.join(dir, "booklet.pdf"),
    ]);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("the key sets a relation's line plain, into the hub and lighter where the figures draw those rows", async () => {
  // The record is given the three looks a figure draws a relation in and the rows that ask for each: the key reads
  // every one of them, and a look or a word it could not find would stop the typesetting.
  const look = (stroke) => ({ stroke, arrow: 5.3, color: "#617465" });
  const record = recordOf((one) => ({
    ...one,
    lines: ["relation", "emphasis", "implied"],
    wire: { plain: look(1.1), heavy: look(2.1), faint: look(0.6) },
  }));
  const dir = await stage(record);
  try {
    await typeset(dir, [
      "compile",
      ...flags(dir),
      path.join(dir, "booklet.typ"),
      path.join(dir, "booklet.pdf"),
    ]);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

/** The cover's summary block, as the document states it. */
const COVER_FACTS = "query(<booklet-cover>).map((it) => it.value)";

test("a work without a summary sets no summary block on its cover, and a work with one sets exactly one", async () => {
  for (const one of [
    { name: "with a summary", change: (record) => record, blocks: 1 },
    {
      name: "without a summary",
      change: (record) => {
        record.work.summary = null;
        return record;
      },
      blocks: 0,
    },
  ]) {
    const dir = await stage(recordOf(one.change));
    try {
      await typeset(dir, [
        "compile",
        ...flags(dir),
        path.join(dir, "booklet.typ"),
        path.join(dir, "booklet.pdf"),
      ]);
      const { stdout } = await typeset(dir, [
        "eval",
        COVER_FACTS,
        "--in",
        path.join(dir, "booklet.typ"),
        ...flags(dir),
        "--format",
        "json",
      ]);
      assert.equal(
        JSON.parse(stdout).length,
        one.blocks,
        `the cover ${one.name} sets the wrong number of summary blocks`,
      );
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

/** The page's forms, as the document states them, with a change applied to the record and, after it, to the staged
 * tokens. */
const formsAt = async (recordChange, tokenChange) => {
  const dir = await stage(recordOf(recordChange));
  try {
    if (tokenChange) {
      const file = path.join(dir, "house.json");
      const house = JSON.parse(await fs.readFile(file, "utf8"));
      tokenChange(house);
      await fs.writeFile(file, JSON.stringify(house));
    }
    await typeset(dir, [
      "compile",
      ...flags(dir),
      path.join(dir, "booklet.typ"),
      path.join(dir, "booklet.pdf"),
    ]);
    const { stdout } = await typeset(dir, [
      "eval",
      PAGE_FACTS,
      "--in",
      path.join(dir, "booklet.typ"),
      ...flags(dir),
      "--format",
      "json",
    ]);
    return JSON.parse(stdout).forms;
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
};

test("the sizes a page prints are the tokens', and a token changed changes the size it prints", async () => {
  // A page that sets one detail a part takes the reading form, where the entries are the ones the tokens size.
  const light = (one) => {
    for (const view of one.views)
      for (const shown of view.shown) shown.details = shown.details.slice(0, 1);
    return one;
  };
  const own = await formsAt(light, null);
  const reading = own.filter((one) => one.form === "reading");
  assert.ok(reading.length > 0, "no view took the reading form, so the answer's size is not tried");
  for (const one of reading)
    assert.equal(
      one.size,
      HOUSE.book.sizes.answer.size,
      `view ${one.view} sets its answer at ${one.size} pt, the tokens' answer size is ${HOUSE.book.sizes.answer.size}`,
    );
  // With the token changed, the page prints the changed size: a literal in the class would keep its own.
  const changed = await formsAt(light, (house) => {
    house.book.sizes.answer = { size: 12, pitch: 18 };
  });
  const again = changed.filter((one) => one.form === "reading");
  assert.ok(again.length > 0, "the changed token took every view off the reading form");
  for (const one of again)
    assert.equal(one.size, 12, `view ${one.view} sets ${one.size} pt after the token reads 12`);
});

test("the class prints no font size of its own: every size it sets is a role's", async () => {
  const text = await fs.readFile(path.join(root, "src/booklet/booklet.typ"), "utf8");
  assert.doesNotMatch(
    code(text),
    /size:\s*\d+(?:\.\d+)?pt|text\(\s*\d+(?:\.\d+)?pt/u,
    "the class states a literal font size rather than a role's",
  );
});

/** The folio and the foot's two lines, and the pages the views and the parts chapter stand on. */
const footFactsOf = async (record, end) =>
  `(views: (${record.views.map((view) => `"${view.id}": query(<view-${view.id}>).first().location().page()`).join(", ")}), ` +
  `parts: query(<parts>).first().location().page(), end: query(<${end}>).first().location().page(), ` +
  "folio: query(<booklet-folio>).map((it) => (it.location().page(), it.value)), " +
  "foot: query(<booklet-foot>).map((it) => it.value))";

test("every page's foot names the release and the day at the left and the page's place at the right, and the head alone sets the folio", async () => {
  const record = recordOf((one) => {
    one.work.release = "0.2.0";
    one.work.date = "2026-12-04";
    return one;
  });
  const shared = JSON.parse(await fs.readFile(path.join(root, "src/shared.json"), "utf8"));
  const words = bookletWordsOf(record.work.locale ?? "en");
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
      await footFactsOf(record, shared.labels.end),
      "--in",
      path.join(dir, "booklet.typ"),
      ...flags(dir),
      "--format",
      "json",
    ]);
    const facts = JSON.parse(stdout);
    // The folio stands in the head of every page but the cover, and nowhere else.
    const folios = new Map(facts.folio);
    for (let page = 2; page <= facts.end; page++)
      assert.equal(folios.get(page), page, `page ${page} sets the folio ${folios.get(page)}`);
    for (const [page, folio] of facts.folio)
      assert.equal(folio, page, `the folio ${folio} stands on page ${page}`);
    // The foot states the release and the day at the block's left edge, and the page's place at its right.
    for (let page = 2; page <= facts.end; page++) {
      const marks = facts.foot.filter((one) => one.page === page).sort((a, b) => a.x - b.x);
      assert.equal(marks.length, 2, `page ${page} states ${marks.length} foot marks`);
      const [left, right] = marks;
      assert.ok(
        Math.abs(left.x - HOUSE.book.page.side) < 0.51,
        `page ${page} sets its release at ${left.x} pt, not the block's edge`,
      );
      assert.ok(
        right.x > HOUSE.book.page.width / 2,
        `page ${page} sets its place at ${right.x} pt, not at its right`,
      );
      assert.equal(
        left.text,
        "0.2.0 · 2026-12-04",
        `page ${page} states the release as ${left.text}`,
      );
      const view = record.views.find((one) => facts.views[one.id] === page);
      const place = view
        ? words.viewPlace.replace("%n", view.number).replace("%t", String(record.views.length))
        : page >= facts.parts
          ? words.partsPlace.replace(
              "%r",
              facts.parts === facts.end ? String(facts.end) : `${facts.parts}–${facts.end}`,
            )
          : null;
      assert.equal(right.text, place, `page ${page} states its place as ${right.text}`);
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("an overview whose course is longer than its page is set on one page, smaller", async () => {
  // The holder, 2026-12-10: 「预览我没有允许多页。必须是一页，但是允许像横版那样缩小」. A course too long for the band
  // at every type step is set smaller as a whole and keeps its page; the overview never continues on a second page.
  const record = recordOf((one) => {
    one.overview.course.steps = Array.from({ length: 30 }, (_, index) => ({
      id: `s${index + 1}`,
      label:
        `The ${index + 1}th movement of a course whose names run well past one line of the column, ` +
        "and whose every step says what it does and what it leaves to the steps after it",
      view: index % 2 === 0 ? "reading" : "writing",
      stations: [],
    }));
    return one;
  });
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
      "(overview: query(<booklet-overview>).first().location().page(), first: query(<view-reading>).first().location().page(), fit: query(<booklet-overview>).first().value.fit)",
      "--in",
      path.join(dir, "booklet.typ"),
      ...flags(dir),
      "--format",
      "json",
    ]);
    const facts = JSON.parse(stdout);
    assert.equal(
      facts.first,
      facts.overview + 1,
      `the overview stands on page ${facts.overview} and the first view on page ${facts.first}`,
    );
    // The course was set smaller than the band, not squeezed into it: the whole of it stands at one scale under 1.
    assert.ok(
      facts.fit < 1,
      `the course is set at ${facts.fit} of its own size on a band it overruns`,
    );
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
