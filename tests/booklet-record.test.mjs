import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { bookletRecord } from "../src/booklet/record.mjs";
import { bookletWordsOf } from "../src/booklet/words.mjs";
import { numberCards } from "../src/booklet/numbers.mjs";
import { LOCALES, wordsOf } from "../src/locale.mjs";
import { code, root } from "./fixtures/source.mjs";

/**
 * The record the booklet's class sets its pages from: the parts each view holds, the parts by kind, and the words each
 * language prints. The figures are composed apart and handed in as their cards, so the record can refuse a view whose
 * figure draws no card for a part the view holds.
 */

/** A work of two views and three parts: the second view holds one part of its own and one the first also holds. */
const MODEL = Object.freeze({
  id: "booklet-sample",
  title: "A booklet's sample",
  question: "What does the booklet set on a view's page?",
  summary:
    "Two views: the first shows two parts, the second shows one and names the first's two again.",
  locale: "en",
  editors: [{ name: "Yang HENG" }],
  license: "CC BY 4.0",
  repository: { name: "sample", url: "https://example.com/sample", revision: "abcdef0123456789" },
  scope: ["the sample's own parts"],
  limits: ["nothing outside the sample"],
  kinds: { store: { label: "Store" }, edge: { label: "Edge" } },
  components: [
    {
      id: "ledger",
      label: "Ledger",
      kind: "store",
      details: { "the rows it keeps": "one a commit", "how it is read": "by key" },
      files: ["src/ledger.mjs"],
    },
    {
      id: "gate",
      label: "Gate",
      kind: "edge",
      details: { "what it admits": "a signed request" },
      files: [],
    },
    { id: "index", label: "Index", kind: "store", details: {}, files: ["src/index.mjs"] },
  ],
  relations: [
    { from: "gate", to: "ledger", label: "writes" },
    { from: "ledger", to: "index", label: null },
  ],
  views: [
    {
      id: "writing",
      title: "Writing",
      question: "How does a request reach the ledger?",
      summary: "A gate admits it.",
      members: ["gate", "ledger"],
    },
    {
      id: "reading",
      title: "Reading",
      question: "How is a row found again?",
      summary: "Through the index.",
      tiers: [{ members: ["index", "ledger"] }],
    },
  ],
});

const VIEWS = MODEL.views;
const DATA = { pin: {}, publisher: { name: "Architecture Publisher", version: "0.0.0" } };

/** A figure's cards for every view's members but the ones named, which the record must refuse. */
const figuresFor = (members = {}) =>
  new Map(
    VIEWS.map((view) => {
      const ids = view.members ?? view.tiers.flatMap((tier) => tier.members);
      const drawn = ids.filter((id) => !(members[view.id] ?? []).includes(id));
      const cards = drawn.map((id, at) => ({ id, x: 0, y: at * 40, w: 200, h: 40 }));
      const nums = numberCards(cards);
      return [
        view.id,
        {
          file: `figures/${view.id}.svg`,
          width: 800,
          height: 400,
          kind: "rows",
          cards: cards.map((card) => ({ ...card, number: nums.get(card.id) })),
          type: { name: 13.3, kind: 10.7 },
        },
      ];
    }),
  );

const record = (figures = figuresFor()) =>
  bookletRecord({ model: MODEL, data: DATA, figures, views: VIEWS, publisher: DATA.publisher });

test("each view is numbered, titled and questioned, and the parts it holds carry their kind and details", () => {
  const { views } = record();
  assert.deepEqual(
    views.map(({ number, title, question }) => ({ number, title, question })),
    [
      { number: "01", title: "Writing", question: "How does a request reach the ledger?" },
      { number: "02", title: "Reading", question: "How is a row found again?" },
    ],
  );
  assert.deepEqual(
    views[0].shown.map(({ id, label, kind, details }) => ({ id, label, kind, details })),
    [
      {
        id: "gate",
        label: "Gate",
        kind: "Edge",
        details: [["what it admits", "a signed request"]],
      },
      {
        id: "ledger",
        label: "Ledger",
        kind: "Store",
        details: [
          ["the rows it keeps", "one a commit"],
          ["how it is read", "by key"],
        ],
      },
    ],
  );
});

