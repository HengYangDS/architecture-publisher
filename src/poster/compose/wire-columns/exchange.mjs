import { HOUSE } from "../../../house.mjs";
import { ROUTE, turnsBack } from "../../../layout/measure.mjs";

/**
 * The ports of each card side and the lanes of each gap, exchanged between the wires that share them wherever the
 * exchange leaves the sheet cheaper. Every wire is drawn first; then two wires that leave or enter one side trade their
 * ports, two that turn upright in one gap trade their lanes, and two that run across in one band between the rows of
 * cards trade their tracks, if the drawing's cost falls — counted by
 * arithmetic on the drawn stretches, in the house's weights: each crossing, and each fault a reader cannot undo (two
 * runs closer than a wire's room, a run along a card's edge, a run that turns back on itself). An exchange keeps
 * every stretch's span and moves only its height or its x, and one that would carry a stretch onto a card, or leave a
 * card other than square to its side, is not made. The rounds stop when a round exchanges nothing. Two wires that cross
 * each other where one exchange alone leaves them crossing trade two of the places they share at once: the order of
 * two ports and the order of the tracks behind them are one choice, and neither half of it pays alone. Last, a wire
 * that steps aside between two runs that lie along one direction is drawn straight where its port may stand level
 * with the run it steps to (`straighten`).
 * @param {Array<{ relations: Array<{ from: string, to: string }>, points: number[][] }>} paths
 * @param {Map<string, { x: number, y: number, width: number, height: number }>} boxes
 * @param {Array<{ left: number, right: number }>} gaps
 * @param {number} apart a wire's room: two parallel runs nearer than it read as one
 */
