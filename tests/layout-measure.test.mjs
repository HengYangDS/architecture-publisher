import assert from "node:assert/strict";
import test from "node:test";
import { measureLayout, measureSheet } from "../src/layout/measure.mjs";
import { measureFree } from "../src/poster/compose/free.mjs";

const relation = (id) => [{ id }];
const path = (id, ...points) => ({ relations: relation(id), points });
const label = (id, x, y, width = 40, height = 20) => ({
  relations: relation(id),
  x,
  y,
  width,
  height,
});
const geometry = (parts) => ({ cards: new Map(), paths: [], labels: [], boundary: null, ...parts });
const codes = (measured) => measured.defects.map(({ code, relations }) => `${code} ${relations}`);

test("clean geometry reports its crossings and bends", () => {
  const measured = measureLayout(
    geometry({
      paths: [
        path("a", [0, 0], [0, 100]),
        path("b", [-50, 50], [50, 50]),
        path("c", [100, 0], [100, 40], [200, 40], [200, 100]),
      ],
      labels: [label("c", 130, 30)],
    }),
  );
  assert.deepEqual(measured, {
    crossings: 1,
    bends: 2,
    defects: [],
    routes: [],
    crossed: ["a", "b"],
  });
});

test("diagonal, shared and card-crossing wires are defects", () => {
  const measured = measureLayout(
    geometry({
      cards: new Map([["card", { x: 300, y: 0, width: 100, height: 60 }]]),
      paths: [
        path("diagonal", [0, 0], [10, 10]),
        path("v1", [50, 0], [50, 100]),
        path("v2", [50, 50], [50, 150]),
        path("h1", [100, 200], [200, 200]),
        path("h2", [150, 200], [250, 200]),
        path("through", [350, -10], [350, 70]),
      ],
    }),
  );
  assert.deepEqual(codes(measured), [
    "layout_wire_diagonal diagonal",
    "layout_wire_shared v1 v2",
    "layout_wire_shared h1 h2",
    "layout_wire_through_card through",
  ]);
  assert.equal(measured.defects.at(-1).card, "card");
});

test("labels may not overlap labels, cards, other wires or the boundary edge", () => {
  const measured = measureLayout(
    geometry({
      cards: new Map([["card", { x: 0, y: 0, width: 100, height: 60 }]]),
      paths: [path("wire", [300, 0], [300, 200]), path("own", [500, 0], [500, 100])],
      labels: [
        label("one", 150, 100),
        label("two", 160, 105),
        label("on-card", 80, 10),
        label("on-wire", 290, 50),
        label("own", 490, 50),
        label("edge", 595, 50),
      ],
      boundary: { x: 600, y: 0, width: 200, height: 200 },
    }),
  );
  assert.deepEqual(codes(measured), [
    "layout_label_collision one two",
    "layout_label_collision on-card",
    "layout_label_collision on-wire wire",
    "layout_label_collision edge",
  ]);
  assert.equal(measured.defects[1].card, "card");
});