test("a view's page sets every part the view holds, a part a page shows earlier included, with its details again", () => {
  // The page stands on what its own figure shows (the holder, 2026-12-05): a later view sets the ledger it shares with
  // the first, rather than point back at the page that first showed it.
  const { views } = record();
  assert.deepEqual(
    views[1].shown.map(({ id }) => id),
    ["index", "ledger"],
  );
  assert.deepEqual(
    views[1].shown.find(({ id }) => id === "ledger").details,
    views[0].shown.find(({ id }) => id === "ledger").details,
  );
  assert.ok(
    views.every((view) => !Object.hasOwn(view, "alsoOn")),
    "a view still names parts it does not set",
  );
});

test("a part a page shows carries the number of its card, which follows the figure's reading order, and no source path", () => {
  const card = (id, x, y) => ({ id, x, y, w: 200, h: 40 });
  const figures = figuresFor();
  const withNums = (cards) => {
    const nums = numberCards(cards);
    return cards.map((c) => ({ ...c, number: nums.get(c.id) }));
  };
  figures.set("writing", {
    ...figures.get("writing"),
    cards: withNums([card("gate", 0, 40), card("ledger", 0, 0)]),
  });
  figures.set("reading", {
    ...figures.get("reading"),
    cards: withNums([card("index", 300, 0), card("ledger", 0, 0)]),
  });
  const { views } = record(figures);
  const numbered = (list) => list.map(({ id, number }) => [id, number]);
  // Rows run top to bottom, and left to right within a row; the series covers every card of the figure.
  assert.deepEqual(numbered(views[0].figure.cards), [
    ["gate", 2],
    ["ledger", 1],
  ]);
  assert.deepEqual(numbered(views[0].shown), [
    ["ledger", 1],
    ["gate", 2],
  ]);
  assert.deepEqual(numbered(views[1].shown), [
    ["ledger", 1],
    ["index", 2],
  ]);
  assert.ok(
    views[0].shown.every((one) => !Object.hasOwn(one, "files")),
    "a shown entry carries the source paths of its part",
  );
});

test("a view without a figure numbers no part", () => {
  const figures = figuresFor();
  figures.set("writing", null);
  const { views } = record(figures);
  assert.deepEqual(
    views[0].shown.map(({ number }) => number),
    [null, null],
  );
});

test("the parts chapter holds every kind that has a part, each part once, with its relations and pages", () => {
  const { kinds } = record();
  assert.deepEqual(
    kinds.map(({ id, label, parts }) => ({ id, label, parts: parts.map((part) => part.id) })),
    [
      { id: "store", label: "Store", parts: ["ledger", "index"] },
      { id: "edge", label: "Edge", parts: ["gate"] },
    ],
  );
  const ledger = kinds[0].parts[0];
  assert.deepEqual(ledger.uses, [{ id: "index", label: "Index", what: null }]);
  assert.deepEqual(ledger.usedBy, [{ id: "gate", label: "Gate", what: "writes" }]);
  assert.deepEqual(ledger.views, ["writing", "reading"]);
  // A part's entry names what it does, what it relates to and where it stands, never the files its code lives in: a
  // source path on the page is a fact of the repository, not of the part the reader came for.
  assert.ok(!Object.hasOwn(ledger, "files"), "the entry carries its part's source paths");
});

test("the other carriers of the work are named in the language the page speaks", () => {
  assert.deepEqual(record().files, {
    "Landscape plates": "booklet-sample.pdf",
    Page: "booklet-sample.html",
    Data: "booklet-sample.json",
  });
});

test("every language the product writes has the booklet's words, and a page of one prints its own", () => {
  for (const locale of LOCALES) {
    const words = bookletWordsOf(locale);
    for (const key of ["parts", "partsLead", "shown", "trimmed", "marks", "zoom", "landscape"])
      assert.equal(typeof words[key], "string", `${locale} has no ${key}`);
    const alt = words.figure("A view", "Its question");
    assert.match(alt, /A view/u, locale);
    assert.match(alt, /Its question/u, locale);
  }
  assert.equal(bookletWordsOf("zh-CN").parts, "部件");
  assert.equal(bookletWordsOf("en").parts, "Parts");
  assert.match(bookletWordsOf("zh-CN").trimmed, /%r/u);
});

