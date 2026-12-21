import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { lockedPackProblems } from "../tools/checks/locked-pack.mjs";
import { gzip, writeTar } from "../tools/release/archive/tar.mjs";
import { npmInvocation } from "./fixtures/npm-pack-report.mjs";

const root = path.resolve(import.meta.dirname, "..");
const work = path.join(root, "build/test-work");

const MANIFEST = {
  name: "publisher",
  version: "1.0.0",
  files: ["src/", "README.md"],
  dependencies: { commander: "1.0.0" },
  bundleDependencies: ["commander"],
};

/** The files the publisher's manifest selects, as a checkout holds them. */
const CHECKOUT = {
  "package.json": `${JSON.stringify(MANIFEST, null, 2)}\n`,
  "README.md": "# Publisher\n",
  LICENSE: "MIT\n",
  "src/cli/main.mjs": "export const main = () => 0;\n",
  "src/cli/report.mjs": "export const report = () => '';\n",
};

/** The install tree: the bundled package and a development one. */
const INSTALLED = {
  "node_modules/commander/package.json": '{"name":"commander","version":"1.0.0"}\n',
  "node_modules/commander/index.js": "export const parse = () => 1;\n",
  "node_modules/commander/LICENSE": "commander licence\n",
  "node_modules/dev-tool/package.json": '{"name":"dev-tool","version":"2.0.0"}\n',
};

/**
 * What the lock says: `commander` is bundled, `dev-tool` is development only, and one package is optional, as a
 * package for another platform is.
 */
const LOCK = {
  name: "publisher",
  version: "1.0.0",
  lockfileVersion: 3,
  packages: {
    "": {
      name: "publisher",
      version: "1.0.0",
      dependencies: MANIFEST.dependencies,
      bundleDependencies: MANIFEST.bundleDependencies,
    },
    "node_modules/commander": {
      version: "1.0.0",
      resolved: "https://registry.npmjs.org/commander/-/commander-1.0.0.tgz",
      integrity: "sha512-commander",
      inBundle: true,
      license: "MIT",
    },
    "node_modules/dev-tool": {
      version: "2.0.0",
      resolved: "https://registry.npmjs.org/dev-tool/-/dev-tool-2.0.0.tgz",
      integrity: "sha512-dev-tool",
      dev: true,
    },
    "node_modules/platform-build": {
      version: "3.0.0",
      resolved: "https://registry.npmjs.org/platform-build/-/platform-build-3.0.0.tgz",
      integrity: "sha512-platform",
      optional: true,
    },
  },
};

/** The physical entries npm records for this tree; the optional package for another platform is not one. */
const installedLock = () => ({
  lockfileVersion: 3,
  packages: {
    "node_modules/commander": { version: "1.0.0", integrity: "sha512-commander", inBundle: true },
    "node_modules/dev-tool": { version: "2.0.0", integrity: "sha512-dev-tool", dev: true },
  },
});

