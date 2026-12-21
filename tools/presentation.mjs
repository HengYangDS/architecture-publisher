// The repository tools' presentation module, the one place their result lines (standard output) and diagnostic
// lines (standard error) are written. The Screen Surface standard of the product design contract asks every
// screen write to go through a presentation module; the `[screen].modules` declaration follows once the bound
// ETHOS reads it.

/**
 * Write one result line to standard output.
 * @param {string} line
 * @param {import("node:stream").Writable} [stream]
 */
export function say(line, stream = process.stdout) {
  stream.write(`${line}\n`);
}

/**
 * Write one JSON document on a line of standard output.
 * @param {unknown} value
 * @param {import("node:stream").Writable} [stream]
 */
export function sayJson(value, stream = process.stdout) {
  stream.write(`${JSON.stringify(value)}\n`);
}

/**
 * Write one diagnostic line to standard error.
 * @param {string} line
 * @param {import("node:stream").Writable} [stream]
 */
export function diagnose(line, stream = process.stderr) {
  stream.write(`${line}\n`);
}
