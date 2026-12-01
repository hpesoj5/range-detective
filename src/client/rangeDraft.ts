import type { Category } from '../shared/poker';
export type Draft = {
  values: Record<string, Category>;
  brush: Category;
  undo: Record<string, Category>[];
};
export type Drafts = Record<string, Draft>;
export type DraftEdit =
  | { type: 'brush'; brush: Category }
  | { type: 'paint'; values: Record<string, Category>; checkpoint: boolean }
  | { type: 'checkpoint' }
  | { type: 'undo' }
  | { type: 'reset' };
export type DraftAction = DraftEdit & { key: string };
export const emptyDraft: Draft = { values: {}, brush: 3, undo: [] };
const history = (draft: Draft) => [...draft.undo, draft.values].slice(-50);
export function draftKey(
  handId: string,
  targetId: string,
  cutoff: number,
  board: string[]
) {
  // Include the analysis basis so a changed cutoff cannot restore incompatible combos.
  return JSON.stringify([handId, targetId, cutoff, [...board].sort()]);
}
export function draftReducer(state: Drafts, action: DraftAction): Drafts {
  const draft = state[action.key] ?? emptyDraft;
  let next: Draft;
  switch (action.type) {
    case 'brush':
      next = { ...draft, brush: action.brush };
      break;
    case 'checkpoint':
      next = { ...draft, undo: history(draft) };
      break;
    case 'paint':
      next = {
        ...draft,
        values: { ...draft.values, ...action.values },
        undo: action.checkpoint ? history(draft) : draft.undo,
      };
      break;
    case 'reset':
      next = { ...draft, values: {}, undo: history(draft) };
      break;
    case 'undo': {
      const previous = draft.undo.at(-1);
      if (!previous) return state;
      next = { ...draft, values: previous, undo: draft.undo.slice(0, -1) };
      break;
    }
  }
  return { ...state, [action.key]: next };
}
