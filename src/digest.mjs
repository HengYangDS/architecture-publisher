import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { refuse } from "./refusal.mjs";

/**
 * The digests of a delivery's files, shared by the build that writes them and the delivery's own checks.
 */

/**
 * Digest records of every regular file under a directory, sorted by relative path.
 * @param {string} root
 * @param {Set<string>} [skip]
 * @returns {Promise<Array<{ path: string, bytes: number, sha256: string }>>}
 */
export async function digestTree(root, skip = new Set()) {
  const out = [];
  const walk = async (directory) => {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      const relative = path.relative(root, full).split(path.sep).join("/");
      if (skip.has(relative)) continue;
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) {
        const bytes = await fs.readFile(full);
        out.push({
          path: relative,
          bytes: bytes.length,
          sha256: createHash("sha256").update(bytes).digest("hex"),
        });
      } else refuse("delivery_entry_invalid", `${relative} is neither a file nor a directory.`);
    }
  };
  await walk(root);
  // Each entry is visited once, so two paths are never equal: the order needs no arm for that case.
  return out.sort((a, b) => (a.path < b.path ? -1 : 1));
}
