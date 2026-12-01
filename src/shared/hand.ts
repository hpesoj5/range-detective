export type Street = 'preflop' | 'flop' | 'turn' | 'river';
export type Player = { id: string; position: string; startingStackBB: number };
export type Event = {
  street: Street;
  playerId?: string;
  action: 'blind' | 'fold' | 'check' | 'call' | 'bet' | 'raise' | 'board';
  // Incremental contribution, not raise-to amount.
  paidBB: number;
  cards?: string[];
};
export type Hand = {
  id: string;
  utcDate: string;
  difficulty: string;
  players: Player[];
  events: Event[];
  showdown?: { playerId: string; cards: string[] }[];
};
export type VisibleHand = Omit<Hand, 'showdown'> & {
  targetId: string;
  cutoff: number;
  board: string[];
};
export function redactHand(hand: Hand, targetId: string): VisibleHand {
  if (!hand.players.some((p) => p.id === targetId))
    throw new Error('Unknown participant');
  const cutoff = hand.events.findLastIndex(
    (e) => e.playerId === targetId && e.action !== 'blind'
  );
  if (cutoff < 0) throw new Error('Participant has no decision');
  const events = hand.events.slice(0, cutoff + 1);
  // Explicit allowlist prevents accidental transmission of private fixture metadata.
  return {
    id: hand.id,
    utcDate: hand.utcDate,
    difficulty: hand.difficulty,
    players: hand.players,
    events,
    targetId,
    cutoff,
    board: events.flatMap((e) => e.cards ?? []),
  };
}
