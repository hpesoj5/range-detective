import { useRef } from 'react';
export function HowToPlay() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="help-button"
        aria-label="How to play"
        title="How to play"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <span aria-hidden="true">?</span>
      </button>
      <dialog
        ref={dialog}
        className="help-dialog"
        aria-labelledby="help-title"
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            e.currentTarget.close();
        }}
      >
        <div className="combo-dialog-heading">
          <h2 id="help-title">How to play</h2>
          <button
            autoFocus
            aria-label="Close how to play"
            onClick={() => dialog.current?.close()}
          >
            ✕
          </button>
        </div>
        <ol>
          <li>
            <strong>Choose a participant.</strong> Estimate their range at their
            last explicit action, including a fold. Later actions, board cards
            and showdown remain hidden for that target.
          </li>
          <li>
            <strong>Read the hand.</strong> Table and History show the same
            timeline. Street buttons let you revisit earlier action. Wager
            amounts are chips added in BB, including raises, rather than
            raise-to totals.
          </li>
          <li>
            <strong>Choose a brush.</strong> Likely means a strong candidate;
            Possible means plausible; Unlikely means rare; Excluded means you
            rule it out. All valid combinations start Excluded.
          </li>
          <li>
            <strong>Paint your range.</strong> Tap or drag over a hand class to
            paint all its valid combinations. Class painting replaces any
            individual edits. Use Undo or Reset as needed.
          </li>
          <li>
            <strong>Edit exact combinations.</strong> Right-click a class, or
            hold it on mobile. Tap a combination in the popup to apply your
            selected brush. Keyboard: Enter or Space paints a focused class;
            Shift+F10 or the context-menu key opens its combinations. Escape
            closes the popup.
          </li>
          <li>
            <strong>Respect blockers.</strong> Board cards visible at the
            target’s cutoff block impossible combinations. Blocked combinations
            are disabled and excluded from color proportions. Browsing an
            earlier street does not change this analysis board.
          </li>
        </ol>
        <p>
          <strong>Current prototype:</strong> each participant’s draft, brush
          and undo history are kept while this game is open. Refreshing or
          closing the game clears drafts. Submission and community comparison
          are not available yet.
        </p>
        <p>
          This fictional three-way hand uses 0.5/1 BB blinds. Range Detective
          has no grades or correct-range score; future community comparisons
          describe opinions, not optimal strategy.
        </p>
      </dialog>
    </>
  );
}
