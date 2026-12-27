/**
 * The history in time page's record: the releases reachable from the pin, oldest first, each with its date, the
 * commits it brings since the release before and the files they changed, drawn from the checkout's history alone.
 * A release stands on a shared linear date axis in the lane of its family; the first release's count is cumulative
 * and kept out of the incremental scale. No checkout, or no release reachable from the pin, gives no page.
 */

import { MAX_FAMILY_LANES, scaleFor } from "./carrier-rules.mjs";

/**
 * @typedef {{ name: string, date: string, commitsText: string, filesText: string, day: number, time: number,
 *   family: string, commits: number, files: number, cumulative: boolean, slot: number, slots: number }} HistoryRow
 * @typedef {{ name: string, count: number, from: string, to: string }} HistoryFamily
 * @typedef {{ title: string, lead: string, question: string, answer: string, rows: HistoryRow[],
 *   families: HistoryFamily[], scale: { kind: "linear" | "sqrt" | "log1p", max: number, ticks: number[] },
 *   days: number, cumulativeNote: string, scaleText: string }} History
 */

/** One day in milliseconds. */
const DAY = 86_400_000;

/** The day number of a `YYYY-MM-DD` date, counted from the Unix epoch in UTC. */
const dayOf = (/** @type {string} */ date) => Math.floor(Date.parse(`${date}T00:00:00Z`) / DAY);

/** The family of a release name: its prefix without the trailing number and the separator before it. */
const familyOf = (/** @type {string} */ name) => name.replace(/[.\-_]?\d+$/u, "") || name;

/** The series of a family: the family before its first point, or the whole family when it has none. */
const seriesOf = (/** @type {string} */ family) => family.split(".")[0] || family;

/**
 * @param {{ releases: Array<{ name: string, commit: string, date: string, time: number,
 *   commits: number, files: number }> } | null | undefined} history the releases read at the pin, or none
 * @param {import("./history-words.mjs").HistoryWords} words
 * @returns {History | null}
 */
export function historyOf(history, words) {
  const releases = history?.releases ?? [];
  if (!releases.length) return null;
  const firstDay = dayOf(releases[0]?.date ?? "");
  const lastDay = dayOf(releases.at(-1)?.date ?? "");
  const rows = releases.map(({ name, date, time, commits, files }, index) => ({
    name,
    date,
    commitsText: words.commits(commits),
    filesText: words.files(files),
    day: dayOf(date) - firstDay,
    time,
    family: familyOf(name),
    commits,
    files,
    cumulative: index === 0,
    slot: 0,
    slots: 1,
  }));
  // More families than the band holds at a lane's least pitch group each lane by its series.
  if (new Set(rows.map((row) => row.family)).size > MAX_FAMILY_LANES) {
    for (const row of rows) row.family = seriesOf(row.family);
  }
  // Releases on one day in one family share a day slot, side by side.
  const slotOf = new Map();
  const counts = new Map();
  for (const row of rows) {
    const key = `${row.date}|${row.family}`;
    row.slot = counts.get(key) ?? 0;
    counts.set(key, row.slot + 1);
  }
  for (const row of rows) {
    const key = `${row.date}|${row.family}`;
    row.slots = counts.get(key) ?? 1;
    slotOf.set(key, row.slots);
  }
  /** @type {HistoryFamily[]} */
  const families = [];
  for (const row of rows) {
    const held = families.find((family) => family.name === row.family);
    if (held) {
      held.count += 1;
      held.to = row.date;
    } else families.push({ name: row.family, count: 1, from: row.date, to: row.date });
  }
  const incremental = rows.filter((row) => !row.cumulative).map((row) => row.commits);
  const scale = scaleFor(incremental);
  return {
    title: words.title,
    lead: words.lead,
    question: words.question,
    answer: words.answer({
      releases: rows.length,
      days: lastDay - firstDay + 1,
      families: families.length,
    }),
    rows,
    families,
    scale,
    days: lastDay - firstDay,
    cumulativeNote: words.cumulativeNote,
    scaleText: `${words.scaleName(scale.kind)}: ${scale.ticks.join(" ")}`,
  };
}
