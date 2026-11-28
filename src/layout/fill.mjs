import { Refusal, refuse } from "../refusal.mjs";

/**
 * The fill of the tiers figure (docs/research/tiers-fill.md): what a plate draws into the blank its rows of cards
 * leave. The band and justify act after placement has set the cards on their column lattice and before anything is
 * wired, so the router draws the wires to the cards they moved as it draws any other; a side card stands once the
 * wires are drawn, and they are cut where they reach it.
 *
 * - The band: a lone card of the figure's first or last row whose kind may span the figure (`spans` in
 *   src/categories.json: a thing outside the code that parts use), and to which at least the band's share of the
 *   cards of its neighbouring row relate, is drawn across the whole figure, from the left edge of the leftmost other
 *   card to the right edge of the rightmost. Each wire to it from its neighbouring row enters straight at its other
 *   end's column, and a bus into it is drawn as single wires; a relation from further away enters where its route
 *   reaches it. Its text stays set in its own column's width at its left, so its caption takes the form the other
 *   cards' take.
 * - The side card: the band turned on its side. An outside card alone in the figure's first or last column, of a kind
 *   that may span the figure, to which at least two of the figure's cards and at least half the cards of the nearest
 *   column relate, stands the figure's height, from the top of its first row that is not a band to the foot of its
 *   last. A bus into it is drawn as single wires, and each wire ends, its head there, where it reaches the card.
 * - Justify: each row of two or more cards is spread across the figure's width, its first and last card at its
 *   insets and equal gaps between, in the order placement gave them. A row that mixes outside and inside parts
 *   keeps its places, since one boundary must still enclose its inside parts alone.
 * - The guard: a figure keeps its bands and side cards only where they wire no worse than the same figure drawn
 *   plain, and a plate only where its figure wires no worse than the plate drawn plain (src/poster/compose/plates.mjs);
 *   a plate keeps its side cards only where they also clear a balance gate (src/poster/compose/terms.mjs).
 * - The boundary: a filled figure whose system boundary would enclose a `person` card or an outside system is not
 *   drawn, nor one whose side card would cross the boundary or have a wire run through it.
 */

/**
 * The band's rule: the least share of the cards of its neighbouring row that relate to a lone end card for it to
 * span the figure. Decided on 2026-11-27 by the owner's delegate, on a committee of three, and measured over the 65
 * plates of the twelve published editions drawn as tiers (docs/research/tiers-fill.md).
 */
const BAND = Object.freeze({ share: 0.5 });

/**
 * The side card's rule: the fewest cards of the figure that relate to a lone outside card of its first or last column,
 * either way, and the least share of the cards of the nearest column that do, for it to stand the figure's height.
 * Two, so that one part's use is not drawn as the whole view's; the band's share of its neighbouring row. Decided on
 * 2026-11-28 by the owner's delegate, on a committee of three, and measured over the 76 plates of the published
 * editions (docs/research/tiers-fill.md).
 */
const SIDE = Object.freeze({ cards: 2, share: BAND.share });

/** Whether two cards are related, either way. */
const related = (
  /** @type {ReadonlyArray<{ from: string, to: string }>} */ relations,
  /** @type {string} */ id,
  /** @type {string} */ other,
) =>
  relations.some(({ from, to }) => (from === id && to === other) || (from === other && to === id));

/**
 * The cards of a figure that the band's rule draws across it: each lone card of its first or last row whose kind
 * may span the figure and to which at least the band's share of its neighbouring row relate, either way.
 * @param {ReadonlyArray<readonly string[]>} rows the ids of each row's cards, from the top
 * @param {ReadonlyArray<{ from: string, to: string }>} relations
 * @param {(id: string) => boolean} spans whether a card's kind may span the figure
 * @returns {string[]}
 */
