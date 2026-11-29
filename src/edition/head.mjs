import { HOUSE } from "../house.mjs";
import { backOf } from "./back.mjs";
import { editionWordsOf } from "./words.mjs";

/**
 * @typedef {{
 *   measure: (text: string, style: any) => number,
 *   typesetWidth: (text: string, style: any) => number,
 *   wrap: (text: string, width: number, style: any) => string[],
 * }} Typefaces
 */

/**
 * Where a plate's head sets its view's summary, where the plate's figure keeps the full body, as the house class lays
 * it (`src/overview/house.typ`): right of the title and of the question with its line back, 48 points clear of the
 * wider, from the title's baseline. Every width is the one Typst sets: the title in the display face, the question and
 * the line back in the sans, each character in the first face that draws it, a quarter em between Han and the letter
 * or digit beside it. `lines` are the summary's lines at the summary's size and pitch, at most the house's lines, or
 * null where the head is narrower than its least measure or the summary needs more lines than the head holds. The
 * page sets those lines, flush left, where justifying the summary would take more of them, so a head the plan takes
 * is one the page can set.
 * @param {Typefaces} typefaces
 * @param {any} model
 * @param {{ id: string, title: string, question?: string, summary?: string | null }} view
 * @returns {{ x: number, width: number, lines: string[] | null }}
 */
export function headOf(typefaces, model, view) {
  const { page, edition, sizes, summary } = HOUSE;
  const { answer } = edition;
  const right = page.width - page.margin;
  const lead = { size: sizes.text, weight: 400 };
  const question = typefaces.typesetWidth(view.question ?? "", lead);
  // The line back, as the page shows it: the words that name the view in the overview where they fit on the
  // question's line, else the edition's word for the overview, else none.
  const words = editionWordsOf(model.locale);
  const named = model.overview ? backOf(model, [view.id], view.title, words.overview) : null;
  const fits = (/** @type {string} */ said) =>
    edition.claim + question + edition.back + typefaces.typesetWidth(`↖ ${said}`, lead) <=
    right + 0.5;
  const shown = named === null ? null : ([named, words.overview].find(fits) ?? null);
  const back = shown === null ? 0 : edition.back + typefaces.typesetWidth(`↖ ${shown}`, lead);
  const title = typefaces.measure(view.title, { size: sizes.title, weight: 400, face: "display" });
  const x = edition.claim + Math.max(title, question + back) + answer.after;
  const width = right - x;
  const style = { size: summary.size, weight: 400, line: summary.pitch, face: "serif" };
  if (!view.summary || width < answer.least * summary.size) return { x, width, lines: null };
  const lines = typefaces.wrap(view.summary, width, style);
  const set =
    lines.length <= answer.lines &&
    lines.every((line) => typefaces.measure(line, style) <= width + 0.5);
  return { x, width, lines: set ? lines : null };
}

/**
 * The lines a view's summary takes in its plate's head (`headOf`), or null where the head cannot hold it.
 * @param {Typefaces} typefaces
 * @param {any} model
 * @param {{ id: string, title: string, question?: string, summary?: string | null }} view
 * @returns {string[] | null}
 */
export const headLinesOf = (typefaces, model, view) => headOf(typefaces, model, view).lines;
