import { HOUSE } from "../house.mjs";
import { presentation } from "../kinds.mjs";
import { DARKNESS } from "./balance.mjs";
import { handRect, hatch } from "./hand.mjs";
import { drawSegments, stripOf } from "./strip.mjs";
import { POSTER, fixed, measureWidth } from "./tokens.mjs";

/**
 * One part: a card whose regions compose. From its top, a part is its outline on its ground, which says whether it
 * lies inside the repository or outside it and whether it is planned or retired; its name; the strip of the files
 * it owns at the pin; and its caption, the kind's icon before the kind's label. A kind's icon stands beside the words
 * that say what it means, so no reader looks a kind up in the key. Each region is drawn where the part has the fact: a
 * part that owns no file has no strip, and plates that read no checkout draw none at all. What a part's author wrote of
 * it, and the number and the size of its files, stand in its note (compose/notes.mjs). A part's box is a rectangle as
 * wide as its widest region within the card measures and as tall as its regions, so placement, routing and every gate
 * run on boxes.
 */

/**
 * A caption's icon as the plates' key sets a mark beside its label: the house's gap before the label, in plate
 * px, and centred on the middle of the label's text, the house's middle in ems above its baseline.
 */
export const MARK = Object.freeze({
  gap: HOUSE.mark.gap * HOUSE.plate.pixelsPerPoint,
  middle: HOUSE.mark.middle,
});

/** Where the model holds the name a figure's card sets: a component's, or that of the group the card stands for. */
export const labelPathOf = (/** @type {{ id: string, group?: boolean }} */ { id, group }) =>
  `/${group ? "groups" : "components"}/${id}/label`;

/**
 * How parts size and set their regions at one type step: each box as wide as its name, its strip and its caption with
 * its icon need on one line within the card measures, and no wider; as tall as they are within its padding; and broken
 * where one of them is wider than its line. A card as wide as its field divides into is a panel of paper around a short
 * line; a card as wide as its regions reads as a card.
 * @param {{ model: any, typefaces: any, styles: any, card: any, style: import("./strip.mjs").Style }} input
 *   `card` is the card metrics at this step
 */
