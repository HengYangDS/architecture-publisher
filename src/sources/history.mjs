import { refuse } from "../refusal.mjs";
import { readGit, releaseOf } from "./git.mjs";

/**
 * The releases reachable from a commit: its tags' commits, one release per commit named by the highest version
 * among the tags on it, oldest first by commit time then name. Each release states its commit's date and time,
 * the commits it brings since the release before (`rev-list --count`, every commit reachable from the first) and
 * the files those commits changed (`diff-tree` without renames, the files in the first release's tree).
 *
 * @typedef {{ name: string, commit: string, date: string, time: number, commits: number, files: number }} Release
 * @param {string} root the repository checkout
 * @param {string} pinned the pin's commit
 * @returns {{ releases: Release[], tags: Record<string, { commit: string, date: string }> }}
 */
export function historyAt(root, pinned) {
  const listed = readGit(root, [
    "for-each-ref",
    `--merged=${pinned}`,
    "--format=%(refname:short)%00%(objecttype)%00%(objectname)%00%(*objectname)",
    "refs/tags",
  ]);
  if (listed.status !== 0)
    refuse("source_read_failed", `Git could not list the tags reachable from ${pinned}.`);
  /** @type {Map<string, string[]>} */
  const byCommit = new Map();
  for (const line of listed.stdout.toString("utf8").split("\n").filter(Boolean)) {
    const [name, type, object, peeled] = line.split("\0");
    const commit = type === "tag" && peeled ? peeled : object;
    if (!byCommit.has(commit)) byCommit.set(commit, []);
    byCommit.get(commit)?.push(name);
  }
  const commits = [...byCommit.keys()];
  if (!commits.length) return { releases: [], tags: {} };
  // One release per commit, named as the pin's own release is: the highest version among the tags on the commit.
  const named = commits.map((commit) => ({
    name: releaseOf(root, commit) ?? /** @type {string} */ (byCommit.get(commit)?.[0]),
    commit,
  }));
  const facts = readGit(root, [
    "log",
    "--no-walk=unsorted",
    "--format=%H%x09%ct%x09%cs",
    ...named.map(({ commit }) => commit),
  ]);
  if (facts.status !== 0)
    refuse(
      "source_read_failed",
      `Git could not read the dates of the releases reachable from ${pinned}.`,
    );
  /** @type {Map<string, { time: number, date: string }>} */
  const dated = new Map();
  for (const line of facts.stdout.toString("utf8").split("\n").filter(Boolean)) {
    const [commit, time, date] = line.split("\t");
    dated.set(commit, { time: Number(time), date });
  }
  const ordered = named
    .map((one) => ({
      ...one,
      .../** @type {{ time: number, date: string }} */ (dated.get(one.commit)),
    }))
    .sort((a, b) => a.time - b.time || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  /** @type {Release[]} */
  const releases = [];
  for (const [index, release] of ordered.entries()) {
    const before = ordered[index - 1]?.commit ?? null;
    // A release on another line (a backport, or a clock that runs ahead) counts from the common ancestor it shares
    // with the release before, so its commits and files stay those of its own line.
    /** @type {string | null} */
    let base = before;
    if (before) {
      const shared = readGit(root, ["merge-base", before, release.commit]);
      if (shared.status === 0) base = shared.stdout.toString("utf8").trim();
      else if (shared.status !== null && shared.status > 1)
        refuse("source_read_failed", `Git could not find the lines of ${release.name}.`);
      else base = null;
    }
    const range = base ? `${base}..${release.commit}` : release.commit;
    const count = readGit(root, ["rev-list", "--count", range]);
    if (count.status !== 0)
      refuse("source_read_failed", `Git could not count the commits of ${release.name}.`);
    const changed = base
      ? readGit(root, [
          "diff-tree",
          "-r",
          "--no-renames",
          "--name-only",
          "-z",
          base,
          release.commit,
        ])
      : readGit(root, ["ls-tree", "-r", "--name-only", "-z", release.commit]);
    if (changed.status !== 0)
      refuse("source_read_failed", `Git could not list the files changed by ${release.name}.`);
    const files = changed.stdout.toString("utf8").split("\0").filter(Boolean).length;
    releases.push({
      name: release.name,
      commit: release.commit,
      date: release.date,
      time: release.time,
      commits: Number(count.stdout.toString("utf8").trim()),
      files,
    });
  }
  /** Every tag name reachable from the pin, with its commit's date. */
  /** @type {Record<string, { commit: string, date: string }>} */
  const tags = {};
  for (const [commit, names] of byCommit) {
    const date = dated.get(commit)?.date;
    if (!date) continue;
    for (const name of names) tags[name] = { commit, date };
  }
  return { releases, tags };
}
