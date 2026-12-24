import { HOUSE } from "../house.mjs";
import { CATEGORY_LOOKS, fillRoleOf } from "../kinds.mjs";
import { ROUTE } from "../layout/measure.mjs";

/**
 * The figure's design tokens: one type scale, one baseline grid and one
 * palette; every plate is a choice of wrapping and type step on these tokens.
 */
export const POSTER = Object.freeze({
  /** The smallest type in a figure, and the type scale every size must come from. */
  floor: 14,
  scale: Object.freeze([14, 16, 18, 20, 24, 28, 32, 36, 48]),
  /** Every line box is a whole number of 4 px baseline steps. */
  grid: Object.freeze({ baseline: 4 }),
  /** A text block keeps a measure a reader can follow without losing the line. */
  measure: 80,
  /**
   * A figure of compact cards may widen its column gaps up to this multiple of
   * the token gap, so it spans more of its field instead of sitting in its middle.
   */
  gapBound: 2,
  /**
   * A figure's channels deepen only slightly toward its band's height: a deepened
   * channel is blank space between rows. Cards never stretch; a figure shorter than its
   * band is centred in it, and the page fills by what it carries.
   */
  channelBound: 1.35,
  /**
   * A drawn figure's ink may sit this far from its field's centre line, as a
   * share of the field's width, before the figure is moved: within it the
   * figure's outline stays centred, and past it the figure moves only as far as
   * this tolerance, half the balance gate, leaves.
   */
  centreTolerance: 0.025,
  /**
   * A card's lines, in ems of their size: a label runs to this measure before it
   * wraps, and a detail to its own. Cards are as wide as their longest line
   * within these measures and no wider, so a card is never a panel of paper
   * around a short line; a field too narrow for that width narrows them.
   */
  cardMeasure: Object.freeze({ name: 16, detail: 24 }),
  /**
   * Figure type steps, densest first: card label, detail and relation-label
   * sizes, each on the type scale. A dense view takes the first step and a
   * sparse one a later, larger step, with its cards, padding and gaps scaled
   * with its text, so a figure of a few components fills its page instead of
   * floating in it. No size grows past 1.8 times its size at the first step,
   * and every step stays below the plate heading, so a sparse figure is set
   * larger without changing voice.
   */
  steps: Object.freeze([
    Object.freeze({ name: 18, detail: 14, edge: 14 }),
    Object.freeze({ name: 20, detail: 16, edge: 16 }),
    Object.freeze({ name: 24, detail: 18, edge: 18 }),
    Object.freeze({ name: 28, detail: 20, edge: 20 }),
    Object.freeze({ name: 32, detail: 24, edge: 24 }),
  ]),
  spacing: Object.freeze({
    column: 64,
    inset: 28,
    /** The column at the left of a labelled row that holds its tier label. */
    rowColumn: 280,
    stub: 16,
    track: 16,
    bandGap: 8,
    arrowStub: 18,
    labelGap: 16,
    labelRowGap: 8,
    portSpacing: 40,
    portMargin: 30,
    /**
     * The least distance between two parallel wires, or two ports side by
     * side: closer, a reader takes two wires for one.
     */
    separation: ROUTE.parallel,
    /**
     * The least distance between a relation's label and another relation's
     * wire: closer, the label reads as that wire's.
     */
    labelClear: ROUTE.label,
    /**
     * The least gap between two relations' marks on one line, a label row or a
     * band track: closer, a reader continues one into the other, and a row of
     * labels and jogs reads as one labelled bus.
     */
    join: ROUTE.join,
    /**
     * The least distance between a wire's turn on a label row and a card of
     * the row above or below that the wire does not connect: closer, a reader
     * takes the turn for one of that card's wires.
     */
    turnClear: ROUTE.join,
    /**
     * How far a card's one port moves off its centre when that centre lines
     * its wire up with another card's wire through that card: in line, a
     * reader follows one wire on through the card it does not enter.
     */
    axisClear: 40,
    minJog: 56,
    clear: 14,
    minChannel: 64,
    rowPad: 16,
    /**
     * The paper between the boundary and the cards it encloses, on every side;
     * above them it also clears the boundary's name tab, which reaches 14 px
     * under the edge. Narrower, the edge crowded the cards as a second outline;
     * wider, a figure that fits a page at 20 px no longer did.
     */
    boundaryPad: 20,
    boundaryBottom: 20,
    boundaryHead: 14,
    /** The gap between two plates on one page. */
    plateGap: 40,
  }),
  wire: Object.freeze({
    arrow: 9,
    radius: 7,
    labelPadX: 9,
    labelPadY: 4,
    maximumLabel: 250,
  }),
});

