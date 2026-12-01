import { useEffect, useRef } from 'react';
import { categories, combos, type Category } from '../shared/poker';
import { PlayingCard } from './PlayingCard';
export function ComboDialog({
  name,
  anchor,
  validIds,
  values,
  brush,
  onPaint,
  onClose,
}: {
  name: string;
  anchor: HTMLElement;
  validIds: Set<string>;
  values: Record<string, Category>;
  brush: Category;
  onPaint: (id: string) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const position = () => {
      const rect = anchor.getBoundingClientRect();
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      element.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))}px`;
      const below = rect.bottom + 8;
      element.style.top = `${Math.max(12, Math.min(below + height <= window.innerHeight - 12 ? below : rect.top - height - 8, window.innerHeight - height - 12))}px`;
    };
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      element.close();
      anchor.focus({ preventScroll: true });
    };
  }, [anchor]);
  return (
    <dialog
      ref={dialog}
      className="combo-dialog"
      aria-labelledby="combo-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
          onClose();
      }}
    >
      <div className="combo-dialog-heading">
        <h2 id="combo-title">{name} combinations</h2>
        <button autoFocus onClick={onClose} aria-label="Close combinations">
          ✕
        </button>
      </div>
      <p>Brush: {categories[brush].label}</p>
      <div className="combo-detail">
        {combos
          .filter((combo) => combo.className === name)
          .map((combo) => (
            <button
              key={combo.id}
              disabled={!validIds.has(combo.id)}
              onClick={() => onPaint(combo.id)}
            >
              <span className="combo-cards">
                {combo.cards.map((card) => (
                  <PlayingCard key={card} card={card} small />
                ))}
              </span>
              {validIds.has(combo.id)
                ? categories[values[combo.id] ?? 0].label
                : 'Blocked'}
            </button>
          ))}
      </div>
    </dialog>
  );
}