export function bandsOf(rows, relations, spans) {
  if (rows.length < 2) return [];
  return [...new Set([0, rows.length - 1])].flatMap((index) => {
    const [id, ...others] = rows[index];
    if (others.length || !spans(id)) return [];
    const neighbours = rows[index ? index - 1 : 1];
    const relating = neighbours.filter((other) => related(relations, id, other));
    return relating.length >= BAND.share * neighbours.length ? [id] : [];
  });
}

/**
 * The cards of a figure that the side card's rule stands its height: each outside card, not drawn as a band, at the
 * first or last place of the column lattice with no other card within a column of it, whose kind may span the figure,
 * and to which at least the rule's number of the figure's cards and at least its share of the cards of the nearest
 * column relate, either way. The nearest column is the cards at the nearest place to it, whichever rows they are in.
 * @param {ReadonlyArray<readonly string[]>} rows the ids of each row's cards, from the top
 * @param {ReadonlyMap<string, number>} position each card's place on the lattice, in half columns
 * @param {ReadonlyArray<{ from: string, to: string }>} relations
 * @param {{ outside: (id: string) => boolean, spans: (id: string) => boolean }} kinds whether a card lies outside
 *   the system, and whether its kind may span the figure
 * @param {readonly string[]} bands the cards drawn as bands
 * @returns {string[]}
 */
export function sidesOf(rows, position, relations, { outside, spans }, bands) {
  if (rows.length < 2) return [];
  const places = [...position];
  const at = places.map(([, place]) => place);
  const ends = [Math.min(...at), Math.max(...at)];
  if (ends[0] === ends[1]) return [];
  return places.flatMap(([id, place]) => {
    if (!ends.includes(place) || bands.includes(id) || !outside(id) || !spans(id)) return [];
    const others = places.filter(([other]) => other !== id);
    const gap = (/** @type {number} */ other) => Math.abs(other - place);
    const nearest = Math.min(...others.map(([, other]) => gap(other)));
    // A card within a column of it shares its column: the lattice's places are half columns apart.
    if (nearest < 2) return [];
    const relating = others.filter(([other]) => related(relations, id, other));
    const column = others.filter(([, other]) => gap(other) === nearest);
    const near = column.filter(([other]) => related(relations, id, other));
    return relating.length >= SIDE.cards && near.length >= SIDE.share * column.length ? [id] : [];
  });
}

/**
 * A figure with its fill where it wires no worse, the guard of the fill: the figure is drawn with its bands and side
 * cards, then with its bands alone, then with its side cards alone, and keeps the first that has no more crossings
 * and no more route defects than the same figure drawn plain; else, or where none can be drawn, it is drawn plain.
 * It names the bands it gave up as `unbanded` and the side cards as `unsided`. A justified figure keeps the fill it is
 * drawn with: it answers to the terms its plate takes it on (`takesBeside`, src/poster/compose/terms.mjs).
 * @template {{ measures: { crossings: number, routes: number } }} L
 * @param {(fill: { bands: string[], sides: string[] }) => L} draw the figure drawn with the fill given
 * @param {{ bands: string[], sides: string[] }} fill the cards the band's rule draws across it and the cards the side
 *   card's rule stands its height
 * @param {boolean} justify
 * @returns {L & { unbanded?: string[], unsided?: string[] }}
 */
export function keptFill(draw, { bands, sides }, justify) {
  if (justify || (!bands.length && !sides.length)) return draw({ bands, sides });
  const tries = [
    { bands, sides },
    ...(bands.length && sides.length
      ? [
          { bands, sides: [] },
          { bands: [], sides },
        ]
      : []),
  ];
  const none = { bands: [], sides: [] };
  /** The figure drawn with a fill, or null where it cannot be drawn. */
  const drawn = (/** @type {{ bands: string[], sides: string[] }} */ fill) => {
    try {
      return draw(fill);
    } catch (error) {
      if (error instanceof Refusal) return null;
      throw error;
    }
  };
  /** @type {L | null | undefined} */
  let plain;
  const givenUp = (/** @type {{ bands: string[], sides: string[] }} */ kept) => ({
    ...(kept.bands.length < bands.length
      ? { unbanded: bands.filter((id) => !kept.bands.includes(id)) }
      : {}),
    ...(kept.sides.length < sides.length
      ? { unsided: sides.filter((id) => !kept.sides.includes(id)) }
      : {}),
  });
  for (const fill of tries) {
    const filled = drawn(fill);
    if (!filled) continue;
    if (plain === undefined) plain = drawn(none);
    if (!plain || wiresNoMore(filled.measures, plain.measures))
      return { ...filled, ...givenUp(fill) };
  }
  return { ...(plain ?? draw(none)), ...givenUp(none) };
}

