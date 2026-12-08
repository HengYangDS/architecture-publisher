import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { ZH_MODEL, flags, recordOf, stage, typeset } from "./fixtures/booklet-work.mjs";
import { boxesOf, pdftotextMissing, runsOf, runsOver } from "./fixtures/spread.mjs";

/**
 * The measure the accepted samples answer: a page's justified Chinese lines open no wider than the samples' own
 * limit. The measure is read against a page of known boxes, then against a Chinese booklet the product itself sets.
 * The two sample works, ETHOS zh and Film Kit zh, are measured with the same measure in task 8.11's comparison.
 */

/** The limit the samples answer (docs/research/portrait-page-form.md): 0.20 em. */
const LIMIT = 0.2;

/** A word's box as pdftotext states it: eight full-width characters at 16 pt, set to the given advance. */
const box = (word, advance, y) =>
  `<word xMin="0" yMin="${y}" xMax="${8 * advance}" yMax="${y + 16}">${word}</word>`;

test("the measure reports the run a page opened past the limit, and leaves the one set solid", () => {
  const xml =
    `<page width="900" height="1272"><flow><block><line>` +
    box("一二三四五六七八", 16, 100) +
    box("八七六五四三二一", 20.8, 200) +
    `</line></block></flow></page>`;
  const over = runsOver(xml, LIMIT);
  assert.deepEqual(
    over.map(({ page, word }) => ({ page, word })),
    [{ page: 1, word: "八七六五四三二一" }],
    "the solid run is reported, or the opened one is not",
  );
  assert.ok(Math.abs(over[0].gap - 0.3) < 0.001, `the gap reads ${over[0].gap}, not 0.30 em`);
});

test(
  "a Chinese booklet's justified lines open no wider than the samples' 0.20 em",
  { skip: pdftotextMissing },
  async () => {
    const dir = await stage(
      recordOf((one) => one, ZH_MODEL),
      ZH_MODEL,
    );
    try {
      const pdf = path.join(dir, "booklet.pdf");
      await typeset(dir, ["compile", ...flags(dir), path.join(dir, "booklet.typ"), pdf]);
      const xml = await boxesOf(pdf);
      const runs = runsOf(xml);
      assert.ok(
        runs.length >= 4,
        `the page states ${runs.length} full-width runs, so the measure has nothing to read`,
      );
      const over = runsOver(xml, LIMIT);
      assert.deepEqual(
        over.map(({ page, gap, word }) => `p${page} ${gap.toFixed(2)} em ${word}`),
        [],
        "a justified line opens past the samples' limit",
      );
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);