export function settleOrders(paths, boxes, gaps, apart) {
  const near = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) < 0.5;
  const upright = (/** @type {number[][]} */ [p, q]) => near(p[0], q[0]);
  const stretchesOf = (/** @type {number[][]} */ points) =>
    points.slice(1).map((point, at) => [points[at], point]);
  const crosses = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) => {
    if (upright(s) === upright(t)) return false;
    const [v, h] = upright(s) ? [s, t] : [t, s];
    const [x, y] = [v[0][0], h[0][1]];
    return (
      y > Math.min(v[0][1], v[1][1]) + 0.5 &&
      y < Math.max(v[0][1], v[1][1]) - 0.5 &&
      x > Math.min(h[0][0], h[1][0]) + 0.5 &&
      x < Math.max(h[0][0], h[1][0]) - 0.5
    );
  };
  /** The span two parallel stretches share along their run, and how far apart they stand across it. */
  const beside = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) => {
    const fixed = upright(s) ? 0 : 1;
    const along = 1 - fixed;
    const low = Math.max(Math.min(s[0][along], s[1][along]), Math.min(t[0][along], t[1][along]));
    const high = Math.min(Math.max(s[0][along], s[1][along]), Math.max(t[0][along], t[1][along]));
    return { shared: high - low, apart: Math.abs(s[0][fixed] - t[0][fixed]) };
  };
  /** Whether an end of `s` stands on `t` short of `t`'s own ends: a wire that stops on another reads as joined to it. */
  const meetsAt = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) =>
    s.some((end) =>
      upright(t)
        ? near(end[0], t[0][0]) &&
          end[1] > Math.min(t[0][1], t[1][1]) - 0.5 &&
          end[1] < Math.max(t[0][1], t[1][1]) + 0.5
        : near(end[1], t[0][1]) &&
          end[0] > Math.min(t[0][0], t[1][0]) - 0.5 &&
          end[0] < Math.max(t[0][0], t[1][0]) + 0.5,
    );
  const cards = [...boxes.values()];
  const onCard = (/** @type {number[][]} */ [p, q]) =>
    cards.some(
      (box) =>
        Math.max(p[0], q[0]) > box.x + 0.5 &&
        Math.min(p[0], q[0]) < box.x + box.width - 0.5 &&
        Math.max(p[1], q[1]) > box.y + 0.5 &&
        Math.min(p[1], q[1]) < box.y + box.height - 0.5,
    );
  const alongCard = (/** @type {number[][]} */ s) =>
    cards.some((box) => {
      const edges = upright(s)
        ? [
            [
              [box.x, box.y],
              [box.x, box.y + box.height],
            ],
            [
              [box.x + box.width, box.y],
              [box.x + box.width, box.y + box.height],
            ],
          ]
        : [
            [
              [box.x, box.y],
              [box.x + box.width, box.y],
            ],
            [
              [box.x, box.y + box.height],
              [box.x + box.width, box.y + box.height],
            ],
          ];
      return edges.some((edge) => {
        const { shared, apart: off } = beside(s, edge);
        return shared > ROUTE.outline && off < ROUTE.outline;
      });
    });
  /** The side of `box` a point stands on, or null. */
  const sideOf = (box, /** @type {number[]} */ [x, y]) => {
    const inY = y > box.y - 0.5 && y < box.y + box.height + 0.5;
    const inX = x > box.x - 0.5 && x < box.x + box.width + 0.5;
    if (near(x, box.x) && inY) return "left";
    if (near(x, box.x + box.width) && inY) return "right";
    if (near(y, box.y) && inX) return "top";
    if (near(y, box.y + box.height) && inX) return "bottom";
    return null;
  };
  /** Whether the stretch from `at`, standing on `side`, to `next` leaves the side square and outward. */
  const leaves = (
    /** @type {string} */ side,
    /** @type {number[]} */ at,
    /** @type {number[]} */ next,
  ) =>
    side === "right"
      ? next[0] > at[0] + 0.5 && near(next[1], at[1])
      : side === "left"
        ? next[0] < at[0] - 0.5 && near(next[1], at[1])
        : side === "bottom"
          ? next[1] > at[1] + 0.5 && near(next[0], at[0])
          : next[1] < at[1] - 0.5 && near(next[0], at[0]);
  const ends = paths.map(({ relations, points }) => {
    const [from, to] = [boxes.get(relations[0].from), boxes.get(relations[0].to)];
    return {
      from: relations[0].from,
      to: relations[0].to,
      out: from ? sideOf(from, points[0]) : null,
      in: to ? sideOf(to, points[points.length - 1]) : null,
    };
  });
  const square = (/** @type {number} */ index) => {
    const { points } = paths[index];
    const { out, in: into } = ends[index];
    return (
      (!out || leaves(out, points[0], points[1])) &&
      (!into || leaves(into, points[points.length - 1], points[points.length - 2]))
    );
  };
  /** Each wire's stretches that have a length, kept so that pricing an exchange reads them without making them again. */
  const kept = paths.map(() => /** @type {number[][][]} */ ([]));
  const keep = (/** @type {number} */ index) => {
    kept[index] = stretchesOf(paths[index].points).filter(
      ([p, q]) => !near(p[0], q[0]) || !near(p[1], q[1]),
    );
  };
  paths.forEach((_, index) => keep(index));
  /** What two stretches of different wires are to each other: a crossing, a fault a reader cannot undo, or neither. */
  const meeting = (/** @type {number[][]} */ s, /** @type {number[][]} */ t) => {
    if (crosses(s, t)) return "crossing";
    if (upright(s) !== upright(t)) return meetsAt(s, t) || meetsAt(t, s) ? "fault" : null;
    const { shared, apart: off } = beside(s, t);
    // Two runs on one line that overlap, or end within a join of each other, read as one wire; two beside each
    // other nearer than a wire's room read as one line.
    return (off < 0.5 ? shared > -ROUTE.join : shared > 0.5 && off < apart - 0.5) ? "fault" : null;
  };
  /** The drawing's cost in the house's weights: crossings, and the faults a reader cannot undo; where `touched` names
   *  wires, only what those wires take part in, which is all an exchange between them can change. Each pair of
   *  stretches is met once: from the wire that counts, and of two that count from the later one. */
  const cost = (/** @type {number[] | null} */ touched = null) => {
    const counted = touched ?? paths.map((_, index) => index);
    let crossings = 0;
    let faults = 0;
    for (const index of counted) {
      for (const s of kept[index]) {
        for (let other = 0; other < kept.length; other += 1) {
          if (other === index || (other < index && counted.includes(other))) continue;
          for (const t of kept[other]) {
            const met = meeting(s, t);
            if (met === "crossing") crossings += 1;
            else if (met === "fault") faults += 1;
          }
        }
        if (alongCard(s)) faults += 1;
      }
      if (turnsBack(paths[index].points)) faults += 1;
    }
    return crossings * HOUSE.rank.crossing + faults * HOUSE.rank.route;
  };
  const legal = (/** @type {number[]} */ touched) =>
    touched.every(
      (index) => square(index) && stretchesOf(paths[index].points).every((s) => !onCard(s)),
    );
  /**
   * The places two wires may trade: the ports of one card side, where a port is the end of a wire with the stretch that
   * leaves it; the lanes of one gap, where a lane is an inner upright stretch; and the tracks of one band between the
   * rows of cards, where a track is an inner stretch across.
   * @type {Array<{ kind: "port" | "lane" | "track", group: string, index: number, at: number }>}
   */
  const places = [];
  /** The rows the cards stand in, top to bottom, as the spans of height they cover. */
  const rowSpans = cards
    .map((box) => [box.y, box.y + box.height])
    .sort((a, b) => a[0] - b[0])
    .reduce((merged, [top, bottom]) => {
      const last = merged.at(-1);
      if (last && top < last[1] + 0.5) last[1] = Math.max(last[1], bottom);
      else merged.push([top, bottom]);
      return merged;
    }, /** @type {number[][]} */ ([]));
  /** The band a height lies in: how many rows of cards stand wholly above it. */
  const bandAt = (/** @type {number} */ y) =>
    rowSpans.filter(([, bottom]) => bottom < y + 0.5).length;
  paths.forEach(({ points }, index) => {
    const { from, to, out, in: into } = ends[index];
    if (points.length >= 3) {
      if (out) places.push({ kind: "port", group: `${from}|${out}`, index, at: 0 });
      if (into) places.push({ kind: "port", group: `${to}|${into}`, index, at: points.length - 1 });
    }
    for (let at = 1; at + 2 < points.length; at += 1) {
      const stretch = [points[at], points[at + 1]];
      if (!upright(stretch)) {
        places.push({ kind: "track", group: `band|${bandAt(points[at][1])}`, index, at });
        continue;
      }
      const gap = gaps.findIndex(
        ({ left, right }) => points[at][0] > left - 0.5 && points[at][0] < right + 0.5,
      );
      if (gap >= 0) places.push({ kind: "lane", group: `gap|${gap}`, index, at });
    }
  });
  // A port on a left or right side and a track move in height, with the turns their stretches make; a port on a top
  // or a foot, and a lane, move across.
  const axisOf = (/** @type {{ kind: string, group: string }} */ place) => {
    if (place.kind !== "port") return place.kind === "track" ? 1 : 0;
    const side = place.group.split("|").pop();
    return side === "left" || side === "right" ? 1 : 0;
  };
  /** Moves one place of a wire to `value`: a port along its side, a lane across its gap, a track across its band. */
  const put = (
    /** @type {{ kind: string, group: string, index: number, at: number }} */ place,
    value,
  ) => {
    const { points } = paths[place.index];
    const axis = axisOf(place);
    const pair =
      place.kind !== "port"
        ? [place.at, place.at + 1]
        : place.at === 0
          ? [0, 1]
          : [points.length - 1, points.length - 2];
    for (const at of pair) points[at] = axis ? [points[at][0], value] : [value, points[at][1]];
  };
  const valueOf = (
    /** @type {{ kind: string, group: string, index: number, at: number }} */ place,
  ) => {
    return paths[place.index].points[place.at][axisOf(place)];
  };
  /** Two wires trade one place each: the port, the lane or the track of one takes the other's. */
  const trade = (/** @type {any} */ one, /** @type {any} */ other) => {
    const [a, b] = [valueOf(one), valueOf(other)];
    put(one, b);
    put(other, a);
  };
  /** How many times two wires cross each other. */
  const crossingsBetween = (/** @type {number} */ one, /** @type {number} */ other) =>
    kept[one].reduce((sum, s) => sum + kept[other].filter((t) => crosses(s, t)).length, 0);
  for (let round = 0; round < 6; round += 1) {
    let traded = false;
    for (let i = 0; i < places.length; i += 1)
      for (let j = i + 1; j < places.length; j += 1) {
        const [one, other] = [places[i], places[j]];
        if (one.group !== other.group || one.index === other.index) continue;
        const touched = [one.index, other.index];
        const saved = touched.map((index) => paths[index].points.map((point) => [...point]));
        const before = cost(touched);
        const between = crossingsBetween(one.index, other.index);
        const priced = () => {
          touched.forEach(keep);
          return legal(touched) ? cost(touched) : Infinity;
        };
        trade(one, other);
        let cleared = priced() < before - 1e-9;
        // Two wires that cross each other may need two exchanges at once: each other place they share is traded with
        // this one, and the first pair that leaves the drawing cheaper is kept.
        cleared =
          between &&
          !cleared &&
          places.some((place, k) => {
            if (k === i || place.index !== one.index) return false;
            return places.some((mate, l) => {
              if (l === j || mate.index !== other.index || mate.group !== place.group) return false;
              trade(place, mate);
              const cheaper = priced() < before - 1e-9;
              if (!cheaper) trade(place, mate);
              return cheaper;
            });
          })
            ? true
            : cleared;
        if (cleared) {
          traded = true;
        } else {
          // Put back in place: the labels read the same arrays the paths hold.
          paths[one.index].points.splice(0, Infinity, ...saved[0]);
          paths[other.index].points.splice(0, Infinity, ...saved[1]);
          touched.forEach(keep);
        }
      }
    if (!traded) break;
  }
  /** How many wires each side of a card carries. */
  const carried = new Map();
  for (const { from, to, out, in: into } of ends)
    for (const key of [`${from}|${out}`, `${to}|${into}`])
      carried.set(key, (carried.get(key) ?? 0) + 1);
  /**
   * A wire that steps aside between two runs along one direction, drawn straight: the port at one of its ends is stood
   * level with the run the step leads to, and the step's two turns are gone. The port stays on its own side, a wire's
   * room off the side's corners, and the move is kept only where the drawing costs no more for it, so a port never
   * comes nearer its neighbour than a wire's room. The end on the side that carries fewer wires is tried first: the
   * side that shares its length among more wires keeps its even share. A trunk's branch keeps its trunk.
   */
  const straighten = (/** @type {number} */ index) => {
    const { points, branch } = /** @type {any} */ (paths[index]);
    if (branch || points.length < 4) return false;
    const { from, to, out, in: into } = ends[index];
    const tries = [
      { start: true, side: out, box: boxes.get(from), load: carried.get(`${from}|${out}`) },
      { start: false, side: into, box: boxes.get(to), load: carried.get(`${to}|${into}`) },
    ]
      .filter(({ side, box }) => side && box)
      .sort((one, other) => one.load - other.load);
    for (const { start, side, box } of tries) {
      if (!box) continue;
      const [port, turn, back, far] = start ? points : [...points].reverse();
      // The axis a port moves along its side: its height on a left or a right, its place across on a top or a foot.
      const axis = side === "left" || side === "right" ? 1 : 0;
      // The step stands square to the port's stretch, and the run after it lies along that stretch.
      if (!near(turn[1 - axis], back[1 - axis]) || !near(back[axis], far[axis])) continue;
      const level = back[axis];
      const low = axis ? box.y : box.x;
      const high = low + (axis ? box.height : box.width);
      if (level < low + ROUTE.parallel - 0.5 || level > high - ROUTE.parallel + 0.5) continue;
      const saved = points.map((/** @type {number[]} */ point) => [...point]);
      const before = cost([index]);
      const moved = axis ? [port[0], level] : [level, port[1]];
      if (start) points.splice(0, 3, moved);
      else points.splice(points.length - 3, 3, moved);
      keep(index);
      if (legal([index]) && cost([index]) < before + 1e-9) return true;
      points.splice(0, Infinity, ...saved);
      keep(index);
    }
    return false;
  };
  for (let index = 0; index < paths.length; index += 1) while (straighten(index));
}
