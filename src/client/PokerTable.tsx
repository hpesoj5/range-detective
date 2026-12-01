import type { Event, Player, Street } from '../shared/hand';
import { PlayingCard } from './PlayingCard';

export function PokerTable({
  players,
  events,
  target,
  street,
  loading = false,
}: {
  players: Player[];
  events: Event[];
  target: string;
  street: Street;
  loading?: boolean;
}) {
  const board = events.flatMap((event) => event.cards ?? []);
  const pot = events.reduce((total, event) => total + event.paidBB, 0);
  return (
    <section
      className="poker-scene"
      aria-label="Poker table"
      aria-busy={loading}
    >
      <div className="poker-scene-heading">
        <span>No-limit Hold’em</span>
        <span>0.5 / 1 BB</span>
      </div>
      <div className="poker-table">
        <div className="table-felt" aria-hidden="true" />
        <div className="table-center">
          <h2 className="table-street">{loading ? 'Updating' : street}</h2>
          <div className="table-pot">
            <span className="chip-stack" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>
              Pot <strong>{loading ? '—' : pot} BB</strong>
            </span>
          </div>
          <div className="community-board" aria-label="Community cards">
            {Array.from({ length: 5 }, (_, i) =>
              board[i] ? (
                <PlayingCard key={i} card={board[i]} />
              ) : (
                <span
                  key={i}
                  className="board-slot"
                  role="img"
                  aria-label={`${i < 3 ? 'Flop' : i === 3 ? 'Turn' : 'River'} card not revealed`}
                >
                  <span aria-hidden="true">
                    {i < 3 ? 'FLOP' : i === 3 ? 'TURN' : 'RIVER'}
                  </span>
                </span>
              )
            )}
          </div>
          <p className="felt-wordmark" aria-hidden="true">
            RANGE DETECTIVE
          </p>
        </div>
        <div className="table-players">
          {players.map((player, index) => {
            const own = events.filter((event) => event.playerId === player.id);
            const lastAction = own.at(-1);
            const folded = lastAction?.action === 'fold';
            const paid = own.reduce((total, event) => total + event.paidBB, 0);
            const bet = own
              .filter((event) => event.street === street)
              .reduce((total, event) => total + event.paidBB, 0);
            // Place seats on an ellipse; the three-way fixture has BTN above and blinds below.
            const angle = -Math.PI / 2 + (index * 2 * Math.PI) / players.length;
            return (
              <article
                key={player.id}
                className={`poker-seat${player.id === target ? ' poker-seat--target' : ''}${folded ? ' poker-seat--folded' : ''}`}
                style={{
                  left: `${50 + 36 * Math.cos(angle)}%`,
                  top: `${50 + 41 * Math.sin(angle)}%`,
                }}
                aria-label={`${player.position}${player.id === target ? ', selected target' : ''}`}
              >
                <div className="seat-cards">
                  <PlayingCard faceDown small />
                  <PlayingCard faceDown small />
                </div>
                <div className="seat-info">
                  <div className="seat-name">
                    {player.position === 'BTN' && (
                      <span className="dealer-button" title="Dealer">
                        D
                      </span>
                    )}
                    <strong>{player.position}</strong>
                    {player.id === target && (
                      <span className="target-badge">Target</span>
                    )}
                  </div>
                  <span className="seat-stack">
                    {loading ? '—' : player.startingStackBB - paid}{' '}
                    <small>BB</small>
                  </span>
                  <span className="seat-action">
                    {loading ? '…' : (lastAction?.action ?? 'Waiting')}
                    {!loading && bet > 0 ? ` · ${bet} BB in` : ''}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
