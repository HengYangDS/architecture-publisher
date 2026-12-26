import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { platesFacts } from "../src/facts/plates.mjs";
import { loadModel, validateModel } from "../src/model/load.mjs";
import { HOUSE } from "../src/house.mjs";
import { plateKey } from "../src/names.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { paletteStyle } from "../src/style.mjs";
import { SET, evalPlates, plateOf, work } from "./fixtures/plates-typeset.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { icons, typefaces } from "./fixtures/strips.mjs";

// A plate's notes, the discs on its cards and before its notes, and its title block with its locator, as the house
// class sets them (src/overview/house.typ): read back from Typst, which refuses a line wider than its column and a
// title block wider than the body. Each test typesets the plates.

const AUTHORITY = fileURLToPath(
  new URL("./fixtures/models/aigw-client-authority.json", import.meta.url),
);

test("a plate with its notes beside its figure, discs on its cards and a locator in its title block is set", async (t) => {
  const { model } = await loadModel(AUTHORITY, { icon: icons.has });
  const views = await planViews(model, async (view) => admitsView(model, view, typefaces, icons));
  const plates = composePlates(model, views, typefaces, icons);
  const [plate] = plates;
  assert.equal(plate.composition.notes.place, "beside");
  assert.ok(plate.discs.length > 0);
  // Typst sets every note's line within its column and the title block within the body, or refuses the page.
  const set = await evalPlates(t, { model, plates }, SET);
  const page = new Map(set.outlined).get(plateKey(plate.page));
  assert.ok(page > 0, "the plate has its page");
  // The title block's first field leads from the plate's page to the contents.
  assert.ok(set.links.some((link) => link.page === page && link.to === "archpub-contents"));
});

test("a title block wider than the body is refused, since its text is never shrunk", async (t) => {
  // Thirty editors make the field that names them wider than the body.
  const model = validateModel(
    minimalModel({
      editors: Array.from({ length: 30 }, (_, index) => ({ name: `Editor number ${index + 1}` })),
    }),
  );
  await assert.rejects(evalPlates(t, { model, plates: [plateOf(1)] }, SET), (error) =>
    /plates_title_block_too_long/u.test(error.stderr),
  );
});

test("a title block too long for one line sets its style and count on a second line", async (t) => {
  // A long title pushes the fields and the locator past the body's width; the style's cell and the count step
  // below, the count clear of the locator and at the right margin.
  const model = validateModel(
    minimalModel({
      title:
        "A title long enough that the title block and its style name need a second line when they are set together, and longer still so that one line cannot hold the fields, the locator and the count",
    }),
  );
  const facts = platesFacts(
    model,
    { state: "none", records: [], owned: new Map(model.components.map(({ id }) => [id, []])) },
    null,
  );
  const boxes = await evalPlates(
    t,
    {
      model,
      plates: [plateOf(1)],
      tokens: paletteStyle(model, facts).style.tokens,
      unverified: {
        plate: () => ({ parts: 0, relations: 0 }),
        edition: { parts: 0, relations: 0 },
      },
    },
    `query(<archpub-box>).map(it => it.value)`,
  );
  // The contents, the reading page and the index state their counts left of the margin's 48 pt; the plate's own
  // count, once below the locator, now ends at the right margin itself.
  const counts = boxes.filter((box) => box.text.startsWith("Not verified:"));
  assert.ok(counts.length > 0, "the count is stated");
  assert.ok(
    counts.some((box) => Math.abs(box.x + box.w - (HOUSE.page.width - HOUSE.page.margin)) <= 0.5),
    `one count ends at the right margin: ${counts.map((box) => box.x + box.w).join(", ")}`,
  );
});

/** The tokens of a drawing-styled model's plates, so that Typst sets the sheet's page and its band. */
function drawingTokens(model) {
  const facts = platesFacts(
    model,
    { state: "none", records: [], owned: new Map(model.components.map(({ id }) => [id, []])) },
    null,
  );
  return paletteStyle(model, facts).style.tokens;
}

/** A drawing-styled model of the components and relations given. */
const drawingModel = (extra) =>
  validateModel(minimalModel({ style: "style.json", ...extra }), {
    styleFile: { path: "style.json", sha256: null, parsed: { house: "drawing" } },
  });

