/**
 * The track each wire's run across takes (wire-columns.mjs): the longest runs first, each at the height nearest the
 * one it wants that is clear of the cards it passes and of the tracks already held.
 */
import { ROUTE } from "../../../layout/measure.mjs";

/**
 * Assigns every wire its track once, from the heights of its cards, and returns the assignment so that it is made
 * again once the ports are known.
 * @param {any} sheet
 */
export const rowsOf = ({
  PAD,
  SEP,
  boxes,
  cardsBottom,
  cardsTop,
  clearBands,
  field,
  labelOf,
  midOf,
  plans,
  sidesOf,
  trackFor,
  widest,
}) => {
  // ---------------------------------------------------------------- the tracks of every wire
  // Each wire takes one track: its run across. A branch of a trunk takes its track over the stretch from its trunk to
  // its other end, so two branches never share a track where they meet.
  // The longest runs take their tracks first: a run across many columns must find a height clear of every card of
  // those columns, while a short run has the whole field open, so the long one is given the pick and the short one
  // takes what is left — a drafting sheet lays its long datums before the local ones.
  // A wire leaves its relation's `from` and enters its `to`; the column order only decides which sides it uses.
  const spanOf = (/** @type {any} */ plan) => {
    const { forward, a: source, b: target } = plan;
    const exitX = plan.outTrunk ? plan.outTrunk.x : forward ? source.x + source.width : source.x;
    // The run across stops at the side the wire enters by: the face of the target's column where it enters across, and
    // the column's far width where it enters a top or a foot — the port stands inside that column, and the run reaches
    // it. A run that stops at the face need not clear the cards standing behind it in that column.
    const into = plan.inTrunk ? "left" : (plan.entrySide ?? (forward ? "left" : "right"));
    const entryX = plan.inTrunk
      ? plan.inTrunk.x
      : into === "left"
        ? target.x
        : into === "right"
          ? target.x + target.width
          : forward
            ? target.x + target.width
            : target.x;
    return [Math.min(exitX, entryX), Math.max(exitX, entryX)];
  };
  const bySpan = [...plans]
    .filter((one) => !one.same)
    .sort((one, other) => {
      const a = spanOf(one);
      const b = spanOf(other);
      return b[1] - b[0] - (a[1] - a[0]);
    });
  /**
   * Give every wire its track. `portsOf`, once the ports stand, answers the heights at which a wire leaves its source
   * and enters its target: a wire takes one of them where it is clear, so that it runs straight out of its port and
   * turns at most once. Before the ports stand, a wire's track only orders the ports of each edge.
   * @param {((plan: any) => number[]) | null} portsOf
   */
  const assignRows = (portsOf) => {
    for (const plan of bySpan) {
      const { relation } = plan;
      const ignore = new Set([relation.from, relation.to]);
      const span = spanOf(plan);
      // Every run across the sheet takes a track that lies in a stretch of height clear of the cards it passes: a wire
      // through a card is no figure. The longest runs take their tracks first, so a run across many columns — which
      // must find one stretch clear of every card of those columns — is given the pick, and a short run takes what is
      // left: a drafting sheet lays its long datums before the local ones.
      // A wire runs across at the height of its own port where it can: it leaves the card straight and turns once, at
      // the far end, where a wire that first steps to its target's middle turns at both ends and, turning, crosses the
      // wires whose ports stand between its own height and that middle. The ports stand before this pass runs again,
      // so the first of them is the wire's own height.
      const own = portsOf ? portsOf(plan)[0] : undefined;
      const want = own ?? (plan.inTrunk ? midOf(relation.from) : midOf(relation.to));
      // A wire whose row lies beyond one of its cards leaves that card's top or foot, up or down within the card's own
      // column: a card stacked over or under it there shuts that way, and the wire would have to climb in a gap and
      // cross its siblings instead. So the row stands between the wire's card and its nearest stacked neighbour, a join
      // clear of the neighbour's edge — the same room `route_turn_by_card` reads a turn as the card's own by. Where the
      // stretch between the two holds no clear band, the way is shut, the wire climbs in a gap, and the row is free.
      const window = (/** @type {any} */ box, /** @type {number} */ at) => {
        const stacks = [...boxes.values()].filter(
          (one) =>
            one !== box && one.x + one.width > box.x + 0.5 && one.x < box.x + box.width - 0.5,
        );
        if (at < box.y) {
          const low = Math.max(
            -Infinity,
            ...stacks
              .filter((one) => one.y + one.height <= box.y + 0.5)
              .map((one) => one.y + one.height + ROUTE.join + 1),
          );
          return /** @type {[number, number]} */ ([low, box.y]);
        }
        if (at > box.y + box.height) {
          const high = Math.min(
            Infinity,
            ...stacks
              .filter((one) => one.y >= box.y + box.height - 0.5)
              .map((one) => one.y - ROUTE.join - 1),
          );
          return /** @type {[number, number]} */ ([box.y + box.height, high]);
        }
        return /** @type {[number, number]} */ ([-Infinity, Infinity]);
      };
      const [wlo, whi] = [plan.a, plan.b]
        .map((box) => window(box, want))
        .reduce((one, other) => [Math.max(one[0], other[0]), Math.min(one[1], other[1])]);
      // A wire runs straight where it can: at a height in a clear band that both its ends' sides reach, so that it
      // leaves and enters at its row; else in a band its target's side reaches, turning once by its source; else one
      // its source's side reaches; else the clear band nearest its target, turning by each end. A trunk's branch meets
      // its trunk at its row, so that end reaches any height. Within each kind, the band nearest the wire's want first.
      let clear = clearBands(span[0], span[1], ignore);
      if (wlo < whi - 0.5) {
        const cut = clear
          .map(
            (band) =>
              /** @type {[number, number]} */ ([Math.max(band[0], wlo), Math.min(band[1], whi)]),
          )
          .filter(([low, high]) => high - low > 0.5);
        if (cut.length) clear = cut;
      }
      const nearest = (/** @type {[number, number]} */ band) =>
        want < band[0] ? band[0] - want : want > band[1] ? want - band[1] : 0;
      const bands = [...(clear.length ? clear : [[cardsTop + SEP, cardsBottom - SEP]])].sort(
        (one, other) => nearest(/** @type {any} */ (one)) - nearest(/** @type {any} */ (other)),
      );
      const portRange = (/** @type {any} */ box) =>
        /** @type {[number, number]} */ ([box.y + PAD, box.y + box.height - PAD]);
      const within = (/** @type {[number, number][]} */ ...sets) =>
        /** @type {[number, number]} */ ([
          Math.max(...sets.map((one) => one[0])),
          Math.min(...sets.map((one) => one[1])),
        ]);
      const field_ = /** @type {[number, number]} */ ([0, field.height]);
      const source = plan.outTrunk ? field_ : portRange(plan.a);
      const target = plan.inTrunk ? field_ : portRange(plan.b);
      const exact = portsOf ? portsOf(plan) : [];
      plan.row = trackFor(
        want,
        span[0],
        span[1],
        [
          ...exact.flatMap((y) => bands.map((band) => within(/** @type {any} */ (band), [y, y]))),
          ...bands.map((band) => within(/** @type {any} */ (band), source, target)),
          ...bands.map((band) => within(/** @type {any} */ (band), target)),
          ...bands.map((band) => within(/** @type {any} */ (band), source)),
          .../** @type {any} */ (bands),
        ],
        relation.id,
        // A label set along its wire keeps half its height from the tracks beside it, all the run's length. A sheet's
        // ring stands at one point of its run, which its placement finds clear of the other wires (`placeLabel`), so a
        // ringed track keeps only a wire's room: reserving the ring's height along the whole run would push a wire off
        // its own port's height and make it step.
        relation.label && !labelOf(relation, widest).ring
          ? labelOf(relation, widest).height / 2
          : 0,
        sidesOf(plan),
      );
    }
  };
  assignRows(null);
  return assignRows;
};
