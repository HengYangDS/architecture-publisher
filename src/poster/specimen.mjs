import { presentation } from "../kinds.mjs";
import { recordedRun } from "./compose/plates.mjs";
import { DISC } from "./compose/notes.mjs";
import { cardLift, drawPart, partBoxes } from "./part.mjs";
import { KEY_ARROW as ARROW, stripOf } from "./strip.mjs";
import { POSTER, colorsOf, figureMetrics, figureStyles, linesOf, ringLabelOf } from "./tokens.mjs";

/**
 * What the reading page takes from the engine. The page teaches the plates' marks once, on one real part of the
 * work: the specimen, drawn alone as every plate draws a part, with the box of each of its regions, so the page can
 * name them. Beside it the page shows a relation's line as a plate draws one, and the kinds of the parts the plates
 * show. Nothing here is specific to one work: the part is chosen by rule and drawn by the part's own measuring and
 * drawing.
 */

/** The paper kept around the specimen in its own SVG, in px. */
const AROUND = 8;

/** A strip of more files than this shows no more of what a segment is, so further files do not count. */
const FILES_COUNTED = 12;

/** A strip under this share of the edition's longest shows too little of what a strip is. */
const LEAST_STRIP = 1 / 8;

/** A file drawn narrower than this, in px, is not seen as a segment of its own. */
const SEEN = 3;

/**
 * The part the reading page shows: one whose strip teaches the most. Among the model's components that have a
 * detail and a strip at least an eighth as long as the edition's longest, the one whose strip shows the most age
 * bands, counting the files drawn at least three px wide; of equals the one with the most such files, counted up to
 * twelve, then the one with the longest strip, then the first in the model's order. Where none is such, the first
 * with a detail and a strip, then the first with a strip; where the build read no checkout, so no part has a strip,
 * the model's first component.
 * @param {any} model
 * @param {import("./strip.mjs").Style} style
 */
function chosenPart(model, style) {
  const strips = new Map(
    model.components.map((component) => [component, stripOf(style, component)]),
  );
  const strip = (/** @type {any} */ component) => strips.get(component);
  const owning = model.components.filter((/** @type {any} */ component) => strip(component));
  const longest = Math.max(
    0,
    ...owning.map((/** @type {any} */ component) => strip(component).length),
  );
  /** The files of a part's strip that a reader sees as segments. */
  const seen = (/** @type {any} */ component) => {
    const { part, length } = strip(component);
    return part.files.filter((/** @type {any} */ { share }) => share * length >= SEEN);
  };
  const bands = (/** @type {any} */ component) =>
    new Set(seen(component).map((/** @type {any} */ { band }) => band)).size;
  const counted = (/** @type {any} */ component) => Math.min(FILES_COUNTED, seen(component).length);
  const detailed = owning.filter((/** @type {any} */ { details }) => details.length > 0);
  // The sort is stable, so equals keep the model's order.
  const [best] = detailed
    .filter((/** @type {any} */ component) => strip(component).length >= longest * LEAST_STRIP)
    .sort(
      (/** @type {any} */ a, /** @type {any} */ b) =>
        bands(b) - bands(a) || counted(b) - counted(a) || strip(b).length - strip(a).length,
    );
  return best ?? detailed[0] ?? owning[0] ?? model.components[0];
}

/**
 * The specimen: the chosen part drawn alone at the largest type step and its natural width, in an SVG of its own
 * with a little paper around it, with its runs as a plate records them, its card's box and its regions' boxes. Where
 * the plates set a note of the part, the specimen carries its number, on the card's top left corner as they do.
 * @param {{ model: any, typefaces: any, icons: any, style: import("./strip.mjs").Style }} scene
 * @param {any[]} plates
 */
