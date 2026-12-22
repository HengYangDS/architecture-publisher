import { HOUSE } from "../house.mjs";
import { nearestName } from "./nearest-name.mjs";
import {
  COLOR,
  DEFAULT_PALETTE,
  styleFieldsOf,
  styleSizeOf,
  styleVariantOf,
} from "./vocabulary.mjs";

/** The fields of a palette the style file gives itself, and its dyes' count, as the style file's schema states them. */
const CUSTOM = styleVariantOf("/properties/palette", "dye");
const FIELDS = Object.freeze({ custom: styleFieldsOf(CUSTOM) });
/** A palette's dye steps, from new to old: the house draws with each by name, so the schema's count is held to them. */
const DYE_STEPS = Object.freeze(/** @type {const} */ (["newest", "newer", "older", "oldest"]));
const DYES = styleSizeOf(`${CUSTOM}/properties/dye`);
if (DYES !== DYE_STEPS.length)
  throw new Error(
    `the model's schema states a palette's dye otherwise than as ${DYE_STEPS.join(", ")}`,
  );
/** The oldest step, the one the rules hold to a contrast and a palette's accent defaults to. */
const OLDEST = DYES - 1;

/**
 * The plates' palette: how a model names it, the rules a palette it gives itself
 * must meet, and the tokens every palette resolves to. Colours are measured in OKLab and OKLCH,
 * whose lightness tells the dye steps apart even on a photocopy, and in WCAG 2 contrast against
 * the ground, the measure readers' tools report.
 */

/** The built-in palettes, in the house's order. */
export const PALETTES = Object.freeze(Object.keys(HOUSE.palettes));
/** The seal's cinnabar: no colour of a palette may be mistaken for it. */
const CINNABAR = HOUSE.seal.cinnabar;

/**
 * The shares by which a derived token mixes a palette's ink toward its ground in OKLab, 0 being
 * the ink and 1 the ground, calibrated on the 0.12 house so a derived palette keeps its weights.
 */
const TOWARD_GROUND = Object.freeze({
  mid: 0.34,
  soft: 0.23,
  rule: 0.79,
  cardStroke: 0.84,
  outside: 0.95,
  outsideStroke: 0.745,
  outsideMark: 0.44,
  boundary: 0.47,
  retired: 0.53,
  // The paper a passage set apart stands on: the ground carried a little toward the ink, so it reads as a tint of the
  // work's own paper in any palette, never as a second colour (the holder, 2026-12-08: 那个底色太丑，换一个).
  tint: 0.93,
});
/** A card is its ground lifted toward white by this share, so it reads as paper on paper. */
const CARD_TOWARD_WHITE = 0.6;
/** A dye step at or under this chroma is a grey with no hue a reader sees. */
const HUED = 0.02;

/** @typedef {{ ground: string, ink: string, dye: readonly string[], accent?: string }} Roles */

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isColor = (value) => typeof value === "string" && COLOR.test(value);
/** Colours are kept in lower case, as the house file writes them. */
const lower = (color) => color.toLowerCase();

/** One sRGB channel, encoded in 0..1, as linear light. */
const decode = (channel) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
/**
 * The linear light halfway between each pair of neighbouring 8-bit sRGB levels. A linear value's
 * level is the number of these it reaches: its encoding rounded to the nearest level, and clamped
 * to the gamut, since a value below black reaches none and one above white reaches them all.
 */
const MIDPOINTS = Array.from({ length: 255 }, (_, level) => decode((level + 0.5) / 255));
const level = (value) => MIDPOINTS.filter((midpoint) => midpoint <= value).length;

/** A `#rrggbb` colour as linear sRGB. */
const linear = (hex) =>
  [1, 3, 5].map((at) => decode(Number.parseInt(hex.slice(at, at + 2), 16) / 255));

/** Linear sRGB to OKLab, after Björn Ottosson. */
function oklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/**
 * OKLab to a `#rrggbb` colour, each channel rounded to its nearest level within the gamut.
 * @param {number[]} lab
 */
