import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE as house } from "../src/house.mjs";
import { plateEntry } from "../src/pinned/face.mjs";
import {
  IMAGE_WIDTH,
  cardWork,
  digestsOf,
  groupedWork,
  stripWork,
  typesetWork,
} from "./fixtures/pinned-face.mjs";
import { readPng } from "./fixtures/png.mjs";
import { INDIGO, stripOf } from "./fixtures/strips.mjs";

const works = { strips: await stripWork(), cards: await cardWork(), grouped: await groupedWork() };
const typeset = await typesetWork(works.grouped);

/**
 * The SHA-256 of what the small works draw: recorded from the source, by the same fixture. The runs are those
 * recorded when every part became one card, with its strip where it owns files, its kind's icon in its caption and
 * no kind in its key. The shapes and the keys were recorded anew when a gap in a line became a hole of the lines'
 * clip path and the key's entries a bound and a unit: each plate's shapes lost the rounded rectangles of the
 * paper's colour under its labels and its boundary's name and gained the clip path, with a hole for each, and the
 * group it clips; each key kept its entries and their samples, took the new words and set the entry of the commit
 * before the bands, with its form that states no date. The keys were recorded once more when the commit's entry
 * came to say what its bands measure. The shapes and the runs were recorded anew when no card was stretched and each
 * plate drew its figure as a whole: the small work's rows layered under a narrower limit, with a lone card set in a
 * neighbouring row, cover more of their box at the same type step; the keys kept their bytes. They were recorded
 * anew when a plate came to set its parts' notes, its cards compact in the box the notes leave; the keys kept their
 * bytes. The shapes and the runs of the strips' plate and the group's view were recorded anew when the relations that
 * many wires bring into one card came to run on a trunk: their four relations into the supplies, each of its own
 * label, run on one trunk at the same type step and wiring; the cards' plate, the overview and every key kept their
 * bytes. The shapes and the runs of every plate were recorded anew on 2026-12-16 for the work of 2026-12-14 and
 * 2026-12-15: a label in a figure stretched to fill its field stands with its middle on its line, where its top
 * edge was mapped before, so every label and the hole under it moved down; the boundary reaches one padding past a
 * wire between two parts inside, so the strips', the cards' and the group's boundary lost the step that cut the wire
 * running right of the cards; and a wire that ends on its trunk is marked with a dot, one on the strips' plate and
 * one on the group's view. No card, wire or arrow moved, and the keys kept their bytes. The keys of those two plates
 * were recorded anew on 2026-12-16 again, when a joint's dot became a row of the table of lines: each key names the
 * dot its plate draws, after the line into the hub; no shape or run moved. The shapes of the four plates that draw a
 * boundary were recorded anew on 2026-12-17, when the boundary became a chain line at a relation's weight: its
 * stroke went from 1.4 to 1.6 and its dash from 8 5 to 24 4 2.5 4; no other shape, run or key moved. All were recorded
 * anew on 2026-12-23, when every style came to stand on the plates' one grid: each figure takes its page's region, its
 * cards the grid's columns, and the files' number and size stand with a part's note. Recorded anew on 2026-12-24,
 * when a relation that skips rows came to be weighed against the wires of every row it passes: cards moved on the
 * strips' plate, the cards' plate and the group's pipeline view; the keys kept their bytes. Recorded anew on
 * 2026-12-25, when a figure's field became its region alone and the grid measured its cards inside the hang: every
 * plate of the work moved, and each key followed its plate but the cards' key. A drawing reports what it
 * draws
 * beside it, and no shape, run or key may differ. The bytes of a PDF and of its images are those of one platform's Typst and fonts, so no
 * digest of them is held here: `archpub compare` of whole plates, before and after, holds them.
 */
