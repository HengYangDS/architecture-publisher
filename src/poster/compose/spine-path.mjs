import { presentation } from "../../kinds.mjs";
import { compareRanks, drawnRelations, tiesOf } from "./free.mjs";

/**
 * A view's main path, the line a spine (`spine.mjs`) is drawn along, read from the view's parts and relations and its
 * model's kinds alone, so that it is the same in every language.
 */

/**
 * The most partial paths the walk for the main path reads, so that a dense view is read in bounded time. On the six
 * works and the tests' fixture models no view needs more than 89. A view with more, which only a dense graph has (nine
 * parts each sending to all the others have about a million), is read only so far, in the order of its parts' ids: it
 * may then be given a shorter path than one left unread.
 */
const VISITS = 200_000;

/**
 * The branches of a path: each part off it that relates to a station, anchored at the station it relates to most, the
 * first on the path of two alike, with the stations it relates to in the path's order; and the parts off it that
 * relate to no station.
 * @param {string[]} path
 * @param {string[]} ids
 * @param {Map<string, Map<string, number>>} ties `tiesOf` the view
 */
export function branchesOn(path, ids, ties) {
  const at = new Map(path.map((id, index) => [id, index]));
  const place = (/** @type {string} */ id) => /** @type {number} */ (at.get(id));
  /** @type {Map<string, { anchor: string, stations: string[] }>} */
  const branches = new Map();
  /** @type {string[]} */
  const orphans = [];
  for (const id of ids) {
    if (at.has(id)) continue;
    const near = /** @type {Map<string, number>} */ (ties.get(id));
    const count = (/** @type {string} */ station) => near.get(station) ?? 0;
    const stations = [...near.keys()]
      .filter((other) => at.has(other))
      .sort((a, b) => place(a) - place(b));
    if (!stations.length) {
      orphans.push(id);
      continue;
    }
    const anchor = stations.reduce((best, station) =>
      count(station) > count(best) ? station : best,
    );
    branches.set(id, { anchor, stations });
  }
  return { branches, orphans };
}

/**
 * A view's main path: of the directed paths through the view's relations whose inner stations lie inside the repository
 * (a part outside may start or end it), the one that leaves no part related to no station, which a spine has a place
 * for only in a row of its own, then has the most stations, the most relations joining neighbouring stations, the
 * fewest parts that relate to no station, and its parts' ids in order. The walk takes its starts and each station's
 * next in the order of their ids, so that a work's languages, which share ids but not always the order of their parts,
 * read one path. Each other part related to a station is a branch (`branchesOn`). Null for a view whose relations make
 * no path of two parts.
 * @param {any} model
 * @param {import("../../plan/views.mjs").View} view
 */
export function pathOf(model, view) {
  const ids = view.components.map(({ id }) => id);
  const relations = drawnRelations(view);
  const order = new Map([...ids].sort().map((id, index) => [id, index]));
  const component = new Map(view.components.map((one) => [one.id, one]));
  const outside = (/** @type {string} */ id) =>
    presentation(model, /** @type {any} */ (component.get(id))).outside;
  /** The parts each part sends relations to, each once. */
  const sent = new Map(ids.map((id) => [id, /** @type {string[]} */ ([])]));
  for (const { from, to } of relations) {
    const targets = /** @type {string[]} */ (sent.get(from));
    if (!targets.includes(to)) targets.push(to);
  }
  for (const targets of sent.values()) targets.sort();
  const ties = tiesOf(ids, relations);
  const read = (/** @type {string[]} */ path) => {
    const at = new Map(path.map((id, index) => [id, index]));
    const { branches, orphans } = branchesOn(path, ids, ties);
    const joined = relations.filter(
      ({ from, to }) =>
        at.has(from) && at.has(to) && Math.abs(Number(at.get(to)) - Number(at.get(from))) === 1,
    ).length;
    const rank = [
      orphans.length ? 1 : 0,
      -path.length,
      -joined,
      orphans.length,
      ...path.map((id) => Number(order.get(id))),
    ];
    return { stations: path, branches, orphans, rank };
  };
  /** The best path read so far, held where the walk's calls reach it. */
  /** @type {{ path: ReturnType<typeof read> | null }} */
  const best = { path: null };
  let visits = 0;
  const walk = (/** @type {string[]} */ path, /** @type {Set<string>} */ seen) => {
    visits += 1;
    if (visits > VISITS) return;
    if (path.length >= 2) {
      const found = read(path.slice());
      if (!best.path || compareRanks(found.rank, best.path.rank) < 0) best.path = found;
    }
    const last = path[path.length - 1];
    if (path.length > 1 && outside(last)) return;
    for (const to of /** @type {string[]} */ (sent.get(last)))
      if (!seen.has(to)) {
        seen.add(to);
        path.push(to);
        walk(path, seen);
        path.pop();
        seen.delete(to);
      }
  };
  for (const id of [...ids].sort()) walk([id], new Set([id]));
  if (!best.path) return null;
  const { stations, branches, orphans } = best.path;
  return { stations, branches, orphans };
}
