import type { Hand } from '../../shared/hand.ts';
// Fictional three-way 0.5/1 NLH; amounts are incremental BB contributions.
export const hand: Hand = {
  id: 'rd-2026-11-29',
  utcDate: '2026-11-29',
  difficulty: 'medium',
  players: [
    { id: 'btn', position: 'BTN', startingStackBB: 100 },
    { id: 'sb', position: 'SB', startingStackBB: 100 },
    { id: 'bb', position: 'BB', startingStackBB: 100 },
  ],
  events: [
    { street: 'preflop', playerId: 'sb', action: 'blind', paidBB: 0.5 },
    { street: 'preflop', playerId: 'bb', action: 'blind', paidBB: 1 },
    { street: 'preflop', playerId: 'btn', action: 'raise', paidBB: 3 },
    { street: 'preflop', playerId: 'sb', action: 'call', paidBB: 2.5 },
    { street: 'preflop', playerId: 'bb', action: 'call', paidBB: 2 },
    { street: 'flop', action: 'board', paidBB: 0, cards: ['Ks', '9s', '4d'] },
    { street: 'flop', playerId: 'sb', action: 'check', paidBB: 0 },
    { street: 'flop', playerId: 'bb', action: 'check', paidBB: 0 },
    { street: 'flop', playerId: 'btn', action: 'bet', paidBB: 6 },
    { street: 'flop', playerId: 'sb', action: 'fold', paidBB: 0 },
    { street: 'flop', playerId: 'bb', action: 'call', paidBB: 6 },
    { street: 'turn', action: 'board', paidBB: 0, cards: ['2h'] },
    { street: 'turn', playerId: 'bb', action: 'check', paidBB: 0 },
    { street: 'turn', playerId: 'btn', action: 'check', paidBB: 0 },
    { street: 'river', action: 'board', paidBB: 0, cards: ['Jc'] },
    { street: 'river', playerId: 'bb', action: 'bet', paidBB: 12 },
    { street: 'river', playerId: 'btn', action: 'call', paidBB: 12 },
  ],
  showdown: [
    { playerId: 'bb', cards: ['Kd', 'Qc'] },
    { playerId: 'btn', cards: ['Ac', 'Kh'] },
  ],
};
