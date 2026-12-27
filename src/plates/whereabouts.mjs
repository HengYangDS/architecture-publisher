/**
 * The repository's structure page's record: where each part's files stand in the repository at the pin, drawn from
 * the measured facts alone. Two registers share one axis: the shared directories (two or more parts) and the parts
 * (each a stacked bar of its bytes by directory, its total and its directories' shortest unique suffixes). No
 * checkout, or no part owning a file, gives no page.
 */

import { matrixAllowed } from "./carrier-rules.mjs";
import { kbText } from "./sizes.mjs";

/** The directory that holds a file directly, with its trailing slash, or "" at the repository's root. */
const directoryOf = (/** @type {string} */ path) => {
  const at = path.lastIndexOf("/");
  return at < 0 ? "" : path.slice(0, at + 1);
};

/** The path's segments, without the trailing slash. */
const segmentsOf = (/** @type {string} */ path) => path.split("/").filter(Boolean);

/** The parent directory of a directory path, with its trailing slash; the root for a top-level directory. */
const parentOf = (/** @type {string} */ directory) => {
  const segments = segmentsOf(directory);
  return segments.length <= 1 ? "/" : `${segments.slice(0, -1).join("/")}/`;
};

/**
 * The shortest suffix of each path (whole segments, from the right) that no other path shares; the root reads `/`.
 * @param {string[]} paths
 * @returns {Map<string, string>}
 */
function shortestSuffixes(paths) {
  /** @type {Map<string, string>} */
  const suffixes = new Map();
  for (const path of paths) {
    const segments = segmentsOf(path);
    if (!segments.length) {
      suffixes.set(path, "/");
      continue;
    }
    let chosen = path;
    for (let count = 1; count <= segments.length; count += 1) {
      const suffix = segments.slice(-count).join("/");
      const shared = paths.some((other) => {
        if (other === path) return false;
        const pieces = segmentsOf(other);
        return pieces.slice(-count).join("/") === suffix;
      });
      if (!shared) {
        chosen = suffix;
        break;
      }
    }
    suffixes.set(path, chosen);
  }
  return suffixes;
}

/** The longest common prefix of the directory paths, cut at a segment boundary; "" when none. */
function commonPrefix(paths) {
  if (paths.length < 2) return "";
  let prefix = paths[0];
  for (const path of paths.slice(1)) {
    let at = 0;
    while (at < prefix.length && at < path.length && prefix[at] === path[at]) at += 1;
    prefix = prefix.slice(0, at);
  }
  const cut = prefix.lastIndexOf("/");
  return cut < 0 ? "" : prefix.slice(0, cut + 1);
}

/**
 * @typedef {{ name: string, bytes: number, kb: string }} SharedPart
 * @typedef {{ path: string, bytes: number, kb: string, parts: SharedPart[] }} SharedDirectory
 * @typedef {{ path: string, suffix: string, bytes: number, kb: string, primary: boolean }} PartDirectory
 * @typedef {{ id: string, label: string, bytes: number, kb: string, filesText: string, group: string,
 *   dirs: PartDirectory[] }} RegisterPart
 * @typedef {{
 *   title: string, lead: string, question: string, answer: string,
 *   shared: SharedDirectory[], sharedHeading: string, partsHeading: string,
 *   parts: RegisterPart[], scale: number, density: number, matrixAllowed: boolean,
 *   omittedPrefix: string,
 *   legend: Array<{ mark: "bar" | "dark" | "shared", text: string }>,
 * }} Whereabouts
 */

/**
 * @param {any} model the validated model
 * @param {any} facts the plates' measured facts
 * @param {import("./whereabouts-words.mjs").WhereaboutsWords} words
 * @returns {Whereabouts | null}
 */