export function partBoxes({ model, typefaces, styles, card, style }) {
  const measure = (text, textStyle) => typefaces.measure(text, textStyle);
  const longest = measureWidth(typefaces, styles.name);
  /** The look of the plates' style: which of a card's regions it draws. */
  const look = style.tokens?.style?.figure ?? null;
  // A card's name is set on one line: a name wider than its card takes a smaller size off the house's scale, down to
  // its details' size, rather than wrapping (the holder, 2026-12-08: 标题一行写不下的话，字数和字体调节下，怎么能允许标题
  // 换行). Both ends are the step's own, so a page at another type step changes them with it.
  const nameSizes = POSTER.scale
    .filter(
      (size) => size >= Math.max(POSTER.floor, styles.detail.size) && size <= styles.name.size,
    )
    .reverse();
  /** The largest of a card's name sizes that sets its label on one line within `inner`, or the least. */
  const fitted = (component, inner) =>
    nameSizes.find((size) => measure(component.label, { ...styles.name, size }) <= inner) ??
    nameSizes.at(-1) ??
    styles.name.size;
  /** The room a card leaves its name. */
  const roomFor = (/** @type {number} */ width) => Math.min(width - 2 * card.pad, longest);
  /** What stands before a kind's label in a caption: the kind's icon, as large as the name's type, or nothing. */
  const before = look?.icon === false ? 0 : styles.name.size + MARK.gap;
  /** What each part shows beside its text, its strip or none, and its kind's words. */
  const known = new Map();
  const factsOf = (component) => {
    if (!known.has(component))
      known.set(component, {
        strip: stripOf(style, component),
        // A group card names the plate it expands on (`expandsLabel`, set by the plates' composition), so a reader
        // of the sheet that bundles it finds the sheet that opens it.
        kind: component.expandsLabel ?? presentation(model, component).label,
      });
    return known.get(component);
  };
  const kindWidth = (component) => before + measure(factsOf(component).kind, styles.detail);
  /**
   * What the cards of one row share, so each region of every card stands at one top across the row: the size of their
   * names, and the thickness of the strip's band where any card of the row has a strip (0 otherwise).
   * @param {Array<{ component: any, width: number }>} cards
   */
  const row = (cards) => {
    const set = cards.map(({ component, width }) => text(component, width));
    return {
      // The row's names stand at the largest size that sets every one of them on one line, so a row reads as one line
      // of names rather than a card set smaller than its neighbours.
      nameSize: Math.min(...set.map(({ nameSize }) => nameSize)),
      strip: Math.max(...set.map(({ strip }) => strip?.thickness ?? 0)),
    };
  };
  const text = (component, width) => ({
    name: component.label,
    nameSize: fitted(component, roomFor(width)),
    ...factsOf(component),
  });
  /** The height of a card's regions within its padding, `strip` px of them its strip's. */
  const height = (/** @type {number} */ strip) =>
    2 * card.margin +
    styles.name.line +
    (strip ? 2 * card.stripGap + strip : card.detailGap) +
    styles.detail.line;
  return {
    width: (component) => {
      const { strip } = factsOf(component);
      const inner = Math.max(
        Math.min(measure(component.label, styles.name), POSTER.cardMeasure * styles.name.size),
        strip ? strip.length : 0,
        kindWidth(component),
      );
      return Math.ceil(Math.max(card.minimumWidth, inner + 2 * card.pad) / 8) * 8;
    },
    height: (component) => height(factsOf(component).strip?.thickness ?? 0),
    row,
    /**
     * The height of a row of cards whose regions stand on shared lines.
     * @param {Array<{ component: any, width: number }>} cards
     */
    rowHeight: (cards) => height(row(cards).strip),
    text,
    /**
     * The first of a part's texts wider than its card gives it: its name or its caption, each set on one line. A name
     * is measured at the least size it may take, so a name set smaller to fit its card is not a break and one that fits
     * at no size is. `path` is the place in the model its author writes it at.
     */
    broken: (component, width) => {
      const units = [
        {
          reason: "label_broken",
          path: labelPathOf(component),
          measured: measure(component.label, {
            ...styles.name,
            size: nameSizes.at(-1) ?? styles.name.size,
          }),
          room: roomFor(width),
        },
        {
          reason: "caption_broken",
          path: `/kinds/${component.kind}/label`,
          measured: kindWidth(component),
          room: width - 2 * card.pad,
        },
      ];
      const wide = units.find(({ measured, room }) => measured > room);
      return wide
        ? {
            reason: wide.reason,
            id: component.id,
            path: wide.path,
            width: Math.ceil(wide.measured),
            room: Math.floor(wide.room),
          }
        : null;
    },
  };
}

/**
 * The definition of the shadow every card is lifted by, which an SVG that draws a part holds once.
 * @param {{ shadow: string }} colors
 */
export const cardLift = ({ shadow }) =>
  `<defs><filter id="lift" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="1" stdDeviation="1.8" flood-color="${shadow}" flood-opacity="0.08"/></filter></defs>`;

/** A kind's icon drawn in a square of `size` px whose top left stands at `x`, `y`, stroked in `color`. */
export function iconMarkup(icons, name, x, y, size, color) {
  return (
    `<g transform="translate(${fixed(x)},${fixed(y)}) scale(${size / 24})" fill="none" stroke="${color}" ` +
    `stroke-width="${HOUSE.strokes.icon}" stroke-linecap="round" stroke-linejoin="round">${icons.artwork(name)}</g>`
  );
}

/** The box of one region of a card, as a page that names the regions reads it. */
const regionBox = (x, y, width, height) => ({
  x: fixed(x),
  y: fixed(y),
  width: fixed(width),
  height: fixed(height),
});

/**
 * Draw a part's card over its box: its outline on its ground, the outside ground for a part outside the repository
 * or a group's context, in its status's dashes when it is planned or retired, and the bar of its category, `inset`
 * px from the card's top and from its bottom. The card counts as mass across its whole surface, as a reader sees
 * it. It hands back the part's look, its category's hue and the box of the bar it drew, or none where the style
 * draws no bar.
 * @param {{ x: number, y: number, width: number, height: number, model: any, component: any, card: any,
 *   colors: ReturnType<typeof import("./tokens.mjs").colorsOf>,
 *   lines: ReturnType<typeof import("./tokens.mjs").linesOf> }} part
 * @param {number} inset
 * @param {{ shapes: string[], rects: any[] }} draw
 */
