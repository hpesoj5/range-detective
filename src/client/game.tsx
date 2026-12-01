import './index.css';
import { StrictMode, useEffect, useReducer, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { VisibleHand, Street } from '../shared/hand';
import { RangeEditor } from './RangeEditor';
import { PokerTable } from './PokerTable';
import { PlayingCard } from './PlayingCard';
import { HowToPlay } from './HowToPlay';
import { draftKey, draftReducer, emptyDraft } from './rangeDraft';
const streets: Street[] = ['preflop', 'flop', 'turn', 'river'];
export const App = () => {
  const [drafts, dispatchDraft] = useReducer(draftReducer, {});
  const [target, setTarget] = useState('sb');
  const [hand, setHand] = useState<VisibleHand | null>(null);
  const [error, setError] = useState('');
  const [view, setView] = useState('table');
  const [street, setStreet] = useState<Street | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/hand?target=${encodeURIComponent(target)}`, {
      signal: controller.signal,
    })
      .then(async (r) => {
        if (!r.ok)
          throw new Error(((await r.json()) as { error: string }).error);
        return r.json() as Promise<VisibleHand>;
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          setHand(data);
          setError('');
        }
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : 'Unable to load hand');
      });
    return () => controller.abort();
  }, [target, retry]);
  if (!hand)
    return (
      <main>
        <h1>Range Detective</h1>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button
              onClick={() => {
                setError('');
                setRetry(retry + 1);
              }}
            >
              Retry
            </button>
          </>
        ) : (
          <p role="status">Loading hand…</p>
        )}
      </main>
    );
  const currentDraftKey = draftKey(
    hand.id,
    hand.targetId,
    hand.cutoff,
    hand.board
  );
  const switching = hand.targetId !== target;
  const available = streets.filter((s) =>
    hand.events.some((e) => e.street === s)
  );
  const selectedStreet =
    street && available.includes(street) ? street : available.at(-1)!;
  const events = switching
    ? []
    : hand.events.filter(
        (e) => streets.indexOf(e.street) <= streets.indexOf(selectedStreet)
      );
  const pot = events.reduce((n, e) => n + e.paidBB, 0);
  const last = hand.events.at(-1)!;
  return (
    <main>
      <header className="game-header">
        <div>
          <p>
            DAILY NLH · {hand.utcDate} UTC · {hand.difficulty}
          </p>
          <h1>Range Detective</h1>
        </div>
        <HowToPlay />
      </header>
      <div className="controls">
        <label>
          Analyze participant{' '}
          <select
            value={target}
            onChange={(e) => {
              setTarget(e.target.value);
              setStreet(null);
              setError('');
            }}
          >
            {hand.players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.position}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="analysis-cutoff" role="status">
        {switching ? (
          `${target.toUpperCase()} · ${error ? 'Unable to load participant' : 'Updating participant…'}`
        ) : (
          <>
            {target.toUpperCase()} · {last.street} {last.action}
            {last.paidBB ? ` (+${last.paidBB} BB)` : ''}
          </>
        )}
      </p>
      {error && (
        <div className="switch-error" role="alert">
          <p>{error}</p>
          <button
            onClick={() => {
              setError('');
              setRetry(retry + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
      <div className="controls">
        {['table', 'history'].map((v) => (
          <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>
            {v === 'table' ? 'Table View' : 'History View'}
          </button>
        ))}
      </div>
      <div
        className="controls street-controls"
        role="group"
        aria-label="Street"
      >
        {streets.map((s) => (
          <button
            key={s}
            disabled={switching || !available.includes(s)}
            aria-pressed={!switching && selectedStreet === s}
            onClick={() => setStreet(s)}
          >
            {s === 'preflop' ? 'Preflop' : s[0]!.toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      {view === 'table' ? (
        <PokerTable
          players={hand.players}
          events={events}
          target={target}
          street={selectedStreet}
          loading={switching}
        />
      ) : (
        <section className="hand-history" aria-busy={switching}>
          <h2>History · Pot {switching ? '—' : pot} BB</h2>
          <ol>
            {events.map((e, i) => (
              <li key={i}>
                {e.street} ·{' '}
                {e.cards ? (
                  <span className="history-cards">
                    {e.cards.map((card) => (
                      <PlayingCard key={card} card={card} small />
                    ))}
                  </span>
                ) : (
                  `${e.playerId?.toUpperCase()} ${e.action}${e.paidBB ? ` (+${e.paidBB} BB)` : ''}`
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
      <div
        className={switching ? 'range-loading' : undefined}
        aria-busy={switching}
      >
        <fieldset
          disabled={switching}
          inert={switching}
          className="range-fieldset"
        >
          <RangeEditor
            key={`${hand.id}:${hand.targetId}`}
            board={hand.board}
            active={!switching}
            draft={drafts[currentDraftKey] ?? emptyDraft}
            onDraftAction={(action) =>
              dispatchDraft({ ...action, key: currentDraftKey })
            }
          />
        </fieldset>
      </div>
    </main>
  );
};
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
