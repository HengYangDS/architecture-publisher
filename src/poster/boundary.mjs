/**
 * The boundary drawn round the parts inside the repository.
 */

/**
 * The region the boundary of a layout encloses, or null where it has none. Its bands are taken from the cards as drawn:
 * a composer may set a card taller than the layout measured, and the edge follows the frames a reader sees. The region
 * is every inside card's frame, wire and words with one padding clear of them; a card outside stands beyond it, and the
 * first tier may open a notch. `encloses` says that a band covers a card outside, which the figure may not draw.
 * @param {any} layout
 * @param {{ boundaryPad: number, boundaryHead: number, boundaryBottom: number }} spacing
 * @param {number} half half the edge's stroke
 */
export function boundaryOf(layout, spacing, half) {
  const boundaryIn = layout.boundary;
  if (!boundaryIn) return null;
  const outside = new Set(boundaryIn.outside ?? []);
  const pad = spacing.boundaryPad;
  /** A row's frame around its inside cards, one padding clear of them. */
  const frameOf = (cards) => ({
    left: Math.min(...cards.map((card) => card.x)) - pad,
    right: Math.max(...cards.map((card) => card.x + card.width)) + pad,
    cardTop: Math.min(...cards.map((card) => card.y)),
    cardBottom: Math.max(...cards.map((card) => card.y + card.height)),
    cards,
  });
  const insideOf = (row) =>
    row.members
      .filter((id) => !outside.has(id))
      .map((id) => layout.cards.get(id))
      .filter(Boolean);
  // The region covers every inside card as drawn, whatever the rows report: a trunked or wrapped figure may
  // draw a card on a row the layout does not list, and a frame taken from the rows cut those cards in two.
  const all = [...layout.cards.entries()]
    .filter(([id]) => !outside.has(id))
    .map(([, card]) => card);
  if (!all.length) return boundaryIn;
  const region = frameOf(all);
  let rows = (layout.rows ?? [])
    .map((row) => {
      const inside = insideOf(row);
      return inside.length ? frameOf(inside) : null;
    })
    .filter(Boolean);
  // A composer that reports no rows (a spine's free layout) has no tier to open a notch: the frame is the region.
  if (!rows.length) rows = [region];
  // The region is every inside card's frame with one padding: a contour that stepped at every row bit into the
  // middle of a figure and read as stacked frames, and a foot tier narrower than the region hung below it as a
  // second box, so only the first tier may open a notch (the holder, 2026-12-08).
  // The edge steps with the tiers on its right, one step per tier that ends further out than the one above, and
  // holds one straight line down the left, where the boundary's name stands. A plain rectangle said nothing
  // about the figure it encloses (the holder, 2026-12-08: 虚线框仍是规矩的矩形); a step on the left would cut
  // away the corner the name stands in, and a step at the foot read as a second box appended below.
  const tiers = [];
  for (const row of rows) {
    const right = row.right;
    const last = tiers.at(-1);
    if (last && Math.abs(last.right - right) < 0.5) {
      last.cardBottom = row.cardBottom;
      last.cards = [...last.cards, ...row.cards];
    } else {
      tiers.push({
        left: region.left,
        right,
        cardTop: row.cardTop,
        cardBottom: row.cardBottom,
        cards: [...row.cards],
      });
    }
  }
  // The foot closes square on the region's own edge, whatever the last tier's width.
  if (tiers.length) tiers.at(-1).right = region.right;
  const bands = tiers.map((row, index) => ({
    ...row,
    top:
      index === 0
        ? Math.max(0, Math.min(boundaryIn.y, row.cardTop - pad - spacing.boundaryHead))
        : (tiers[index - 1].cardBottom + row.cardTop) / 2,
    bottom:
      index === tiers.length - 1
        ? row.cardBottom + spacing.boundaryBottom
        : (row.cardBottom + tiers[index + 1].cardTop) / 2,
  }));
  // The cards' own left edge, which the boundary's name keeps where a wire below moves the region's edge past it.
  const cardsLeft = Math.min(...bands.map((band) => band.left));
  // A wire between two parts inside never leaves the region, nor do its words: where one runs past a band's
  // right edge, as a lane round the cards does, that band reaches one padding past it; one past the left edge
  // moves the whole left edge, which holds one straight line for the boundary's name. A boundary that cut such
  // a wire would say its two parts are not both inside; one that ran through its words would be broken there.
  const within = (/** @type {{ relations: any[] }} */ { relations }) =>
    relations.every(
      (one) =>
        typeof one === "object" &&
        (!one.from || !outside.has(one.from)) &&
        (!one.to || !outside.has(one.to)),
    );
  /** What stands inside with the cards, as [left, top, right, bottom]: each stretch of a wire, and its words. */
  const inner = [
    ...layout.paths
      .filter(within)
      .flatMap(({ points }) =>
        points
          .slice(1)
          .map(([x, y], at) => [
            Math.min(x, points[at][0]),
            Math.min(y, points[at][1]),
            Math.max(x, points[at][0]),
            Math.max(y, points[at][1]),
          ]),
      ),
    ...layout.labels.filter(within).map(({ x, y, width, height }) => [x, y, x + width, y + height]),
  ];
  for (const [left, top, right, bottom] of inner) {
    // Beside a lane at the field's edge the padding is what the field leaves of it.
    const edge = Math.max(half, left - pad);
    if (edge < bands[0].left) for (const band of bands) band.left = edge;
    for (const band of bands)
      if (bottom >= band.top && top <= band.bottom)
        band.right = Math.max(band.right, Math.min(layout.width - half, right + pad));
  }
  // What stands under the last tier's cards, or over the first's, stands inside as well.
  bands[0].top = Math.min(
    bands[0].top,
    Math.max(half, Math.min(...inner.map(([, top]) => top)) - pad),
  );
  bands.at(-1).bottom = Math.max(
    bands.at(-1).bottom,
    Math.min(layout.height - half, Math.max(...inner.map(([, , , bottom]) => bottom)) + pad),
  );
  // The edge still steps only outward down the tiers, and the foot closes on the region's widest edge.
  for (let index = 1; index < bands.length; index += 1)
    bands[index].right = Math.max(bands[index].right, bands[index - 1].right);
  const x = Math.min(...bands.map((band) => band.left));
  const y = Math.min(...bands.map((band) => band.top));
  // A card outside stands beyond the region: one a band covers would be read as the repository's own.
  const encloses = [...outside].some((id) => {
    const card = layout.cards.get(id);
    return bands.some(
      (band) =>
        card.x < band.right &&
        card.x + card.width > band.left &&
        card.y < band.bottom &&
        card.y + card.height > band.top,
    );
  });
  return {
    ...boundaryIn,
    bands,
    encloses,
    cardsLeft,
    x,
    y,
    width: Math.max(...bands.map((band) => band.right)) - x,
    height: Math.max(...bands.map((band) => band.bottom)) - y,
  };
}