/**
 * The tokens a plate is checked or drawn in without the plates' palette (a
 * plate staged alone, the colophon, the scaffold's admission): the house's own
 * palette, figure and dyes, the colours of the 0.12 plates. A model that names
 * no palette is drawn in the schema's default palette, not in these.
 */
const HOUSE_TOKENS = Object.freeze({
  palette: HOUSE.palette,
  figure: HOUSE.figure,
  dye: HOUSE.dye,
});

/**
 * The style a plate is drawn in when the plates give none: the house tokens,
 * and no measured facts, so no part has a strip.
 * @type {import("./strip.mjs").Style}
 */
export const HOUSE_STYLE = Object.freeze({ tokens: HOUSE_TOKENS });

/**
 * The colours of a figure, named by what they mark, from the plates'
 * resolved tokens. Colour marks meaning, not category: every kind is drawn in
 * the palette's green, checks in its ochre and what lies outside the system in
 * a grey; a kind is told apart by its icon and label. The dyes run from the
 * newest age band to the oldest.
 * @param {import("./strip.mjs").Tokens} tokens
 */
export function colorsOf({ palette, figure, dye, style = null }) {
  // A style's figure names its colours by role: the ink, the palette's middle grey, its accent, the paper, a dye step,
  // or none.
  const look = style?.figure ?? null;
  const role = (name, otherwise) =>
    ({
      ink: palette.ink,
      mid: palette.mid,
      accent: palette.ochre,
      paper: palette.paper,
      field: dye.newest,
      newest: dye.newest,
      newer: dye.newer,
      older: dye.older,
      oldest: dye.oldest,
      none: "none",
    })[name] ?? otherwise;
  // A style whose parts are flat fields filled by their kind's category (`fill: "kind"`) draws each category in
  // the role its kind's category takes (see fillRoleOf): the name prints in the ink that contrasts with the fill.
  // A style that draws its parts by hand (`figure.hand`) keeps every field the paper, in an ink outline's weight
  // by category: the accent's category hatched in its orange, the outside category heavier, the database twice.
  // A style that outlines them (`figure.outline`) keeps every field the ground, edged in its category's colour and
  // the database a second outline inside it.
  const hand = look?.fill === "kind" && look?.hand ? look.hand : null;
  const outline = look?.fill === "kind" && !hand && look?.outline ? look.outline : null;
  const fillRoles = Object.freeze(
    hand
      ? {
          accent: Object.freeze({
            fill: palette.paper,
            ink: palette.ink,
            stroke: palette.ink,
            weight: hand.weight,
            hatch: hand.hatch,
            double: false,
          }),
          ink: Object.freeze({
            fill: palette.paper,
            ink: palette.ink,
            stroke: palette.ink,
            weight: hand.heavy,
            hatch: null,
            double: false,
          }),
          paper: Object.freeze({
            fill: palette.paper,
            ink: palette.ink,
            stroke: palette.ink,
            weight: hand.weight,
            hatch: null,
            double: true,
          }),
          field: Object.freeze({
            fill: palette.paper,
            ink: palette.ink,
            stroke: palette.ink,
            weight: hand.weight,
            hatch: null,
            double: false,
          }),
        }
      : outline
        ? Object.fromEntries(
            ["accent", "ink", "paper", "field"].map((roleName) => {
              const colour = role(outline.colors[roleName], outline.colors[roleName]);
              return [
                roleName,
                Object.freeze({
                  fill: palette.paper,
                  ink: palette.ink,
                  kind: colour,
                  stroke: colour,
                  weight: outline.weight,
                  double: roleName === "paper",
                }),
              ];
            }),
          )
        : {
            accent: Object.freeze({
              fill: palette.ochre,
              ink: palette.paper,
              stroke: "none",
              weight: 0,
            }),
            ink: Object.freeze({
              fill: palette.ink,
              ink: palette.paper,
              stroke: "none",
              weight: 0,
            }),
            paper: Object.freeze({
              fill: palette.paper,
              ink: palette.ink,
              stroke: palette.ink,
              weight: 4.8,
            }),
            field: Object.freeze({ fill: dye.newest, ink: palette.ink, stroke: "none", weight: 0 }),
          },
  );
  const fills =
    look?.fill === "kind"
      ? Object.freeze(
          Object.fromEntries(
            Object.keys(CATEGORY_LOOKS).map((category) => [
              category,
              fillRoles[fillRoleOf(category)],
            ]),
          ),
        )
      : null;
  return Object.freeze({
    look,
    fills,
    paper: palette.paper,
    ink: palette.ink,
    muted: role(look?.muted, palette.soft),
    faint: figure.retired,
    line: role(look?.line, palette.mid),
    hub: role(look?.hub, dye.oldest),
    card: role(look?.fill, figure.card),
    cardStroke: role(look?.stroke, figure.cardStroke),
    external: figure.outside,
    externalStroke: figure.outsideStroke,
    boundary: figure.boundary,
    rule: palette.rule,
    accent: palette.green,
    shadow: figure.shadow,
    // A category's hue: the mark of what lies outside, the palette's accent role (the house's ochre, not the token
    // `accent` above), or the dye's oldest step.
    hue: Object.freeze(
      Object.fromEntries(
        Object.entries(CATEGORY_LOOKS).map(([category, look]) => [
          category,
          look.outside ? figure.outsideMark : look.accent ? palette.ochre : palette.green,
        ]),
      ),
    ),
    // The house writes its dye steps newest to oldest, and a plate indexes them by band.
    dye: Object.freeze([dye.newest, dye.newer, dye.older, dye.oldest]),
  });
}

