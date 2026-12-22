import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { temporaryDirectory } from "./models.mjs";

/**
 * A repository whose releases test the history page: two files first, one commit with two tags (the higher
 * version names the release), a side branch tagged but not reachable from the main tip, a second release that
 * changes one file and adds one, an annotated tag, and an untagged tip.
 */
export async function historyRepository(t) {
  const root = await temporaryDirectory(t, "archpub-history-");
  const git = (args, date) =>
    execFileSync("git", ["-C", root, "-c", "core.hooksPath=/dev/null", ...args], {
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_CONFIG_NOSYSTEM: "1",
        ...(date ? { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : {}),
      },
    }).trim();
  const commit = (message, date) => {
    git(["add", "."]);
    git(
      [
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.invalid",
        "-c",
        "commit.gpgsign=false",
        "commit",
        "--quiet",
        "--message",
        message,
      ],
      date,
    );
    return git(["rev-parse", "HEAD"]);
  };
  await fs.writeFile(path.join(root, "a.txt"), "one\n");
  await fs.writeFile(path.join(root, "b.txt"), "two\n");
  git(["init", "--quiet", "--initial-branch=main"]);
  const first = commit("first", "2026-01-01T10:00:00Z");
  git(["tag", "v0.1.0"]);
  git(["tag", "v0.1.1"]);
  git(["checkout", "--quiet", "-b", "side"]);
  await fs.writeFile(path.join(root, "side.txt"), "side\n");
  const side = commit("side", "2026-01-03T10:00:00Z");
  git(["tag", "v9.0.0"]);
  git(["checkout", "--quiet", "main"]);
  await fs.writeFile(path.join(root, "a.txt"), "one changed\n");
  await fs.writeFile(path.join(root, "c.txt"), "three\n");
  const second = commit("second", "2026-01-05T10:00:00Z");
  git(
    [
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.invalid",
      "-c",
      "commit.gpgsign=false",
      "tag",
      "-a",
      "v0.2.0",
      "--message",
      "v0.2.0",
    ],
    "2026-01-06T10:00:00Z",
  );
  await fs.writeFile(path.join(root, "c.txt"), "three changed\n");
  const tip = commit("tip", "2026-01-10T10:00:00Z");
  return { root, first, second, side, tip };
}

/** Run Git in a new repository for a test, with fixed dates given to each commit. */
async function freshRepository(t, name) {
  const root = await temporaryDirectory(t, name);
  const git = (args, date) =>
    execFileSync("git", ["-C", root, "-c", "core.hooksPath=/dev/null", ...args], {
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_CONFIG_NOSYSTEM: "1",
        ...(date ? { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : {}),
      },
    }).trim();
  const commit = (message, date, files) => {
    for (const [file, text] of Object.entries(files)) {
      // Synchronous write keeps the helper small; the directory already exists.
      execFileSync("sh", ["-c", `cat > "$1"`, "sh", `${root}/${file}`], { input: text });
    }
    const names = Object.keys(files);
    git(["add", ...names]);
    git(
      [
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.invalid",
        "-c",
        "commit.gpgsign=false",
        "commit",
        "--quiet",
        "--message",
        message,
      ],
      date,
    );
    return git(["rev-parse", "HEAD"]);
  };
  git(["init", "--quiet", "--initial-branch=main"]);
  return { root, git, commit };
}

/**
 * A repository whose releases stand on two lines: a first release, a second on main, a third on a branch cut from
 * the first and dated after the second, and a merge at the tip.
 */
export async function branchingHistoryRepository(t) {
  const { root, git, commit } = await freshRepository(t, "archpub-branch-");
  const first = commit("first", "2026-01-01T10:00:00Z", { "a.txt": "one\n" });
  git(["tag", "v0.1.0"]);
  const second = commit("second", "2026-01-05T10:00:00Z", { "a.txt": "two\n", "b.txt": "b\n" });
  git(["tag", "v0.2.0"]);
  git(["checkout", "--quiet", "-b", "line", first]);
  const branch = commit("branch", "2026-01-07T10:00:00Z", { "c.txt": "c\n" });
  git(["tag", "v0.3.0"]);
  git(["checkout", "--quiet", "main"]);
  git(
    [
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.invalid",
      "-c",
      "commit.gpgsign=false",
      "merge",
      "--no-ff",
      "--quiet",
      "--message",
      "merge",
      "line",
    ],
    "2026-01-10T10:00:00Z",
  );
  const tip = git(["rev-parse", "HEAD"]);
  return { root, first, second, branch, tip };
}

/** A repository whose release is an annotated tag pointing at another annotated tag. */
export async function nestedTagRepository(t) {
  const { root, git, commit } = await freshRepository(t, "archpub-nested-");
  const first = commit("first", "2026-01-01T10:00:00Z", { "a.txt": "one\n" });
  const identity = [
    "-c",
    "user.name=Test",
    "-c",
    "user.email=test@example.invalid",
    "-c",
    "advice.nestedTag=false",
  ];
  git([...identity, "tag", "-a", "v0.1.0", "--message", "inner"]);
  git([...identity, "tag", "-a", "v0.2.0", "v0.1.0", "--message", "outer"]);
  return { root, first };
}

/** A repository whose two releases have no common ancestor: an orphan line merged into main at the tip. */
export async function unrelatedHistoryRepository(t) {
  const { root, git, commit } = await freshRepository(t, "archpub-orphan-");
  const first = commit("first", "2026-01-01T10:00:00Z", { "a.txt": "one\n" });
  git(["tag", "v0.1.0"]);
  git(["checkout", "--quiet", "--orphan", "other"]);
  const orphan = commit("orphan", "2026-01-05T10:00:00Z", { "d.txt": "d\n", "e.txt": "e\n" });
  git(["tag", "v0.4.0"]);
  git(["checkout", "--quiet", "main"]);
  git(
    [
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.invalid",
      "-c",
      "commit.gpgsign=false",
      "merge",
      "--allow-unrelated-histories",
      "--no-ff",
      "--quiet",
      "--message",
      "merge",
      "other",
    ],
    "2026-01-10T10:00:00Z",
  );
  const tip = git(["rev-parse", "HEAD"]);
  return { root, first, orphan, tip };
}
