import { execFile, spawnSync } from "node:child_process";
import { promisify } from "node:util";

/**
 * The lines a built page sets wider than a page may: the measure the accepted samples answer. A run of six or more
 * full-width characters comes out of pdftotext as one word, its characters spaced evenly within it, so the run's
 * average advance beside the tightest run of its size — the size's em, the advance of a line set solid — gives the
 * gap justification opened. A run is over the limit when that gap is greater than `limit` em. The samples' limit is
 * 0.20 em (docs/research/portrait-page-form.md; the measure is the v6 prototype's `spread-lines.py`).
 */

const run = promisify(execFile);
/** Where pdftotext is looked for: the path mise sets, then Homebrew's two prefixes. */
const searchPath = [process.env.PATH, "/opt/homebrew/bin", "/usr/local/bin"]
  .filter(Boolean)
  .join(":");

/**
 * Why a test that reads a PDF through pdftotext cannot run here, or `false` when Poppler's pdftotext is found.
 * mise installs Poppler on every runner; a skip names the missing program instead of passing silently.
 */
export const pdftotextMissing =
  spawnSync("pdftotext", ["-v"], { env: { ...process.env, PATH: searchPath } }).error === undefined
    ? false
    : "pdftotext (Poppler) is not installed; `mise install` supplies it";
const HAN = /[㐀-鿿]/u;
const FULL = /[\u3400-\u9fff\u3000-\u303f\uff00-\uffef\u201c\u201d\u2018\u2019]/u;

/**
 * The runs of one PDF's text, as pdftotext states a word's box: page, size as its box's height, the average advance
 * of its characters, and the word.
 * @param {string} xml pdftotext's `-bbox` output
 * @returns {Array<{ page: number, size: number, per: number, word: string }>}
 */
export const runsOf = (xml) => {
  const runs = [];
  const pages = xml.split("<page ");
  for (let page = 1; page < pages.length; page++)
    for (const one of pages[page].matchAll(
      /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/gu,
    )) {
      const [, x0, y0, x1, y1, word] = one;
      const chars = [...word];
      if (chars.filter((c) => HAN.test(c)).length < 6 || !chars.every((c) => FULL.test(c)))
        continue;
      runs.push({
        page,
        size: Math.round((Number(y1) - Number(y0)) * 10) / 10,
        per: (Number(x1) - Number(x0)) / chars.length,
        word,
      });
    }
  return runs;
};

/**
 * The runs of the given text whose justification opened them past `limit` em, each with the em it is measured
 * against. A size's em is its tightest run's advance: unjustified runs of a size are set solid.
 * @param {string} xml pdftotext's `-bbox` output
 * @param {number} [limit]
 * @returns {Array<{ page: number, em: number, gap: number, word: string }>}
 */
export const runsOver = (xml, limit = 0.2) => {
  const runs = runsOf(xml);
  const em = new Map();
  for (const { size, per } of runs) em.set(size, Math.min(em.get(size) ?? Infinity, per));
  return runs
    .map(({ page, size, per, word }) => ({
      page,
      em: em.get(size),
      gap: per / em.get(size) - 1,
      word,
    }))
    .filter(({ gap }) => gap > limit);
};

/**
 * One built PDF as pdftotext states its words' boxes.
 * @param {string} pdf the PDF's path
 */
export const boxesOf = async (pdf) => {
  const { stdout } = await run("pdftotext", ["-bbox", pdf, "-"], {
    maxBuffer: 256 * 1024 * 1024,
    env: { ...process.env, PATH: searchPath },
  });
  return stdout;
};