function hexOf(lab) {
  const [lightness, a, b] = lab;
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${channels.map((value) => level(value).toString(16).padStart(2, "0")).join("")}`;
}

/** A colour's OKLab coordinates, OKLCH lightness, chroma and hue in degrees, and WCAG luminance. */
function measure(hex) {
  const [r, g, b] = linear(hex);
  const lab = oklab([r, g, b]);
  return {
    lab,
    lightness: lab[0],
    chroma: Math.hypot(lab[1], lab[2]),
    hue: (Math.atan2(lab[2], lab[1]) * 180) / Math.PI,
    luminance: 0.2126 * r + 0.7152 * g + 0.0722 * b,
  };
}

/** The colour `share` of the way from `from` to `to` in OKLab. */
function mix(from, to, share) {
  const [start, end] = [measure(from).lab, measure(to).lab];
  return hexOf(start.map((value, index) => value + (end[index] - value) * share));
}

const contrast = (one, other) =>
  (Math.max(one.luminance, other.luminance) + 0.05) /
  (Math.min(one.luminance, other.luminance) + 0.05);
const distance = (one, other) =>
  Math.hypot(...one.lab.map((value, index) => value - other.lab[index]));

/**
 * A bound a measure must reach (`least`) or stay within (`most`), shown to `digits` places in its
 * `unit`. A refused measure is shown rounded, except that one rounding onto the passing side of
 * its bound is shown one place past it, so a refusal never names a value the rule would accept.
 */
const least = (measured, bound, digits = 3, unit = "") =>
  Object.freeze({ measured, bound, digits, unit, holds: (value) => value >= bound, step: -1 });
const most = (measured, bound, digits = 3, unit = "") =>
  Object.freeze({ measured, bound, digits, unit, holds: (value) => value <= bound, step: 1 });

/** The rules a custom palette must meet; contrast is against the ground. */
const RULES = Object.freeze({
  groundLightness: least("lightness", 0.92),
  groundChroma: most("chroma", 0.02),
  inkContrast: least("contrast", 7, 2),
  inkChroma: most("chroma", 0.05),
  dyeStep: least("lightness", 0.12),
  newBelowGround: least("lightness", 0.07),
  oldContrast: least("contrast", 4.5, 2),
  dyeChroma: most("chroma", 0.08),
  accentContrast: least("contrast", 4.5, 2),
  accentChroma: most("chroma", 0.12),
  seal: least("OKLab distance", 0.06),
  /** Steps that turn further read as several colours, not one colour aging. */
  hueSpread: most("hue spread", 60, 0, "°"),
});

/**
 * Add a refusal at `path` unless `value` meets `rule`.
 * @param {Pick<import("./overview.mjs").Problems, "add">} problems
 * @param {string} path
 * @param {number} value
 * @param {ReturnType<typeof least>} rule
 * @param {string} relation what the measure is taken against, after its value
 */
function judge(problems, path, value, rule, relation) {
  if (rule.holds(value)) return;
  const scale = 10 ** rule.digits;
  const rounded = Math.round(value * scale) / scale;
  const shown = rule.holds(rounded) ? rounded + rule.step / scale : rounded;
  const [measured, bound] = [
    `${shown.toFixed(rule.digits)}${rule.unit}`,
    `${rule.bound}${rule.unit}`,
  ];
  problems.add(
    "model_palette_rejected",
    path,
    `has ${rule.measured} ${measured}${relation}; the bound is ${bound}`,
  );
}

/**
 * The widest turn of hue between two dye steps that have one, the short way round the circle; 0
 * when fewer than two steps are coloured.
 * @param {Array<{ chroma: number, hue: number }>} dye
 */
function hueSpread(dye) {
  const hues = dye.filter((step) => step.chroma > HUED).map((step) => step.hue);
  const turns = hues.flatMap((one) =>
    hues.map((other) => Math.min(Math.abs(one - other), 360 - Math.abs(one - other))),
  );
  return Math.max(0, ...turns);
}

/**
 * Hold a well-formed custom palette to the rules: a light, near-neutral ground; an ink and an
 * oldest dye that read against it; dye steps that differ by lightness, keep one hue and stay
 * muted; and no colour near the seal's cinnabar.
 */
function judgePalette(palette, problems, where) {
  const at = (role) => `${where}/${role}`;
  const ground = measure(palette.ground);
  const ink = measure(palette.ink);
  const dye = palette.dye.map(measure);
  const against = " against the ground";
  judge(problems, at("ground"), ground.lightness, RULES.groundLightness, "");
  judge(problems, at("ground"), ground.chroma, RULES.groundChroma, "");
  judge(problems, at("ink"), contrast(ink, ground), RULES.inkContrast, against);
  judge(problems, at("ink"), ink.chroma, RULES.inkChroma, "");
  dye.forEach((step, index) => {
    const before = index ? dye[index - 1] : ground;
    const name = index ? `dye ${index - 1}` : "the ground";
    const rule = index ? RULES.dyeStep : RULES.newBelowGround;
    judge(problems, at(`dye/${index}`), before.lightness - step.lightness, rule, ` below ${name}`);
    judge(problems, at(`dye/${index}`), step.chroma, RULES.dyeChroma, "");
  });
  judge(problems, at(`dye/${OLDEST}`), contrast(dye[OLDEST], ground), RULES.oldContrast, against);
  const steps = ` among the steps above chroma ${HUED}`;
  judge(problems, at("dye"), hueSpread(dye), RULES.hueSpread, steps);
  const colors = [
    ["ground", ground],
    ["ink", ink],
    ...dye.map((step, index) => [`dye/${index}`, step]),
  ];
  if (palette.accent !== undefined) {
    const accent = measure(palette.accent);
    judge(problems, at("accent"), contrast(accent, ground), RULES.accentContrast, against);
    judge(problems, at("accent"), accent.chroma, RULES.accentChroma, "");
    colors.push(["accent", accent]);
  }
  const [seal, apart] = [measure(CINNABAR), ` from the seal's cinnabar ${CINNABAR}`];
  for (const [role, color] of colors)
    judge(problems, at(role), distance(color, seal), RULES.seal, apart);
}

