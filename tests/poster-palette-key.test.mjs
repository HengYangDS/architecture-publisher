import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import test from "node:test";
import { validateModel } from "../src/model/load.mjs";
import { planViews } from "../src/plan/views.mjs";
import { admitsView, composePlates } from "../src/poster/compose/plates.mjs";
import { measureWordsOf, wordsOf } from "../src/locale.mjs";
import { BIG_BANK_MODEL, minimalModel } from "./fixtures/models.mjs";
import {
  typefaces,
  icons,
  HOUSE_TOKENS,
  INDIGO,
  DYES,
  part,
  PARTS,
  stripStyle,
  stripModel,
  platesIn,
  rectsOf,
  wiresOf,
  stripOf,
  lengthOf,
  longestIn,
  filesSaid,
  REFERENCE,
} from "./fixtures/strips.mjs";

// The key and words of a plate whose parts carry strips, and the colours a palette gives a plate.

// A form that withholds strips (a drawing sheet's cards carry the name and the kind alone) keys none of their
// marks: the bands, the sample of bytes and the pin's date are marks its plate does not draw, and the key must not
// name them.
test("a plate whose form withholds strips lists none of their marks in its key", async () => {
  const bare = { ...INDIGO, style: { figure: { strip: false } } };
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle(bare));
  assert.deepEqual(
    plate.legend.filter(({ shape }) => ["reference", "band", "length"].includes(shape)),
    [],
  );
});

test("a plate's key lists exactly the marks it shows, each with a real sample", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  // No kind: a card names its own kind beside the kind's icon.
  assert.deepEqual(plate.legend, [
    // What the bands count from leads them, in two forms: with the date, and without it for a page whose foot
    // states the date.
    {
      shape: "reference",
      date: REFERENCE,
      label: "last changed before commit @ 2026-11-10:",
      undated: "last changed before commit:",
    },
    { shape: "band", band: 0, color: INDIGO.dye.newest, label: "≤ 7 d" },
    { shape: "band", band: 2, color: INDIGO.dye.older, label: "30–90 d" },
    // 20 KB on the scale where the largest part, 56 KB, is as long as the plates draw one.
    {
      shape: "length",
      bytes: 20000,
      length: Number(((longestIn(plate) * 20) / 56).toFixed(1)),
      thickness: 12,
      // A sample strip, dyed as the lightest strips are, so it reads as one of them and no louder.
      color: INDIGO.dye.newest,
      label: "file size 20 KB",
    },
    // A count as the plate sets one: figures of the smallest type in the line colour.
    {
      shape: "count",
      count: 3,
      size: 14,
      color: INDIGO.palette.mid,
      label: "cited files",
    },
    // A line into the hub as the plate draws one: twice a line's weight, the oldest dye and the larger arrowhead.
    {
      shape: "hub",
      color: INDIGO.dye.oldest,
      weight: 3.2,
      arrow: 11.6,
      label: "to Supplies",
    },
    // Two lines that join at a dot: a relation's line, at its weight, in the quiet grey.
    { shape: "joint", color: INDIGO.palette.mid, weight: 1.6, label: "lines joined" },
    { shape: "boundary", label: "The plates" },
    // Typst stands outside the boundary, on the ground of a part outside it.
    { shape: "outside", label: "outside" },
  ]);
});

test("a plate in Chinese sets its captions and key in Chinese", async () => {
  // One file of every band, so the key names all three.
  const parts = new Map(PARTS);
  parts.set("words", part([["src/locale.mjs", 6000, 1]]));
  const {
    plates: [plate],
  } = await platesIn(stripModel("zh-CN"), stripStyle(INDIGO, parts));
  const texts = plate.runs.map(({ text }) => text);
  for (const text of ["阶段", "外部工具"]) assert.ok(texts.includes(text), text);
  assert.deepEqual(filesSaid(plate), ["1 个文件，21 KB"]);
  assert.deepEqual(
    plate.legend.slice(0, 7).map(({ label }) => label),
    [
      "改动距提交 @ 2026-11-10：",
      "≤ 7 天",
      "7–30 天",
      "30–90 天",
      "文件大小 20 KB",
      "个引用文件",
      "通向供给",
    ],
  );
  assert.equal(plate.legend[0].undated, "改动距提交：");
});