test("a detail stated as a list of texts is set as one text, joined as the language joins a detail's values", () => {
  const model = {
    ...MODEL,
    components: MODEL.components.map((component) =>
      component.id === "ledger"
        ? { ...component, details: { ...component.details, "the stores it holds": ["one", "two"] } }
        : component,
    ),
  };
  const of = (locale) =>
    bookletRecord({
      model: { ...model, locale },
      data: DATA,
      figures: figuresFor(),
      views: VIEWS,
      publisher: DATA.publisher,
    });
  for (const [locale, comma] of [
    ["en", ", "],
    ["zh-CN", "、"],
  ]) {
    const { views, kinds } = of(locale);
    const atPage = views[0].shown.find(({ id }) => id === "ledger").details;
    const atParts = kinds[0].parts.find(({ id }) => id === "ledger").details;
    assert.deepEqual(atPage, atParts);
    assert.equal(atParts.at(-1)[1], `one${comma}two`);
    assert.ok(atParts.every(([, value]) => typeof value === "string"));
  }
});

test("a figure that draws no card for a part the view holds is refused", () => {
  assert.throws(
    () => record(figuresFor({ reading: ["index"] })),
    (error) => error.code === "booklet_figure_cards_mismatch",
  );
});

test("the overview's course is drawn from its steps: labels resolved, and each line joined to the steps it reaches", () => {
  const overview = {
    claim: "One call, answered.",
    lead: "A small course.",
    course: {
      steps: [
        { id: "call", part: "gate", text: "calls in" },
        {
          id: "answer",
          stations: [
            { id: "left", part: "ledger" },
            {
              branches: [
                { id: "r1", part: "index" },
                { id: "r2", label: "Right" },
              ],
            },
          ],
        },
        { id: "done", label: "Done" },
      ],
      lines: [
        { label: "traces", from: "r1", to: ["call", "done"] },
        { label: "books", from: "left", to: ["answer"] },
        { label: "strays", from: "left", to: ["elsewhere"] },
      ],
      spurs: [{ at: "left", label: "beside the ledger" }],
      passes: [{ label: "after", after: "done" }],
      parallel: [{ from: "call", to: "answer", tracks: ["one", "two"] }],
      text: "The course in words.",
    },
    blocks: [{ title: "The call" }],
  };
  const { overview: drawn, card } = bookletRecord({
    model: { ...MODEL, locale: "en", overview },
    data: DATA,
    figures: figuresFor(),
    views: VIEWS,
    publisher: DATA.publisher,
  });
  assert.deepEqual(
    drawn.course.steps.map(({ id, label }) => [id, label]),
    [
      ["call", "Gate"],
      ["answer", "answer"],
      ["done", "Done"],
    ],
  );
  // A station keeps the label the course gives it, and a fork, which has none of its own, sets each of its branches
  // as a lane named by its label or by the part it names.
  assert.deepEqual(
    drawn.course.steps[1].stations.map((one) => one.label),
    ["Ledger", "Index", "Right"],
  );
  // Each line names the point it leaves and the steps it reaches, a branch resolved to the step that holds it; a line
  // whose end the course does not name keeps the name the course gives, as a statement may cite a step it does not set.
  assert.deepEqual(drawn.course.lines, [
    { label: "traces", from: "r1", to: ["call", "done"] },
    { label: "books", from: "left", to: ["answer"] },
    { label: "strays", from: "left", to: ["elsewhere"] },
  ]);
  // What the chart does not draw stays out of the portrait's record rather than travelling unused.
  assert.equal(drawn.blocks, undefined);
  assert.equal(drawn.course.steps[0].tracks, undefined);
  assert.equal(drawn.course.steps[0].within, undefined);
  // The key draws its sample card at the size the figures draw one: the cards' 200 × 40 pt and the type they stand in.
  assert.deepEqual(card, { width: 200, height: 40, name: 13.3, kind: 10.7 });
});