function specimenOf({ model, typefaces, icons, style }, plates) {
  const component = chosenPart(model, style);
  const styles = figureStyles(
    /** @type {any} */ (POSTER.steps.at(-1)),
    style?.tokens?.style?.figure,
  );
  const { card } = figureMetrics(styles);
  const boxes = partBoxes({ model, typefaces, styles, card, style });
  const width = Math.min(card.maximumWidth, boxes.width(component));
  const height = boxes.height(component);
  const colors = colorsOf(style.tokens);
  /** @type {string[]} */
  const shapes = [cardLift(colors)];
  /** @type {any[]} */
  const runs = [];
  const text = (
    /** @type {string} */ layer,
    /** @type {string} */ value,
    /** @type {number} */ x,
    /** @type {number} */ top,
    /** @type {any} */ textStyle,
    /** @type {string} */ color,
    /** @type {string | null} */ id = null,
    /** @type {any} */ set = null,
  ) => {
    runs.push({
      value,
      x,
      top,
      style: textStyle,
      color,
      ...(id ? { component: id } : {}),
      ...(set ?? {}),
    });
    return top + textStyle.line;
  };
  const { regions, ...box } = drawPart(
    {
      x: AROUND,
      y: AROUND,
      width,
      height,
      model,
      component,
      text: boxes.text(component, width),
      styles,
      card,
      icons,
      colors,
      lines: linesOf(style.lines),
    },
    { text, shapes, rects: [], typefaces },
  );
  const noted = plates
    .flatMap(({ discs = [] }) => discs)
    .find((/** @type {any} */ { id }) => id === component.id);
  if (noted)
    // A style that sets the number after the card's name has it on the name's line; its label stands there.
    regions.number =
      colors.look?.mark === "number"
        ? { ...regions.name, x: box.x + box.width, width: 0 }
        : {
            x: box.x - DISC.radius,
            y: box.y - DISC.radius,
            width: 2 * DISC.radius,
            height: 2 * DISC.radius,
          };
  const size = { width: width + 2 * AROUND, height: height + 2 * AROUND };
  return {
    id: component.id,
    label: component.label,
    ...size,
    card: box,
    regions,
    disc: noted
      ? {
          x: box.x,
          y: box.y,
          id: component.id,
          number: noted.number,
          radius: DISC.radius,
          size: DISC.size,
        }
      : null,
    svg: [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}" viewBox="0 0 ${size.width} ${size.height}">`,
      ...shapes,
      "</svg>",
      "",
    ].join("\n"),
    runs: runs.map((run) => recordedRun(run, typefaces)),
  };
}

/**
 * The kinds of the parts the plates show, each once, in the model's order of kinds and then as first shown: its
 * label, its icon's artwork in its category's colour where the style's cards draw one, and the number of the model's
 * components of that kind (of
 * its groups, for the kind a group is shown as).
 * @param {any} model
 * @param {Array<{ report: { parts: Array<{ id: string, group?: boolean }> } }>} plates
 * @param {any} icons
 * @param {ReturnType<typeof colorsOf>} colors
 */
function kindsShown(model, plates, icons, colors) {
  const lookOf = (/** @type {any} */ component) => presentation(model, component);
  /** @type {Map<string, ReturnType<typeof presentation>>} */
  const shown = new Map();
  for (const { id, group } of plates.flatMap((plate) => plate.report?.parts ?? [])) {
    const component = group
      ? { kind: null, group: true }
      : model.components.find((/** @type {any} */ one) => one.id === id);
    if (!component) continue;
    const look = lookOf(component);
    if (!shown.has(look.kind)) shown.set(look.kind, look);
  }
  const ordered = new Set([...model.kinds.map((/** @type {any} */ { id }) => id), ...shown.keys()]);
  return [...ordered].flatMap((id) => {
    const look = shown.get(id);
    if (!look) return [];
    const count =
      id === "group"
        ? model.groups.length
        : model.components.filter((/** @type {any} */ component) => lookOf(component).kind === id)
            .length;
    return [
      {
        label: look.label,
        // A style whose cards draw no icon names its kinds by their labels alone.
        ...(colors.look?.icon === false ? {} : { artwork: icons.artwork(look.icon) }),
        color: colors.hue[/** @type {keyof typeof colors.hue} */ (look.category)],
        count,
      },
    ];
  });
}

/**
 * The reading page's figures: the specimen, the sample of a relation's line, with the stroke the table of lines
 * gives a relation and its arrowhead, and the kinds the plates show.
 * @param {{ model: any, typefaces: any, icons: any, style: import("./strip.mjs").Style }} scene
 * @param {any[]} plates the edition's composed plates
 */
export function readingFigures(scene, plates) {
  const colors = colorsOf(scene.style.tokens);
  const lines = linesOf(scene.style.lines);
  return {
    specimen: specimenOf(scene, plates),
    relation: {
      shape: "relation",
      color: colors.line,
      weight: lines.stroke(),
      arrow: ARROW * lines.arrow(),
    },
    kinds: kindsShown(scene.model, plates, scene.icons, colors),
    // What the page's sentences say of the style: whether a security part has a colour of its own, and whether a line
    // carries the number of its relation, which a sheet's schedule words.
    accented: colors.hue.security !== colors.hue.backend,
    numbered: ringLabelOf(scene.style, {}) !== null,
  };
}
