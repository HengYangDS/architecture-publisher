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
