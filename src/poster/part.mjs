import { atoms } from "../breaks.mjs";
import { HOUSE } from "../house.mjs";
import { presentation } from "../kinds.mjs";
import { detailText, wordsOf, writtenUnspaced } from "../locale.mjs";
import { DARKNESS } from "./balance.mjs";
import { handRect, hatch } from "./hand.mjs";
import { spreadOf } from "./spread.mjs";
import { drawSegments, kilobytes, stripOf } from "./strip.mjs";
import { POSTER, cased, fixed, measureWidth } from "./tokens.mjs";

/**
 * One part: a card whose regions compose. From its top, a part is its outline on its ground, which says whether it
 * lies inside the repository or outside it and whether it is planned or retired; its name; the strip of the files
 * it owns at the pin; its caption, the kind's icon before the kind's label at the left and the number and size of
 * its files at the right; and its details. A kind's icon stands beside the words that say what it means, so no
 * reader looks a kind up in the key. Each region is drawn where the part has the fact: a part that owns no file
 * has no strip and no count, and the plates that read no checkout draws no strip at all. A part's box is a
 * rectangle as wide as its widest region within the card measures and as tall as its regions, so placement,
 * routing and every gate run on boxes.
 */

/**
 * A caption's icon as the plates' key sets a mark beside its label: the house's gap before the label, in plate
 * px, and centred on the middle of the label's text, the house's middle in ems above its baseline.
 */
export const MARK = Object.freeze({
  gap: HOUSE.mark.gap * HOUSE.plate.pixelsPerPoint,
  middle: HOUSE.mark.middle,
});

/**
 * How parts size and set their regions at one type step: each box as wide as its name, its strip, its caption
 * with its icon and each of its details need on one line within the card measures, and no wider; as tall as its
 * name, its strip, its caption and its details within its padding; and broken where an atom of its text is wider
 * than its line. A card as wide as its field divides into is a panel of paper around a short line; a card as wide
 * as its regions reads as a card.
 * A compact card leaves its part's details out: a plate is composed for compact cards, and its cards take their
 * details where the composition has the room.
 * A caption sets its count beside its kind where the card has the room for that line and under its kind where it
 * has not; with `caption` "under" every count stands under its kind and no card is widened for its caption's one
 * line, which is how a plate sets its cards when one of them has not the room, so that its captions have one form.
 * @param {{ model: any, typefaces: any, styles: any, card: any, style: import("./strip.mjs").Style,
 *   details?: boolean, caption?: "fit" | "under" }} input
 *   `card` is the card metrics at this step; `details` is false for compact cards
 */
