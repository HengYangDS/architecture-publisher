import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { includedPackages } from "../tools/supply/notices.mjs";

const sha = (text) => createHash("sha256").update(text).digest("hex");
const MIT = "MIT License\n\nCopyright (c) a holder\n";

/**
 * A repository with the given locked packages (`lockPath` to manifest, licence file and lock entry) and a licences
 * directory holding the declared table and its texts; the notices of a bundle whose inputs are `inputs`.
 */
async function notices({ packages, declared, texts = { "w-LICENSE": MIT }, inputs }) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "archpub-supply-notices-"));
  try {
    const lock = { packages: { "": {} } };
    for (const [
      lockPath,
      { name, version, license, file = MIT, locked = version },
    ] of Object.entries(packages)) {
      await fs.mkdir(path.join(root, lockPath), { recursive: true });
      await fs.writeFile(
        path.join(root, lockPath, "package.json"),
        JSON.stringify({ name, version, ...(license ? { license } : {}) }),
      );
      if (file) await fs.writeFile(path.join(root, lockPath, "LICENSE"), file);
      lock.packages[lockPath] = { version: locked, integrity: `sha512-${name}` };
    }
    await fs.writeFile(path.join(root, "package-lock.json"), JSON.stringify(lock));
    const licenses = path.join(root, "licenses");
    await fs.mkdir(licenses);
    await fs.writeFile(path.join(licenses, "declared.json"), JSON.stringify(declared));
    for (const [file, text] of Object.entries(texts))
      await fs.writeFile(path.join(licenses, file), text);
    const metafile = { inputs: Object.fromEntries(inputs.map((input) => [input, {}])) };
    return await includedPackages(metafile, { root, licenses });
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
}

const carrier = { "node_modules/c": { name: "c", version: "1.0.0", license: "MIT" } };
const work = (version = "2.0.0", sha256 = sha(MIT)) => [
  {
    name: "w",
    version,
    license: "MIT",
    texts: [{ file: "w-LICENSE", sha256, basis: "w's LICENSE" }],
  },
];
const carried = (paths, at = "c@1.0.0") => ({ packages: {}, embedded: { [at]: paths } });

test("a carried work is named once within its carrier, by a file or a directory it lies in", async () => {
  const file = await notices({
    packages: carrier,
    declared: carried({ "dist/x.mjs": work() }),
    inputs: ["node_modules/c/dist/x.mjs", "node_modules/c/index.js"],
  });
  assert.deepEqual(
    file.embedded.map(({ path: where, within, name }) => [where, within, name]),
    [["node_modules/c/dist/x.mjs", "node_modules/c", "w"]],
  );
  assert.match(
    file.notices.toString(),
    /^===== w@2\.0\.0, within c@1\.0\.0 \(MIT\) =====\nText: w's LICENSE\n/mu,
  );
  // A package another vendors inside its own files, outside the lock, belongs to that carrier.
  const vendored = await notices({
    packages: carrier,
    declared: carried({ "dist/node_modules/v/": work() }),
    inputs: ["node_modules/c/dist/node_modules/v/index.js"],
  });
  assert.deepEqual(
    vendored.packages.map(({ lockPath }) => lockPath),
    ["node_modules/c"],
  );
});

/** Each refusal, with the state that makes it fire. */
const REFUSALS = [
  [
    "a declared package the bundle leaves out",
    { declared: { packages: { "z@1.0.0": { license: "MIT" } }, embedded: {} }, texts: {} },
    /declared_unused:z@1\.0\.0$/u,
  ],
  [
    "a work whose carrier moved to another version",
    { declared: carried({ "dist/x.mjs": work() }, "c@0.9.0") },
    /declared_unused:c@0\.9\.0:dist\/x\.mjs$/u,
  ],
  [
    "a file named exactly, beside which another file is bundled",
    { declared: carried({ "dist/x.mjs": work() }), inputs: ["node_modules/c/dist/x.mjs.map"] },
    /declared_unused:c@1\.0\.0:dist\/x\.mjs$/u,
  ],
  [
    "a licence the manifest and the table both give",
    { declared: { packages: { "c@1.0.0": { license: "MIT" } }, embedded: {} }, texts: {} },
    /declared_twice:c@1\.0\.0$/u,
  ],
  [
    "a kept text whose bytes changed",
    { declared: carried({ "dist/x.mjs": work("2.0.0", sha("other")) }) },
    /license_drift$/u,
  ],
  [
    "a text no entry names",
    { declared: carried({ "dist/x.mjs": work() }), texts: { "w-LICENSE": MIT, "orphan.txt": MIT } },
    /license_text_unused:orphan\.txt$/u,
  ],
  [
    "a vendored package no declared directory holds",
    {
      declared: { packages: {}, embedded: {} },
      texts: {},
      inputs: ["node_modules/c/dist/node_modules/v/index.js"],
    },
    /lock_mismatch:node_modules\/c\/dist\/node_modules\/v$/u,
  ],
];

for (const [title, state, refusal] of REFUSALS)
  test(`the notices refuse ${title}`, async () => {
    await assert.rejects(
      notices({ packages: carrier, inputs: ["node_modules/c/dist/x.mjs"], ...state }),
      refusal,
    );
  });