/**
 * A custom palette's roles, in lower case, or null when one is missing or malformed; a
 * well-formed palette is held to the rules.
 */
function readCustom(value, problems, where) {
  problems.fields(value, where, FIELDS.custom);
  const dye = Array.isArray(value.dye) && value.dye.length === DYES ? value.dye : null;
  if (value.dye !== undefined && !dye)
    problems.add(
      "model_palette_rejected",
      `${where}/dye`,
      `must list ${DYE_STEPS.length} colours, from new to old`,
    );
  const roles = [
    ["ground", value.ground],
    ["ink", value.ink],
    ...(dye ?? []).map((color, index) => [`dye/${index}`, color]),
  ];
  if (value.accent !== undefined) roles.push(["accent", value.accent]);
  let whole = Boolean(dye);
  for (const [role, color] of roles)
    if (!isColor(color)) {
      whole = false;
      // A missing role is already refused as a required field.
      if (color !== undefined)
        problems.add("model_color_invalid", `${where}/${role}`, "must be a #rrggbb colour");
    }
  if (!whole) return null;
  const palette = { ground: lower(value.ground), ink: lower(value.ink), dye: dye.map(lower) };
  if (value.accent !== undefined) palette.accent = lower(value.accent);
  judgePalette(palette, problems, where);
  return Object.freeze({ ...palette, dye: Object.freeze(palette.dye) });
}

/** A palette of the style file: a built-in name, custom roles, or null when it names none. */
function paletteOf(value, problems, where) {
  if (value === undefined) return null;
  if (isRecord(value)) return readCustom(value, problems, where);
  if (PALETTES.includes(value)) return value;
  const near = typeof value === "string" ? nearestName(value, PALETTES) : null;
  problems.add(
    "model_palette_unknown",
    where,
    `must be one of ${PALETTES.join(", ")}, or an object of ground, ink, dye and accent${near ? `; did you mean ${near}?` : ""}`,
  );
  return null;
}

/**
 * Validate a style file's `palette`: a built-in name, the work's own roles, or null when it names
 * none and every presentation draws in the schema's default. Problems are added to the model's one
 * collection, at JSON pointers under `where`, which is the field's place in the model: `/style`
 * for a style file named `style.json` beside it.
 * @param {unknown} value
 * @param {Pick<import("./overview.mjs").Problems, "add" | "fields">} problems the collection `problems.in(file)` gives
 * @param {string} [where]
 * @returns {string | Readonly<Roles> | null}
 */
export function readPalette(value, problems, where = "/style/palette") {
  return paletteOf(value, problems, where);
}