/**
 * Stand each side card the height of the figure's rows, in place: its card from `top` to `bottom`, and each wire of
 * its relations cut where it reaches the card, its head there pointing into it. The router draws a wire in stretches,
 * channel by channel and row by row, so a stretch of one that now lies wholly within the card is dropped. A side card
 * that would cross the system's boundary, a wire of its that would leave it by its outer side, or any wire, its own or
 * another card's, that would run through it, refuses the figure; a label it would cover, the layout's measure refuses.
 * @param {readonly string[]} sides
 * @param {{ cards: Map<string, any>, paths: any[], arrows: any[], top: number, bottom: number,
 *   frame: [number, number] | null }} figure the figure's cards, wires and heads, which are changed in place, the top
 *   of its first row that is not a band, the foot of its last, and its boundary's left and right edges
 */
export function standSides(sides, { cards, paths, arrows, top, bottom, frame }) {
  for (const id of sides) {
    const card = cards.get(id);
    const rect = { x: card.x, y: top, width: card.width, height: bottom - top };
    const untidy = (/** @type {string} */ why) =>
      refuse("layout_untidy", `The side card ${id} cannot stand the figure's height: ${why}.`, [
        { code: "layout_untidy", path: "", message: why },
      ]);
    if (frame && card.x < frame[1] && card.x + card.width > frame[0])
      untidy("it would cross the boundary");
    // Its outer side faces away from the other cards.
    const centres = [...cards].flatMap(([other, at]) =>
      other === id ? [] : [at.x + at.width / 2],
    );
    const right = card.x + card.width / 2 > centres.reduce((sum, x) => sum + x, 0) / centres.length;
    const outer = right ? rect.x + rect.width : rect.x;
    for (let index = paths.length - 1; index >= 0; index -= 1) {
      const path = paths[index];
      if (!path.relations.some((/** @type {any} */ { from, to }) => from === id || to === id))
        continue;
      const cut = cutAt(rect, path.points);
      if (!cut) {
        paths.splice(index, 1);
        continue;
      }
      if (
        cut.ends.some(
          ([x, y]) =>
            Math.abs(x - outer) < 0.5 && y > rect.y + 0.5 && y < rect.y + rect.height - 0.5,
        )
      )
        untidy("a wire of its leaves by its outer side");
      paths[index] = { ...path, points: cut.points };
      const ids = new Set(path.relations.map((/** @type {any} */ relation) => relation.id));
      for (const [at, arrow] of arrows.entries()) {
        if (!arrow.relations.some((/** @type {any} */ { id: relation }) => ids.has(relation)))
          continue;
        if (!within(rect, [arrow.x, arrow.y])) continue;
        const end = cut.ends.toSorted(
          (a, b) =>
            Math.hypot(a[0] - arrow.x, a[1] - arrow.y) - Math.hypot(b[0] - arrow.x, b[1] - arrow.y),
        )[0];
        if (end) arrows[at] = { ...arrow, x: end[0], y: end[1], direction: into(rect, end) };
      }
    }
    // Its own wires, once cut, reach no further than its edge; one that runs back into it or across it, as may
    // another card's wire in a lane beside it, would be drawn over it.
    if (
      paths.some(({ points }) =>
        points.slice(1).some((to, at) => runsThrough(rect, points[at], to)),
      )
    )
      untidy("a wire runs through it");
    cards.set(id, { ...card, y: top, height: bottom - top });
  }
}

