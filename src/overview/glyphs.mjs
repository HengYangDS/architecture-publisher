import path from "node:path";
import { HOUSE } from "../house.mjs";
import { refuse } from "../refusal.mjs";
import { verifySupply } from "../supply.mjs";
import { parseFontFile } from "../typeface.mjs";

/**
 * Typst draws a character no available face holds as an empty box and does not warn, so the
 * overview's text is checked against the faces Typst may use: the house faces and the bundled
 * CJK face.
 */

/** @type {Promise<(character: string) => boolean> | null} */
let coverage = null;

async function loadCoverage() {
  const [house, fonts] = await Promise.all([verifySupply("house"), verifySupply("fonts")]);
  const files = [
    ...house.manifest.files
      .filter((file) => file.family)
      .map((file) => ({ filePath: path.join(house.root, file.path), keepBuffer: true })),
    ...fonts.manifest.files
      .filter((file) => file.family === HOUSE.faces.han)
      .map((file) => ({ filePath: path.join(fonts.root, file.path), keepBuffer: false })),
  ];
  const faces = await Promise.all(
    files.map(({ filePath, keepBuffer }) => parseFontFile(filePath, { keepBuffer })),
  );
  return (character) =>
    /\s/u.test(character) || faces.some((held) => held.parsed.charToGlyphIndex(character) !== 0);
}

/**
 * Refuse overview text with a character no face draws.
 * @param {Array<{ text: string, x: number, y: number }>} boxes
 */
export async function requireOverviewGlyphs(boxes) {
  coverage ??= loadCoverage();
  const draws = await coverage;
  /** @type {Array<import("../refusal.mjs").Problem>} */
  const problems = boxes.flatMap((box) => {
    const missing = [...new Set(Array.from(box.text))].filter((character) => !draws(character));
    return missing.length
      ? [
          {
            code: "overview_glyph_missing",
            message: `${JSON.stringify(box.text.slice(0, 48))} at ${Math.round(box.x)},${Math.round(box.y)} pt has characters no bundled face draws: ${missing.join(" ")}`,
          },
        ]
      : [];
  });
  if (problems.length)
    refuse(
      "overview_glyph_missing",
      "Some overview text cannot be drawn with the bundled faces.",
      problems,
    );
}