/**
 * The values a plate draws its lines with, from a table of lines: the house's
 * own, or a copy a test gives. Each value is read where a plate first draws
 * with it, and a row the table lacks is an error that names it.
 * @param {{ rows: Record<string, any> }} [table]
 */
export function linesOf(table = HOUSE.lines) {
  const row = (id) => {
    if (!table.rows[id]) throw new Error(`The table of lines has no row "${id}".`);
    return table.rows[id];
  };
  const pattern = (id) => row(id).dash.join(" ");
  return Object.freeze({
    /** The stroke of a relation's line: its own weight, doubled where it carries emphasis. */
    stroke: (emphasis = false) => row("relation").stroke * (emphasis ? row("emphasis").factor : 1),
    /** How many times as large the arrowhead of a line is when it carries emphasis. */
    arrow: (emphasis = false) => (emphasis ? row("emphasis").arrow : 1),
    boundary: () => ({ stroke: row("boundary").stroke, dash: pattern("boundary") }),
    /** How a line reads where it meets another, as factors of the line's own weight: the radius of the dot that marks a
     * joint, where one wire ends on another (IEEE Std 315-1975 §3.1.6), and the radius of the arch a wire takes over
     * another it crosses without joining (§3.1.5, a crossing not connected). A factor of the weight, not a size, so
     * the dot and the arch keep their share of the line at every weight. */
    meet: () => ({ dot: row("joint").dot, hop: row("crossing").hop }),
    /** The pattern of a planned or a retired part or relation, or of a relation another relation already leads to. */
    status: (status) => pattern(status),
    /** The pattern of a relation another relation already leads to. */
    implied: () => pattern("implied"),
    /** The shape of a row's sample in the key, or null for a row the key does not hold. */
    key: (id) => row(id).key,
    /** The rows no work has tested, with the shape each is keyed by. */
    untested: () =>
      Object.entries(table.rows).flatMap(([id, { tested, key, meaning }]) =>
        tested ? [] : [{ id, key, meaning }],
      ),
  });
}

/** A coordinate as an SVG writes it, to a tenth of a pixel. */
export const fixed = (value) => Math.round(value * 10) / 10;

/**
 * The width at which a text style keeps at most 80 characters on a line, so no
 * card's text runs a measure a reader loses the line in.
 * @param {{ measure: (text: string, style: any) => number }} typefaces
 * @param {{ size: number, weight: number, line: number }} style
 */
export function measureWidth(typefaces, style) {
  return Math.ceil(typefaces.measure("n".repeat(POSTER.measure), style));
}

/** Line boxes on the 4 px baseline: a size's line is its size rounded up to a baseline multiple. */
const line = (size) => Math.ceil((size * 1.32) / POSTER.grid.baseline) * POSTER.grid.baseline;