/** Whether a point lies within a rectangle, its edges included, to half a pixel. */
const within = (
  /** @type {{ x: number, y: number, width: number, height: number }} */ rect,
  /** @type {number[]} */ [x, y],
) =>
  x >= rect.x - 0.5 &&
  x <= rect.x + rect.width + 0.5 &&
  y >= rect.y - 0.5 &&
  y <= rect.y + rect.height + 0.5;

/**
 * Whether a stretch of wire, horizontal or vertical, runs through a rectangle: it meets the rectangle's inside, more
 * than half a pixel within its edges, and not only its edge.
 * @param {{ x: number, y: number, width: number, height: number }} rect
 * @param {number[]} from
 * @param {number[]} to
 */
function runsThrough(rect, [x1, y1], [x2, y2]) {
  const left = Math.max(Math.min(x1, x2), rect.x + 0.5);
  const right = Math.min(Math.max(x1, x2), rect.x + rect.width - 0.5);
  const upper = Math.max(Math.min(y1, y2), rect.y + 0.5);
  const lower = Math.min(Math.max(y1, y2), rect.y + rect.height - 0.5);
  return left <= right && upper <= lower && (left < right || upper < lower);
}

/**
 * A wire cut where it reaches a rectangle: its points outside, from the first to the last, with the points where it
 * leaves the rectangle at either end (`ends`); or null for a wire wholly within it. Wires run horizontally and
 * vertically, so each stretch leaves by the edge it runs towards.
 * @param {{ x: number, y: number, width: number, height: number }} rect
 * @param {number[][]} points
 * @returns {{ points: number[][], ends: number[][] } | null}
 */
function cutAt(rect, points) {
  const inside = points.map((point) => within(rect, point));
  if (inside.every(Boolean)) return null;
  const first = inside.indexOf(false);
  const last = inside.lastIndexOf(false);
  /** Where the stretch from a point within the rectangle to one beyond it leaves it. */
  const exit = (/** @type {number[]} */ from, /** @type {number[]} */ to) =>
    Math.abs(from[1] - to[1]) < 0.5
      ? [to[0] > from[0] ? rect.x + rect.width : rect.x, from[1]]
      : [from[0], to[1] > from[1] ? rect.y + rect.height : rect.y];
  const head = first > 0 ? [exit(points[first - 1], points[first])] : [];
  const tail = last < points.length - 1 ? [exit(points[last + 1], points[last])] : [];
  return { points: [...head, ...points.slice(first, last + 1), ...tail], ends: [...head, ...tail] };
}

/** The way a head at a point on a rectangle's edge points into it. */
const into = (
  /** @type {{ x: number, y: number, width: number, height: number }} */ rect,
  /** @type {number[]} */ [x, y],
) =>
  Math.abs(x - rect.x) < 0.5
    ? "right"
    : Math.abs(x - rect.x - rect.width) < 0.5
      ? "left"
      : Math.abs(y - rect.y) < 0.5
        ? "down"
        : "up";

/**
 * Whether a figure wires no worse than another: no more crossings and no more route defects. A fill is kept on it,
 * per figure and per plate, and it is one of the terms a plate takes another drawing of its figure on.
 * @param {{ crossings: number, routes: number }} figure
 * @param {{ crossings: number, routes: number }} other
 */
export function wiresNoMore(figure, other) {
  return figure.crossings <= other.crossings && figure.routes <= other.routes;
}

/**
 * Move a figure's cards as its fill draws them, in place: its rows justified where it asks for them, then its bands
 * across the cards as they then stand. A band keeps, as `content`, the width its text is set in; a card the rest of
 * the figure is no wider than, as in a figure one column wide, stays a card.
 * @param {{ order: string[][], box: Map<string, { x: number, cx: number, width: number, content?: number }>,
 *   external: (id: string) => boolean, bands: readonly string[], justify: boolean, contentWidth: number,
 *   inset: number }} input
 * @returns {string[]} the cards drawn as bands
 */