export function drawCard(part, inset, draw) {
  const { x, y, width, height, component, card, colors: C } = part;
  const look = presentation(part.model, component);
  const muted = look.outside || component.context;
  const hue = C.hue[/** @type {keyof typeof C.hue} */ (look.category)];
  const dash =
    component.status && component.status !== "implemented"
      ? ` stroke-dasharray="${part.lines.status(component.status)}"`
      : "";
  // The plates' style says whether a card has an outline, how round and heavy it is, whether it is lifted, and
  // whether it carries its category's bar, which straddles the card's left edge.
  const L = C.look;
  // A style whose parts are flat fields filled by kind (`fill: "kind"`) draws this card's field in its category's
  // fill, its stroke and the ink its name prints in.
  const field = C.fills?.[/** @type {keyof typeof C.fills} */ (look.category)] ?? null;
  // A planned or retired card on a field with no stroke of its own takes a dashed outline in the ink that contrasts
  // with the field, so its status still reads on it.
  let stroke = field ? field.stroke : muted ? C.externalStroke : C.cardStroke;
  let weight = field ? field.weight : (L?.weight ?? HOUSE.strokes.card);
  if (dash && stroke === "none") {
    stroke = field ? field.ink : C.ink;
    weight = HOUSE.strokes.card;
  }
  const handFill = field && "hatch" in field ? field : null;
  if (L?.box !== false && L?.hand && handFill && stroke !== "none") {
    // The hand-drawn card: its field the paper (hatched in the accent's orange where its category takes it), its
    // outline the prototype's wobble in two passes, and the database's inner second outline.
    const seed = Math.round(Math.abs(x * 1.9 + y * 2.3 + width * 0.9 + height * 1.1)) % 9973;
    // The paper always lies under the card, hatched or not, so the dot grid does not show through its field.
    draw.shapes.push(
      `<rect x="${fixed(x)}" y="${fixed(y)}" width="${fixed(width)}" height="${fixed(height)}" fill="${handFill.fill}" stroke="none"/>`,
    );
    if (handFill.hatch)
      for (const line of hatch(x, y, width, height, L.hand))
        draw.shapes.push(
          `<path d="${line.d}" fill="none" stroke="${handFill.hatch}" stroke-width="${line.width}" stroke-opacity="${line.opacity}"/>`,
        );
    for (const pass of handRect(x, y, width, height, seed, L.hand))
      draw.shapes.push(
        `<path d="${pass.d}" fill="none" stroke="${stroke}" stroke-width="${fixed(weight * pass.share)}" stroke-linejoin="round" stroke-linecap="round"${dash}/>`,
      );
    if (handFill.double)
      for (const pass of handRect(x + 4, y + 4, width - 8, height - 8, seed + 197, L.hand))
        draw.shapes.push(
          `<path d="${pass.d}" fill="none" stroke="${stroke}" stroke-width="${fixed(L.hand.double * pass.share)}" stroke-linejoin="round" stroke-linecap="round"${dash}/>`,
        );
  } else if (L?.box !== false) {
    draw.shapes.push(
      `<rect x="${fixed(x)}" y="${fixed(y)}" width="${width}" height="${height}" rx="${L?.radius ?? card.radius}" ` +
        `fill="${field ? field.fill : muted ? C.external : C.card}" stroke="${stroke}" ` +
        `stroke-width="${weight}"${L?.lift === false ? "" : ' filter="url(#lift)"'}${dash}/>`,
    );
    // A field outlined twice, as the database is, carries its second outline inside the first.
    const inner = L?.outline?.inner ?? null;
    if (inner && field && "double" in field && field.double) {
      draw.shapes.push(
        `<rect x="${fixed(x + inner.inset)}" y="${fixed(y + inner.inset)}" ` +
          `width="${fixed(width - 2 * inner.inset)}" height="${fixed(height - 2 * inner.inset)}" ` +
          `rx="${L ? L.radius : card.radius}" fill="none" stroke="${stroke}" stroke-width="${inner.weight}"${dash}/>`,
      );
    }
  }
  if (L?.bar !== false)
    draw.shapes.push(
      `<rect x="${fixed(x - card.bar / 2)}" y="${fixed(y + inset)}" width="${card.bar}" ` +
        `height="${fixed(height - 2 * inset)}" rx="${card.bar / 2}" fill="${hue}"/>`,
    );
  draw.rects.push({ x, y, width, height, kind: "mass", weight: DARKNESS.card });
  return {
    look,
    hue,
    field,
    bar:
      L?.bar === false
        ? null
        : regionBox(x - card.bar / 2, y + inset, card.bar, height - 2 * inset),
  };
}

