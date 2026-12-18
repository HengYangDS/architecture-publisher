import { HOUSE } from "../house.mjs";
import { readPalette } from "./palette.mjs";
import { isStylePath } from "./paths.mjs";
import { ICON, LETTER, styleFieldsOf } from "./vocabulary.mjs";

/**
 * The style file a model names: its page style, its palette and the look of each kind, stated once for the models of a
 * work's languages. The house states the page styles it holds in `src/house.json`, in its order, and the first is the
 * style of a file that names none; the published schema's enumeration is filled from that table by
 * `tools/docs/references/model.mjs`, so which styles exist is stated once.
 */

/** The house's page styles, in the house's order; the first is the style of a file that names none. */
export const STYLES = Object.freeze(Object.keys(HOUSE.styles));
/** The page style a file that names none takes. */
export const DEFAULT_STYLE = STYLES[0];

/**
 * One page style as the house declares it: its names, the palette it draws in unless the model names one, the faces
 * it sets its text in at the page and in a figure, and the look either takes; `register` is the house's own, which
 * declares nothing it need not and so takes every value below it.
 * @param {string} name one of `STYLES`
 */
export const declaredStyle = (name) => HOUSE.styles[name];

/** The faces every page style starts from: the house's own, which a style replaces where it names its own. */
export const HOUSE_FACES = Object.freeze(HOUSE.faces);
/** The style file's fields, as its schema states them: all optional. */
const FILE = styleFieldsOf("");
/** The fields of one kind's look, as the style file's schema states it. */
const LOOK = styleFieldsOf("/properties/kinds/additionalProperties");

/**
 * Validate a model's `style`: a relative path to a `.json` file in the model's directory or the one above it, or null
 * when it names none. A problem is added at `/style`.
 * @param {unknown} value
 * @param {Pick<import("./overview.mjs").Problems, "add">} problems
 * @returns {string | null}
 */
export function readStyle(value, problems) {
  if (value === undefined) return null;
  if (isStylePath(value)) return value;
  problems.add(
    "model_style_invalid",
    "/style",
    "must be a relative path to a .json file in the model's directory or the one above it",
  );
  return null;
}

/**
 * Validate the style file and read what it states, or the house's defaults when the model names none. Problems are
 * added at the model's `/style` followed by the pointer inside the file, and each names the file.
 * @param {unknown} value the parsed style file, or null when the model names none
 * @param {import("./load.mjs").Problems} collection the model's one collection, which `in(file)` scopes to the file
 * @param {{ file: string, icon?: (name: string) => boolean, declared: ReadonlySet<string> }} context
 * @returns {{ house: string | null, palette: ReturnType<typeof readPalette>, icons: Map<string, string>, letters: Map<string, string> }}
 */
export function readStyleFile(value, collection, { file, icon, declared }) {
  /** @type {{ house: string | null, palette: ReturnType<typeof readPalette>, icons: Map<string, string>, letters: Map<string, string> }} */
  const look = { house: null, palette: null, icons: new Map(), letters: new Map() };
  if (value === undefined) return look;
  const problems = collection.in(file);
  if (!problems.fields(value, "/style", FILE)) return look;
  const style = /** @type {Record<string, any>} */ (value);
  if (style.house !== undefined) {
    if (typeof style.house === "string" && STYLES.includes(style.house)) look.house = style.house;
    else problems.add("model_style_unknown", "/style/house", `must be one of ${STYLES.join(", ")}`);
  }
  look.palette = readPalette(style.palette, problems, "/style/palette");
  if (style.kinds === undefined) return look;
  if (style.kinds === null || typeof style.kinds !== "object" || Array.isArray(style.kinds)) {
    problems.add("model_style_invalid", "/style/kinds", "must map a kind's id to its look");
    return look;
  }
  for (const [id, entry] of Object.entries(style.kinds)) {
    const where = `/style/kinds/${id}`;
    if (!declared.has(id)) {
      problems.add(
        "style_kind_unknown",
        where,
        `names no kind the model declares${declared.size ? `: ${[...declared].join(", ")}` : ""}`,
      );
      continue;
    }
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
      problems.add("model_style_invalid", where, "must be an object");
      continue;
    }
    if (!problems.fields(entry, where, LOOK)) continue;
    if (entry.icon !== undefined) {
      if (typeof entry.icon !== "string" || !ICON.test(entry.icon) || icon?.(entry.icon) === false)
        problems.add(
          "model_icon_unknown",
          `${where}/icon`,
          "names no icon in the bundled Lucide artwork",
        );
      else look.icons.set(id, entry.icon);
    }
    if (entry.letter !== undefined) {
      if (typeof entry.letter !== "string" || !LETTER.test(entry.letter))
        problems.add("model_style_invalid", `${where}/letter`, "must be one capital, A to Z");
      else look.letters.set(id, entry.letter);
    }
  }
  return look;
}
