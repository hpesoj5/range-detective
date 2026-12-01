import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  draftKey,
  draftReducer,
  emptyDraft,
  type Drafts,
} from '../src/client/rangeDraft.ts';
const sb = draftKey('hand-1', 'sb', 9, ['Ks', '9s', '4d']);
const btn = draftKey('hand-1', 'btn', 16, ['Ks', '9s', '4d', '2h', 'Jc']);
test('switching targets preserves independent ranges, brushes, reset and undo', () => {
  let state: Drafts = {};
  state = draftReducer(state, {
    key: sb,
    type: 'paint',
    values: { AsAh: 3, AhKh: 2 },
    checkpoint: true,
  });
  state = draftReducer(state, { key: sb, type: 'brush', brush: 1 });
  const previousSB = state[sb];
  state = draftReducer(state, {
    key: btn,
    type: 'paint',
    values: { AsAh: 1 },
    checkpoint: true,
  });
  state = draftReducer(state, { key: btn, type: 'reset' });
  assert.equal(state[sb], previousSB);
  assert.deepEqual(state[sb]?.values, { AsAh: 3, AhKh: 2 });
  assert.equal(state[sb]?.brush, 1);
  state = draftReducer(state, { key: btn, type: 'undo' });
  assert.deepEqual(state[btn]?.values, { AsAh: 1 });
  state = draftReducer(state, { key: sb, type: 'undo' });
  assert.deepEqual(state[sb]?.values, {});
  assert.deepEqual(state[btn]?.values, { AsAh: 1 });
  assert.deepEqual(emptyDraft, { values: {}, brush: 3, undo: [] });
});
test('one checkpoint restores an entire interrupted multi-cell gesture', () => {
  let state = draftReducer(
    {},
    { key: sb, type: 'paint', values: { AsAh: 2 }, checkpoint: true }
  );
  state = draftReducer(state, { key: sb, type: 'checkpoint' });
  state = draftReducer(state, {
    key: sb,
    type: 'paint',
    values: { AsAh: 3 },
    checkpoint: false,
  });
  state = draftReducer(state, {
    key: sb,
    type: 'paint',
    values: { AdAc: 3 },
    checkpoint: false,
  });
  state = draftReducer(state, { key: btn, type: 'brush', brush: 0 });
  state = draftReducer(state, { key: sb, type: 'undo' });
  assert.deepEqual(state[sb]?.values, { AsAh: 2 });
});
test('draft keys isolate hands, targets and blocker/cutoff basis', () => {
  assert.notEqual(sb, btn);
  assert.notEqual(sb, draftKey('hand-2', 'sb', 9, ['Ks', '9s', '4d']));
  assert.notEqual(sb, draftKey('hand-1', 'sb', 10, ['Ks', '9s', '4d']));
  assert.notEqual(sb, draftKey('hand-1', 'sb', 9, ['Ks', '9s', '4c']));
  const board = ['4d', 'Ks', '9s'];
  assert.equal(sb, draftKey('hand-1', 'sb', 9, board));
  assert.deepEqual(board, ['4d', 'Ks', '9s']);
});
test('undo history is bounded and empty undo leaves state unchanged', () => {
  let state: Drafts = {};
  assert.equal(draftReducer(state, { key: sb, type: 'undo' }), state);
  for (let i = 0; i < 75; i++)
    state = draftReducer(state, { key: sb, type: 'reset' });
  assert.equal(state[sb]?.undo.length, 50);
});
