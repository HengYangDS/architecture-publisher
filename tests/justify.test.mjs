import assert from "node:assert/strict";
import test from "node:test";
import { justify } from "../src/poster/justify.mjs";

// A figure's rows are spread to its region's height: the channels between them deepen by one factor, and no card grows.

test("a layout is spread to its height by its channels alone, and one row is centred", () => {
  const layout = {
    height: 100,
    channels: [
      { index: 0, top: 0, bottom: 40, labelRows: [] },
      { index: 1, top: 60, bottom: 100, labelRows: [] },
    ],
    rows: [{ top: 0 }, { top: 40 }, { top: 100 }],
    cards: new Map([["a", { x: 0, y: 40, width: 10, height: 20 }]]),
    paths: [],
    labels: [],
    arrows: [],
  };
  const spread = justify(layout, 160);
  assert.deepEqual([spread.height, spread.stretch, spread.padding], [160, 1.75, 0]);
  assert.deepEqual(spread.cards.get("a"), { x: 0, y: 70, width: 10, height: 20 });
  const alone = justify(
    {
      ...layout,
      height: 30,
      // A wire runs under the one row, in a channel that holds no two rows apart.
      channels: [{ index: 0, top: 20, bottom: 30, labelRows: [] }],
      rows: [{ top: 0 }],
      cards: new Map([["a", { y: 0, height: 20 }]]),
    },
    100,
  );
  assert.deepEqual([alone.stretch, alone.padding, alone.cards.get("a").y], [1, 70, 35]);
});

test("a label stays centred on its line when the channel it stands in is stretched", () => {
  // A wire turns across a channel of 40 points at 24, and its label of 16 stands centred on that run. Stretched to a
  // target that grows the channel, the run moves to its mapped height and the label, its size kept, moves with it.
  const layout = {
    height: 60,
    channels: [{ index: 0, top: 0, bottom: 40, labelRows: [] }],
    rows: [{ top: 0 }, { top: 40 }],
    cards: new Map(),
    paths: [
      {
        relations: [],
        points: [
          [10, 0],
          [10, 24],
          [50, 24],
          [50, 40],
        ],
      },
    ],
    labels: [{ relations: [], x: 22, y: 16, width: 16, height: 16, lines: [] }],
    arrows: [],
  };
  const stretched = justify(layout, 100);
  assert.equal(stretched.stretch, 2);
  const [label] = stretched.labels;
  const run = stretched.paths[0].points[1][1];
  assert.equal(label.height, 16);
  assert.equal(label.y + label.height / 2, run);
});