test("the key draws the rows of the table of lines its figures draw, and their line at the arrowhead most draw", () => {
  const look = (arrow) => ({
    plain: { stroke: 1.1, arrow, color: "#617465" },
    heavy: { stroke: 2.1, arrow: arrow * 1.45, color: "#324f3e" },
  });
  // Three figures: two draw the smaller arrowhead, one the larger; each draws its own rows. A figure into the hub
  // draws the emphasis row only in the plates whose style holds the measured facts; this is that plates' record.
  const drawn = [
    { lines: ["relation", "boundary"], wire: look(5.3) },
    { lines: ["relation", "emphasis"], wire: look(5.3) },
    { lines: ["relation", "planned"], wire: look(10.7) },
  ];
  const base = figuresFor().get(VIEWS[0].id);
  const figures = new Map([
    ...[...figuresFor()],
    ...drawn.map((one, at) => [`more-${at}`, { ...base, ...one }]),
  ]);
  for (const view of VIEWS) figures.delete(view.id);
  const { lines, wire } = bookletRecord({
    model: { ...MODEL, views: [] },
    data: DATA,
    figures: new Map([...figures]),
    views: [],
    publisher: DATA.publisher,
  });
  // Every row any figure draws, each once; a row no figure draws is not named.
  assert.deepEqual(lines.toSorted(), ["boundary", "emphasis", "planned", "relation"]);
  // The line most figures draw: its stroke, its arrowhead and its colour, plain and into the hub.
  assert.deepEqual(wire, look(5.3));
  // A book with no figure draws no line in its key.
  assert.deepEqual(record(new Map(VIEWS.map((view) => [view.id, null]))).wire, null);
});

test("the chapter sets an entry for a part that names no kind and for a plan group node, and every card names one", () => {
  const model = {
    ...MODEL,
    components: MODEL.components.map((component) =>
      component.id === "index" ? { ...component, kind: undefined } : component,
    ),
    groups: [{ id: "pair", label: "Pair", members: ["gate", "ledger"] }],
    views: [
      ...MODEL.views,
      {
        id: "paired",
        title: "Paired",
        question: "How do the pair work?",
        summary: "Together.",
        members: ["pair"],
      },
    ],
  };
  const figures = figuresFor();
  figures.set("paired", {
    file: "figures/paired.svg",
    width: 800,
    height: 400,
    kind: "rows",
    cards: [{ id: "pair", x: 0, y: 0, w: 200, h: 40, number: 1 }],
  });
  const built = bookletRecord({
    model,
    data: DATA,
    figures,
    views: model.views,
    publisher: DATA.publisher,
  });
  assert.deepEqual(
    built.kinds.map(({ id, label, parts }) => [id, label, parts.map((part) => part.id)]),
    [
      ["store", "Store", ["ledger"]],
      ["edge", "Edge", ["gate"]],
      ["component", "component", ["index"]],
      ["group", "group", ["pair"]],
    ],
  );
  // The group node is a part the page sets: its label, and the parts it holds as its one detail.
  const paired = built.views.find((view) => view.id === "paired");
  assert.deepEqual(
    { label: paired.shown[0].label, kind: paired.shown[0].kind, details: paired.shown[0].details },
    { label: "Pair", kind: "group", details: [["includes", "Gate, Ledger"]] },
  );
  // Every card names a part the chapter sets: no card points at an entry that is not there.
  const entered = new Set(built.kinds.flatMap((kind) => kind.parts.map((part) => part.id)));
  for (const view of built.views)
    for (const card of view.figure?.cards ?? [])
      assert.ok(entered.has(card.id), `the card ${card.id} names a part with no entry`);
});

