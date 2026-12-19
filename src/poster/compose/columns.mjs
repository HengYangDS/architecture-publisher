import { wordsOf } from "../../locale.mjs";
import { HOUSE } from "../../house.mjs";
import { viewRows } from "../../layout/rows.mjs";
import { POSTER } from "../tokens.mjs";
import { groupings, placedColumns } from "./columns/placement.mjs";
import { awayOf, rank } from "./columns/rank.mjs";
import { FAULTS, cardsAt, compareRanks, drawnRelations, drawFree, measureFree } from "./free.mjs";
import { wireColumns } from "./wire-columns.mjs";

/**
 * The column figure: a view drawn as a drafting sheet reads it, its parts in columns from left to right, every part
 * a column right of the parts that lead into it, the cards of a column stacked one above another.
 *
 * The placement is the engine's own, not a hand-set one: the view's rows (`viewRows`) give the columns, two
 * neighbouring rows sharing one where the field cannot hold them all side by side (`groupings`), each card is as
 * large as its text at the type step (`cardsAt`), the columns are as wide as the widest card in them and spread over
 * the field with one gap between each two, and each column is centred down the field. Wires are routed upright and
 * across: out of a card's side into the gap beside its column, along a lane of that gap, and into the next column's
 * side, with every port spread along the card's edge so that no two wires leave or enter at one point. A relation
 * that spans more than one column, or runs back, goes round the figure by the corridor above or below the cards,
 * whichever leaves the room. Labels stand in the gaps beside their wires, moved along the wire where they would
 * touch a card or another label. Every layout is measured by the engine's own wiring measure (`measureFree`) and
 * drawn by its own figure (`drawFree`); a layout either gate refuses is not drawn, and the plate falls back as a
 * matrix does. Nothing here is a given coordinate: the figure follows from the view, the type step and the field.
 */

const COLUMNS = Object.freeze({
  /** The card counts a row of the view may hold, the widest first: each gives one way of reading the flow. */
  limits: Object.freeze([6, 5, 4, 3, 2]),
  /** The search's budget where a figure's wires try other side pairs: the rounds of held-pair runs, and the runs one
   *  step may make; how many of the step's cheapest figures then have their cards slid along the free rows of their
   *  columns (`few`); and how many groupings of one column count a step tries (`groupings`), so that a view of many
   *  rows never sifts and draws thousands of groupings that do not fit. */
  search: Object.freeze({ rounds: 3, trials: 12, few: 8, groupings: 64 }),
});

/** The widest label the view sets, at the type step: a label is set at its own width, and never broken. */
const widestLabelOf = (/** @type {any} */ cards, /** @type {Array<any>} */ relations) =>
  Math.max(
    0,
    ...relations.map((relation) => (relation.label ? cards.label(relation, 1e9).width : 0)),
  );

/**
 * The figures a view draws in columns, or the reason none is drawn: the type step the style's card type asks for and
 * the scales its plate offers, weighed as the engine weighs every figure. A style that states the size its card's name
 * prints at (`styles.<name>.figure.cardType`) has the nearest step at or above it taken first, so a drawing sheet
 * keeps its names at the size it states instead of filling its body with the largest type it admits; a style that
 * states none takes the largest step, as before. Ties go the larger step, then to the scales from the plate's own
 * outwards.
 * @param {{ model: any, typefaces: any, icons: any, style: any, scale?: number }} scene
 * @param {import("../../plan/views.mjs").View} view
 * @param {{ width: number, height: number }} field
 * @param {boolean} [probe] where only the step that draws is asked for (`columnsStepOf`)
 */
