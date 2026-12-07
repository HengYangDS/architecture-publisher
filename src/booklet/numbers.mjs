/**
 * The portrait booklet's card numbers: one series over every card of a figure, in the figure's reading order
 * (row by row from the top, and left to right within a row). The number is the index between the figure and the
 * words; it is not decoration and it is not a rank. Each card carries its number in the figure's SVG (a disc centred on
 * its top-left corner) and in the page's reference band (the entry beside the rule). The record reads each
 * card's number from the figure the composer hands back, so this module is the one source that decides both.
 *
 * @param {Array<{ id: string, x: number, y: number, w: number, h: number }>} cards the figure's cards, in
 *   any order
 * @returns {Map<string, number>} the number of each card, by its id
 */
export function numberCards(cards) {
  const reading = [...cards].sort((a, b) => a.y - b.y || a.x - b.x);
  return new Map(reading.map((card, at) => [card.id, at + 1]));
}
