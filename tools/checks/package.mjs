import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { publint } from "publint";
import { formatMessage } from "publint/utils";
import { say } from "../presentation.mjs";
import { lockedPackProblems } from "./locked-pack.mjs";

const npm = process.env.npm_execpath;
if (!npm || !path.isAbsolute(npm))
  throw Error("Run the package check through npm run check:package");

const directory = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-package-check-"));
try {
  execFileSync(
    process.execPath,
    [npm, "pack", "--ignore-scripts", "--pack-destination", directory],
    { stdio: "pipe", timeout: 120_000 },
  );
  const files = await fs.readdir(directory);
  if (files.length !== 1 || !files[0].endsWith(".tgz"))
    throw Error("npm pack must produce exactly one package archive");
  const bytes = await fs.readFile(path.join(directory, files[0]));
  const archive = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  // The archive is what npm would publish, so it must be the checkout and the lock it was cut from. npm packs the
  // working directory, so that directory, not this script's own repository, is the checkout to compare with.
  const problems = await lockedPackProblems({ root: process.cwd(), archive });
  for (const problem of problems) say(`mismatch: ${problem}`);
  if (problems.length) {
    process.exitCode = 1;
    throw Error(`the packed archive does not match its checkout and lock: ${problems[0]}`);
  }
  const { messages, pkg } = await publint({ pack: { tarball: archive } });
  for (const message of messages) say(`${message.type}: ${formatMessage(message, pkg)}`);
  if (messages.some((message) => message.type === "error")) process.exitCode = 1;
  else say("Packed package checked successfully");
} finally {
  await fs.rm(directory, { recursive: true, force: true });
}