/**
 * Style for one size of the type scale. `extra` sets the weight, so the same
 * size carries a card label and a detail without the size leaving the scale.
 * @param {number} size
 * @param {object} [extra]
 */
function style(size, extra = {}) {
  return Object.freeze({ size, weight: 400, line: line(size), ...extra });
}

/**
 * A figure's text at one type step. Every size comes from the type scale, so a
 * sparse view is set larger and a dense one smaller without ever leaving it.
 * @param {{ name: number, detail: number, edge: number }} step
 * @param {any} [look] the figure a style declares (`styles.<name>.figure`), or none for the house's figure
 */
export function figureStyles(step, look = null) {
  // A style that sets names in capitals sets a part's, a relation's and the boundary's so; its names may be regular.
  const caps = look?.caps === true ? { caps: true } : {};
  // A style whose quiet text is italic sets a card's caption and details and a relation's label so.
  const quiet = look?.italic === true ? { italic: true } : {};
  return Object.freeze({
    name: style(step.name, { weight: look?.nameWeight ?? 700, ...caps }),
    // A drawing style letters a card's kind in its fixed-pitch face, as a drafting office letters the kind under a
    // card's name; every other style leaves it in its sans.
    detail: style(step.detail, {
      ...quiet,
      ...(look?.cardDetailMono === true ? { face: "mono" } : {}),
    }),
    // Parts carry their names alone in bold, so a relation's name, set
    // regular, reads under the parts it joins rather than as loud as them.
    edge: style(step.edge, { ...caps, ...quiet }),
    edgeDetail: style(step.detail, quiet),
    tier: style(step.detail, { weight: 700 }),
    note: style(POSTER.floor, { weight: 700 }),
    count: style(POSTER.floor),
    // A drawing style letters the boundary's name in its fixed-pitch face, as a drawing set letters the edge of a
    // package, in capitals and tracked; every other style leaves it in its sans.
    boundary: style(Math.min(24, Math.max(step.name, 20)), {
      weight: 700,
      ...caps,
      ...(look?.boundaryMono === true ? { face: "mono", caps: true } : {}),
    }),
    // A card sets its name and the kind under it in the card's middle where the style asks, as a drafting office
    // letters a card; elsewhere against its left padding, at its top.
    card: Object.freeze({
      centre: look?.cardCentre === true,
      // A style that rules its cards as a drafting sheet does gives them one width and one grid of whole columns.
      align: look?.uniformCards === true,
      // A card that centres its text keeps room around it in proportion to its name, as a drafting card is drawn: a
      // margin each side and a band over the name that the card's code stands in (`styles.<name>.figure.cardRoom`).
      room: look?.cardRoom ?? null,
      // The paper between a card's edge and its text, in ems of its name, where a style's grid states it.
      pad: look?.grid?.pad ?? null,
      // The size a card's name prints at, in points, and the least width a card prints at, in points: a drawing style
      // sets them as its prototype's sheet does: its names' size in cards of 190 pt at the narrowest. The figure
      // is drawn in px at its scale, so both follow the name's own type and hold their printed size at any scale.
      type: look?.cardType ?? null,
      least: look?.cardLeast ?? null,
      // The least height a card prints at, in points of the sheet: a drawing style sets it with the width, so that a
      // card keeps the prototype's proportions at every type step.
      tall: look?.cardTall ?? null,
      // The share of the field's height at which a drawing's outermost band lines stand, from the field's top edge:
      // the prototype's sheet sets two bands at 0.195 and 0.8 of the body and spreads every card about them.
      bandLines: look?.bandLines ?? null,
    }),
  });
}

/**
 * The ring a drawing sheet marks each relation with on its wire (`styles.<name>.page.sheet.relationWidth`, in
 * points), in the figure's px; none on a page that is not drawn as a sheet. A sheet names its relations in its
 * schedule, so its figure sets no relation's words: a relation's label is the ring alone, its box the ring's, and the
 * layout stands it on its wire's run, its centre on the line, keeping cards, wires and the frame out of it.
 * @param {any} style the edition's style
 */
export function ringOf(style) {
  const sheet = style?.tokens?.style?.page?.sheet ?? null;
  if (!sheet) return 0;
  return Math.ceil(sheet.relationWidth * HOUSE.plate.pixelsPerPoint);
}

