import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const compare = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

function packageLockPath(input) {
  const parts = input.replaceAll("\\", "/").replace(/\/$/u, "").split("/");
  const index = parts.lastIndexOf("node_modules");
  if (index < 0 || !parts[index + 1]) throw Error("likec4_supply_input_outside_packages");
  const count = parts[index + 1].startsWith("@") ? 2 : 1;
  if (!parts[index + count]) throw Error("likec4_supply_package_path_invalid");
  const selected = parts.slice(0, index + count + 1);
  if (selected.some((part) => part === ".." || part === ""))
    throw Error("likec4_supply_package_path_invalid");
  return selected.join("/");
}

/** `name@version` of a package the lock names, by its entry's name (an alias) or its path. */
function lockIdentity(lockPath, entry) {
  const name = entry.name ?? lockPath.slice(lockPath.lastIndexOf("node_modules/") + 13);
  return `${name}@${entry.version}`;
}

/**
 * Where each declared embedded work lies: under the lock path of its carrier at the declared version, a relative path
 * ending in `/` naming a directory and any other naming one file. A carrier the lock holds at another version has no
 * place, so its works go unused and are refused until a move reads them again.
 */
function embeddedPlaces(lock, embedded) {
  const lockPaths = Object.entries(lock.packages ?? {}).filter(([lockPath]) => lockPath);
  return Object.entries(embedded).flatMap(([carrier, paths]) =>
    lockPaths
      .filter(([lockPath, entry]) => lockIdentity(lockPath, entry) === carrier)
      .flatMap(([within]) =>
        Object.entries(paths).map(([relative, works]) => ({
          key: `${carrier}:${relative}`,
          prefix: `${within}/${relative}`,
          directory: relative.endsWith("/"),
          within,
          works,
        })),
      ),
  );
}

/**
 * The packages a bundle includes, the works they carry inside their own files and the notices of both, from the
 * bundle's metafile, the repository's lock and installed packages (`root`) and the declared table with its kept texts
 * (`licenses`). What the bundled files leave out is declared once in `licenses/declared.json`, bound to digests:
 * - `packages`, by `name@version`: the licence a locked package's manifest does not name, the digest of its one
 *   licence file where that file alone states the licence, or the texts kept here where it ships none.
 * - `embedded`, by the carrier's `name@version` and a path inside it: the works a locked package carries inside its own
 *   files, each with its name, its version where it is established, its licence and kept texts. A work several
 *   packages carry has one notice that names each carrier.
 * A kept text names where it was read (`basis`), printed above it in the notices; a statement archpub writes where no
 * text is published says so in its basis. An entry the bundle does not use and a text no entry names are refused, so a
 * supply move cannot leave a stale one.
 */