/** Every regular file below a directory, each by its path from it. */
async function filesBelow(directory, relative = "") {
  const files = new Map();
  let entries;
  try {
    entries = await fs.readdir(path.join(directory, relative), { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return files;
    throw error;
  }
  for (const entry of entries) {
    const at = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory())
      for (const [file, data] of await filesBelow(directory, at)) files.set(file, data);
    else if (entry.isFile()) files.set(at, await fs.readFile(path.join(directory, at)));
  }
  return files;
}

/** A temporary checkout the check reads, and a packer that copies from it exactly as `npm pack` would. */
async function checkout(t) {
  await fs.mkdir(work, { recursive: true });
  const directory = await fs.mkdtemp(path.join(work, "locked-pack-"));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  const write = async (files) =>
    Promise.all(
      Object.entries(files).map(async ([file, text]) => {
        const target = path.join(directory, file);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(
          target,
          typeof text === "string" ? text : `${JSON.stringify(text, null, 2)}\n`,
        );
      }),
    );
  await write({
    ...CHECKOUT,
    "package-lock.json": LOCK,
    ...INSTALLED,
    "node_modules/.package-lock.json": installedLock(),
  });
  return {
    directory,
    write,
    /**
     * The archive npm writes: every file of the checkout's selection, and the directories npm copies for the
     * packages its lock marks bundled. `drop` omits a path, as a file the packer left behind would be.
     */
    async pack({ bundled = ["node_modules/commander"], drop = [] } = {}) {
      const files = await filesBelow(directory);
      const entries = [...files]
        .filter(([file]) => {
          if (drop.includes(file)) return false;
          if (file === "package-lock.json" || file === "node_modules/.package-lock.json")
            return false;
          if (!file.startsWith("node_modules/")) return true;
          return bundled.some((packaged) => file.startsWith(`${packaged}/`));
        })
        .map(([file, data]) => ({ path: `package/${file}`, mode: 0o644, data }));
      return gzip(writeTar(entries, 0));
    },
  };
}

const problemsOf = async (directory, archive) =>
  lockedPackProblems({ root: directory, archive: await archive });

test("an archive packed from a checkout that matches its lock reports no problem", async (t) => {
  const { directory, pack } = await checkout(t);
  assert.deepEqual(await problemsOf(directory, pack()), []);
});

test("a packed file that differs from the checkout, or that the checkout lacks, is reported by path", async (t) => {
  const { directory, pack, write } = await checkout(t);
  // A file the packer copied, which the checkout no longer holds.
  await write({ "src/cli/extra.mjs": "export {};\n" });
  const stray = await pack();
  await fs.rm(path.join(directory, "src/cli/extra.mjs"));
  assert.deepEqual(await problemsOf(directory, stray), [
    "packed_file_missing_from_checkout:src/cli/extra.mjs",
  ]);
  // A file the checkout holds with other bytes than the archive.
  const archive = await pack();
  await write({ "src/cli/main.mjs": "export const main = () => 1;\n" });
  assert.deepEqual(await problemsOf(directory, archive), ["packed_file_differs:src/cli/main.mjs"]);
});

test("a bundled package at another version than the lock, or not bundled, is reported", async (t) => {
  const { directory, pack, write } = await checkout(t);
  await write({
    "node_modules/commander/package.json": '{"name":"commander","version":"1.0.1"}\n',
  });
  assert.deepEqual(await problemsOf(directory, pack()), [
    "bundle_version_differs:node_modules/commander:1.0.1:1.0.0",
  ]);
  await write({
    "node_modules/commander/package.json": INSTALLED["node_modules/commander/package.json"],
  });
  const archive = await pack();
  assert.deepEqual(await problemsOf(directory, archive), []);
  await write({
    "package-lock.json": {
      ...LOCK,
      packages: {
        ...LOCK.packages,
        "node_modules/commander": { ...LOCK.packages["node_modules/commander"], inBundle: false },
      },
    },
  });
  assert.deepEqual(await problemsOf(directory, archive), [
    "bundle_not_in_bundle:node_modules/commander",
  ]);
  const packages = { ...LOCK.packages };
  delete packages["node_modules/commander"];
  await write({ "package-lock.json": { ...LOCK, packages } });
  // With the lock entry gone, the package is neither bundled nor anything the lock installs.
  assert.deepEqual(await problemsOf(directory, archive), [
    "bundle_not_in_lock:node_modules/commander",
    "installed_entry_unknown:node_modules/commander",
  ]);
  // A development package the archive copies anyway is not bundled, whatever the lock says of it.
  await write({ "package-lock.json": LOCK });
  assert.deepEqual(
    await problemsOf(
      directory,
      pack({ bundled: ["node_modules/commander", "node_modules/dev-tool"] }),
    ),
    ["bundle_not_in_bundle:node_modules/dev-tool"],
  );
});

test("files of a bundled package that differ or are missing on either side are reported", async (t) => {
  const { directory, pack, write } = await checkout(t);
  const archive = await pack();
  await write({ "node_modules/commander/index.js": "export const parse = () => 2;\n" });
  assert.deepEqual(await problemsOf(directory, archive), [
    "bundle_file_differs:node_modules/commander/index.js",
  ]);
  await write({ "node_modules/commander/index.js": INSTALLED["node_modules/commander/index.js"] });
  await fs.rm(path.join(directory, "node_modules/commander/LICENSE"));
  assert.deepEqual(await problemsOf(directory, archive), [
    "bundle_file_missing_from_checkout:node_modules/commander/LICENSE",
  ]);
  await write({ "node_modules/commander/LICENSE": INSTALLED["node_modules/commander/LICENSE"] });
  assert.deepEqual(
    await problemsOf(directory, pack({ drop: ["node_modules/commander/LICENSE"] })),
    ["bundle_file_absent_from_pack:node_modules/commander/LICENSE"],
  );
});

test("a scoped or nested bundled package is checked at its own path", async (t) => {
  const { directory, pack, write } = await checkout(t);
  const scoped = {
    "node_modules/@scope/lib/package.json": '{"name":"@scope/lib","version":"1.0.0"}\n',
    "node_modules/@scope/lib/index.js": "export const lib = () => 1;\n",
  };
  const nested = {
    "node_modules/commander/node_modules/nested/package.json":
      '{"name":"nested","version":"2.0.0"}\n',
    "node_modules/commander/node_modules/nested/index.js": "export const nested = () => 2;\n",
  };
  await write({ ...scoped, ...nested });
  await write({
    "package-lock.json": {
      ...LOCK,
      packages: {
        ...LOCK.packages,
        "node_modules/@scope/lib": { version: "1.0.0", integrity: "sha512-scope", inBundle: true },
        "node_modules/commander/node_modules/nested": {
          version: "2.0.0",
          integrity: "sha512-nested",
          inBundle: true,
        },
      },
    },
  });
  const installed = installedLock();
  installed.packages["node_modules/@scope/lib"] = {
    version: "1.0.0",
    integrity: "sha512-scope",
    inBundle: true,
  };
  installed.packages["node_modules/commander/node_modules/nested"] = {
    version: "2.0.0",
    integrity: "sha512-nested",
    inBundle: true,
  };
  await write({ "node_modules/.package-lock.json": installed });
  const bundled = ["node_modules/commander", "node_modules/@scope/lib"];
  assert.deepEqual(await problemsOf(directory, pack({ bundled })), []);
  // Each package is read at its own path, not folded into the package that contains it.
  await write({
    "node_modules/@scope/lib/package.json": '{"name":"@scope/lib","version":"1.0.1"}\n',
  });
  assert.deepEqual(await problemsOf(directory, pack({ bundled })), [
    "bundle_version_differs:node_modules/@scope/lib:1.0.1:1.0.0",
  ]);
  await write({
    "node_modules/@scope/lib/package.json": scoped["node_modules/@scope/lib/package.json"],
  });
  await write({
    "node_modules/commander/node_modules/nested/package.json":
      '{"name":"nested","version":"2.0.1"}\n',
  });
  assert.deepEqual(await problemsOf(directory, pack({ bundled })), [
    "bundle_version_differs:node_modules/commander/node_modules/nested:2.0.1:2.0.0",
  ]);
});

test("an archive that carries no package manifest is refused", async (t) => {
  const { directory } = await checkout(t);
  const empty = gzip(writeTar([], 0));
  assert.ok((await problemsOf(directory, empty)).includes("packed_manifest_absent"));
  const foreign = gzip(
    writeTar([{ path: "other/package.json", mode: 0o644, data: Buffer.from('{"name":"x"}\n') }], 0),
  );
  assert.ok((await problemsOf(directory, foreign)).includes("packed_manifest_absent"));
});

test("an installed tree that differs from the lock is reported, and a skipped optional package is not", async (t) => {
  const { directory, pack, write } = await checkout(t);
  const archive = await pack();
  const missing = installedLock();
  delete missing.packages["node_modules/dev-tool"];
  await write({ "node_modules/.package-lock.json": missing });
  assert.deepEqual(await problemsOf(directory, archive), [
    "installed_entry_absent:node_modules/dev-tool",
  ]);
  const wrong = installedLock();
  wrong.packages["node_modules/commander"].integrity = "sha512-other";
  await write({ "node_modules/.package-lock.json": wrong });
  assert.deepEqual(await problemsOf(directory, archive), [
    "installed_integrity_differs:node_modules/commander",
  ]);
  const extra = installedLock();
  extra.packages["node_modules/stray"] = { version: "1.0.0", integrity: "sha512-stray" };
  await write({ "node_modules/.package-lock.json": extra });
  assert.deepEqual(await problemsOf(directory, archive), [
    "installed_entry_unknown:node_modules/stray",
  ]);
  // The optional package for another platform is absent from a tree npm installed here, and that alone is fine.
  await write({ "node_modules/.package-lock.json": installedLock() });
  assert.deepEqual(await problemsOf(directory, archive), []);
  // Without a record of what npm installed, no entry can be verified, and each required one is reported absent.
  await fs.rm(path.join(directory, "node_modules/.package-lock.json"));
  assert.deepEqual(await problemsOf(directory, archive), [
    "installed_entry_absent:node_modules/commander",
    "installed_entry_absent:node_modules/dev-tool",
  ]);
});

/**
 * A checkout of the test's own with copies of the two tool directories, so each caller reads this fixture and not the
 * repository it ships in. The fixture lies inside the repository's ignored `build/test-work`, so the libraries the
 * tools import resolve upward to the repository's install; nothing is written outside the fixture.
 */
async function toolRoot(t) {
  await fs.mkdir(work, { recursive: true });
  const app = await fs.mkdtemp(path.join(work, "tool-root-"));
  t.after(() => fs.rm(app, { recursive: true, force: true }));
  for (const tool of ["checks", "release"])
    await fs.cp(path.join(root, "tools", tool), path.join(app, "tools", tool), { recursive: true });
  await fs.copyFile(
    path.join(root, "tools/presentation.mjs"),
    path.join(app, "tools/presentation.mjs"),
  );
  return app;
}

/** The native npm the package check runs, as the repository's own gate resolves it. */
const npmCli = () => npmInvocation(["--version"]).args[0];

const writeAll = async (directory, files) =>
  Promise.all(
    Object.entries(files).map(async ([file, text]) => {
      const target = path.join(directory, file);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(
        target,
        typeof text === "string" ? text : `${JSON.stringify(text, null, 2)}\n`,
      );
    }),
  );

test("the package check refuses an archive cut from an install its lock does not describe", async (t) => {
  const app = await toolRoot(t);
  // The lock moved to commander 1.0.1; the install tree still holds 1.0.0, and npm pack copies what it holds.
  const lock = {
    ...LOCK,
    packages: {
      ...LOCK.packages,
      "node_modules/commander": { ...LOCK.packages["node_modules/commander"], version: "1.0.1" },
    },
  };
  await writeAll(app, {
    ...CHECKOUT,
    "package-lock.json": lock,
    ...INSTALLED,
    "node_modules/.package-lock.json": installedLock(),
  });
  const result = spawnSync(process.execPath, [path.join(app, "tools/checks/package.mjs")], {
    cwd: app,
    encoding: "utf8",
    timeout: 120_000,
    env: {
      ...process.env,
      npm_execpath: npmCli(),
      npm_config_cache: path.join(app, "npm-cache"),
      npm_config_offline: "true",
      npm_config_audit: "false",
      npm_config_update_notifier: "false",
    },
  });
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /bundle_version_differs:node_modules\/commander/u);
  assert.match(result.stdout, /mismatch: bundle_version_differs:node_modules\/commander/u);
});

