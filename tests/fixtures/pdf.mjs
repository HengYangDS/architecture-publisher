import zlib from "node:zlib";

/**
 * A PDF's streams inflated where they are Flate-compressed, and its text outside them: enough to count a print
 * edition's pages, links and attachments and to find its metadata without a PDF library.
 * @param {Buffer} pdf
 * @returns {{ text: string, streams: Buffer[] }}
 */
export function readPdf(pdf) {
  const streams = [];
  const outside = [];
  let at = 0;
  const marker = /stream\r?\n/gu;
  const source = pdf.toString("latin1");
  for (let match = marker.exec(source); match; match = marker.exec(source)) {
    const start = match.index + match[0].length;
    const end = source.indexOf("endstream", start);
    if (end < 0) break;
    outside.push(source.slice(at, match.index));
    const raw = pdf.subarray(start, end);
    try {
      streams.push(zlib.inflateSync(raw));
    } catch {
      streams.push(raw);
    }
    at = end + "endstream".length;
    marker.lastIndex = at;
  }
  outside.push(source.slice(at));
  return {
    text: [...outside, ...streams.map((stream) => stream.toString("latin1"))].join("\n"),
    streams,
  };
}

/**
 * How many times a pattern occurs in a PDF's text and inflated streams.
 * @param {Buffer} pdf
 * @param {RegExp} pattern a global pattern
 */
export const countIn = (pdf, pattern) => [...readPdf(pdf).text.matchAll(pattern)].length;

/** The object references a piece of PDF source names, in the order it names them. */
const refsIn = (text) => [...text.matchAll(/(\d+) 0 R/gu)].map((match) => Number(match[1]));

/** The text of an outline item's or a destination's title, whether the PDF writes it as hex or as a literal. */
const titleOf = (body) => {
  const hex = /\/Title\s*<([0-9A-Fa-f\s]*)>/u.exec(body);
  if (hex) {
    const bytes = Buffer.from(hex[1].replace(/\s/gu, ""), "hex");
    return bytes[0] === 0xfe && bytes[1] === 0xff
      ? new TextDecoder("utf-16be").decode(bytes.subarray(2))
      : bytes.toString("latin1");
  }
  const literal = /\/Title\s*\(((?:\\.|[^\\)])*)\)/u.exec(body);
  return literal ? literal[1].replace(/\\(.)/gu, "$1") : "";
};

/**
 * A PDF's structure without a PDF library, as Typst writes it: uncompressed objects, the page tree under `/Kids`,
 * the named destinations under `/Dests`, each page's link annotations and the outline's items. Every destination is
 * resolved to the page it names.
 * @param {Buffer} pdf
 * @returns {{
 *   pageCount: number,
 *   pageOf: (object: number) => number | null,
 *   names: Map<string, number>,
 *   links: { page: number, kind: "name" | "ref" | "uri" | "unknown", name?: string, target?: number }[],
 *   outline: { title: string, target: number | null }[],
 * }}
 */
export function readPdfStructure(pdf) {
  const source = pdf.toString("latin1");
  const objects = new Map();
  const headers = [...source.matchAll(/^(\d+) 0 obj\r?\n/gmu)];
  for (const [at, header] of headers.entries()) {
    const start = header.index + header[0].length;
    const end = at + 1 < headers.length ? headers[at + 1].index : source.length;
    objects.set(Number(header[1]), source.slice(start, end).replace(/\r?\nendobj\s*$/u, ""));
  }

  const pageObjects = [];
  const walk = (object) => {
    const body = objects.get(object) ?? "";
    if (/\/Type\s*\/Page(?![a-zA-Z])/u.test(body)) {
      pageObjects.push(object);
      return;
    }
    const kids = /\/Kids\s*\[([^\]]*)\]/u.exec(body);
    if (kids) for (const kid of refsIn(kids[1])) walk(kid);
  };
  const catalog = [...objects].find(
    ([, body]) => /\/Type\s*\/Pages/u.test(body) && !/\/Parent/u.test(body),
  );
  if (catalog) walk(catalog[0]);
  const index = new Map(pageObjects.map((object, at) => [object, at + 1]));

  /** The page a destination names: a page object itself, or the destination array's first entry. */
  const pageOf = (object) => {
    let at = object;
    for (let depth = 0; depth < 4; depth++) {
      if (index.has(at)) return index.get(at);
      const body = objects.get(at) ?? "";
      const array = /^\s*\[\s*(\d+) 0 R/u.exec(body);
      if (!array) return null;
      at = Number(array[1]);
    }
    return null;
  };

  const names = new Map();
  const collectNames = (object) => {
    const body = objects.get(object) ?? "";
    const leaf = /\/Names\s*\[([\s\S]*?)\]/u.exec(body);
    if (leaf)
      for (const match of leaf[1].matchAll(/\(([^)]*)\)\s*(\d+) 0 R/gu))
        names.set(match[1], Number(match[2]));
    const kids = /\/Kids\s*\[([^\]]*)\]/u.exec(body);
    if (kids) for (const kid of refsIn(kids[1])) collectNames(kid);
  };
  const dests = /\/Dests\s+(\d+) 0 R/u.exec(source);
  const inline = /\/Dests\s*<</u.exec(source);
  if (dests) collectNames(Number(dests[1]));
  else if (inline) {
    // The catalog may hold the tree itself: `/Dests<</Names[...]>>`.
    const leaf = /\/Names\s*\[([\s\S]*?)\]/u.exec(source.slice(inline.index));
    if (leaf)
      for (const match of leaf[1].matchAll(/\(([^)]*)\)\s*(\d+) 0 R/gu))
        names.set(match[1], Number(match[2]));
  }

  const links = [];
  for (const [at, object] of pageObjects.entries()) {
    const page = at + 1;
    const annots = /\/Annots\s*\[([^\]]*)\]/u.exec(objects.get(object) ?? "");
    for (const ref of annots ? refsIn(annots[1]) : []) {
      const body = objects.get(ref) ?? "";
      const named = /\/Dest\s*\(([^)]*)\)/u.exec(body);
      if (named) {
        links.push({ page, kind: "name", name: named[1], target: pageOf(names.get(named[1])) });
        continue;
      }
      const destination = /\/Dest\s+(\d+) 0 R/u.exec(body) ?? /\/Dest\s*\[\s*(\d+) 0 R/u.exec(body);
      if (destination) {
        links.push({ page, kind: "ref", target: pageOf(Number(destination[1])) });
        continue;
      }
      links.push({ page, kind: /\/URI\s*\(/u.test(body) ? "uri" : "unknown" });
    }
  }

  const outline = [];
  const outlines = [...objects].find(([, body]) => /\/Type\s*\/Outlines/u.test(body));
  const first = outlines ? /\/First\s+(\d+) 0 R/u.exec(outlines[1]) : null;
  let item = first ? Number(first[1]) : null;
  while (item !== null) {
    const body = objects.get(item) ?? "";
    const named = /\/Dest\s*\(([^)]*)\)/u.exec(body);
    const destination = /\/Dest\s+(\d+) 0 R/u.exec(body) ?? /\/Dest\s*\[\s*(\d+) 0 R/u.exec(body);
    outline.push({
      title: titleOf(body),
      target: named
        ? pageOf(names.get(named[1]))
        : destination
          ? pageOf(Number(destination[1]))
          : null,
    });
    const next = /\/Next\s+(\d+) 0 R/u.exec(body);
    item = next ? Number(next[1]) : null;
  }

  return { pageCount: pageObjects.length, pageOf, names, links, outline };
}
