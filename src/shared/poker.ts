export const ranks = 'AKQJT98765432';
export type Category = 0 | 1 | 2 | 3;
export const categories = [
  { label: 'Excluded', color: '#526176' },
  { label: 'Unlikely', color: '#D67A48' },
  { label: 'Possible', color: '#D4A13F' },
  { label: 'Likely', color: '#25865D' },
] as const;
// Stable deck order: descending rank, then spades/hearts/diamonds/clubs.
const deck = [...ranks].flatMap((rank) =>
  [...'shdc'].map((suit) => rank + suit)
);
export const combos = deck.flatMap((a, i) =>
  deck.slice(i + 1).map((b) => ({
    id: a + b,
    cards: [a, b],
    className:
      a[0] === b[0]
        ? a[0]! + b[0]!
        : a[0]! + b[0]! + (a[1] === b[1] ? 's' : 'o'),
  }))
);
export const classes = [...ranks].flatMap((a, row) =>
  [...ranks].map((b, col) =>
    row === col ? a + b : row < col ? a + b + 's' : b + a + 'o'
  )
);
export function validCombos(board: readonly string[]) {
  return combos.filter(
    (combo) => !combo.cards.some((card) => board.includes(card))
  );
}
