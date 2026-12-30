import { useEffect, useState } from 'react';
import { run } from '../db/client.js';
import { num, NullChip } from '../lib/format.jsx';
import { Tick, NoMatch } from './icons.jsx';
import { ErrorNote, Pending } from './Visual.jsx';

const ROW = 36;
const HEAD = 32;
const GUT = 56;

function Side({ res, keyIdx, matched, kind, side }) {
  return (
    <div className="min-w-0 rounded bg-paper text-ink" data-testid={`matcher-${side}`}>
      <div className="flex items-center gap-2 border-b border-ink/20 px-2 font-mono text-[11px] font-medium" style={{ height: HEAD }}>
        {res.columns.map((c) => <span key={c} className="min-w-0 flex-1 truncate">{c}</span>)}
      </div>
      {res.rows.map((r, i) => {
        const ok = matched(r[keyIdx]);
        const missing = !ok && kind === 'left' && side === 'left';
        const cls = ok ? 'border-l-4 border-match' : missing ? 'border-l-4 border-nullc bg-nullc' : 'border-l-4 border-transparent opacity-50';
        return (
          <div key={i} className={`flex items-center gap-2 px-2 font-mono text-[11px] ${cls}`} style={{ height: ROW }}>
            {ok ? <Tick className="shrink-0" /> : <NoMatch className="shrink-0" />}
            {r.map((v, j) => <span key={j} className="min-w-0 flex-1 truncate">{String(v)}</span>)}
            <span className="hidden shrink-0 font-body sm:inline">{ok ? 'matched' : missing ? 'no match' : 'dropped'}</span>
          </div>
        );
      })}
    </div>
  );
}

function CountBar({ s, v }) {
  const get = (k) => s.rows[0][s.columns.indexOf(k)];
  const [m, u, t] = [get('matched'), get('unmatched'), get('total')];
  return (
    <div className="mt-4" data-testid="matcher-count-bar">
      <div className="flex h-3 w-full overflow-hidden rounded bg-board2">
        <div className="grow-bar bg-match" style={{ width: `${(100 * m) / t}%` }} />
        <div className="grow-bar bg-nullc" style={{ width: `${(100 * u) / t}%` }} />
      </div>
      <p className="mt-2 text-sm">
        <span className="font-mono">{num.format(m)}</span> {v.matchedLabel} + <span className="font-mono">{num.format(u)}</span> {v.unmatchedLabel} ={' '}
        <span className="font-mono">{num.format(t)}</span> {v.totalLabel}
      </p>
    </div>
  );
}

export function RowMatcher({ v }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => {
    Promise.all([run(v.leftSql), run(v.rightSql), run(v.statsSql)])
      .then(([l, r, s]) => setD({ l, r, s }))
      .catch((e) => setErr(e.message));
  }, [v]);
  if (err) return <ErrorNote msg={err} />;
  if (!d) return <Pending text="Matching rows" />;
  const li = d.l.columns.indexOf(v.leftKey);
  const ri = d.r.columns.indexOf(v.rightKey);
  const lk = d.l.rows.map((r) => r[li]);
  const rk = d.r.rows.map((r) => r[ri]);
  const links = [];
  lk.forEach((a, i) => rk.forEach((b, j) => a === b && links.push([i, j])));
  const y = (i) => HEAD + i * ROW + ROW / 2;
  const H = HEAD + Math.max(lk.length, rk.length) * ROW;
  return (
    <div data-testid="row-matcher">
      <p className="mb-2 text-sm">
        {v.leftTable}.{v.leftKey} → {v.rightTable}.{v.rightKey} ({v.kind === 'left' ? 'LEFT JOIN keeps every left row' : 'INNER JOIN keeps only matches'})
      </p>
      <div className="grid items-start" style={{ gridTemplateColumns: `minmax(0,1fr) ${GUT}px minmax(0,1fr)` }}>
        <Side res={d.l} keyIdx={li} matched={(k) => rk.includes(k)} kind={v.kind} side="left" />
        <div className="relative" style={{ height: H }}>
          <svg width={GUT} height={H} aria-hidden="true">
            {links.map(([i, j], n) => (
              <line key={n} x1="0" y1={y(i)} x2={GUT} y2={y(j)} stroke="#D7263D" strokeWidth="2" pathLength="1" className="draw-line" style={{ animationDelay: `${n * 80}ms` }} />
            ))}
          </svg>
          {v.kind === 'left' &&
            lk.map((k, i) => !rk.includes(k) && (
              <span key={i} className="absolute right-0" style={{ top: y(i) - 10 }}><NullChip /></span>
            ))}
        </div>
        <Side res={d.r} keyIdx={ri} matched={(k) => lk.includes(k)} kind={v.kind} side="right" />
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-1"><Tick /> matched</span>
        <span className="flex items-center gap-1"><NoMatch /> {v.kind === 'left' ? 'no match, filled with NULL' : 'no match, dropped'}</span>
      </p>
      <CountBar s={d.s} v={v} />
    </div>
  );
}
