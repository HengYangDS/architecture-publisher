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
 * bytes. A drawing reports what it draws beside it, and no shape,
 * run or key may differ. The bytes of a PDF and of its images are those of one platform's Typst and fonts, so no
 * digest of them is held here: `archpub compare` of whole plates, before and after, holds them.
 */
const BEFORE = Object.freeze({
  "strips/01-architecture.svg": "ba6426c87356ca69928d5029f8ee624890294f7b059c257ee1b765cd4e308432",
  "strips/01-architecture.runs": "94160eebce04ca1e4338886dc78ca13faaa1fc3e87acbb095e153d8c003824bf",
  "strips/01-architecture.legend":
    "dfc117cfc29241d1bd0bcdf98263cdc78e36b9efcd1fa08c0b854858310e2717",
  "cards/01-architecture.svg": "9fd3060b056ac2fde8d1b53db7b43c6b7951f6fa4ed3e61a7b0dead7563bffbf",
  "cards/01-architecture.runs": "4655b85c6dbb501036024b0559d0d03da1c96213e77884e70dd2c10c53af65b2",
  "cards/01-architecture.legend":
    "f0a8349549dad455f7d611466eaa3b30d8d8088cc0e40619b87df8c97a69053a",
  "grouped/01-overview.svg": "291f9660495c9ef65cf1bc7729e8acd635bb15faf584a63923ded17e0291d859",
  "grouped/01-overview.runs": "5554cbb904281bd5947c3ae85303f095f9d4aac5af0744f799b83735474bd83b",
  "grouped/01-overview.legend": "27f6f52e55fae642f498bf622f6cf6c076612ccb277a4a26f1004927b9d9cb11",
  "grouped/02-pipeline.svg": "2f739e7cc5c3ebb8dc31ecd6301ee19f18aeda9917c15c3b990afe7acf61a2fe",
  "grouped/02-pipeline.runs": "94160eebce04ca1e4338886dc78ca13faaa1fc3e87acbb095e153d8c003824bf",
  "grouped/02-pipeline.legend": "f2e0f56030bebb1ac57c1a78fe93fc3426103b64f997191215115f9307cdf26d",
});

test("a drawing that reports what it drew draws the same bytes: shapes, runs and keys", () => {
  const drawn = Object.entries(digestsOf(works, { work: "grouped", ...typeset })).filter(
    ([name]) => !/\.(?:pdf|png)$/u.test(name),
  );
  assert.deepEqual(Object.fromEntries(drawn), BEFORE);
});

test("the typeset plates hands back each plate's page in the PDF, counted from 1", () => {
  // A title page and the contents stand before the first plate, and the index after the last; the plates have no
  // overview page.
  assert.deepEqual(typeset.platePages, [
    { number: 1, page: 3 },
    { number: 2, page: 4 },
  ]);
  assert.equal(typeset.pages, 5);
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
    { number: 1, page: 4 },
    { number: 2, page: 5 },
  ]);
  assert.deepEqual(
    withOverview.png.map(({ file }) => file),
    [
      `images/00-overview-${IMAGE_WIDTH}.png`,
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
