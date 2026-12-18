import { inkTokens, resolvePalette } from "./model/palette.mjs";
import { HOUSE_FACES, STYLES, declaredStyle } from "./model/style.mjs";

/** The page style a model names, the house's first (考工, `register`) when it names none. */
const styleNameOf = (model) => model.style ?? STYLES[0];

/**
 * The faces a page style sets its text in: the house's, with the style's own in their place where it names them.
 * @param {any} model the validated model
 */
export const facesOf = (model) =>
  Object.freeze({ ...HOUSE_FACES, ...(declaredStyle(styleNameOf(model)).faces ?? {}) });

/**
 * The weight a page style sets its titles in: the style's own where it names one, else the house's regular (400).
 * @param {any} model the validated model
 */
export const titleWeightOf = (model) => declaredStyle(styleNameOf(model)).page?.titleWeight ?? 400;

/**
 * The plates' style: the palette the model chooses, and the plates' measured facts, which the drawing reads
 * and never measures. One style holds for every plate of the plates, so strip lengths and age bands keep one scale
 * across it.
 */

/**
 * The plates' style and its record for the manifest: the palette's name (`custom` for the model's own), its names
 * in Chinese and English, its resolved roles, and where the plates draw strips the age bands' spans and the pin's
 * date. A strip is drawn from the files a part owns, so the plates draw strips where its facts hold the bytes of a
 * largest part: a checkout read at the pin and at least one file a part owns. Without them every part is drawn
 * without a strip, which is no fallback and raises no warning.
 * @param {any} model the validated model, with its optional `palette` and `style`
 * @param {ReturnType<typeof import("./facts/plates.mjs").platesFacts>} facts the plates' measured facts
 */
export function paletteStyle(model, facts) {
  const name = styleNameOf(model);
  const declared = declaredStyle(name);
  // A model's palette is the one it names; one that names none takes its page style's own, then the schema's default.
  const palette = resolvePalette(model.palette ?? declared.palette ?? null);
  // A one-ink style (`styles.<name>.ink`) spends its palette as one ink and tints of it, and keeps the accent for
  // what the work does not vouch for; the palette's name and roles stay the palette's, as its record states them.
  const tinted = declared.ink ? inkTokens(palette, declared.ink.dye) : palette.tokens;
  const look = Object.freeze({
    name,
    faces: facesOf(model),
    page: declared.page ?? null,
    figure: declared.figure ?? null,
  });
  // A page style that withholds one of the plates' marks (`styles.<name>.omits`) draws every plate without it: the
  // drawing sheet states that its wires carry no emphasis, so every wire of its figures is drawn alike.
  const omits = declared.omits ?? null;
  const style = {
    tokens: Object.freeze({ ...tinted, style: look }),
    facts,
    ...(omits ? { omits: Object.freeze([...omits]) } : {}),
  };
  // The pin's date as its committer recorded it, the date the plates' foot prints beside the commit.
  const bands = facts.scale === null ? null : { spans: [...facts.spans], reference: facts.date };
  const record = {
    style: name,
    palette: palette.name,
    names: palette.names,
    roles: palette.roles,
    bands,
  };
  return { style, record };
}