test("route defects are counted, not refused", () => {
  const connecting = (id, from, ...points) => ({ relations: [{ id, from, to: "far" }], points });
  const sheet = geometry({
    cards: new Map([
      ["beside", { x: 1000, y: 100, width: 100, height: 60 }],
      ["fan", { x: 1450, y: 200, width: 250, height: 60 }],
    ]),
    paths: [
      path("near-a", [0, 0], [0, 100]),
      path("near-b", [12, 0], [12, 100]),
      path("end-a", [200, 0], [200, 50]),
      path("end-b", [200, 60], [200, 120]),
      path("labelled", [400, 0], [400, 100]),
      // 30 apart for 200: beyond the parallel spacing, but long enough to read as one.
      path("bus-a", [800, 0], [800, 200]),
      path("bus-b", [830, 0], [830, 200]),
      // Each turns 30 above or below the card; only one connects it.
      connecting("by-card", "near", [1050, 0], [1050, 70], [1200, 70]),
      connecting("owned", "beside", [1080, 160], [1080, 190], [1200, 190]),
      // The ports of one side of a card stand nearer than two wires may run: in and out of one card, and two out
      // of one, are that side's own ports where they stand on it. The same two laid alongside away from the card
      // are read as any two wires are.
      {
        relations: [{ id: "away-one", from: "fan", to: "one" }],
        points: [
          [2000, 0],
          [2000, 200],
        ],
      },
      {
        relations: [{ id: "away-two", from: "fan", to: "two" }],
        points: [
          [2030, 0],
          [2030, 200],
        ],
      },
      {
        relations: [{ id: "fan-in", from: "far", to: "fan" }],
        points: [
          [1500, 0],
          [1500, 200],
        ],
      },
      {
        relations: [{ id: "fan-out", from: "fan", to: "far" }],
        points: [
          [1530, 0],
          [1530, 200],
        ],
      },
      {
        relations: [{ id: "fan-one", from: "fan", to: "one" }],
        points: [
          [1600, 0],
          [1600, 200],
        ],
      },
      {
        relations: [{ id: "fan-two", from: "fan", to: "two" }],
        points: [
          [1630, 0],
          [1630, 200],
        ],
      },
    ],
    labels: [label("other", 410, 40)],
    arrows: [
      { relations: relation("head-a"), x: 600, y: 100 },
      { relations: relation("head-b"), x: 610, y: 100 },
    ],
    arrow: 9,
  });
  // The sides of a drawing sheet's cards share their length among their wires, so its ports are excused the room two
  // wires keep alongside; the grid of tiers is measured without that, and reads the same ports as any two wires.
  const measured = measureLayout(sheet, { evenSides: true });
  assert.ok(measureLayout(sheet).routes.length > measured.routes.length);
  assert.deepEqual(measured.defects, []);
  assert.deepEqual(
    measured.routes.map(({ kind, relations }) => `${kind} ${relations}`),
    [
      "route_wires_close near-a near-b",
      "route_wire_continued end-a end-b",
      "route_wires_alongside bus-a bus-b",
      "route_wires_alongside away-one away-two",
      "route_turn_by_card by-card beside",
      "route_arrows_close head-a head-b",
      "route_label_near_wire other labelled",
    ],
  );
});

test("runs in line across another wire and wires that hook past each other are route defects", () => {
  const between = (id, from, to, ...points) => ({ relations: [{ id, from, to }], points });
  const measured = measureLayout(
    geometry({
      paths: [
        // Two runs in line on one row, 150 apart, with a third relation's wire
        // crossing between them: read as one line that jumps it.
        between("left", "a", "b", [0, 0], [0, 50], [200, 50], [200, 100]),
        between("right", "c", "d", [350, 0], [350, 50], [600, 50], [600, 100]),
        between("down", "e", "f", [275, 0], [275, 100]),
        // The same runs out of one card are its fan, which reads true in line.
        between("fan-a", "g", "h", [0, 300], [0, 350], [200, 350], [200, 400]),
        between("fan-b", "g", "i", [350, 300], [350, 350], [600, 350], [600, 400]),
        between("fan-c", "j", "k", [275, 300], [275, 400]),
        // 24 apart, each turning inside the other's length: they hook past each other.
        between("hook-a", "l", "m", [890, 584], [996, 584], [996, 640]),
        between("hook-b", "n", "o", [1020, 480], [1020, 608], [1356, 608]),
      ],
    }),
  );
  assert.deepEqual(measured.defects, []);
  assert.deepEqual(
    measured.routes.map(({ kind, relations }) => `${kind} ${relations}`),
    ["route_wire_jumps left right", "route_wires_interlock hook-a hook-b"],
  );
});

