import { useState } from 'react';
import { track } from '../lib/analytics.js';
import { useProgress } from '../lib/progress.jsx';

export function Confidence({ phase, question }) {
  const [p, update] = useProgress();
  const key = phase === 'start' ? 'confStart' : 'confEnd';
  const [skipped, setSkipped] = useState(false);
  const rate = (n) => {
    update((s) => ({ ...s, [key]: n }));
    track('confidence_rated', { phase, rating: n });
  };
  if (skipped) return null;
  return (
    <fieldset data-testid={`confidence-${phase}`} className="mt-8">
      <legend className="text-sm">{question}</legend>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            data-testid={`confidence-${phase}-${n}`}
            aria-pressed={p[key] === n}
            onClick={() => rate(n)}
            className={`h-9 w-9 rounded border font-mono ${p[key] === n ? 'border-paper bg-paper text-ink' : 'border-paper/40 hover:bg-board2'}`}
          >
            {n}
          </button>
        ))}
        {phase === 'start' && (
          <button data-testid="confidence-skip" onClick={() => setSkipped(true)} className="px-2 py-1 text-sm underline underline-offset-4">
            Skip
          </button>
        )}
        {p[key] && <span className="text-sm">Saved: {p[key]} of 5</span>}
      </div>
      <p className="mt-1 text-xs text-paper/80">1 means not at all, 5 means very confident.</p>
    </fieldset>
  );
}
