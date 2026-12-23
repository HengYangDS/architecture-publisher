import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE } from "../src/house.mjs";
import { validateModel } from "../src/model/load.mjs";
import { platesWordsOf } from "../src/plates/words.mjs";
import { readingFigures } from "../src/poster/specimen.mjs";
import { POSTER, figureStyles } from "../src/poster/tokens.mjs";
import { minimalModel } from "./fixtures/models.mjs";
import { everyBlock } from "./fixtures/overview-statements.mjs";
import { evalPlates, plateOf, recordOf, work } from "./fixtures/plates-typeset.mjs";
import { recordFacts } from "./fixtures/record-facts.mjs";
import {
  HOUSE_TOKENS,
  INDIGO,
  icons,
  platesIn,
  stripModel,
  stripStyle,
  typefaces,
} from "./fixtures/strips.mjs";

// The reading page: one page after the contents and before the overview that teaches the plates' marks once, on a
// part of the work, with the kinds the plates show and three groups of rows whose samples are the edition's own
// legend entries. A mark the edition does not draw has no row; a sentence that takes more than two lines is refused.

/** The reading page as Typst reads it back: its pages, headings, text boxes and links. */
const READING = `(
  pages: query(<archpub-end>).first().location().page(),
  headings: query(heading).map(it => (label: str(it.label), outlined: it.outlined, bookmarked: it.bookmarked,
    page: it.location().page())),
  boxes: query(<archpub-box>).map(it => (page: it.location().page(), text: it.value.text)),
  links: query(link).map(it => (page: it.location().page(),
    to: if type(it.dest) == label { str(it.dest) } else if type(it.dest) == location { it.dest.page() } else { it.dest })),
)`;

/** A model that states an overview, a scope and a limit, with two parts that call each other. */
const overviewModel = () =>
  validateModel(
    minimalModel({
      overview: everyBlock(),
      scope: "The two parts and the one call between them.",
      limits: ["Nothing outside the two parts."],
      repository: {
        name: "minimal",
        url: "https://github.com/o/minimal.git",
        revision: "a".repeat(40),
      },
    }),
  );