/**
 * A relation's label on a sheet, or null on a page that is not drawn as a sheet: its ring alone, no line of words, never
 * broken. A relation another relation already leads to is numbered in parentheses, which a ring as wide as it is tall
 * does not hold: its mark is a stadium as tall as the ring and as wide as the sheet states
 * (`styles.<name>.page.sheet.impliedWidth`, in points), in the figure's px.
 * @param {any} style the edition's style
 * @param {{ implied?: boolean }} relation
 */
export function ringLabelOf(style, relation) {
  const sheet = style?.tokens?.style?.page?.sheet ?? null;
  if (!sheet) return null;
  const ring = ringOf(style);
  const width = relation.implied
    ? Math.ceil(sheet.impliedWidth * HOUSE.plate.pixelsPerPoint)
    : ring;
  return Object.freeze({ width, height: ring, lines: [], ring, broken: false });
}

/**
 * The widest mark a sheet sets for a relation, in the figure's px: its ring, or the stadium of a relation another
 * relation already leads to (ringLabelOf); 0 on a page that is not drawn as a sheet. A count beside a vertical run
 * stands past it.
 * @param {any} style the edition's style
 */
export function ringWidestOf(style) {
  return Math.max(ringOf(style), ringLabelOf(style, { implied: true })?.width || 0);
}

/** A name as a text style sets it: in capitals where the style says so. */
export const cased = (text, textStyle) => (textStyle?.caps ? text.toLocaleUpperCase("en") : text);

/** A figure's card and wire metrics at one type step, rounded to 8 px. */
export function figureMetrics(styles) {
  const unit = styles.name.size / 24;
  const round = (value) => Math.max(8, Math.round(value / 8) * 8);
  const separation = Math.max(POSTER.spacing.separation, round(2 * POSTER.wire.arrow * unit));
  const pad = round(styles.card?.pad ? styles.card.pad * styles.name.size : 20 * unit);
  // A style that names the size its card's name prints at, and the least width a card prints at, states them in points
  // of the sheet, as the prototype's does: a card's width keeps its share of its name's type at every step, so a
  // denser figure's cards keep the sheet's proportions.
  const declared =
    styles.card?.type && styles.card?.least ? styles.card.least / styles.card.type : null;
  const tall = styles.card?.type && styles.card?.tall ? styles.card.tall / styles.card.type : null;
  return Object.freeze({
    card: Object.freeze({
      pad,
      radius: round(10 * unit),
      detailGap: round(6 * unit),
      // The bar stands in the card's padding, so it never takes more than half of it: on the 8 px grid the smallest
      // step set the bar as thick as the whole padding, and the text ran into it (the holder, 2026-12-08).
      bar: Math.max(2, Math.min(round(4 * unit), pad / 2)),
      minimumWidth: declared ? round(declared * styles.name.size) : 200,
      minimumHeight: tall ? round(tall * styles.name.size) : 0,
      maximumWidth: 760,
    }),
    wire: Object.freeze({
      ...POSTER.wire,
      labelPadX: round(POSTER.wire.labelPadX * unit),
      // On a style's grid the paper over and under a label keeps the baseline's step; elsewhere the spacing's.
      labelPadY: styles.card?.pad ? POSTER.grid.baseline : round(POSTER.wire.labelPadY * unit),
      arrow: round(POSTER.wire.arrow * unit),
      maximumLabel: Math.min(360, round(POSTER.wire.maximumLabel * unit)),
    }),
    spacing: Object.freeze({
      ...POSTER.spacing,
      column: round(64 * unit),
      columnSpread: POSTER.gapBound,
      alignedColumns: styles.card?.align === true,
      columnStep: styles.card?.align === true ? 2 : 1,
      inset: round(28 * unit),
      stub: round(16 * unit),
      track: Math.max(POSTER.spacing.separation, round(16 * unit)),
      separation,
      join: Math.max(POSTER.spacing.join, 2 * separation),
      arrowStub: round(18 * unit),
      labelGap: round(16 * unit),
      labelRowGap: round(8 * unit),
      labelClear: Math.max(POSTER.spacing.labelClear, round(POSTER.spacing.labelClear * unit)),
      clear: round(14 * unit),
      rowPad: round(16 * unit),
      minChannel: round(64 * unit),
    }),
  });
}
