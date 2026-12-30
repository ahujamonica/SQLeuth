import { useEffect, useState } from 'react';
import { run } from '../db/client.js';
import { Cell, formatValue, inr } from '../lib/format.jsx';
import { RELATIONS } from '../data/schema.js';
import { RowMatcher } from './RowMatcher.jsx';
import { IndexRace } from './IndexRace.jsx';
import { ResultTable } from './ResultTable.jsx';
import { Alert } from './icons.jsx';

export function ErrorNote({ msg }) {
  return (
    <div role="alert" data-testid="error-note" className="mt-3 flex items-start gap-2 rounded bg-paper p-3 text-sm text-redtext">
      <Alert className="mt-0.5 shrink-0" />
      <span><span className="font-semibold">Error:</span> that query could not run. {msg}</span>
    </div>
  );
}

export function Pending({ text }) {
  return <p className="text-sm text-paper/80" role="status">{text}…</p>;
}

function BarChart({ v, result }) {
  const xi = result.columns.indexOf(v.x);
  const yi = result.columns.indexOf(v.y);
  const max = Math.max(...result.rows.map((r) => r[yi]), 0) || 1;
  return (
    <div data-testid="bar-chart" className="rounded bg-paper p-4 text-ink">
      <p className="mb-3 text-sm font-semibold">{v.yLabel}</p>
      <div className="space-y-2">
        {result.rows.slice(0, 20).map((r, i) => (
          <div key={i}>
            <div className="flex justify-between gap-2 font-mono text-xs">
              <span className="truncate">{String(r[xi])}</span>
              <span>{formatValue(r[yi], v.format)}</span>
            </div>
            <svg width="100%" height="12" aria-hidden="true">
              <rect className="grow-bar" style={{ animationDelay: `${i * 40}ms` }} width={`${Math.max((100 * r[yi]) / max, 0.5)}%`} height="12" fill="#D7263D" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

function WindowView({ v, result }) {
  const pi = result.columns.indexOf(v.partitionColumn);
  const groups = [];
  result.rows.slice(0, 20).forEach((r) => {
    const last = groups[groups.length - 1];
    if (last && last.key === r[pi]) last.rows.push(r);
    else groups.push({ key: r[pi], rows: [r] });
  });
  const ri = result.columns.indexOf(v.rankColumn);
  return (
    <div data-testid="window-view" className="grid gap-3 sm:grid-cols-2">
      {groups.map((g) => (
        <div key={g.key} className="rounded bg-paper p-3 text-ink">
          <p className="font-mono text-sm font-medium">{v.partitionColumn} = {g.key}</p>
          {g.rows.map((r, i) => (
            <div key={i} className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-ink px-1.5 font-mono text-paper">#{r[ri]}</span>
              {r.map((val, j) => j !== pi && j !== ri && <Cell key={j} col={result.columns[j]} v={val} />)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function SubqueryView({ v }) {
  const [r, setR] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => { run(v.innerSql).then(setR).catch((e) => setErr(e.message)); }, [v]);
  if (err) return <ErrorNote msg={err} />;
  if (!r) return <Pending text="Running the inner query" />;
  const val = r.rows[0]?.[0];
  return (
    <div data-testid="subquery-view" className="rounded bg-paper p-4 text-ink">
      <p className="text-sm">{v.label}</p>
      <pre className="mt-2 overflow-x-auto font-mono text-xs">{v.innerSql}</pre>
      <p className="mt-3 font-mono text-2xl font-medium">{typeof val === 'number' ? inr.format(val) : String(val)}</p>
      <p className="mt-1 text-sm">The outer query keeps only rows above this number.</p>
    </div>
  );
}

function PathView({ v }) {
  return (
    <ol data-testid="path-view" className="space-y-2">
      {v.edges.map(([a, b], i) => {
        const rel = RELATIONS.find(([f, , t]) => (f === a && t === b) || (f === b && t === a));
        const label = rel ? (rel[0] === a ? `${a}.${rel[1]} → ${b}.${rel[3]}` : `${a}.${rel[3]} → ${b}.${rel[1]}`) : `${a} → ${b}`;
        return (
          <li key={i} className="flex items-center gap-3 rounded bg-paper px-3 py-2 text-ink">
            <span className="font-head font-bold">Hop {i + 1}</span>
            <span className="font-mono text-xs sm:text-sm">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function Visual({ c, result }) {
  const v = c.visual;
  if (v.type === 'join') return <RowMatcher v={v} />;
  if (v.type === 'bar') return <BarChart v={v} result={result} />;
  if (v.type === 'plan') return <IndexRace c={c} />;
  if (v.type === 'window') return <WindowView v={v} result={result} />;
  if (v.type === 'subquery') return <SubqueryView v={v} />;
  if (v.type === 'path') return <PathView v={v} />;
  if (v.type === 'normalize')
    return (
      <div data-testid="normalize-view">
        <ResultTable result={result} shade={v.repeatedColumns} testid="normalize-table" />
        <p className="mt-2 text-sm">Shaded columns: customer details repeat on every account row</p>
      </div>
    );
  return null;
}
