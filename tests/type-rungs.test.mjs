import assert from "node:assert/strict";
import test from "node:test";
import { resolveRungs } from "../src/type.mjs";

test("a size no leading band names is set at the ladder's own leading", () => {
  // A ladder's bands lead a size looser as it shrinks and the text size at 1.08; a ladder that names no band at all,
  // and a size past every band, both take the share the module holds for a size no band names.
  const none = resolveRungs({ anchor: 16, ratio: 1.2, leading: [] }, { text: 0 }, 4);
  assert.deepEqual(none.text, { size: 16, pitch: 24 });
  const past = resolveRungs(
    {
      anchor: 16,
      ratio: 1.2,
      leading: [
        [16, 1.5],
        [0, 1.08],
      ],
    },
    { title: 1 },
    4,
  );
  assert.deepEqual(past.title, { size: 19, pitch: 20 });
});