test("a sheet's schedule stands in two fixed groups of eight rows, holds sixteen entries, and is refused past sixteen", async (t) => {
  const partsOf = (n) =>
    Array.from({ length: n }, (_, index) => ({ id: `p${index}`, label: `Part ${index + 1}` }));
  const codesOf = (list) =>
    list.map(({ id }, index) => ({
      id,
      code: String(index + 1).padStart(2, "0"),
      x: 20 + index * 10,
      y: 20,
    }));
  const pagesOf = async (input) =>
    evalPlates(t, input, `query(<archpub-end>).first().location().page()`);
  // Sixteen parts fill both groups, adding no page to the edition.
  const sixteen = partsOf(16);
  const model = drawingModel({ components: sixteen, relations: [] });
  const plate = {
    ...plateOf(
      1,
      sixteen.map(({ id }) => id),
    ),
    codes: codesOf(sixteen),
  };
  const one = drawingModel({ components: partsOf(1), relations: [] });
  const few = { ...plateOf(1, ["p0"]), codes: codesOf(partsOf(1)) };
  const least = await pagesOf({ model: one, plates: [few], tokens: drawingTokens(one) });
  assert.equal(await pagesOf({ model, plates: [plate], tokens: drawingTokens(model) }), least);
  // Seventeen are refused, naming the count and the schedule's capacity.
  const seventeen = partsOf(17);
  const fuller = drawingModel({ components: seventeen, relations: [] });
  await assert.rejects(
    pagesOf({
      model: fuller,
      plates: [{ ...plate, codes: codesOf(seventeen) }],
      tokens: drawingTokens(fuller),
    }),
    (error) => /plates_schedule_over: 17 parts in a schedule of 16/u.test(error.stderr),
  );
  // The same for the schedule of relations: sixteen rings fit, seventeen are refused.
  const relations = Array.from({ length: 17 }, (_, index) => ({
    id: `r${index}`,
    from: "a",
    to: "b",
    label: `calls ${index + 1}`,
  }));
  const ringed = (count) => ({
    ...plateOf(1, ["a", "b"]),
    relationMarks: relations.slice(0, count).map(({ id }, index) => ({
      mark: `R${index + 1}`,
      x: 0,
      y: 0,
      width: 8,
      height: 8,
      box: { x: 10, y: 10, width: 8, height: 8 },
      relations: [id],
    })),
  });
  const paired = drawingModel({ relations });
  const bare = drawingModel({ relations: relations.slice(0, 1) });
  const single = await pagesOf({ model: bare, plates: [ringed(1)], tokens: drawingTokens(bare) });
  assert.equal(
    await pagesOf({ model: paired, plates: [ringed(16)], tokens: drawingTokens(paired) }),
    single,
  );
  await assert.rejects(
    pagesOf({ model: paired, plates: [ringed(17)], tokens: drawingTokens(paired) }),
    (error) => /plates_schedule_over: 17 relations in a schedule of 16/u.test(error.stderr),
  );
});

test("a word wider than its schedule's group is refused, naming it", async (t) => {
  // A part's name wider than the item column of its group is refused, and the refusal names it.
  const long = drawingModel({
    components: [{ id: "p", label: `Part${"o".repeat(400)}` }],
    relations: [],
  });
  const wide = { ...plateOf(1, ["p"]), codes: [{ id: "p", code: "01", x: 20, y: 20 }] };
  await assert.rejects(
    evalPlates(t, { model: long, plates: [wide], tokens: drawingTokens(long) }, SET),
    (error) => /plates_text_wider: 01 /u.test(error.stderr),
  );
});

test("a sheet draws no foot line on its contents, plates or index", async (t) => {
  const foots = `query(<archpub-box>).map(it => it.value.text).filter(t => t.contains(" at aaaaaaa"))`;
  const model = drawingModel({});
  const sheet = await evalPlates(
    t,
    { model, plates: [plateOf(1, ["a", "b"])], tokens: drawingTokens(model) },
    foots,
  );
  assert.deepEqual(sheet, []);
  // The register style sets its foot on the contents, the reading page and the index (its plates take a title block
  // instead).
  const register = await evalPlates(
    t,
    { model: work("en"), plates: [plateOf(1, ["a", "b"])] },
    foots,
  );
  assert.equal(register.length, 3);
});

test("a sheet's drawing block refuses a work title, a plate title or a field wider than its cell", async (t) => {
  const longWork = drawingModel({ title: "Payments Ledger Reconciliation Service" });
  await assert.rejects(
    evalPlates(
      t,
      { model: longWork, plates: [plateOf(1, ["a"])], tokens: drawingTokens(longWork) },
      SET,
    ),
    (error) => /plates_text_wider: Payments Ledger Reconciliation Service/u.test(error.stderr),
  );
  const model = drawingModel({});
  await assert.rejects(
    evalPlates(
      t,
      {
        model,
        plates: [
          {
            ...plateOf(1, ["a"]),
            title:
              "A plate title that runs on far past the drawing block's cell and keeps going on",
          },
        ],
        tokens: drawingTokens(model),
      },
      SET,
    ),
    (error) => /plates_text_wider: A plate title that runs on/u.test(error.stderr),
  );
  const longLicense = drawingModel({ license: "Apache-2.0 WITH LLVM-exception" });
  await assert.rejects(
    evalPlates(
      t,
      { model: longLicense, plates: [plateOf(1, ["a"])], tokens: drawingTokens(longLicense) },
      SET,
    ),
    (error) => /plates_text_wider: Apache-2\.0 WITH LLVM-exception/u.test(error.stderr),
  );
});
