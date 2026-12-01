import { useEffect, useRef, useState } from 'react';
import { ComboDialog } from './ComboDialog';
import {
  categories,
  classes,
  combos,
  validCombos,
  type Category,
} from '../shared/poker';
import type { Draft, DraftEdit } from './rangeDraft';
export function RangeEditor({
  board,
  active = true,
  draft,
  onDraftAction,
}: {
  board: string[];
  active?: boolean;
  draft: Draft;
  onDraftAction: (action: DraftEdit) => void;
}) {
  const { brush, values, undo } = draft;
  const [expanded, setExpanded] = useState<{
    name: string;
    anchor: HTMLElement;
  } | null>(null);
  const gesture = useRef<{
    visited: Set<string>;
    pointerId: number;
    x: number;
    y: number;
    name: string;
    pending: boolean;
  } | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearHold = () => {
    if (holdTimer.current !== null) clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };
  useEffect(
    () => () => {
      if (holdTimer.current !== null) clearTimeout(holdTimer.current);
      holdTimer.current = null;
      gesture.current = null;
    },
    [active]
  );
  const valid = validCombos(board);
  const ids = new Set(valid.map((c) => c.id));
  const paint = (name: string) => {
    if (gesture.current?.visited.has(name)) return;
    if (gesture.current && gesture.current.visited.size === 0)
      onDraftAction({ type: 'checkpoint' });
    gesture.current?.visited.add(name);
    onDraftAction({
      type: 'paint',
      values: Object.fromEntries(
        valid.filter((c) => c.className === name).map((c) => [c.id, brush])
      ),
      checkpoint: !gesture.current,
    });
  };
  const finish = () => {
    clearHold();
    gesture.current = null;
  };
  return (
    <section>
      <h2>Build your range</h2>
      <p>
        {valid.length} valid combinations · {combos.length - valid.length}{' '}
        blocked by the cutoff board
      </p>
      <div className="controls">
        {categories.map((c, i) => (
          <button
            key={c.label}
            aria-pressed={brush === i}
            style={{ borderColor: c.color }}
            onClick={() =>
              onDraftAction({ type: 'brush', brush: i as Category })
            }
          >
            {c.label}
          </button>
        ))}
      </div>
      <div
        className="range-grid"
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary || gesture.current) return;
          const cell = (e.target as HTMLElement).closest<HTMLElement>(
            '[data-class]'
          );
          if (!cell?.dataset.class) return;
          e.preventDefault();
          const pending = e.pointerType !== 'mouse';
          gesture.current = {
            visited: new Set(),
            pointerId: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            name: cell.dataset.class,
            pending,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
          if (pending) {
            holdTimer.current = setTimeout(() => {
              const current = gesture.current;
              if (!current?.pending) return;
              gesture.current = null;
              holdTimer.current = null;
              setExpanded({ name: current.name, anchor: cell });
            }, 450);
          } else paint(cell.dataset.class);
        }}
        onPointerMove={(e) => {
          const current = gesture.current;
          if (!current || current.pointerId !== e.pointerId) return;
          if (current.pending) {
            if (Math.hypot(e.clientX - current.x, e.clientY - current.y) <= 8)
              return;
            clearHold();
            current.pending = false;
            paint(current.name);
          }
          const cell = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLElement>('[data-class]');
          if (cell?.dataset.class) paint(cell.dataset.class);
        }}
        onPointerUp={(e) => {
          const current = gesture.current;
          if (!current || current.pointerId !== e.pointerId) return;
          if (current.pending) paint(current.name);
          finish();
        }}
        onPointerCancel={(e) => {
          if (gesture.current?.pointerId === e.pointerId) finish();
        }}
        onLostPointerCapture={(e) => {
          if (gesture.current?.pointerId === e.pointerId) finish();
        }}
      >
        {classes.map((name) => {
          const members = valid.filter((c) => c.className === name);
          const counts = categories.map(
            (_, i) => members.filter((c) => (values[c.id] ?? 0) === i).length
          );
          const description = counts
            .map((n, i) => `${n} ${categories[i]!.label}`)
            .join(', ');
          return (
            <button
              key={name}
              data-class={members.length ? name : undefined}
              disabled={!members.length}
              title={`${name}: ${description}. Right-click or hold for combinations.`}
              aria-haspopup="dialog"
              aria-expanded={expanded?.name === name}
              onContextMenu={(e) => {
                e.preventDefault();
                // A native touch contextmenu may follow our long-press timer. Keep an
                // active touch gesture pending so inspection never paints the class.
                if (gesture.current?.pending) {
                  clearHold();
                  gesture.current = null;
                } else if (gesture.current) finish();
                setExpanded({ name, anchor: e.currentTarget });
              }}
              onKeyDown={(e) => {
                if (
                  (e.shiftKey && e.key === 'F10') ||
                  e.key === 'ContextMenu'
                ) {
                  e.preventDefault();
                  setExpanded({ name, anchor: e.currentTarget });
                }
              }}
              aria-label={`${name}: ${members.length ? description : 'blocked'}`}
              onClick={(e) => {
                if (e.detail === 0) {
                  paint(name);
                }
              }}
            >
              <span className="range-cell-segments" aria-hidden="true">
                {counts.map(
                  (count, i) =>
                    count > 0 && (
                      <span
                        key={i}
                        style={{
                          flexGrow: count,
                          backgroundColor: categories[i]!.color,
                        }}
                      />
                    )
                )}
              </span>
              <span className="range-cell-label" aria-hidden="true">
                {name}
              </span>
            </button>
          );
        })}
      </div>
      <div className="controls">
        <button
          disabled={!undo.length}
          onClick={() => {
            onDraftAction({ type: 'undo' });
          }}
        >
          Undo
        </button>
        <button
          onClick={() => {
            onDraftAction({ type: 'reset' });
          }}
        >
          Reset to Excluded
        </button>
      </div>
      {active && expanded && (
        <ComboDialog
          name={expanded.name}
          anchor={expanded.anchor}
          validIds={ids}
          values={values}
          brush={brush}
          onClose={() => setExpanded(null)}
          onPaint={(id) => {
            onDraftAction({
              type: 'paint',
              values: { [id]: brush },
              checkpoint: true,
            });
          }}
        />
      )}
      <p role="status">Draft · Kept while this game is open</p>
    </section>
  );
}