export function fillRows({ order, box, external, bands, justify, contentWidth, inset }) {
  const card = (/** @type {string} */ id) =>
    /** @type {{ x: number, cx: number, width: number }} */ (box.get(id));
  const place = (
    /** @type {string} */ id,
    /** @type {number} */ x,
    /** @type {number} */ width,
    /** @type {{ content?: number }} */ set = {},
  ) => box.set(id, { ...card(id), ...set, x, width, cx: x + width / 2 });
  if (justify)
    for (const members of order) {
      if (members.length < 2 || new Set(members.map(external)).size > 1) continue;
      const widths = members.map((id) => card(id).width);
      const spare = contentWidth - 2 * inset - widths.reduce((sum, width) => sum + width, 0);
      let x = inset;
      members.forEach((id, index) => {
        place(id, x, widths[index]);
        x += widths[index] + spare / (members.length - 1);
      });
    }
  return bands.filter((id) => {
    const own = card(id);
    const others = [...box].flatMap(([other, at]) => (other === id ? [] : [at]));
    const left = Math.min(...others.map(({ x }) => x));
    const right = Math.max(...others.map(({ x, width }) => x + width));
    if (right - left <= own.width) return false;
    place(id, left, right - left, { content: own.width });
    return true;
  });
}

/**
 * Refuse a filled figure whose system boundary would enclose an outside card. A band of one of the system's own
 * kinds, or a row of its own parts justified across the width, widens the boundary to its extent; where a `person`
 * card or an outside system of the boundary's rows stands within that, the figure is not drawn. The guard then
 * draws the figure plain (`keptFill`), and a plate drops a justified figure it cannot draw.
 * @param {string[][]} order the ids of each row's cards, from the top
 * @param {[number, number]} rows the first and last row the boundary encloses
 * @param {Map<string, { x: number, width: number }>} box
 * @param {(id: string) => boolean} external
 * @param {[number, number]} frame the boundary's left and right edges
 */
export function keepOutsideOut(order, [first, last], box, external, frame) {
  const enclosed = order.flatMap((members, row) =>
    row < first || row > last
      ? []
      : members
          .filter((id) => {
            const { x, width } = /** @type {{ x: number, width: number }} */ (box.get(id));
            return external(id) && x < frame[1] && x + width > frame[0];
          })
          .map((id) => ({
            code: /** @type {const} */ ("layout_boundary_unplaced"),
            path: `/rows/${row}`,
            message: id,
          })),
  );
  if (enclosed.length)
    refuse(
      "layout_boundary_unplaced",
      "The tiers figure's fill would bring outside components inside the system's boundary.",
      enclosed,
    );
}

/**
 * The wiring's classes with every bus whose hub is drawn as a band or stands as a side card taken apart into single
 * wires.
 * @template {{ buses: Array<{ hub: string, relations: any[] }>, singles: any[] }} T
 * @param {T} classes
 * @param {readonly string[]} hubs the cards drawn as bands and the side cards
 * @returns {T}
 */
export function unbusFill(classes, hubs) {
  if (!hubs.length) return classes;
  const parted = classes.buses.filter(({ hub }) => hubs.includes(hub));
  return {
    ...classes,
    buses: classes.buses.filter(({ hub }) => !hubs.includes(hub)),
    singles: [...classes.singles, ...parted.flatMap(({ relations }) => relations)],
  };
}

/**
 * Where a long relation may pass the rows a fill justified off the lattice: midway between each two neighbouring
 * cards of the rows it passes.
 * @param {string[][]} rows the rows it passes
 * @param {Map<string, { x: number, width: number }>} box
 */
export function gapsBetween(rows, box) {
  return rows.flatMap((members) =>
    members.slice(1).map((id, index) => {
      const before = /** @type {{ x: number, width: number }} */ (box.get(members[index]));
      const after = /** @type {{ x: number, width: number }} */ (box.get(id));
      return (before.x + before.width + after.x) / 2;
    }),
  );
}