test("a label on its own run just over another relation's turn is a route defect", () => {
  const measured = measureLayout(
    geometry({
      paths: [
        // A label on its own jog, 30 above another relation's turn under it.
        path("jog", [0, 0], [0, 100], [300, 100], [300, 200]),
        path("turn", [150, 300], [150, 140], [-200, 140]),
        // The same 60 above the turn: clear of it.
        path("clear", [1000, 0], [1000, 100], [1300, 100], [1300, 200]),
        path("far", [1150, 300], [1150, 170], [1250, 170]),
        // A label on a straight wire reads as that wire's, however near a turn.
        path("straight", [600, 0], [600, 300]),
        path("under", [630, 160], [630, 140], [900, 140]),
      ],
      labels: [label("jog", 130, 90), label("clear", 1130, 90), label("straight", 580, 90)],
    }),
  );
  assert.deepEqual(measured.defects, []);
  assert.deepEqual(
    measured.routes.map(({ kind, relations }) => `${kind} ${relations}`),
    ["route_label_over_turn jog turn"],
  );
});

test("a branch between two trunks reads as one line with either trunk", () => {
  const owned = (ids, points, tags) => ({ relations: ids.map((id) => ({ id })), points, ...tags });
  const measured = measureLayout(
    geometry({
      paths: [
        // Card a's out-trunk, and card x's in-trunk: its bar, and its stem on to x at the bar's foot.
        owned(
          ["a-x", "a-y"],
          [
            [0, 0],
            [50, 0],
            [50, 200],
          ],
          { trunk: "trunk|out|a" },
        ),
        owned(
          ["a-x", "b-x"],
          [
            [300, 50],
            [300, 100],
          ],
          { trunk: "trunk|in|x" },
        ),
        owned(
          ["a-x", "b-x"],
          [
            [300, 100],
            [400, 100],
          ],
          { trunk: "trunk|in|x" },
        ),
        // The branch from a's trunk to x's: its run ends at the stem's start, in line with it.
        owned(
          ["a-x"],
          [
            [50, 100],
            [300, 100],
          ],
          { branch: "trunk|out|a trunk|in|x" },
        ),
        owned(
          ["b-x"],
          [
            [200, 50],
            [300, 50],
          ],
          { branch: "trunk|in|x" },
        ),
      ],
    }),
  );
  assert.deepEqual(measured.routes, []);
});

test("lines at a slant are refused on the grid and measured along their own lines where a figure draws them", () => {
  const slanting = geometry({
    cards: new Map([["card", { x: 300, y: 0, width: 100, height: 60 }]]),
    paths: [
      // Two lines that cross at a slant, and two that run on one slanted line.
      path("x1", [0, 0], [100, 100]),
      path("x2", [0, 100], [100, 0]),
      path("s1", [200, 300], [300, 200]),
      path("s2", [250, 250], [350, 150]),
      // A line at a slant through the card.
      path("through", [280, -20], [420, 80]),
      // A line whose label is on it, and another label inside its bounding box but clear of it.
      path("long", [600, 0], [800, 200]),
      // Two lines 7 apart across their length, which read as one.
      path("c1", [0, 400], [200, 600]),
      path("c2", [10, 400], [210, 600]),
    ],
    labels: [label("on", 690, 80), label("off", 740, 20)],
  });
  const grid = measureLayout(slanting);
  assert.deepEqual(
    codes(grid).slice(0, 8),
    ["x1", "x2", "s1", "s2", "through", "long", "c1", "c2"].map(
      (id) => `layout_wire_diagonal ${id}`,
    ),
  );
  const drawn = measureLayout(slanting, { slanting: true });
  assert.equal(drawn.crossings, 1);
  assert.equal(drawn.bends, 0);
  assert.deepEqual(codes(drawn), [
    "layout_wire_shared s1 s2",
    "layout_wire_through_card through",
    "layout_label_collision on long",
  ]);
  assert.deepEqual(codes(grid).slice(8), codes(drawn));
  assert.deepEqual(
    drawn.routes.map(({ kind, relations }) => `${kind} ${relations}`),
    ["route_wires_close c1 c2", "route_label_near_wire on long"],
  );
});