export function partBoxes({
  model,
  typefaces,
  styles,
  card,
  style,
  details = true,
  caption: form = "fit",
}) {
  /** The details a card sets of its part: all the part states, or none on a compact card. */
  const stated = (component) => (details ? component.details : []);
  const words = wordsOf(model.locale);
  const unspaced = writtenUnspaced(model.locale);
  const measure = (text, textStyle) => typefaces.measure(text, textStyle);
  // Details to be spread are wrapped as paragraphs, by the width Typst sets their lines in.
  const detailWidth = unspaced ? typefaces.typesetWidth : typefaces.measure;
  const detailLines = unspaced ? typefaces.detailParagraph : typefaces.detailLines;
  const lines = {
    name: measureWidth(typefaces, styles.name),
    detail: measureWidth(typefaces, styles.detail),
  };
  /** The look of the plates' style: which of a card's regions it draws. */
  const look = style.tokens?.style?.figure ?? null;
  /** A part's name as its card sets it. */
  const named = (component) => cased(component.label, styles.name);
  // A centred card keeps a band over its name, in proportion to the name's type, that its code stands in.
  const roomAbove = styles.card?.room ? Math.round(styles.card.room.above * styles.name.size) : 0;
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
    nameSizes.find((size) => measure(named(component), { ...styles.name, size }) <= inner) ??
    nameSizes.at(-1) ??
    styles.name.size;
  /** What stands before a kind's label in a caption: the kind's icon, as large as the name's type, or nothing. */
  const before = look?.icon === false ? 0 : styles.name.size + MARK.gap;
  /**
   * What each part has to show beside its text: its strip, or none, and its caption's two ends.
   * @type {Map<any, { strip: import("./strip.mjs").Strip | null,
   *   caption: { kind: string, count: string | null } }>}
   */
  const known = new Map();
  const factsOf = (component) => {
    let facts = known.get(component);
    if (!facts) {
      const strip = stripOf(style, component);
      const count =
        strip && look?.count !== false
          ? words.files(strip.part.files.length, kilobytes(strip.part.bytes))
          : null;
      facts = {
        strip,
        caption: {
          kind: cased(presentation(model, component).label, styles.name),
          count,
        },
      };
      known.set(component, facts);
    }
    return facts;
  };
  // The kind and the count stand on one line, two ems apart at least, so they read as two facts; in a card too
  // narrow for that line, and on every card where counts are set under, the count stands on a line of its own
  // under the kind.
  const kindWidth = ({ kind }) => before + measure(kind, styles.detail);
  const countWidth = ({ count }) => (count ? measure(count, styles.detail) : 0);
  const oneLine = (caption) =>
    kindWidth(caption) + (caption.count ? 2 * styles.detail.size + countWidth(caption) : 0);
  /** The width a caption asks of its card: its one line, or the wider of its two where counts are set under. */
  const captionWidth = (caption) =>
    form === "under" ? Math.max(kindWidth(caption), countWidth(caption)) : oneLine(caption);
  const captionLines = (caption, inner) =>
    caption.count && (form === "under" || oneLine(caption) > inner) ? 2 : 1;
  const detailTexts = (component) =>
    stated(component).map(([key, values]) => detailText(words, key, values));
  /**
   * The regions of one row of cards, so each region of every card stands at one top across the row: the height of
   * the tallest name, the thickness of the strip's band where any card of the row has a strip (0 otherwise), the
   * height of the tallest caption and of the most details.
   * @param {Array<{ component: any, width: number }>} cards
   */
  const row = (cards) => {
    const set = cards.map(({ component, width }) => text(component, width));
    const most = (count) => Math.max(0, ...set.map(count));
    const fewest = (count) => Math.min(...set.map(count));
    return {
      name: most(({ name }) => name.length) * styles.name.line,
      // The row's names stand at the largest size that sets every one of them on one line, so a row reads as one line
      // of names rather than a card set smaller than its neighbours.
      nameSize: fewest(({ nameSize }) => nameSize),
      strip: most(({ strip }) => (strip ? strip.thickness : 0)),
      caption: most(({ captionLines }) => captionLines) * styles.detail.line,
      details: most(({ details }) => details.length) * styles.detail.line,
    };
  };
  const text = (component, width) => {
    const { strip, caption } = factsOf(component);
    const inner = width - 2 * card.pad;
    // Every detail wraps to one measure, which its spread lines end at.
    const measured = Math.min(inner, lines.detail);
    const set = stated(component).map(([key, values]) =>
      detailLines(words, key, values, measured, styles.detail),
    );
    return {
      name: [named(component)],
      nameSize: fitted(component, Math.min(inner, lines.name)),
      strip,
      caption,
      captionLines: captionLines(caption, inner),
      // The count ends at the card's padding, as a spread line does, so it is placed by the width it is set in.
      counts:
        caption.count && unspaced
          ? { set: typefaces.typesetWidth(caption.count, styles.detail) }
          : null,
      details: set.flat(),
      spread: spreadOf(set, measured, styles.detail, detailWidth, unspaced),
    };
  };
  return {
    // A card takes the width its name needs before its type gives way: no column of the view is narrower than its
    // longest strip within its card's padding, or than its card's name at the step's size. A name set on one line by a
    // wider card leaves the type at the step's, and a field too narrow for both narrows the card and sets the name
    // smaller (the holder, 2026-12-08: 调整卡片宽度也能容纳得下标题).
    least: (components) =>
      Math.max(
        0,
        ...components.map((component) => {
          const { strip } = factsOf(component);
          return Math.max(
            strip ? strip.length + 2 * card.pad : 0,
            Math.min(
              measure(named(component), styles.name),
              POSTER.cardMeasure.name * styles.name.size,
            ) +
              2 * card.pad,
          );
        }),
      ),
    width: (component) => {
      const { strip, caption } = factsOf(component);
      const inner = Math.max(
        Math.min(
          measure(named(component), styles.name),
          POSTER.cardMeasure.name * styles.name.size,
        ),
        strip ? strip.length : 0,
        captionWidth(caption),
        ...detailTexts(component).map((detail) =>
          Math.min(measure(detail, styles.detail), POSTER.cardMeasure.detail * styles.detail.size),
        ),
      );
      // A centred card keeps a margin each side in proportion to its name's type.
      const side = styles.card?.room ? styles.card.room.side * styles.name.size : 0;
      return Math.ceil(Math.max(card.minimumWidth, inner + 2 * card.pad + 2 * side) / 8) * 8;
    },
    height: (component, width) => {
      const { name, strip, details, captionLines: caption } = text(component, width);
      // A style that states the least height its cards print at keeps that height at every type step, as it keeps
      // their least width: a card stands at its text's height or at the style's, whichever is greater. A card that
      // centres its text in a stated height has that height for its margin, so its text keeps only the gap between
      // its own lines from the card's edges where the height is short; every other card keeps its padding.
      const margin = styles.card?.centre && card.minimumHeight ? card.detailGap : card.pad;
      return Math.max(
        card.minimumHeight ?? 0,
        roomAbove +
          2 * margin +
          name.length * styles.name.line +
          (strip ? card.detailGap + strip.thickness : 0) +
          card.detailGap +
          (caption + details.length) * styles.detail.line,
      );
    },
    row,
    /**
     * The height of a row of cards whose regions stand on shared lines: its padding, the tallest name, the strip's
     * band where any card has a strip, the tallest caption and the most details.
     * @param {Array<{ component: any, width: number }>} cards
     */
    rowHeight: (cards) => {
      const { name, strip, caption, details } = row(cards);
      return (
        roomAbove +
        2 * card.pad +
        name +
        (strip ? card.detailGap + strip : 0) +
        card.detailGap +
        caption +
        details
      );
    },
    text,
    /**
     * The first unit of a part's text wider than its card gives it: its name, which is set on one line, a word of a
     * detail, or its caption, which is set on one line too. A name is measured at the least size it may take, so a
     * name set smaller to fit its card is not a break and one that fits at no size is.
     */
    broken: (component, width) => {
      const inner = width - 2 * card.pad;
      const units = [
        {
          reason: "label_broken",
          measured: measure(named(component), {
            ...styles.name,
            size: nameSizes.at(-1) ?? styles.name.size,
          }),
          room: Math.min(inner, lines.name),
        },
        ...detailTexts(component).flatMap((detail) =>
          atoms(detail).map(({ text: unit }) => ({
            reason: "detail_broken",
            measured: detailWidth(unit, styles.detail),
            room: Math.min(inner, lines.detail),
          })),
        ),
        {
          reason: "caption_broken",
          measured: Math.max(
            kindWidth(factsOf(component).caption),
            countWidth(factsOf(component).caption),
          ),
          room: inner,
        },
      ];
      const wide = units.find(({ measured, room }) => measured > room);
      return wide
        ? {
            reason: wide.reason,
            id: component.id,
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
      `<rect x="${fixed(x)}" y="${fixed(y)}" width="${width}" height="${height}" rx="${L ? L.radius : card.radius}" ` +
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
 * is planned or retired, and the bar of its category; then from its top its name, its strip, its caption, which
 * opens with its kind's icon, and its details, each region at the top its row gives it, so the cards of a row are
 * read across on shared lines and a card with less keeps its spare height where its region is short. In a card too narrow for its caption on one line the count stands under the kind, from
 * the card's left padding. The card counts as mass across its whole surface, as a reader sees it, and each segment
 * of its strip as mass as dark as its dye. It hands back the box and, as `regions`, the box of each region it drew
 * — the bar, the name's lines, the strip, the kind's icon with the kind's label, the count and the details — for a
 * page that names them; a region the part lacks is absent.
 * @param {{ x: number, y: number, width: number, height: number, model: any, component: any,
 *   text: ReturnType<ReturnType<typeof partBoxes>["text"]>, styles: any, card: any, icons: any,
 *   colors: ReturnType<typeof import("./tokens.mjs").colorsOf>,
 *   lines: ReturnType<typeof import("./tokens.mjs").linesOf>,
 *   row?: { name: number, nameSize: number, strip: number, caption: number, details: number } }} part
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
  let top = y + card.pad;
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
    // The block a centred card centres: its name, strip where it has one, caption and every detail line.
    const lines =
      (row ? row.name : text.name.length * styles.name.line) +
      (band ? card.detailGap + band : 0) +
      card.detailGap +
      (row ? row.caption : text.captionLines * styles.detail.line) +
      text.details.length * styles.detail.line;
    // Under the band the card keeps over its name for its code.
    const above = styles.card.room ? Math.round(styles.card.room.above * styles.name.size) : 0;
    top = y + above + (height - above - lines) / 2;
  }
  const nameWidth = Math.max(
    0,
    ...text.name.map((line) => draw.typefaces.measure(line, nameStyle)),
  );
  regions.name = regionBox(
    centre ? x + (width - nameWidth) / 2 : left,
    top,
    nameWidth,
    text.name.length * styles.name.line,
  );
  for (const [index, line] of text.name.entries()) {
    const at = centre ? x + (width - draw.typefaces.measure(line, nameStyle)) / 2 : left;
    draw.text("cards", line, at, top + index * styles.name.line, nameStyle, ink, component.id);
  }
  top += row ? row.name : text.name.length * styles.name.line;
  if (band) {
    top += card.detailGap;
    if (text.strip) {
      drawSegments({ x: left, y: top, strip: text.strip, colors: C }, draw);
      regions.strip = regionBox(left, top, text.strip.length, text.strip.thickness);
    }
    top += band;
  }
  top += card.detailGap;
  const { kind, count } = text.caption;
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
  const captionTop = top;
  if (count && text.captionLines === 2) {
    // The count under the kind, from the card's left padding, as a line of the caption.
    top += styles.detail.line;
    const set = text.counts?.set ?? draw.typefaces.measure(count, styles.detail);
    regions.count = regionBox(left, top, set, styles.detail.line);
    draw.text("cards", count, left, top, styles.detail, C.muted, null, text.counts);
  } else if (count) {
    // The count ends at the card's right padding, by the width it is set in.
    const set = text.counts?.set ?? draw.typefaces.measure(count, styles.detail);
    regions.count = regionBox(x + width - card.pad - set, top, set, styles.detail.line);
    draw.text(
      "cards",
      count,
      x + width - card.pad - set,
      top,
      styles.detail,
      C.muted,
      null,
      text.counts,
    );
  }
  top = captionTop + (row ? row.caption : text.captionLines * styles.detail.line);
  if (text.details.length) {
    const detailWidth = Math.max(
      ...text.details.map((line, index) => {
        const set = text.spread[index];
        return set?.measure ?? set?.set ?? draw.typefaces.measure(line, styles.detail);
      }),
    );
    regions.details = regionBox(left, top, detailWidth, text.details.length * styles.detail.line);
  }
  for (const [index, line] of text.details.entries())
    top = draw.text("cards", line, left, top, styles.detail, C.muted, null, text.spread[index]);
  return { x: fixed(x), y: fixed(y), width, height, regions };
}