/** A palette's tokens mixed from its roles, named as the 0.12 house names them. */
function derive(roles) {
  const toward = (share) => mix(roles.ink, roles.ground, share);
  return Object.freeze({
    palette: Object.freeze({
      paper: roles.ground,
      ink: roles.ink,
      green: roles.dye[OLDEST],
      mid: toward(TOWARD_GROUND.mid),
      soft: toward(TOWARD_GROUND.soft),
      rule: toward(TOWARD_GROUND.rule),
      ochre: roles.accent,
    }),
    figure: Object.freeze({
      card: mix(roles.ground, "#ffffff", CARD_TOWARD_WHITE),
      cardStroke: toward(TOWARD_GROUND.cardStroke),
      outside: toward(TOWARD_GROUND.outside),
      outsideStroke: toward(TOWARD_GROUND.outsideStroke),
      outsideMark: toward(TOWARD_GROUND.outsideMark),
      boundary: toward(TOWARD_GROUND.boundary),
      retired: toward(TOWARD_GROUND.retired),
      tint: toward(TOWARD_GROUND.tint),
      shadow: roles.ink,
    }),
    dye: Object.freeze(
      /** @type {Record<typeof DYE_STEPS[number], string>} */ (
        Object.fromEntries(DYE_STEPS.map((step, index) => [step, roles.dye[index]]))
      ),
    ),
  });
}

/**
 * A palette's tokens as a page style that draws in one ink spends them: the hue every kind, check and mark takes is
 * the ink itself, the age bands are tints of that ink toward the ground, and the palette's accent is kept for the
 * one meaning the style gives it, what the work does not vouch for (`unverified`). The style states the share of
 * each dye step from the ink toward the ground, newest first: 0 is the ink, 1 the ground.
 * @param {ReturnType<typeof resolvePalette>} palette
 * @param {readonly number[]} shares the dye steps' shares, newest first
 */
export function inkTokens(palette, shares) {
  if (
    !Array.isArray(shares) ||
    shares.length !== DYES ||
    !shares.every((share) => share >= 0 && share <= 1)
  )
    throw new Error(
      `a one-ink style states ${DYES} dye shares from the ink toward the ground, newest first`,
    );
  const { roles, tokens } = palette;
  const tints = shares.map((share) => mix(roles.ink, roles.ground, share));
  return Object.freeze({
    palette: Object.freeze({
      ...tokens.palette,
      green: roles.ink,
      ochre: roles.ink,
      unverified: roles.accent,
    }),
    figure: Object.freeze({
      ...tokens.figure,
      outsideMark: roles.accent,
      outsideStroke: roles.accent,
    }),
    dye: Object.freeze(
      /** @type {Record<typeof DYE_STEPS[number], string>} */ (
        Object.fromEntries(DYE_STEPS.map((step, index) => [step, tints[index]]))
      ),
    ),
  });
}

/**
 * A colour a style declares: a hex value, or the dotted path of a house token (`seal.cinnabar`), which the house
 * states once so a style names it and does not write its value a second time.
 * @param {string} value
 */
function declaredColor(value) {
  if (COLOR.test(value)) return lower(value);
  const found = value
    .split(".")
    .reduce(
      (/** @type {any} */ at, key) => (at === null || at === undefined ? at : at[key]),
      HOUSE,
    );
  if (typeof found !== "string") throw new Error(`The style names no house colour "${value}".`);
  return lower(found);
}

/**
 * Resolve a valid palette to its roles and tokens: null is the schema's default palette; a name is a
 * built-in palette, with its names in Chinese and English; roles are a custom palette, which has
 * none. Every palette derives its tokens from its roles in the same way.
 * @param {string | Roles | null} spec
 */
export function resolvePalette(spec) {
  const chosen = spec ?? DEFAULT_PALETTE;
  const name = typeof chosen === "string" ? chosen : "custom";
  const given = typeof chosen === "string" ? HOUSE.palettes[chosen] : chosen;
  const names = typeof chosen === "string" ? Object.freeze({ ...given.name }) : null;
  const roles = Object.freeze({
    ground: lower(given.ground),
    ink: lower(given.ink),
    dye: Object.freeze(given.dye.map(lower)),
    accent: declaredColor(given.accent ?? given.dye[OLDEST]),
  });
  return Object.freeze({ name, names, roles, tokens: derive(roles) });
}
