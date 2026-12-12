import fs from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { gunzip, readTar } from "../release/archive/tar.mjs";

/**
 * What a package archive must be, given the checkout it was packed from: the checkout's own files, the locked
 * closure of bundled packages inside it, and the install tree the lock describes. `npm pack` copies the install
 * tree without reading the lock, so a tree left behind by an older lock is packed and published as if it were
 * current; these problems name every difference before it is.
 */

const PACKAGE = "package/";
const textOf = (data) => new TextDecoder().decode(data ?? new Uint8Array());
/** Whether two byte sequences are the same, over either carrier the readers return. */
const same = (a, b) => a.length === b.length && a.every((byte, index) => byte === b[index]);
const NODE_MODULES = "node_modules/";

/** One lock reading: its packages, each by the path npm installs it at. */
const packagesOf = (lock) => lock?.packages ?? {};

/** The path of a lock entry without the leading `node_modules/`, or null when the path is not an installed package. */
const installedName = (lockPath) =>
  lockPath.startsWith(NODE_MODULES) ? lockPath.slice(NODE_MODULES.length) : null;

/**
 * The lock entries npm marks as bundled, and every entry reachable from them: the packages whose files `npm pack`
 * copies out of the install tree.
 * @param {Record<string, any>} packages
 */
function bundledClosure(packages) {
  const closure = new Set(
    Object.keys(packages).filter((lockPath) => packages[lockPath].inBundle === true),
  );
  const pending = [...closure];
  while (pending.length) {
    const entry = packages[pending.pop()];
    for (const dependency of [
      ...Object.keys(entry?.dependencies ?? {}),
      ...Object.keys(entry?.optionalDependencies ?? {}),
    ]) {
      if (packages[dependency] && !closure.has(dependency)) {
        closure.add(dependency);
        pending.push(dependency);
      }
    }
  }
  return closure;
}

/** The regular files of the archive, each by its path below the package directory. */
function filesOf(archive) {
  const files = new Map();
  for (const entry of readTar(gunzip(archive))) {
    if (!entry.data || !entry.path.startsWith(PACKAGE)) continue;
    files.set(entry.path.slice(PACKAGE.length), entry.data);
  }
  return files;
}

/** The directory a path below the package directory names inside the installed tree, or "" for its own files. */
function installedDirectory(file) {
  const index = file.indexOf(NODE_MODULES);
  if (index === -1) return "";
  const rest = file.slice(index + NODE_MODULES.length).split("/");
  const name = rest[0].startsWith("@") ? `${rest[0]}/${rest[1]}` : rest[0];
  return file.slice(0, index) + NODE_MODULES + name;
}

/**
 * Every way the archive differs from the checkout and the lock.
 * @param {{ root: string, archive: Uint8Array, lock?: Record<string, any> }} input
 *   `lock` is the parsed `package-lock.json`, read from `root` when it is not given.
 * @returns {Promise<string[]>} one line per difference, sorted, each `<code>:<detail>`
 */
export async function lockedPackProblems({ root, archive, lock }) {
  const read = async (file) => {
    try {
      return await fs.readFile(path.join(root, file));
    } catch (error) {
      if (error.code === "ENOENT") return null;
      throw error;
    }
  };
  const readJson = async (file) => {
    const bytes = await read(file);
    return bytes === null ? null : JSON.parse(bytes.toString("utf8"));
  };
  const packages = packagesOf(lock ?? (await readJson("package-lock.json")));
  const files = filesOf(archive);
  const problems = [];

  // The archive is the checkout: every file outside the bundled closure is the checkout's own file, byte for byte.
  const closure = bundledClosure(packages);
  for (const [file, data] of files) {
    if (file.startsWith(NODE_MODULES)) continue;
    const source = await read(file);
    if (source === null) problems.push(`packed_file_missing_from_checkout:${file}`);
    else if (!same(source, data)) problems.push(`packed_file_differs:${file}`);
  }

  // Each package directory the archive carries is a lock entry marked bundled, at the version it states.
  for (const directory of new Set(
    [...files.keys()].filter((file) => file.startsWith(NODE_MODULES)).map(installedDirectory),
  )) {
    const entry = packages[directory];
    const version = JSON.parse(textOf(files.get(`${directory}/package.json`)) || "{}").version;
    if (!entry) problems.push(`bundle_not_in_lock:${directory}`);
    else if (entry.inBundle !== true) problems.push(`bundle_not_in_bundle:${directory}`);
    else if (version !== entry.version)
      problems.push(`bundle_version_differs:${directory}:${version}:${entry.version}`);
  }

  // Each locked bundled package is the installed one: no file differs, and none is missing on either side.
  for (const lockPath of [...closure].sort()) {
    const files = await filesUnder(root, lockPath);
    const packedFiles = new Map(
      [...filesOf(archive)]
        .filter(([file]) => file.startsWith(`${lockPath}/`))
        .map(([file, data]) => [file.slice(lockPath.length + 1), data]),
    );
    for (const [file, data] of files) {
      const packedData = packedFiles.get(file);
      if (!packedData) problems.push(`bundle_file_absent_from_pack:${lockPath}/${file}`);
      else if (!same(packedData, data)) problems.push(`bundle_file_differs:${lockPath}/${file}`);
    }
    for (const file of packedFiles.keys())
      if (!files.has(file)) problems.push(`bundle_file_missing_from_checkout:${lockPath}/${file}`);
  }

  // The install tree is the lock's: every package it installs is there, at the integrity the lock records.
  const installed = packagesOf(await readJson("node_modules/.package-lock.json"));
  for (const [lockPath, entry] of Object.entries(packages)) {
    if (!installedName(lockPath) || entry.optional === true) continue;
    const present = installed[lockPath];
    if (!present) problems.push(`installed_entry_absent:${lockPath}`);
    else if (present.integrity !== entry.integrity)
      problems.push(`installed_integrity_differs:${lockPath}`);
  }
  for (const lockPath of Object.keys(installed))
    if (!packages[lockPath]) problems.push(`installed_entry_unknown:${lockPath}`);

  return [...new Set(problems)].sort();
}

/** The regular files below one directory of the install tree, each by its path below it. */
async function filesUnder(root, lockPath) {
  const directory = path.join(root, lockPath);
  const files = new Map();
  const pending = [""];
  while (pending.length) {
    const relative = pending.pop();
    let entries;
    try {
      entries = await fs.readdir(path.join(directory, relative), { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    for (const entry of entries) {
      const at = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory()) pending.push(at);
      else if (entry.isFile()) files.set(at, await fs.readFile(path.join(directory, at)));
    }
  }
  return files;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const { values } = parseArgs({
    options: { archive: { type: "string" }, root: { type: "string" } },
  });
  if (!values.archive)
    throw Error("usage: node tools/checks/locked-pack.mjs --archive <file> [--root <dir>]");
  const problems = await lockedPackProblems({
    root: path.resolve(values.root ?? path.resolve(import.meta.dirname, "../..")),
    archive: await fs.readFile(values.archive),
  });
  for (const problem of problems) console.log(problem);
  if (problems.length) process.exitCode = 1;
  else console.log("Packed archive matches its checkout and lock");
}