test("measuring reads each point of a wire a fixed number of times, however many wires there are", () => {
  // The measures ask every pair of segments how the two lie to one another, and a channel's search measures every
  // assignment it completes. Where a segment reaches is worked out once, where the segment is made, so the reads
  // of a point grow with the points and not with the pairs.
  const reads = { coordinates: 0 };
  const counted = (point) =>
    new Proxy(point, {
      get(target, key, receiver) {
        if (key === "0" || key === "1") reads.coordinates += 1;
        return Reflect.get(target, key, receiver);
      },
    });
  // Forty wires with two turns each, far enough apart to make no defect.
  const wires = 40;
  const paths = Array.from({ length: wires }, (_, index) => {
    const x = index * 400;
    const points = [
      [x, index * 60],
      [x + 200, index * 60],
      [x + 200, index * 60 + 30],
      [x + 300, index * 60 + 30],
    ];
    return path(`wire-${index}`, ...points.map(counted));
  });
  const points = wires * 4;
  const measured = measureLayout(geometry({ paths }));
  assert.deepEqual(measured, {
    crossings: 0,
    bends: wires * 2,
    defects: [],
    routes: [],
    crossed: [],
  });
  // Each end of each segment is read once, and each turn once more for the cards it may stand beside.
  assert.ok(
    reads.coordinates <= 8 * points,
    `${reads.coordinates} reads of a coordinate for ${points} points of ${wires} wires`,
  );
});

test("a wire that runs past its end and comes back is counted on the sheet", () => {
  const sheet = measureSheet(
    geometry({
      paths: [
        path("level", [0, 0], [0, 100], [50, 100]),
        path("back", [200, 0], [200, 100], [260, 100], [260, 40]),
      ],
    }),
    { width: 400, height: 200 },
  );
  assert.equal(sheet.returns, 1);
});

test("two wires of one card on one line are one line to a reader, so the free measure counts them", () => {
  const free = (/** @type {any[]} */ paths) => ({
    cards: new Map(),
    paths,
    labels: [],
    arrows: [],
    arrow: 0,
    boundary: null,
    unplaced: [],
  });
  const wire = (/** @type {string} */ id, /** @type {string} */ to, ...points) => ({
    relations: [{ id, from: "x", to }],
    points,
  });
  // A card's two wires leaving by one point may share a run: the layout measure reads it as a bus and counts no
  // defect, and the free measure counts the run, since past the card it is one line two relations are named on.
  const bus = free([wire("a", "y", [0, 0], [100, 0]), wire("b", "z", [50, 0], [200, 0])]);
  assert.deepEqual(codes(measureLayout(bus)), []);
  assert.equal(measureFree(bus).shared, 1);
  const cross = free([wire("a", "y", [0, 0], [100, 0]), wire("b", "z", [50, -50], [50, 50])]);
  assert.equal(measureFree(cross).shared, 0);
  assert.equal(measureFree(cross).crossings, 1);
});

test("crossings a thousandth of a pixel apart are four crossings, not one", () => {
  const sheet = geometry({
    paths: [
      path("p1", [90, 50.2], [110, 50.2]),
      path("p2", [100.2, 0], [100.2, 100]),
      path("p3", [90, 50.4], [110, 50.4]),
      path("p4", [100.4, 0], [100.4, 100]),
    ],
  });
  assert.equal(measureLayout(sheet).crossings, 4);
});

test("a slanted crossing is placed at its true intersection, where it cannot collide with another wire's", () => {
  const sheet = geometry({
    paths: [
      path("a", [0, 0], [100, 100]),
      path("b", [0, 80], [100, 80]),
      path("c", [50, 0], [50, 100]),
    ],
  });
  assert.equal(measureLayout(sheet, { slanting: true }).crossings, 3);
});