export async function includedPackages(
  metafile,
  { root = repository, licenses = path.join(repository, "tools/supply/licenses") } = {},
) {
  const declared = JSON.parse(await fs.readFile(path.join(licenses, "declared.json"), "utf8"));
  const facts = [
    ...Object.values(declared.packages),
    ...Object.values(declared.embedded).flatMap((paths) => Object.values(paths).flat()),
  ];
  const named = new Set(facts.flatMap(({ texts = [] }) => texts.map(({ file }) => file)));
  const unnamed = (await fs.readdir(licenses)).filter(
    (file) => file !== "declared.json" && !named.has(file),
  );
  if (unnamed.length) throw Error(`likec4_supply_license_text_unused:${unnamed.sort().join(",")}`);

  /** Kept texts, each refused when its bytes are not the ones declared, under the line naming its source. */
  const keptTexts = async (texts) => {
    const parts = [];
    for (const { file, sha256, basis } of texts) {
      const bytes = await fs.readFile(path.join(licenses, file));
      if (sha(bytes) !== sha256 || !basis) throw Error("likec4_supply_license_drift");
      parts.push(`Text: ${basis}\n\n${bytes.toString("utf8").trimEnd()}`);
    }
    return parts.join("\n\n");
  };

  const ownText = async (packagePath, name, fact) => {
    const directory = path.join(root, ...packagePath.split("/"));
    const entries = await fs.readdir(directory, { withFileTypes: true });
    const notices = entries
      .filter(({ name: file }) => /^(?:licen[cs]e|copying|notice)(?:[._-]|$)/iu.test(file))
      .sort((left, right) => compare(left.name, right.name));
    if (!notices.length) throw Error(`likec4_supply_license_missing:${name}`);
    const parts = [];
    for (const entry of notices) {
      if (!entry.isFile() || entry.isSymbolicLink()) throw Error("likec4_supply_license_invalid");
      const bytes = await fs.readFile(path.join(directory, entry.name));
      if (fact?.sha256 && (notices.length !== 1 || sha(bytes) !== fact.sha256))
        throw Error("likec4_supply_license_drift");
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (!text.trim()) throw Error("likec4_supply_license_invalid");
      parts.push(text.trimEnd());
    }
    return parts.join("\n\n");
  };

  /** A package the lock names: its manifest agrees with the lock, and what it leaves out is declared. */
  const lockedPackage = async (lockPath, locked, used) => {
    const manifest = JSON.parse(
      await fs.readFile(path.join(root, ...lockPath.split("/"), "package.json"), "utf8"),
    );
    if (!manifest.name || !manifest.version || locked.version !== manifest.version)
      throw Error(`likec4_supply_lock_mismatch:${lockPath}`);
    const identity = `${manifest.name}@${manifest.version}`;
    const fact = declared.packages[identity];
    if (fact) used.add(identity);
    if (manifest.license !== undefined && fact?.license !== undefined)
      throw Error(`likec4_supply_declared_twice:${identity}`);
    return {
      name: manifest.name,
      version: manifest.version,
      license: manifest.license ?? fact?.license,
      notice: fact?.texts
        ? await keptTexts(fact.texts)
        : await ownText(lockPath, manifest.name, fact),
    };
  };

  const lock = JSON.parse(await fs.readFile(path.join(root, "package-lock.json"), "utf8"));
  const inputs = Object.keys(metafile.inputs).map((input) => input.replaceAll("\\", "/"));
  const places = embeddedPlaces(lock, declared.embedded);
  const used = new Set();
  const placed = new Set();
  const packagePaths = new Set();
  for (const input of inputs) {
    const covering = places
      .filter(({ prefix, directory }) => (directory ? input.startsWith(prefix) : input === prefix))
      .sort((left, right) => right.prefix.length - left.prefix.length);
    for (const place of covering) {
      used.add(place.key);
      placed.add(place);
    }
    const lockPath = packageLockPath(input);
    // A file of a work carried inside a package, which the lock does not name, belongs to its carrier.
    packagePaths.add(covering.length && !lock.packages?.[lockPath] ? covering[0].within : lockPath);
  }
  // One notice a work: a work several packages carry is named once, with each carrier.
  const noticesByIdentity = new Map();
  const recordNotice = (identity, license, text, within) => {
    const prior = noticesByIdentity.get(identity);
    if (prior && (prior.license !== license || prior.text !== text))
      throw Error("likec4_supply_license_conflict");
    const notice = prior ?? { license, text, within: new Set(), own: false };
    if (within) notice.within.add(within);
    else notice.own = true;
    noticesByIdentity.set(identity, notice);
  };
  const packages = [];
  const carriers = new Map();
  for (const lockPath of [...packagePaths].sort(compare)) {
    const locked = lock.packages?.[lockPath];
    if (!locked || typeof locked.integrity !== "string")
      throw Error(`likec4_supply_lock_mismatch:${lockPath}`);
    const { name, version, license, notice } = await lockedPackage(lockPath, locked, used);
    if (typeof license !== "string" || !license) throw Error("likec4_supply_license_undeclared");
    carriers.set(lockPath, `${name}@${version}`);
    recordNotice(`${name}@${version}`, license, notice, undefined);
    packages.push({
      lockPath,
      name,
      version,
      license,
      integrity: locked.integrity,
      noticeSha256: sha(Buffer.from(notice)),
    });
  }
  const embedded = [];
  for (const { prefix, within, works } of [...placed].sort((left, right) =>
    compare(left.prefix, right.prefix),
  )) {
    for (const { name, version, license, texts } of works) {
      if (!name || !license || !texts?.length) throw Error("likec4_supply_license_undeclared");
      const notice = await keptTexts(texts);
      recordNotice(version ? `${name}@${version}` : name, license, notice, carriers.get(within));
      embedded.push({
        path: prefix,
        within,
        name,
        ...(version ? { version } : {}),
        license,
        noticeSha256: sha(Buffer.from(notice)),
      });
    }
  }
  const unused = [
    ...Object.keys(declared.packages),
    ...Object.entries(declared.embedded).flatMap(([carrier, paths]) =>
      Object.keys(paths).map((relative) => `${carrier}:${relative}`),
    ),
  ].filter((key) => !used.has(key));
  if (unused.length) throw Error(`likec4_supply_declared_unused:${unused.join(",")}`);
  const notices = Buffer.from(
    [...noticesByIdentity]
      .sort(([left], [right]) => compare(left, right))
      .map(([identity, { license, text, within, own }]) => {
        const carried = [...within].sort(compare).join(" and ");
        const where = carried ? `, ${own ? "and " : ""}within ${carried}` : "";
        return `===== ${identity}${where} (${license}) =====\n${text}\n`;
      })
      .join("\n"),
  );
  return { packages, embedded, notices };
}