/**
 * Draw one part as its card, over the whole of its box: its outline on its ground, in its status's dashes when it
 * is planned or retired, and the bar of its category; then from its top its name, its strip and its caption, which
 * opens with its kind's icon, each region at the top its row gives it, so the cards of a row are read across on shared
 * lines and a card with less keeps its spare height where its region is short. The card counts as mass across its whole surface, as a reader sees it, and each segment
 * of its strip as mass as dark as its dye. It hands back the box and, as `regions`, the box of each region it drew
 * — the bar, the name, the strip, and the kind's icon with the kind's label — for a
 * page that names them; a region the part lacks is absent.
 * @param {{ x: number, y: number, width: number, height: number, model: any, component: any,
 *   text: ReturnType<ReturnType<typeof partBoxes>["text"]>, styles: any, card: any, icons: any,
 *   colors: ReturnType<typeof import("./tokens.mjs").colorsOf>,
 *   lines: ReturnType<typeof import("./tokens.mjs").linesOf>,
 *   row?: { nameSize: number, strip: number } }} part
 *   `card` is the card metrics at the figure's step; `row` the regions of the part's row, at whose tops its own
 *   regions stand
 * @param {{ text: Function, shapes: string[], rects: any[], typefaces: any }} draw
 *   `typefaces` measures a count and gives a line's baseline
 */
export function drawPart(part, draw) {
  const { x, y, width, height, component, text, styles, card, colors: C } = part;
  const { look, hue, field, bar } = drawCard(part, card.pad, draw);
  /** @type {Record<string, { x: number, y: number, width: number, height: number }>} */
  const regions = bar ? { bar } : {};
  const left = x + card.pad;
  let top = y + card.margin;
  // A card that centres its text centres the name and the kind as one block in the card's box, so the cards of a row,
  // all as tall as its tallest, keep their blank above and below the block alike.
  const centre = styles.card?.centre === true;
  // A field card prints in the ink that contrasts with its fill, a retired one as much as any other.
  const ink = field ? field.ink : component.status === "retired" ? C.muted : C.ink;
  // Each region starts where the row's region starts, so the cards of a row are read across on shared lines; a row's
  // names stand at the one size that sets them all on one line.
  const { row } = part;
  const nameStyle = {
    ...styles.name,
    size: row?.nameSize ?? text.nameSize ?? styles.name.size,
  };
  const band = row ? row.strip : text.strip ? text.strip.thickness : 0;
  if (centre) {
    // The block a centred card centres: its name, its strip where it has one, and its caption.
    const lines =
      styles.name.line +
      (band ? card.stripGap + band + card.stripGap : card.detailGap) +
      styles.detail.line;
    top = y + (height - lines) / 2;
  }
  const nameWidth = draw.typefaces.measure(text.name, nameStyle);
  const nameX = centre ? x + (width - nameWidth) / 2 : left;
  regions.name = regionBox(nameX, top, nameWidth, styles.name.line);
  draw.text("cards", text.name, nameX, top, nameStyle, ink, component.id);
  top += styles.name.line;
  if (band) {
    top += card.stripGap;
    if (text.strip) {
      drawSegments({ x: left, y: top, strip: text.strip, colors: C }, draw);
      regions.strip = regionBox(left, top, text.strip.length, text.strip.thickness);
    }
    top += band;
  }
  top += band ? card.stripGap : card.detailGap;
  const { kind } = text;
  // The kind's icon stands before the kind's label, as large as the name's type and centred on the label's
  // mid-line.
  const size = styles.name.size;
  const middle = draw.typefaces.baseline(top, styles.detail) - MARK.middle * styles.detail.size;
  const icon = C.look?.icon !== false;
  if (icon) draw.shapes.push(iconMarkup(part.icons, look.icon, left, middle - size / 2, size, hue));
  const kindX = centre
    ? x + (width - draw.typefaces.measure(kind, styles.detail)) / 2
    : left + (icon ? size + MARK.gap : 0);
  draw.text(
    "cards",
    kind,
    kindX,
    top,
    styles.detail,
    field ? ("kind" in field ? field.kind : field.ink) : C.muted,
  );
  const kindWidth = draw.typefaces.measure(kind, styles.detail);
  const kindLeft = icon ? Math.min(left, kindX) : kindX;
  const kindRight = Math.max(icon ? left + size : kindX, kindX + kindWidth);
  regions.kind = regionBox(kindLeft, top, kindRight - kindLeft, styles.detail.line);
  return { x: fixed(x), y: fixed(y), width, height, regions };
}