test("the reading page's rows are the marks the edition draws, each with its sample and one sentence", async () => {
  const model = stripModel();
  const style = stripStyle();
  const { plates } = await platesIn(model, style);
  const figures = readingFigures({ model, typefaces, icons, style }, plates);
  const { reading } = recordOf({
    model,
    plates,
    facts: recordFacts({ date: "2026-11-10" }),
    reading: figures,
  });
  assert.equal(reading.title, "How to read the figures");
  assert.ok(reading.lead.length > 0);
  assert.equal(reading.specimen.file, "plates/specimen.svg");
  assert.equal(reading.specimen.link, "archpub-part-builder");
  assert.ok(reading.specimen.alt.includes(figures.specimen.label), reading.specimen.alt);
  assert.ok(reading.specimen.alt.includes("Delivery builder"), reading.specimen.alt);
  // The specimen is a part of the work drawn at the largest type step, with its regions' boxes inside its card; the
  // bar straddles the card's left edge, as the plate draws it, and runs down its side.
  assert.equal(reading.specimen.runs[0].size, figureStyles(POSTER.steps.at(-1)).name.size);
  for (const label of reading.labels.filter(({ id }) => id !== "number")) {
    assert.ok(label.box.y >= reading.specimen.card.y, label.id);
    assert.ok(
      label.box.y + label.box.height <=
        reading.specimen.card.y + reading.specimen.card.height + 0.1,
      label.id,
    );
    if (label.id !== "bar" && label.id !== "number") {
      assert.ok(label.box.x >= reading.specimen.card.x, label.id);
      assert.ok(
        label.box.x + label.box.width <=
          reading.specimen.card.x + reading.specimen.card.width + 0.1,
        label.id,
      );
    }
  }
  assert.deepEqual(
    reading.labels.map(({ id }) => id),
    ["bar", "name", "strip", "kind", "number"],
  );
  assert.deepEqual(
    reading.groups.map(({ heading }) => heading),
    ["A part", "Its strip", "Lines and grounds"],
  );
  const [part, strip, lines] = reading.groups;
  assert.deepEqual(
    part.rows.map(({ label }) => label),
    ["Name", "Kind", "Bar", "Number"],
  );
  assert.ok(part.rows.every((row) => row.text.length > 0 && !("shape" in row)));
  // The strip's rows are the scale the plates draw and the age bands the plates show, dated by the pin's commit.
  assert.equal(strip.rows[0].shape, "length");
  assert.match(strip.rows[0].text, /is \d+ (B|KB) of files/u);
  const bands = strip.rows.slice(1);
  assert.ok(bands.length >= 1 && bands.every((row) => row.shape === "band"));
  assert.ok(
    bands.every((row) => row.text.includes("2026-11-10")),
    bands.map((row) => row.text).join(" | "),
  );
  // Lines and grounds lead with a relation's line, drawn as the table of lines draws one, then the marks the plates'
  // own keys hold.
  assert.deepEqual(
    [
      lines.rows[0].shape,
      lines.rows[0].color,
      typeof lines.rows[0].weight,
      typeof lines.rows[0].arrow,
    ],
    ["relation", "#5f6a78", "number", "number"],
  );
  const shapes = lines.rows.slice(1).map(({ shape }) => shape);
  assert.ok(shapes.includes("count") && shapes.includes("boundary"), shapes.join(" "));
  assert.ok(new Set(shapes).size === shapes.length, "a mark stands twice");
  assert.ok(lines.rows.every((row) => row.text.length > 0));
  // The kinds are those the plates show, each with its icon, its colour and the number of parts of that kind.
  assert.ok(reading.kinds.length >= 1);
  for (const kind of reading.kinds) {
    assert.ok(kind.label.length > 0 && kind.artwork.length > 0);
    assert.match(kind.color, /^#[0-9a-f]{6}$/u);
    assert.match(kind.count, /^\d+$/u);
  }
  assert.equal(reading.kindsHeading, "Kinds in the plates");
});

test("a model without a checkout draws its first part and no strip rows, and a mark no plate draws has no row", () => {
  const model = work("en");
  const reading = recordOf({
    model,
    plates: [plateOf(1, ["a", "b"])],
    facts: recordFacts(),
  }).reading;
  assert.equal(reading.specimen.link, "archpub-part-a");
  assert.deepEqual(
    reading.labels.map(({ id }) => id),
    ["bar", "name", "kind"],
  );
  // A model without a checkout draws no strip, so the page has no group of it.
  assert.deepEqual(
    reading.groups.map(({ heading }) => heading),
    ["A part", "Lines and grounds"],
  );
  const [part, lines] = reading.groups;
  assert.deepEqual(
    part.rows.map(({ label }) => label),
    ["Name", "Kind", "Bar"],
  );
  assert.deepEqual(
    lines.rows.map(({ shape }) => shape),
    ["relation", "boundary"],
  );
  assert.deepEqual(reading.kinds, [], "no plate reports a part, so no kind is shown");
});

test("the specimen is the part whose strip teaches the most, and the first part where no part has one", () => {
  const model = stripModel();
  const figures = readingFigures({ model, typefaces, icons, style: stripStyle() }, []);
  assert.equal(figures.specimen.id, "builder");
  assert.ok("strip" in figures.specimen.regions);
  // The specimen is a card as a plate draws it: its details stand in its note, whose number it carries where the
  // plates set one.
  assert.equal(figures.specimen.disc, null);
  assert.deepEqual(
    figures.specimen.runs.map(({ text }) => text),
    [figures.specimen.label, "stage"],
  );
  const noted = readingFigures({ model, typefaces, icons, style: stripStyle() }, [
    { discs: [{ id: "builder", number: 4, x: 0, y: 0 }] },
  ]).specimen;
  assert.equal(noted.disc.number, 4);
  assert.deepEqual([noted.disc.x, noted.disc.y], [noted.card.x, noted.card.y]);
  assert.ok(noted.regions.number.x < noted.card.x);
  const bare = readingFigures({ model, typefaces, icons, style: { tokens: HOUSE_TOKENS } }, []);
  assert.equal(bare.specimen.id, model.components[0].id);
  assert.equal("strip" in bare.specimen.regions, false);
});

test("a matrix plate's count, hub and statuses stand as its cells, and a legend that holds nothing leaves the relation alone", () => {
  const model = work("en");
  const cell = (extra) => ({
    shape: "cell",
    side: 40,
    tint: "#888888",
    clear: 0.85,
    rule: "#000000",
    ...extra,
  });
  const matrix = {
    ...plateOf(1, ["a", "b"]),
    lines: [],
    legend: [
      cell({ count: 3, size: 10, color: "#5f6a78", label: "cited files" }),
      cell({ label: "to A" }),
      cell({ status: "planned", color: "#5f6a78", label: "planned" }),
      cell({ status: "retired", color: "#aaaaaa", label: "retired" }),
      { shape: "bracket", label: "inside the repository" },
    ],
  };
  const rows = recordOf({ model, plates: [matrix], facts: recordFacts() }).reading.groups.at(
    -1,
  ).rows;
  assert.deepEqual(
    rows.map(({ shape }) => shape),
    ["relation", "cell", "cell", "bracket", "cell", "cell"],
  );
  assert.deepEqual(
    [rows[1].count, rows[2].label, rows[4].status, rows[5].status],
    [3, "to A", "planned", "retired"],
  );
  const bare = recordOf({
    model,
    plates: [{ ...plateOf(1, ["a", "b"]), lines: [], legend: [] }],
    facts: recordFacts(),
  }).reading;
  assert.deepEqual(
    bare.groups.at(-1).rows.map(({ shape }) => shape),
    ["relation"],
    "a plate whose legend and lines hold nothing teaches only the relation's line",
  );
});

test("the guide's words hold the same sentences in every language", () => {
  const shape = (value) =>
    typeof value === "function"
      ? "function"
      : value && typeof value === "object"
        ? Object.fromEntries(
            Object.keys(value)
              .toSorted()
              .map((key) => [key, shape(value[key])]),
          )
        : typeof value;
  const en = shape(platesWordsOf("en").guide);
  for (const locale of ["zh-CN", "zh-TW", "es", "ko"])
    assert.deepEqual(shape(platesWordsOf(locale).guide), en, locale);
});

test("the specimen passes over a detailed part whose strip is under an eighth of the longest", () => {
  const model = stripModel("en", {
    components: stripModel().components.map(({ id, label, kind }) => ({
      id,
      label,
      kind,
      ...(id === "builder" || id === "composer" ? { details: { notes: ["x"] } } : {}),
    })),
  });
  assert.ok(model.components.filter(({ details }) => details).length >= 2);
  const figures = readingFigures({ model, typefaces, icons, style: stripStyle() }, []);
  assert.equal(figures.specimen.id, "builder");
});

test("the reading page stands between the contents and the overview, bookmarked and no row of the contents", async (t) => {
  const model = overviewModel();
  const set = await evalPlates(t, { model, plates: [plateOf(1, ["a", "b"])] }, READING);
  // Title page, contents, the reading page, the overview, the plate, the index.
  assert.equal(set.pages, 6);
  const reading = set.headings.find(({ label }) => label === "archpub-reading");
  assert.deepEqual(reading, {
    label: "archpub-reading",
    outlined: false,
    bookmarked: true,
    page: 3,
  });
  assert.equal(set.headings.find(({ label }) => label === "archpub-contents").page, 2);
  const overview = set.headings.find(({ label, page }) => label === "plate-00" && page === 4);
  assert.ok(overview?.outlined, "the overview's heading stands on the fourth page");
  // No row of the contents leads to the reading page.
  assert.ok(
    !set.links.some(({ page, to }) => page === 2 && to === "archpub-reading"),
    "the contents lists the reading page",
  );
  // The page's own words and labels stand on it, and the specimen's name leads to its paragraph in the index.
  const texts = set.boxes.filter(({ page }) => page === 3).map(({ text }) => text);
  for (const said of [
    "How to read the figures",
    "Every plate uses the same set of marks. This page names them once, on a part of this work.",
    "Bar",
    "Name",
    "Kind",
    "A PART",
    "LINES AND GROUNDS",
    "KINDS IN THE PLATES",
  ])
    assert.ok(texts.includes(said), `${said}: ${texts.join(" | ")}`);
  assert.ok(
    set.links.some(({ page, to }) => page === 3 && to === "archpub-part-a"),
    "the specimen's name does not lead to the index",
  );
});

test("every language sets its reading page, and a sentence longer than two lines is refused", async (t) => {
  for (const locale of ["en", "zh-CN", "zh-TW", "es", "ko"]) {
    const model = work(locale);
    const words = platesWordsOf(locale).guide;
    // The specimen's part has a note on the plate, so the page teaches its number too.
    const noted = {
      ...plateOf(1, ["a", "b"]),
      reading: "notes",
      discs: [{ id: "a", number: 1, x: 20, y: 20 }],
      notes: { columns: [], summary: { lines: [] }, disc: { radius: 8, size: 10 } },
    };
    const set = await evalPlates(t, { model, plates: [noted] }, READING);
    // Title page, contents, the reading page, the plate, the index.
    assert.equal(set.pages, 5, locale);
    const texts = set.boxes.filter(({ page }) => page === 3).map(({ text }) => text);
    assert.ok(texts.includes(words.title), `${locale}: ${texts.join(" | ")}`);
    assert.ok(texts.includes(words.partHeading.toUpperCase()), locale);
    assert.ok(texts.includes(words.labels.number), `${locale}: ${texts.join(" | ")}`);
  }
  const model = work("en");
  const input = { model, plates: [plateOf(1, ["a", "b"])] };
  const record = recordOf(input);
  record.reading.groups[0].rows[0].text =
    "A sentence that runs on far past the two lines a row holds. ".repeat(6).trim();
  await assert.rejects(evalPlates(t, { ...input, record }, "1"), (error) =>
    /plates_reading_page_too_long/u.test(error.stderr),
  );
});

test("a style that draws its parts without a box or an icon keys no ground and shows no icon beside a kind", async (t) => {
  const model = stripModel();
  const style = {
    ...stripStyle(),
    tokens: { ...INDIGO, style: { name: "monograph", ...HOUSE.styles.monograph } },
  };
  const { plates } = await platesIn(model, style);
  // Typst stands outside the repository, on no ground of its own: the boundary alone says so.
  const shapes = plates[0].legend.map(({ shape }) => shape);
  assert.ok(shapes.includes("boundary"), shapes.join(" "));
  assert.ok(!shapes.includes("outside"), shapes.join(" "));
  const figures = readingFigures({ model, typefaces, icons, style }, plates);
  assert.ok(figures.kinds.length > 1);
  assert.ok(figures.kinds.every((kind) => !("artwork" in kind)));
  // The house's own cards draw both.
  const house = await platesIn(model, stripStyle());
  assert.ok(house.plates[0].legend.some(({ shape }) => shape === "outside"));
  const shown = readingFigures({ model, typefaces, icons, style: stripStyle() }, house.plates);
  assert.ok(shown.kinds.every(({ artwork }) => artwork.length > 0));
  // Set on the page, the labels stand alone.
  const { report, legend } = plates[0];
  const page = { ...plateOf(1, ["builder"]), report, legend };
  const set = await evalPlates(t, { model, plates: [page], tokens: style.tokens }, READING);
  const texts = set.boxes.filter(({ page: at }) => at === 3).map(({ text }) => text);
  assert.ok(texts.includes("KINDS IN THE PLATES"), texts.join(" | "));
});

test("the reading page's sentences are true of the style: its colours, and what stands on a line", () => {
  const model = work("en");
  const said = (/** @type {keyof typeof HOUSE.styles} */ name) => {
    const { palette, figure, dye } = HOUSE;
    // The one-ink style draws a security part in the ink of every other.
    const inks = name === "signature" ? { ...palette, ochre: palette.green } : palette;
    const tokens = { palette: inks, figure, dye, style: { name, ...HOUSE.styles[name] } };
    const plates = [plateOf(1, ["a", "b"])];
    const { groups } = recordOf({ model, plates, tokens }).reading;
    return groups.flatMap(({ rows }) => rows.map(({ text }) => text)).join(" ");
  };
  assert.match(said("register"), /one colour for security/u);
  assert.match(said("register"), /the words on the line say what it is/u);
  assert.doesNotMatch(said("signature"), /security/u);
  assert.match(said("drawing"), /the schedule of relations says what its number stands for/u);
});
