import { test } from 'node:test';
import assert from 'node:assert/strict';
import { combos, classes, validCombos } from '../src/shared/poker.ts';
import { redactHand } from '../src/shared/hand.ts';
import { hand } from '../src/server/data/hand.ts';
test('canonical deck and class sizes', () => {
  assert.equal(combos.length, 1326);
  assert.equal(new Set(combos.map((c) => c.id)).size, 1326);
  assert.equal(classes.length, 169);
  for (const name of classes)
    assert.equal(
      combos.filter((c) => c.className === name).length,
      name.length === 2 ? 6 : name.endsWith('s') ? 4 : 12
    );
});
test('five board cards leave 1081 combinations; blockers are excluded', () => {
  const board = ['Ks', '9s', '4d', '2h', 'Jc'];
  const valid = validCombos(board);
  assert.equal(valid.length, 1081);
  assert.ok(valid.every((c) => c.cards.every((card) => !board.includes(card))));
});
test('fold cutoff hides later history and all showdown data', () => {
  const visible = redactHand(hand, 'sb');
  assert.equal(visible.events.at(-1)?.action, 'fold');
  assert.deepEqual(visible.board, ['Ks', '9s', '4d']);
  assert.ok(
    visible.events.every((e) => e.street === 'preflop' || e.street === 'flop')
  );
  assert.ok(!('showdown' in visible));
  assert.ok(!JSON.stringify(visible).includes('Ac'));
});
test('river target sees board but no showdown; targets remain isolated', () => {
  assert.equal(redactHand(hand, 'btn').board.length, 5);
  assert.ok(!('showdown' in redactHand(hand, 'btn')));
  assert.equal(redactHand(hand, 'sb').board.length, 3);
  assert.throws(() => redactHand(hand, 'unknown'));
});
test('fixture contributions reconcile to legal stacks and 45 BB pot', () => {
  assert.equal(
    hand.events.reduce((n, e) => n + e.paidBB, 0),
    45
  );
  for (const p of hand.players) {
    const paid = hand.events
      .filter((e) => e.playerId === p.id)
      .reduce((n, e) => n + e.paidBB, 0);
    assert.ok(paid <= p.startingStackBB);
    assert.equal(paid, p.id === 'sb' ? 3 : 21);
  }
});
