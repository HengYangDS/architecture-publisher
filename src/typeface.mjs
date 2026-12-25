import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { verifySupply } from "./supply.mjs";

/**
 * The font files parsed, keyed by their path. A face is a whole file read and parsed, hundreds of megabytes for
 * the CJK faces, and the same file is named by several roles, by several page styles and by the overview's glyph
 * check; it is read and parsed once. The pending parse is held rather than the finished face, so callers that ask
 * for the same file together await one parse.
 * @type {Map<string, Promise<{ parsed: any, buffer: ArrayBuffer | null, kerning?: (left: number, right: number) => number }>>}
 */
const parsed = new Map();

/** The bundled font reader, loaded once. */
/** @type {Promise<any> | null} */
let reader = null;

async function opentypeOf() {
  reader ??= (async () => {
    const { root } = await verifySupply("opentype");
    return import(pathToFileURL(path.join(root, "opentype.mjs")).href);
  })();
  return reader;
}

/**
 * A font file's face, parsed once per process. `keepBuffer` holds the bytes the face was parsed from for the
 * house faces, whose pair kerning is read from them; a caller that asks for a file the house names passes it.
 * @param {string} filePath @param {{ keepBuffer?: boolean }} [options]
 */
export async function parseFontFile(filePath, { keepBuffer = false } = {}) {
  let pending = parsed.get(filePath);
  if (!pending) {
    pending = (async () => {
      const opentype = await opentypeOf();
      const bytes = await fs.readFile(filePath);
      const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      return { parsed: opentype.parse(buffer), buffer: keepBuffer ? buffer : null };
    })();
    parsed.set(filePath, pending);
    pending.catch(() => {
      if (parsed.get(filePath) === pending) parsed.delete(filePath);
    });
  }
  return pending;
}