test("a band is named by its bounds in days after the entry that dates it, and the key shows only what the plate draws", async () => {
  const parts = new Map([["words", part([["src/locale.mjs", 400, 1]])]]);
  const measured = stripStyle(INDIGO, parts);
  const style = { ...measured, facts: { ...measured.facts, spans: [7 * 86400, 365 * 86400] } };
  const {
    plates: [plate],
  } = await platesIn(stripModel(), style);
  assert.deepEqual(plate.legend.slice(0, 2), [
    {
      shape: "reference",
      date: REFERENCE,
      label: "last changed before commit @ 2026-11-10:",
      undated: "last changed before commit:",
    },
    { shape: "band", band: 1, color: INDIGO.dye.newer, label: "7–365 d" },
  ]);
  // A sample under a kilobyte is given in bytes: 200 B where the largest part is 400 B.
  assert.deepEqual(
    plate.legend.slice(2, 3).map(({ shape, bytes, label }) => [shape, bytes ?? null, label]),
    [["length", 200, "file size 200 B"]],
  );
  // Without a reference date the bands are still named, undated.
  const undated = { ...style, facts: { ...style.facts, date: null } };
  const {
    plates: [plain],
  } = await platesIn(stripModel(), undated);
  assert.deepEqual(
    plain.legend.map(({ shape }) => shape),
    ["band", "length", "count", "hub", "joint", "boundary", "outside"],
  );
  // A plate whose parts own no files and whose relations cite none draws no strips or counts to key.
  const bare = validateModel(
    minimalModel({
      components: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
      ],
      relations: [{ id: "a-b", from: "a", to: "b", label: "calls" }],
    }),
  );
  const {
    plates: [empty],
  } = await platesIn(bare, stripStyle(INDIGO, new Map()));
  // Its key holds nothing: its two parts name their one kind in their captions, and neither has a strip.
  assert.deepEqual(empty.legend, []);
  assert.equal(empty.runs.filter(({ text }) => text === "component").length, 2);
  assert.deepEqual(
    rectsOf(empty.svg).filter(({ fill, height }) => fill === "none" || height === 12),
    [],
  );
});

test("an overview's group is made of its members' files in path order", async () => {
  const model = stripModel("en", {
    groups: [{ id: "plates", label: "Plates", members: ["composer", "words", "record"] }],
  });
  // The words own no files here, so the group is made of the composer's and the record's.
  const parts = new Map(PARTS);
  parts.delete("words");
  const style = stripStyle(INDIGO, parts, model);
  // The whole work fits one plate; set aside, it is planned as an overview and a view of its group.
  const views = await planViews(model, async (view) =>
    view.origin === "complete"
      ? { fits: false, width: 0, height: 0 }
      : admitsView(model, view, typefaces, icons, style),
  );
  const plates = composePlates(model, views, typefaces, icons, style);
  const overview = plates[views.findIndex(({ origin }) => origin === "overview")];
  // The record's file and its merged sliver, then the composer's two files.
  assert.deepEqual(
    stripOf(overview, "plates").map(({ fill }) => fill),
    [INDIGO.dye.older, INDIGO.dye.newest, INDIGO.dye.older],
  );
  assert.ok(overview.runs.some(({ text }) => text === "group"));
  // Two relations into the supplies are not a hub.
  assert.ok(wiresOf(overview.svg).every(({ stroke }) => stroke !== INDIGO.dye.oldest));
  assert.ok(!overview.legend.some(({ shape }) => shape === "hub"));
});

test("a group larger than every part sets the plates' scale, on its own plate and its members'", async () => {
  const model = stripModel("en", {
    groups: [{ id: "plates", label: "Plates", members: ["builder", "supplies"] }],
  });
  const style = stripStyle(INDIGO, PARTS, model);
  const views = await planViews(model, async (view) =>
    view.origin === "complete"
      ? { fits: false, width: 0, height: 0 }
      : admitsView(model, view, typefaces, icons, style),
  );
  const plates = composePlates(model, views, typefaces, icons, style);
  const at = (origin, id) =>
    plates[views.findIndex((view) => view.origin === origin && view.id === id)];
  // 77 KB of the builder and the supplies is the longest strip; the supplies' 56 KB is 56/77 of it.
  const overview = plates[views.findIndex(({ origin }) => origin === "overview")];
  assert.ok(Math.abs(lengthOf(stripOf(overview, "plates")) - longestIn(overview)) <= 0.15);
  const members = at("group", "plates");
  const expected = (longestIn(members) * 56000) / 77000;
  assert.ok(Math.abs(lengthOf(stripOf(members, "supplies")) - expected) <= 0.15);
});

