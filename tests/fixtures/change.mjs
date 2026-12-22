import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { temporaryDirectory } from "./models.mjs";

/**
 * A repository whose two releases test the change page: a first release with three source files and a README; a
 * second that keeps one file, alters one, removes one, adds one and keeps the README; and an untagged tip that
 * alters the README alone.
 */
export async function changeRepository(t) {
  const root = await temporaryDirectory(t, "archpub-change-");
  const git = (args, date) =>
    execFileSync("git", ["-C", root, "-c", "core.hooksPath=/dev/null", ...args], {
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_CONFIG_NOSYSTEM: "1",
        ...(date ? { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : {}),
      },
    }).trim();
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  const commit = (message, date) => {
    git(["add", "-A", "."]);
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
  write("src/keep.txt", "a\n");
  write("src/alter.txt", "a\n");
  write("src/remove.txt", "a\n");
  write("README.md", "readme\n");
  const first = commit("first", "2026-01-01T10:00:00Z");
  git(["tag", "v0.1.0"]);
  write("src/alter.txt", "b\n");
  write("src/add.txt", "new\n");
  git(["rm", "--quiet", "src/remove.txt"]);
  const second = commit("second", "2026-01-05T10:00:00Z");
  git(["tag", "v0.2.0"]);
  write("README.md", "readme two\n");
  const tip = commit("tip", "2026-01-10T10:00:00Z");
  return { root, first, second, tip };
}

/** A model whose claims reach the fixture's files: `src/` by most specific claim, a new file alone, and `docs/`. */
export const changeModel = (extra = {}) => ({
  format: "architecture-publisher.model",
  version: 5,
  id: "change",
  title: "Change",
  question: "What changed?",
  components: [
    { id: "a", label: "Source", files: ["src/"] },
    { id: "b", label: "Readme", files: ["README.md"] },
    { id: "c", label: "New", files: ["src/add.txt"] },
    { id: "d", label: "Docs", files: ["docs/"] },
  ],
  relations: [{ id: "a-b", from: "a", to: "b", label: "calls", files: [] }],
  ...extra,
});

/**
 * A repository whose files test paths with spaces and glob claims: a Markdown guide altered between two releases
 * and a source file kept while another with a space in its name is added.
 */
export async function spacedChangeRepository(t) {
  const root = await temporaryDirectory(t, "archpub-spaced-");
  const git = (args, date) =>
    execFileSync("git", ["-C", root, "-c", "core.hooksPath=/dev/null", ...args], {
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_CONFIG_NOSYSTEM: "1",
        ...(date ? { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : {}),
      },
    }).trim();
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  const commit = (message, date) => {
    git(["add", "-A", "."]);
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
  write("docs/guide one.md", "one\n");
  write("src/glob.txt", "g\n");
  commit("first", "2026-01-01T10:00:00Z");
  git(["tag", "v0.1.0"]);
  write("docs/guide one.md", "two\n");
  write("src/glob extra.txt", "extra\n");
  const second = commit("second", "2026-01-05T10:00:00Z");
  git(["tag", "v0.2.0"]);
  return { root, second };
}