export function columnsOf(scene, view, field, probe = false) {
  const relations = drawnRelations(view);
  const component = new Map(view.components.map((one) => [one.id, one]));
  const named = scene.model.repository?.name ?? scene.model.title;
  const boundaryName =
    scene.style?.tokens?.style?.figure?.boundaryMono === true
      ? `${wordsOf(scene.model.locale).packageTag}  ${named}`
      : named;
  const declared = scene.style?.tokens?.style?.figure?.cardType ?? null;
  const scale = scene.scale ?? 1;
  /** A step's name as the plate prints it, in points of the sheet. */
  const printed = (/** @type {{ name: number }} */ step) =>
    step.name / scale / HOUSE.plate.pixelsPerPoint;
  let furthest = -1;
  const reached = (/** @type {string} */ fault) => {
    furthest = Math.max(furthest, FAULTS.indexOf(fault));
  };
  /** @type {any[]} */
  const figures = [];
  // The steps in the order the figures are ranked by (`awayOf`): a step ranked after one that drew a figure can never
  // come first, so the steps after it are not drawn at all.
  const steps = [...POSTER.steps.keys()].sort(
    (a, b) =>
      awayOf(printed(POSTER.steps[a]), declared) - awayOf(printed(POSTER.steps[b]), declared) ||
      b - a,
  );
  for (const index of steps) {
    if (figures.length) break;
    const cards = cardsAt(scene, view, index, false);
    if (!cards) {
      reached("cards");
      continue;
    }
    // The figure fills its body as the prototype's does: the cards stand side by side in columns, each as wide as its
    // text, and the room left over goes to the gaps and the two sides. A card's own width is never narrowed for the
    // field; a set of columns that does not fit is a reading of the flow the plate does not draw.
    const sizeOf = (/** @type {any} */ part) => {
      if (!part) return null;
      const own = cards.sizes.get(part.id);
      if (own === undefined || own === null) return null;
      if (cards.boxes.broken(part, own.width)) return null;
      return { width: own.width, height: cards.boxes.height(part, own.width) };
    };
    /** Whether the columns can hold their widest cards with no gap and no inset at all: wider than the field is
     *  refused before the placement measures a label or a gap. */
    const fitsWidth = (/** @type {string[][]} */ columns) =>
      columns.reduce(
        (sum, members) =>
          sum +
          Math.max(
            0,
            ...members.map(
              (id) => /** @type {number} */ (cards.sizes.get(id)?.width ?? field.width),
            ),
          ),
        0,
      ) <= field.width;
    /** The figure one grouping of the view's rows draws, on the shared rows or off them, or null where it is refused. */
    const drawOnce = (
      /** @type {string[][]} */ rows,
      /** @type {boolean} */ aligned,
      /** @type {{ [id: string]: [string, string] } | null} */ forced = null,
      /** @type {Map<string, number> | null} */ held = null,
    ) => {
      if (!fitsWidth(rows)) {
        reached("cards");
        return null;
      }
      const placement = placedColumns(
        cards,
        rows,
        field,
        sizeOf,
        component,
        relations,
        null,
        null,
        aligned,
        held,
      );
      if (!placement) {
        reached("cards");
        return null;
      }
      // A wire that reaches its target in one turn is drawn so, and where a figure cannot place a label on the shorter
      // lines, it is drawn again with every wire free to turn twice: the label is what names the relation, and a figure
      // without it says nothing.
      // The wires' ports and lanes are then traded where that crosses fewer lines (`settleOrders`); where the traded
      // wires leave a label no room, the figure is drawn untraded before its wires are let turn twice.
      const draw = (
        /** @type {boolean} */ oneTurn,
        /** @type {boolean} */ settle,
        /** @type {{ [id: string]: [string, string] } | null} */ forced = null,
      ) =>
        wireColumns(
          cards,
          placement,
          relations,
          field,
          boundaryName,
          widestLabelOf(cards, relations),
          oneTurn,
          settle,
          forced,
        );
      /** @type {any} */
      let layout = null;
      for (const [oneTurn, settle] of [
        [true, true],
        [true, false],
        [false, true],
        [false, false],
      ]) {
        const next = draw(oneTurn, settle, forced);
        if (next) layout = next;
        if (next && !next.unplaced.length) break;
      }
      if (!layout) {
        reached("labels");
        return null;
      }
      const measured = measureFree(layout, field, (id) => !cards.outside(id));
      if (measured.fault) {
        reached(measured.fault);
        return null;
      }
      const drawn = drawFree(scene, view, cards, layout, field);
      if (drawn.fault) {
        reached(drawn.fault);
        return null;
      }
      return { cards, layout, measured, drawn, placement, sides: layout.sides ?? [] };
    };
    /**
     * Every figure this step has drawn, by what it is drawn from: its columns, whether it stands on the shared rows, the
     * rows held, and the pins that move a wire of it. The search asks for one figure many times, from many starts and
     * under every limit, and a held run asks for every figure again under its pins. A pin moves a wire only where the
     * figure drawn without it gave that wire another pair (`holdSides`, wire-columns/sides.mjs), so a figure whose
     * wires the pins leave alone is the one already drawn.
     * @type {Map<string, any>}
     */
    const drawings = new Map();
    /** The figure one grouping draws under a limit and a set of held pairs, drawn once however often it is asked for. */
    const drawnAt = (
      /** @type {string[][]} */ rows,
      /** @type {boolean} */ aligned,
      /** @type {number} */ limit,
      /** @type {{ [id: string]: [string, string] } | null} */ forced = null,
      /** @type {Map<string, number> | null} */ held = null,
    ) => {
      const place = JSON.stringify([rows, aligned, held && [...held].sort()]);
      const once = (/** @type {Array<[string, [string, string]]> | null} */ pins) => {
        const key = place + JSON.stringify(pins);
        if (!drawings.has(key))
          drawings.set(key, drawOnce(rows, aligned, pins && Object.fromEntries(pins), held));
        return drawings.get(key);
      };
      const plain = once(null);
      const pins = Object.entries(forced ?? {}).sort(([a], [b]) => (a < b ? -1 : 1));
      const taken = new Map(
        (plain?.sides ?? []).map((/** @type {any} */ entry) => [entry.id, entry]),
      );
      const moving = plain
        ? pins.filter(([id, [out, into]]) => {
            const entry = taken.get(id);
            return entry && (entry.pair[0] !== out || entry.pair[1] !== into);
          })
        : pins;
      const figure = moving.length ? once(moving) : plain;
      return figure && { ...figure, limit, forced };
    };
    /**
     * A grouping's crossings as a number, without drawing it: over each gap between two columns, a wire crosses another
     * where their ends stand in one order on the near side and the other order on the far side, so the count for the gap
     * is the number of inversions between the two orders, and the figure's is the sum over its gaps. Nothing of the
     * drawing enters it — no lanes, no rows, no glyphs — only the cards' places in their columns and which relations run
     * between them, which is why an order can be searched for by arithmetic alone.
     * @param {string[][]} rows
     * @param {Array<{ from: string, to: string }>} links
     */
    const crossingScore = (rows, links) => {
      const place = new Map();
      rows.forEach((members, column) =>
        members.forEach((id, index) => place.set(id, { column, index })),
      );
      const wires = links
        .map(({ from, to }) => [place.get(from), place.get(to)])
        .filter(([a, b]) => a && b && a.column !== b.column);
      let score = 0;
      const last = Math.max(0, rows.length - 2);
      for (let gap = 0; gap <= last; gap += 1) {
        const near = [];
        for (const [a, b] of wires) {
          const [left, right] = a.column < b.column ? [a, b] : [b, a];
          if (left.column > gap || right.column <= gap) continue;
          near.push([left.index, right.index]);
        }
        for (let i = 0; i < near.length; i += 1)
          for (let j = i + 1; j < near.length; j += 1)
            // Wires that share an end (a fan-out or a fan-in) leave or enter one card and do not cross.
            if ((near[i][0] - near[j][0]) * (near[i][1] - near[j][1]) < 0) score += 1;
      }
      return score;
    };
    /**
     * A grouping's figure sifted by that score: two cards of a column trade places, the crossings are counted again, and
     * the change is kept only where the count falls. A round takes every pair of every column; a round that finds nothing
     * moves nothing. The figure is drawn once, at the end, on the order the arithmetic settled on.
     * @param {string[][]} rows
     */
    const sifted = (rows) => {
      let order = rows;
      let best = crossingScore(order, relations);
      for (let round = 0; round < 3; round += 1) {
        let moved = false;
        for (let column = 0; column < order.length; column += 1)
          for (let one = 0; one < order[column].length; one += 1)
            for (let other = one + 1; other < order[column].length; other += 1) {
              const next = order.map((members) => [...members]);
              [next[column][one], next[column][other]] = [next[column][other], next[column][one]];
              const score = crossingScore(next, relations);
              if (score >= best) continue;
              best = score;
              order = next;
              moved = true;
            }
        if (!moved) break;
      }
      return { rows: order, score: best };
    };

    /**
     * A grouping's figure with every part offered every other column: a part that acts on many others may stand nearer
     * them, and a part that nothing joins may stand out of the way. A move is kept where the drawing costs less, and the
     * rounds stop when a round moves nothing. A grouping that cannot be drawn at all still stands one move from figures
     * that can: the cheapest of them is where its rounds start, so a figure is not lost because the grouping it is
     * reached from is refused. On `surfaces` the owner's own arrangement is such a figure: `mcp-server` moved out of
     * the refused column `cli`, `mcp-server`, `operation-catalog`.
     * @param {any} figure the grouping's figure, or null where it draws none
     * @param {string[][]} rows
     * @param {number} limit
     * @param {{ [id: string]: [string, string] } | null} forced
     */
    const moved = (figure, rows, limit, forced) => {
      const cost = (/** @type {any} */ one) =>
        one ? /** @type {number[]} */ (rank(one, declared, printed))[2] : Infinity;
      /** The columns with one part moved to the foot of another column; a column a move empties is dropped. */
      const after = (
        /** @type {string[][]} */ columns,
        /** @type {string} */ id,
        /** @type {number} */ from,
        /** @type {number} */ to,
      ) =>
        columns
          .map((members, index) =>
            index === from
              ? members.filter((member) => member !== id)
              : index === to
                ? [...members, id]
                : members,
          )
          .filter((members) => members.length);
      const drawnOf = (/** @type {string[][]} */ columns) =>
        drawnAt(columns, true, limit, forced) ?? drawnAt(columns, false, limit, forced);
      let best = figure;
      let order = rows;
      if (!best) {
        for (let from = 0; from < rows.length; from += 1)
          for (const id of rows[from])
            for (let to = 0; to < rows.length; to += 1) {
              if (to === from) continue;
              const next = after(rows, id, from, to);
              if (!fitsWidth(next)) continue;
              const drawn = drawnOf(next);
              if (!drawn || cost(drawn) >= cost(best)) continue;
              best = drawn;
              order = next;
            }
        if (!best) return null;
      }
      const tryMove = (
        /** @type {string} */ id,
        /** @type {number} */ from,
        /** @type {number} */ to,
      ) => {
        // A kept move may empty a column and shift the ones after it, so the round's places are read afresh.
        if (from >= order.length || to >= order.length || !order[from].includes(id)) return false;
        const next = after(order, id, from, to);
        if (!fitsWidth(next)) return false;
        const drawn = drawnOf(next);
        if (!drawn || cost(drawn) >= cost(best)) return false;
        best = drawn;
        order = next;
        return true;
      };
      for (let round = 0; round < 2; round += 1) {
        let changed = false;
        for (let from = 0; from < order.length; from += 1)
          for (const id of [...order[from]])
            for (let to = 0; to < order.length; to += 1)
              if (to !== from && tryMove(id, from, to)) changed = true;
        if (!changed) break;
      }
      return best;
    };

    /**
     * The candidates of one grouping: the figure as given, where it draws one, and the figure with parts moved between
     * columns. The ranking, not the search, decides which the sheet draws.
     * @param {string[][]} order
     * @param {number} limit
     * @param {{ [id: string]: [string, string] } | null} forced
     */
    const candidatesOf = (order, limit, forced) => {
      const figure = drawnAt(order, true, limit, forced) ?? drawnAt(order, false, limit, forced);
      return [...new Set([figure, moved(figure, order, limit, forced)])].filter(Boolean);
    };

    /** @returns {Generator<{ limit: number, layers: string[][] }>} the limits that split the view into two rows or more */
    const plansOf = function* () {
      for (const limit of COLUMNS.limits) {
        const layers = viewRows(view, limit)
          .map((row) => row.members.filter((id) => component.has(id)))
          .filter((members) => members.length > 0);
        if (layers.length >= 2) yield { limit, layers };
      }
    };
    /**
     * The orders one grouping is drawn in: the view's own, and the one the arithmetic sorts it to where different.
     * @param {string[][]} group
     * @returns {string[][][]}
     */
    const ordersOf = (group) => {
      const sorted = sifted(group).rows;
      return JSON.stringify(sorted) === JSON.stringify(group) ? [group] : [group, sorted];
    };
    // The limits' plans, each distinct set of rows once (a view that states its tiers gives the same rows under every
    // limit), read lazily: a limit's groupings are made only as a search reaches them, so a view whose widest columns
    // draw never builds the groupings of every narrower count.
    /** @type {Array<{ limit: number, layers: string[][], counts: string[][][][], generator: Generator<string[][][], void, void>, done: boolean }>} */
    const plans = [];
    for (const { limit, layers } of plansOf())
      if (!plans.some((plan) => JSON.stringify(plan.layers) === JSON.stringify(layers)))
        plans.push({ limit, layers, counts: [], generator: groupings(layers), done: false });
    /**
     * The `at`-th column count's groupings, in the view's order, or null once the limit has no narrower count. The
     * arithmetic's order (`ordersOf`) is read only for a grouping that draws: a view of many rows tries tens of
     * thousands of groupings that do not fit the field, and sifting each one would cost more than drawing it.
     */
    const countAt = (/** @type {(typeof plans)[number]} */ plan, /** @type {number} */ at) => {
      while (plan.counts.length <= at && !plan.done) {
        const next = plan.generator.next();
        if (next.done) plan.done = true;
        else plan.counts.push(next.value);
      }
      return plan.counts[at] ?? null;
    };
    /** Whether a grouping draws in the view's own order, before its arithmetic order is read. */
    const drawsAsGiven = (/** @type {string[][]} */ group, /** @type {number} */ limit) =>
      Boolean(
        drawnAt(group, true, limit) ??
        drawnAt(group, false, limit) ??
        moved(null, group, limit, null),
      );
    if (probe) {
      // The sheet's scale asks only which step draws a figure (`columnsStepOf`): the first figure answers, read from
      // the same limits, groupings and orders in the same order as the search below, and nothing is searched. It is
      // read lazily, so a scale that draws stops at its first figure instead of preparing every grouping.
      const stepDraws = () => {
        for (const plan of plans) {
          for (let at = 0; ; at += 1) {
            const count = countAt(plan, at);
            if (!count) break;
            if (
              count
                .slice(0, COLUMNS.search.groupings)
                .some(
                  (group) =>
                    drawsAsGiven(group, plan.limit) ||
                    ordersOf(group).some(
                      (order) =>
                        drawnAt(order, true, plan.limit) ??
                        drawnAt(order, false, plan.limit) ??
                        moved(null, order, plan.limit, null),
                    ),
                )
            )
              return true;
          }
        }
        return false;
      };
      if (stepDraws()) return { figures: [], step: index };
      continue;
    }
    // The columns of each limit, grouped once: the arithmetic order of a column does not depend on the sides the wires
    // take, so every run of the search below starts from the same orders. Each grouping is drawn in the view's own
    // order and in the order the arithmetic sorts it to: the count of inversions is only a cheap guess at the ink, and
    // the wires' own measure decides between the two (`rank`), so an order the guess dislikes but the router draws
    // cleanly is never lost.
    // Each row of the view may be a column, and two rows next to each other may share one, the later row's cards
    // under the earlier's (`groupings`), a relation between them running upright inside the column. The most columns
    // that draw a figure are drawn, and every grouping one column narrower: a figure whose cards stand right only where
    // a lone card is stacked over the next row's is one move from the grouping that stacks them, and no single move
    // reaches it from the figure that gives every row its own column. The ranking decides between the two counts.
    /**
     * The step's candidates under one set of held side pairs. The cards stand on the sheet's shared rows where the
     * wires can be drawn so (`onRows`), and keep their threads' own places where they cannot. A layout reached from
     * two groupings is kept once.
     * @param {{ [id: string]: [string, string] } | null} [forced]
     */
    const search = (forced = null) => {
      /** @type {any[]} */
      const found = [];
      const seen = new Set();
      const add = (/** @type {any} */ one) => {
        if (!one || seen.has(one.layout)) return;
        seen.add(one.layout);
        found.push(one);
      };
      for (const plan of plans) {
        let drew = false;
        for (let at = 0; ; at += 1) {
          const count = countAt(plan, at);
          if (!count) break;
          const before = found.length;
          for (const group of count.slice(0, COLUMNS.search.groupings)) {
            // A grouping that does not draw in the view's order does not draw in its arithmetic order either: the
            // cards keep their columns and their widths, so the sift is read only once the grouping draws.
            if (!(
              drawnAt(group, true, plan.limit, forced) ??
              drawnAt(group, false, plan.limit, forced) ??
              moved(null, group, plan.limit, forced)
            ))
              continue;
            for (const order of ordersOf(group))
              for (const one of candidatesOf(order, plan.limit, forced)) add(one);
          }
          if (drew) break;
          drew = found.length > before;
        }
      }
      return found;
    };
    /** The cheapest of a run's candidates by the house's rank. */
    const championOf = (/** @type {any[]} */ list) => {
      let at = 0;
      for (let index = 1; index < list.length; index += 1)
        if (
          compareRanks(rank(list[index], declared, printed), rank(list[at], declared, printed)) < 0
        )
          at = index;
      return list[at];
    };
    // A side pair is priced inside `wireColumns` before any lane stands, by the turns its route needs, and the
    // placement that costs least depends on that price: a pair priced only by its turns can hide the cheaper
    // placement. The search is therefore run again with one wire's side pair held — the pairs its own figure priced —
    // and the cheapest figure among the runs is kept, so that a side is held for the lines it clears and not only for
    // the turns it saves. The whole search is run again, not the groupings of the cheapest figures alone: on `proof`
    // and `lanes` the figure a held pair wins with comes from a grouping that ranked below the cheapest thirty-two.
    // The rounds stop when no held pair draws a cheaper figure, and the runs are bounded by the house's budget
    // (`COLUMNS.search`).
    /** The cheapest figure a step's search draws with one wire's side pair held per round. */
    const heldSearch = (/** @type {any} */ start) => {
      let best = start;
      /** @type {{ [id: string]: [string, string] }} */
      let forced = {};
      let made = 0;
      for (
        let round = 0;
        round < COLUMNS.search.rounds && made < COLUMNS.search.trials;
        round += 1
      ) {
        /** @type {any} */
        let move = null;
        // A pair is held for the lines it clears, so only a wire that crosses another, or that a route defect names, is
        // tried: a figure with neither has nothing for a held pair to clear, and its search is not run again.
        const troubled = new Set(
          [
            ...best.measured.crossed,
            ...best.measured.routeDefects.flatMap((/** @type {any} */ defect) =>
              defect.relations.split(" "),
            ),
          ].flatMap((/** @type {string} */ owner) => owner.split(",")),
        );
        for (const entry of best.sides) {
          if (!troubled.has(entry.id)) continue;
          const { picks, chosen } = entry;
          const now = forced[entry.id] ?? [picks[chosen].out, picks[chosen].in];
          for (const pick of picks) {
            if (pick.out === now[0] && pick.in === now[1]) continue;
            if (made >= COLUMNS.search.trials) break;
            made += 1;
            const next = { ...forced, [entry.id]: [pick.out, pick.in] };
            const found = search(next);
            const got = found.length ? championOf(found) : null;
            if (!got) continue;
            const target = move ? move.got : best;
            if (compareRanks(rank(got, declared, printed), rank(target, declared, printed)) < 0)
              move = { forced: next, got };
          }
        }
        if (!move) break;
        best = move.got;
        forced = move.forced;
      }
      return best;
    };
    // A column with fewer cards than the sheet has rows may stand them on any of its rows. The threads give each card
    // its first row; the sheet's balance is then a matter of cost like every other: each card is slid to every other row
    // of its column, the cards under or over it giving way, and a slide is kept where the figure it draws is cheaper.
    // Only the step's cheapest few are settled (`COLUMNS.search.few`), so the search above is not widened.
    /** The figure with its cards slid along the free rows of their columns wherever that draws a cheaper sheet. */
    const settled = (/** @type {any} */ start) => {
      if (!start.placement.grid) return start;
      let best = start;
      const order = start.placement.columns.map((/** @type {any} */ column) =>
        column.members.map((/** @type {any} */ member) => member.id),
      );
      const { count } = start.placement.grid;
      /** @type {Map<string, number>} */
      let held = new Map();
      for (let pass = 0; pass < count; pass += 1) {
        let changed = false;
        for (const column of order) {
          const ids = column.filter((/** @type {string} */ id) =>
            best.placement.grid.rowOf.has(id),
          );
          if (ids.length === count) continue;
          for (const id of ids)
            for (let row = 0; row < count; row += 1) {
              const { rowOf } = best.placement.grid;
              if (row === rowOf.get(id)) continue;
              // Every card of the column is held where it stands, and the one slid to its new row: the cards it
              // meets give way in their order (`onRows`), so a slide never changes which card stands above which.
              const next = new Map([
                ...held,
                ...ids.map((/** @type {string} */ other) => [other, rowOf.get(other)]),
                [id, row],
              ]);
              const drawn = drawnAt(order, true, start.limit, start.forced, next);
              if (!drawn) continue;
              if (compareRanks(rank(drawn, declared, printed), rank(best, declared, printed)) >= 0)
                continue;
              best = drawn;
              held = next;
              changed = true;
            }
        }
        if (!changed) break;
      }
      return best;
    };
    figures.push(...search());
    const byRank = (/** @type {any} */ a, /** @type {any} */ b) =>
      compareRanks(rank(a, declared, printed), rank(b, declared, printed));
    const few = () => [...figures].sort(byRank).slice(0, COLUMNS.search.few);
    const first = few()[0] ?? null;
    if (first) {
      const best = heldSearch(first);
      if (best !== first) figures[figures.indexOf(first)] = best;
      // The rows are settled last, and for more than the one cheapest figure: a figure whose only fault is a card a
      // row from where its wires run clear is cheaper settled than the cheapest is unsettled.
      for (const figure of few()) figures[figures.indexOf(figure)] = settled(figure);
    }
  }
  if (!figures.length) return { figures: [], fault: furthest < 0 ? "parts" : FAULTS[furthest] };
  figures.sort((a, b) => compareRanks(rank(a, declared, printed), rank(b, declared, printed)));
  return {
    figures: figures.map(({ cards, limit, layout, measured, drawn }) => ({
      one: {
        step: cards.index,
        limit,
        flat: false,
        details: cards.details,
        layout: {
          measures: {
            crossings: measured.crossings,
            routes: measured.routes,
            routeDefects: measured.routeDefects,
            bends: measured.bends,
          },
          // The cards, wires, labels and boundary as drawn, in the field's px, for what reads the figure as a sheet.
          wiring: layout,
        },
        figure: drawn.figure,
      },
      columns: true,
      balance: drawn.balance,
      width: field.width,
      height: field.height,
    })),
    fault: null,
  };
}

/**
 * The type step a view is drawn at in columns in a box, or the furthest fault its steps came to: what the sheet's
 * scale is chosen by (`plateScaleOf`, plates/compositions.mjs). It is the step `columnsOf` draws its figures at,
 * found without the search that chooses among them.
 * @param {Parameters<typeof columnsOf>[0]} scene
 * @param {Parameters<typeof columnsOf>[1]} view
 * @param {Parameters<typeof columnsOf>[2]} field
 * @returns {{ step?: number, fault?: string | null }}
 */
export const columnsStepOf = (scene, view, field) => columnsOf(scene, view, field, true);
