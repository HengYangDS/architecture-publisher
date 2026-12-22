/**
 * Shared readers for the opened part page's tests: the plates as Typst reads them back, a part's measured files
 * with their age bands, facts whose parts own them, the page's words and a model with kinds and relations.
 */

import { validateModel } from "../../src/model/load.mjs";
import { platesWordsOf } from "../../src/plates/words.mjs";
import { minimalModel } from "./models.mjs";
import { recordFacts } from "./record-facts.mjs";

/** The plates as Typst reads them back: the page count, the headings, the text boxes and the links. */
export const PAGE = `(
  pages: query(<archpub-end>).first().location().page(),
  headings: query(heading).map(it => (label: str(it.label), outlined: it.outlined, bookmarked: it.bookmarked,
    page: it.location().page())),
  boxes: query(<archpub-box>).map(it => (page: it.location().page(), x: it.value.x, y: it.value.y,
    w: it.value.w, h: it.value.h, text: it.value.text)),
  links: query(link).map(it => (page: it.location().page(),
    to: if type(it.dest) == label { str(it.dest) } else if type(it.dest) == location { it.dest.page() } else { it.dest })),
)`;

/** A part's measured files: their paths and bytes, and each file's age band (0 unless given). */
export const measured = (files) => {
  const list = Object.entries(files).map(([path, entry]) =>
    typeof entry === "number"
      ? { path, bytes: entry, band: 0, share: 0 }
      : { path, bytes: entry.bytes, band: entry.band ?? 0, share: 0 },
  );
  return { bytes: list.reduce((sum, file) => sum + file.bytes, 0), files: list };
};

/** Facts whose parts own the measured files given by component id. */
export const factsWith = (parts) => ({
  ...recordFacts({ date: "2026-11-10" }),
  part: (component) => parts[component.id] ?? null,
});

export const wordsOf = (locale) => platesWordsOf(locale).opened;

/** A model of the minimal shape with the kinds, components and relations given. */
export const modelWith = (extra) => validateModel(minimalModel(extra));