test("the archive assembler refuses a package that does not match its checkout, before it writes an archive", async (t) => {
  const app = await toolRoot(t);
  await writeAll(app, {
    ...CHECKOUT,
    "package-lock.json": LOCK,
    ...INSTALLED,
    "node_modules/.package-lock.json": installedLock(),
  });
  // An archive cut before `src/cli/main.mjs` changed.
  const stale = gzip(
    writeTar(
      [
        ...Object.entries({ ...CHECKOUT, "src/cli/main.mjs": "export const main = () => 7;\n" }),
        ...Object.entries(INSTALLED).filter(([file]) => file.startsWith("node_modules/commander/")),
      ].map(([file, text]) => ({ path: `package/${file}`, mode: 0o644, data: Buffer.from(text) })),
      0,
    ),
  );
  const archive = path.join(app, "stale.tgz");
  await fs.writeFile(archive, stale);
  const out = path.join(app, "out");
  const result = spawnSync(
    process.execPath,
    [
      path.join(app, "tools/release/archive.mjs"),
      "assemble",
      "--package",
      archive,
      "--out",
      out,
      "--platform",
      "all",
      "--official",
    ],
    { cwd: app, encoding: "utf8", timeout: 120_000 },
  );
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /archive_pack_mismatch:packed_file_differs:src\/cli\/main\.mjs/u);
  assert.deepEqual(await fs.readdir(out).catch(() => []), []);
});