const BEFORE = Object.freeze({
  "strips/01-architecture.svg": "e3af2599de3e5bc980b3fc355b3b0d6ea38402e9ed1859e26364703109e526da",
  "strips/01-architecture.runs": "21d25559b2ef8c02c66583619ad7a2b730ed5415f1eee799d327cc3e894a2d10",
  "strips/01-architecture.legend":
    "cdbf7a17d97800a77a34e97d818c9fdfe17cdc35e2fa849b4b9805c67761afae",
  "cards/01-architecture.svg": "0aa34c585814b1ec31b886082e6451955d0440ce39bc27f7706b8e5fcfaa60d9",
  "cards/01-architecture.runs": "991cfd0dc58bca57ab33afe099343251d0272fe27d06212bfef974c270e65682",
  "cards/01-architecture.legend":
    "f0a8349549dad455f7d611466eaa3b30d8d8088cc0e40619b87df8c97a69053a",
  "grouped/01-overview.svg": "c97dc7bc20ae6e66309560a3c073c41ae75ad81a3ea34225f9257ef262694a4b",
  "grouped/01-overview.runs": "aa63e430fde8e047286338c88082900acf7a624c74f9d7c799642feb1c26ed9f",
  "grouped/01-overview.legend": "567bc7733e406d8fa58a96aed910997b41e21a2e0050d103b19a2ffffefc87a3",
  "grouped/02-pipeline.svg": "5547b31c399f8d1da557859794a3e26827152c08f158d295cdaa6c151c8c475f",
  "grouped/02-pipeline.runs": "21d25559b2ef8c02c66583619ad7a2b730ed5415f1eee799d327cc3e894a2d10",
  "grouped/02-pipeline.legend": "2fa8a4e310245ff56e004a2e8e92af591a6c6ed7f4ef6876e99cbc4b2320c43e",
});

test("a drawing that reports what it drew draws the same bytes: shapes, runs and keys", () => {
  const drawn = Object.entries(digestsOf(works, { work: "grouped", ...typeset })).filter(
    ([name]) => !/\.(?:pdf|png)$/u.test(name),
  );
  assert.deepEqual(Object.fromEntries(drawn), BEFORE);
});

test("the typeset plates hands back each plate's page in the PDF, counted from 1", () => {
  // A title page, the contents and the reading page stand before the first plate, and the index after the last;
  // the plates have no overview page.
  assert.deepEqual(typeset.platePages, [
    { number: 1, page: 4 },
    { number: 2, page: 5 },
  ]);
  assert.equal(typeset.pages, 6);
});

test("an overview's page moves every plate one page on and is no plate itself", async () => {
  // The overview a model states, drawn by the publisher: a claim, a lead and a course of two steps.
  const withOverview = await typesetWork(works.grouped, {
    claim: "What turns the views into the plates?",
    lead: "A small work.",
    course: {
      steps: [
        { id: "model", label: "The model" },
        { id: "plates", label: "The plates" },
      ],
    },
  });
  assert.deepEqual(withOverview.platePages, [
    { number: 1, page: 5 },
    { number: 2, page: 6 },
  ]);
  assert.deepEqual(
    withOverview.png.map(({ file }) => file),
    [
      `images/overview-${IMAGE_WIDTH}.png`,
      `images/01-overview-${IMAGE_WIDTH}.png`,
      `images/02-pipeline-${IMAGE_WIDTH}.png`,
    ],
  );
});

test("a plate's frame and scale place an element of its face on the plate's image", () => {
  const plate = works.grouped.plates[1];
  const { frame, face } = plateEntry(plate, { house });
  const image = readPng(typeset.png.find(({ file }) => file.includes("02-pipeline")).bytes);
  assert.equal(image.width, IMAGE_WIDTH);
  const pixel = (x, y) => {
    // Drawing space to page points by the frame, and points to pixels by the image's width over the page's.
    const scale = image.width / house.page.width;
    const column = Math.round((frame.x + x / frame.pixelsPerPoint) * scale);
    const row = Math.round((frame.y + y / frame.pixelsPerPoint) * scale);
    const at = (row * image.width + column) * image.channels;
    return [...image.pixels.subarray(at, at + 3)];
  };
  const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const near = (a, b) => a.every((value, index) => Math.abs(value - b[index]) <= 3);
  // The supplies' strip starts with a file of the older band, one padding inside the part's box: its dye stands
  // where the frame says it does.
  const [first] = stripOf(plate, "supplies");
  const { box } = face.components.find(({ id }) => id === "supplies");
  assert.ok(first.x > box.x && first.x - box.x <= 24, `${first.x} in a box from ${box.x}`);
  const inside = pixel(first.x + first.width / 2, first.y + first.height / 2);
  assert.equal(near(inside, rgb(INDIGO.dye.older)), true, `the strip's dye, not ${inside}`);
  // A little left of the part's box, and a little above its strip, the dye does not stand.
  for (const [x, y] of [
    [box.x - 5, first.y + first.height / 2],
    [first.x + first.width / 2, first.y - 5],
  ])
    assert.equal(near(pixel(x, y), rgb(INDIGO.dye.older)), false, `no dye at ${x}, ${y}`);
});
