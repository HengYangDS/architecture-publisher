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
 * strips' plate, the cards' plate and the group's pipeline view; the keys kept their bytes. A drawing reports what it
 * draws
 * beside it, and no shape, run or key may differ. The bytes of a PDF and of its images are those of one platform's Typst and fonts, so no
 * digest of them is held here: `archpub compare` of whole plates, before and after, holds them.
 */
const BEFORE = Object.freeze({
  "strips/01-architecture.svg": "2af6de4d432e165853217a2e25fdf63a395944a79c2b42b0c400600b3592f379",
  "strips/01-architecture.runs": "a1025f50cafec0fd303be10cfd9d2eb97616c4c8f3c7f0afbce2df4e8a91a97b",
  "strips/01-architecture.legend":
    "9df8d60324732c7ab12830544f0833ac27751d0f748663488d811b4a26481e09",
  "cards/01-architecture.svg": "bfa2ce2041d13523d98a7a886bdebddc5fa11d424fa0eb2df64fcfcc1557e5a0",
  "cards/01-architecture.runs": "0cdca91c3843601094bbf0b3ecbf3f7cc1e719f7e6f0f828b531db0f4228f736",
  "cards/01-architecture.legend":
    "f0a8349549dad455f7d611466eaa3b30d8d8088cc0e40619b87df8c97a69053a",
  "grouped/01-overview.svg": "56e27c7b4567293a428226d9610e8456bf9acf272fc24a68ecf3bb6e19b9268b",
  "grouped/01-overview.runs": "a3e2c3b08d8e8d1ac29e8c6179e614ec2ed0ec8ca95e019fe573e8fc6085d3d3",
  "grouped/01-overview.legend": "4e76fb20c1d30d7d3eb42e08928cf25e5344662c958a6c8dd18c52a2e67f3ded",
  "grouped/02-pipeline.svg": "c2ea4253cfd81f5f32fb88ffe92f5a06bad1f3733d1bab04595c89f0f5ca93e3",
  "grouped/02-pipeline.runs": "a1025f50cafec0fd303be10cfd9d2eb97616c4c8f3c7f0afbce2df4e8a91a97b",
  "grouped/02-pipeline.legend": "d5b774a500553bbaa118d2e505eb86ca85eb6c6a6fa46a6e9bd22f9e0777ef47",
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
