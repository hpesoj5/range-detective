const suits = {
  s: {
    name: 'spades',
    path: 'M12 2C9 6 3 9 3 14a5 5 0 0 0 8 4c0 2-1 3-3 4h8c-2-1-3-2-3-4a5 5 0 0 0 8-4c0-5-6-8-9-12Z',
  },
  h: { name: 'hearts', path: 'M12 21 3 12C-3 5 7-2 12 5c5-7 15 0 9 7Z' },
  d: { name: 'diamonds', path: 'm12 1 9 11-9 11-9-11Z' },
  c: {
    name: 'clubs',
    path: 'M12 2a5 5 0 0 0-4 8 5 5 0 1 0 3 8c0 2-1 3-3 4h8c-2-1-3-2-3-4a5 5 0 1 0 3-8 5 5 0 0 0-4-8Z',
  },
} as const;
const rankNames: Record<string, string> = {
  A: 'Ace',
  K: 'King',
  Q: 'Queen',
  J: 'Jack',
  T: 'Ten',
};
export function PlayingCard({
  card,
  faceDown = false,
  small = false,
}: {
  card?: string;
  faceDown?: boolean;
  small?: boolean;
}) {
  if (faceDown)
    return (
      <span
        className={`playing-card card-back${small ? ' playing-card--small' : ''}`}
        role="img"
        aria-label="Face-down card"
      >
        <span aria-hidden="true" />
      </span>
    );
  const suit = suits[card?.[1] as keyof typeof suits];
  if (!card || !suit) return null;
  const rank = card[0] === 'T' ? '10' : card[0];
  const pip = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={suit.path} />
    </svg>
  );
  return (
    <span
      className={`playing-card${card[1] === 'h' || card[1] === 'd' ? ' playing-card--red' : ''}${small ? ' playing-card--small' : ''}`}
      role="img"
      aria-label={`${rankNames[card[0]!] ?? rank} of ${suit.name}`}
    >
      <span className="card-rank" aria-hidden="true">
        {rank}
      </span>
      <span className="card-suit" aria-hidden="true">
        {pip}
      </span>
    </span>
  );
}
