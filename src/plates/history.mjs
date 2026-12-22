/**
 * The history in time page's record: the releases reachable from the pin, oldest first, each with its date, the
 * commits it brings since the release before and the files they changed, drawn from the checkout's history alone.
 * No checkout, or no release reachable from the pin, gives no page.
 */

/**
 * @typedef {{
 *   name: string, date: string, commitsText: string, filesText: string, ratio: number,
 * }} HistoryRow
 * @typedef {{ title: string, lead: string, rows: HistoryRow[] }} History
 */

/**
 * @param {{ releases: Array<{ name: string, commit: string, date: string, time: number,
 *   commits: number, files: number }> } | null | undefined} history the releases read at the pin, or none
 * @param {import("./history-words.mjs").HistoryWords} words
 * @returns {History | null}
 */
export function historyOf(history, words) {
  const releases = history?.releases ?? [];
  if (!releases.length) return null;
  const most = Math.max(1, ...releases.map(({ commits }) => commits));
  return {
    title: words.title,
    lead: words.lead,
    rows: releases.map(({ name, date, commits, files }) => ({
      name,
      date,
      commitsText: words.commits(commits),
      filesText: words.files(files),
      ratio: commits / most,
    })),
  };
}