test("a plate in indigo draws every colour from its tokens", async () => {
  const {
    plates: [plate],
  } = await platesIn(stripModel(), stripStyle());
  const tokens = new Set([
    ...Object.values(INDIGO.palette),
    ...Object.values(INDIGO.figure),
    ...DYES,
  ]);
  const drawn = new Set([
    ...[...plate.svg.matchAll(/#[0-9a-f]{6}/giu)].map(([color]) => color),
    ...plate.runs.map(({ color }) => color),
    ...plate.legend.flatMap(({ color }) => (color ? [color] : [])),
  ]);
  for (const color of drawn) assert.ok(tokens.has(color), color);
  for (const color of [INDIGO.figure.card, INDIGO.figure.outside, INDIGO.palette.mid])
    assert.ok(drawn.has(color), color);
  // Every part keeps its icon and its box and names its kind in its caption, and the key lists no kind.
  assert.match(plate.svg, /filter="url\(#lift\)"/u);
  assert.ok(plate.runs.some(({ text }) => text === "vendored supply"));
  assert.ok(!plate.legend.some((entry) => "kind" in entry));
});

test("the house tokens draw the plates of no style given, pinned by their digest", async () => {
  const bank = JSON.parse(await fs.readFile(BIG_BANK_MODEL, "utf8"));
  bank.components[1].status = "planned";
  bank.components[2].status = "retired";
  bank.relations[0].status = "planned";
  bank.relations[1].status = "retired";
  const style = JSON.parse(
    await fs.readFile(new URL("../examples/big-bank/style.json", import.meta.url), "utf8"),
  );
  const model = validateModel(bank, {
    styleFile: { path: "style.json", sha256: null, parsed: style },
  });
  const digest = (plates) =>
    crypto
      .createHash("sha256")
      .update(JSON.stringify(plates.map(({ svg, runs }) => ({ svg, runs }))))
      .digest("hex");
  // Captured from the engine when each tier's mark became a capital letter in place of its number, which moved
  // those marks' runs and nothing else; numbered, the plates were 01803126…, captured when a gap in a line became a
  // hole of the lines' clip path: each plate lost its ten rounded rectangles of the paper's colour, under nine
  // labels and the boundary's name, and gained the clip path with a hole for each and the group it clips, and no
  // other shape or run moved. A change that means to move no plate drawn without measured facts leaves this digest
  // as it is. Until then it was 1706e7dd…, the cards that name their kind, with a patch of paper under every label.
  // Lucide 1.83.0 draws the mobile app's `smartphone` icon narrower than 1.74.0, whose plates were 4d9add38….
  // Moved on 2026-12-07 by the notes' rule of 2026-12-06: the bank's automatic view sets its parts' notes beside a
  // figure at step 1 in 0.743 of the body, where it stood without them at the full width. Until then it was da1fd41a….
  // Lucide 1.88.0 redraws the bank's `app-window` and `database` icons; with 1.83.0 the plates were f303c9bd….
  // Moved on 2026-12-11 by this Change's work of 2026-12-09 to 2026-12-10: the four age bands and the strip's
  // shorter form rewrote the strips' dyes and lengths, and the one card both frames share rewrote the cards' measure.
  // Until then it was aff5650c….
  // Moved on 2026-12-14 by the drawing sheet's work: a label standing in a channel the figure stretches to fill its
  // field is placed by its centre, not by its top edge, so every label of these two plates moved by the difference the
  // stretch makes across its own height — 1.01 pt on the first plate, 6.15 pt on the second — and the clip path's
  // holes under them moved with them; no card, wire or arrow moved. Until then it was 153b6bf9….
  // Moved on 2026-12-16 by the same work: a wire that ends on a wire it is joined with is marked with a dot in its
  // line's colour, one on the first plate; no card, wire, label or arrow moved. Until then it was 0c9471a2….
  // Moved on 2026-12-17 by the table of lines' new patterns: a boundary became a chain line at a relation's weight
  // (its stroke 1.4 to 1.6, its dash 8 5 to 24 4 2.5 4) and a planned line's dash went from 6 4 to 24 6, on both
  // plates; no card, wire, label or arrow moved. Until then it was ca479a87….
  // Moved on 2026-12-18 by the figure share change from 70% to 75%: the automatic view lays out differently at the
  // wider figure box; strips draw at a larger length. Until then it was 43373481….
  // Moved on 2026-12-23 by the plates' one grid: the cards stand on its columns in the page's region, hold a name, a
  // strip and a kind, and the wires were chosen anew. Until then it was 6c01760c….
  // Moved on 2026-12-24 by the long-wire placement: the cards and wires of the bank's two plates were chosen anew.
  // Until then it was 08847124….
  // Moved on 2026-12-25 by the merge with the arching crossing, the relation bus's one label and the region-inset
  // field: the plates' wires and labels moved. Until then it was c93b747c….
  const drawn = "46b9a41cae261d8a20f2def41de6ad04404980d87d5a907acd22e9059f0e40d1";
  const unnamed = await platesIn(model);
  assert.equal(digest(unnamed.plates), drawn);
  const named = await platesIn(model, { tokens: HOUSE_TOKENS });
  assert.equal(digest(named.plates), drawn);
  assert.deepEqual(named.plates, unnamed.plates);
});

test("a caption counts one file in the singular in every language that has one", () => {
  assert.equal(wordsOf("en").files(1, "2 KB"), "1 file, 2 KB");
  assert.equal(wordsOf("es").files(1, "2 KB"), "1 archivo, 2 KB");
  assert.equal(wordsOf("es").files(3, "2 KB"), "3 archivos, 2 KB");
  // A band is a bound and a unit, and the unit's sign has no plural: one day reads as two do.
  const bands = (locale) => measureWordsOf(locale)["file-age-band"];
  for (const locale of ["en", "es"]) {
    assert.equal(bands(locale).newest(1), "≤ 1 d");
    assert.equal(bands(locale).middle(1, 2), "1–2 d");
    assert.equal(bands(locale).oldest(2), "> 2 d");
  }
});