test("the booklet's table states no separator, and the entry reads the language's", async () => {
  // A separator belongs to a language, not to the booklet: the record's words take it from its owner, src/locale.mjs.
  const wordsFile = code(await fs.readFile(path.join(root, "src/booklet/words.mjs"), "utf8"));
  assert.doesNotMatch(wordsFile, /^\s*colon:\s*["']/mu, "the booklet's table states a separator");
  for (const locale of LOCALES)
    assert.equal(
      bookletWordsOf(locale).colon,
      wordsOf(locale).colon,
      `${locale} sets the wrong separator`,
    );
});

test("a work that states none of the optional facts sets none, and names a kind and a missing part by id", () => {
  // The least a model states: no limits, licence, editors or repository, a kind without a label, and a relation to a
  // part the kinds do not hold. The record prints what the model gives and nothing invented.
  const bare = {
    id: "bare",
    title: "A bare work",
    locale: "en",
    kinds: { store: {} },
    components: [{ id: "ledger", label: "Ledger", kind: "store", files: [] }],
    relations: [{ from: "ledger", to: "ghost", label: "reads" }],
    views: [
      { id: "one", title: "One", question: "What?", summary: "One view.", members: ["ledger"] },
    ],
    overview: { course: { steps: [{ id: "s1", view: "one" }] } },
  };
  const views = bare.views;
  const figures = new Map([
    [
      "one",
      {
        file: "figures/one.svg",
        width: 800,
        height: 400,
        kind: "rows",
        cards: [{ id: "ledger", x: 0, y: 0, w: 200, h: 40, number: 1 }],
      },
    ],
  ]);
  const drawn = bookletRecord({
    model: bare,
    data: { pin: {}, publisher: DATA.publisher },
    figures,
    views,
    publisher: DATA.publisher,
  });
  assert.equal(drawn.work.license, null);
  assert.equal(drawn.work.repository, null);
  assert.equal(drawn.work.url, null);
  assert.deepEqual(drawn.work.limits, []);
  assert.deepEqual(drawn.work.editors, []);
  assert.equal(drawn.key.boundary, "A bare work");
  assert.equal(drawn.kinds[0].label, "store");
  assert.deepEqual(
    drawn.kinds[0].parts[0].uses.map(({ id, label, what }) => ({ id, label, what })),
    [{ id: "ghost", label: "ghost", what: "reads" }],
  );
});

test("a view's step names itself by its part where the course gives it no label, as the course's own steps do", () => {
  // The schema lets a step name a part instead of a label (`overviewStep`'s anyOf). `booklet.typ` reads
  // `vw.step.label` on a non-`none` step, so a step that named only its part left the key out of the JSON and the
  // build failed with "key not found": the record resolves it as `overviewOf` resolves the course's own steps.
  const bare = {
    ...MODEL,
    components: [{ id: "ledger", label: "Ledger", kind: "store", files: [] }],
    relations: [],
    views: [
      { id: "one", title: "One", question: "What?", summary: "One view.", members: ["ledger"] },
    ],
    overview: { course: { steps: [{ id: "s1", view: "one", part: "ledger" }] } },
  };
  const figures = new Map([
    [
      "one",
      {
        file: "figures/one.svg",
        width: 800,
        height: 400,
        kind: "rows",
        cards: [{ id: "ledger", x: 0, y: 0, w: 200, h: 40, number: 1 }],
      },
    ],
  ]);
  const drawn = bookletRecord({
    model: bare,
    data: { pin: {}, publisher: DATA.publisher },
    figures,
    views: bare.views,
    publisher: DATA.publisher,
  });
  assert.deepEqual(drawn.views[0].step, { id: "s1", label: "Ledger" });
});

test("a work that states no summary carries a null one, as every other optional field of the work does", () => {
  // `model.summary` is optional in the schema and `load.mjs` checks it as optional, while `booklet.typ` reads
  // `w.summary` directly: an absent key aborts the build with "dictionary does not contain key".
  const bare = { ...MODEL, summary: undefined };
  const { work } = bookletRecord({
    model: bare,
    data: DATA,
    figures: figuresFor(),
    views: VIEWS,
    publisher: DATA.publisher,
  });
  assert.equal(work.summary, null);
  for (const key of ["scope", "license", "release", "date", "url"]) {
    assert.notEqual(work[key], undefined, key);
  }
});