export function whereaboutsOf(model, facts, words) {
  if (typeof facts?.part !== "function") return null;
  /** @type {Array<{ component: any, part: any, byDirectory: Map<string, number> }>} */
  const owned = [];
  for (const component of model.components) {
    if (component.group) continue;
    const part = facts.part(component);
    if (!part || !part.files.length) continue;
    /** @type {Map<string, number>} */
    const byDirectory = new Map();
    for (const file of part.files) {
      const directory = directoryOf(file.path);
      byDirectory.set(directory, (byDirectory.get(directory) ?? 0) + file.bytes);
    }
    owned.push({ component, part, byDirectory });
  }
  if (!owned.length) return null;
  const allDirectories = [
    ...new Set(owned.flatMap(({ byDirectory }) => [...byDirectory.keys()])),
  ].sort();
  const suffixes = shortestSuffixes(allDirectories);
  /** @type {Map<string, { bytes: number, parts: Array<{ id: string, name: string, bytes: number }> }>} */
  const directoryFacts = new Map();
  for (const { component, byDirectory } of owned) {
    for (const [directory, bytes] of byDirectory) {
      const held = directoryFacts.get(directory) ?? { bytes: 0, parts: [] };
      held.bytes += bytes;
      held.parts.push({ id: component.id, name: component.label, bytes });
      directoryFacts.set(directory, held);
    }
  }
  const shared = [...directoryFacts.entries()]
    .filter(([, held]) => held.parts.length >= 2)
    .map(([path, held]) => ({
      path: suffixes.get(path) ?? path,
      bytes: held.bytes,
      kb: kbText(held.bytes),
      parts: held.parts
        .map((one) => ({ name: one.name, bytes: one.bytes, kb: kbText(one.bytes) }))
        .sort((a, b) => b.bytes - a.bytes || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)),
      count: held.parts.length,
    }))
    .sort((a, b) => b.count - a.count || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
    .map(({ count, ...rest }) => ({ ...rest, count }));
  const parts = owned
    .map(({ component, part, byDirectory }) => {
      const dirs = [...byDirectory.entries()].map(([path, bytes]) => ({
        path,
        suffix: suffixes.get(path) ?? path,
        bytes,
        kb: kbText(bytes),
      }));
      const primary = dirs.reduce((best, one) => (one.bytes > best.bytes ? one : best));
      const ordered = [
        primary,
        ...dirs
          .filter((one) => one !== primary)
          .sort((a, b) => b.bytes - a.bytes || (a.path < b.path ? -1 : 1)),
      ];
      return {
        id: component.id,
        label: component.label,
        bytes: part.bytes,
        kb: kbText(part.bytes),
        filesText: words.files(part.files.length),
        group: parentOf(primary.path),
        dirs: ordered.map((one) => ({ ...one, primary: one === primary })),
      };
    })
    .sort((a, b) =>
      a.group < b.group
        ? -1
        : a.group > b.group
          ? 1
          : a.label < b.label
            ? -1
            : a.label > b.label
              ? 1
              : 0,
    );
  const scale = Math.max(0, ...parts.map((one) => one.bytes));
  const pairs = parts.reduce((total, one) => total + one.dirs.length, 0);
  const density = allDirectories.length ? pairs / (parts.length * allDirectories.length) : 0;
  /** @type {Whereabouts["legend"]} */
  const legend = [{ mark: "bar", text: words.legend.bar }];
  if (scale > 0) legend.push({ mark: "dark", text: words.legend.dark });
  if (shared.length > 0) legend.push({ mark: "shared", text: words.legend.shared });
  return {
    title: words.title,
    lead: words.lead,
    question: words.question,
    answer: words.answer({ parts: parts.length, places: pairs, shared: shared.length }),
    shared,
    sharedHeading: words.sharedHeading,
    partsHeading: words.partsHeading,
    parts,
    scale,
    density,
    matrixAllowed: matrixAllowed({
      cells: pairs,
      parts: parts.length,
      directories: allDirectories.length,
      fitsOnePage: false,
    }),
    omittedPrefix: commonPrefix(allDirectories),
    legend,
  };
}
