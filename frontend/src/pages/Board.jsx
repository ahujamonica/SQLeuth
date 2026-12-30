import { useState } from 'react';
import { TABLES, RELATIONS } from '../data/schema.js';
import { run } from '../db/client.js';
import { num } from '../lib/format.jsx';
import { ResultTable } from '../components/ResultTable.jsx';
import { ErrorNote, Pending } from '../components/Visual.jsx';

const W = 190;
const H = 64;
const pos = Object.fromEntries(TABLES.map((t) => [t.name, t]));
const center = (n) => [pos[n].x + W / 2, pos[n].y + H / 2];

function Panel({ name }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState(null);
  const [loaded, setLoaded] = useState(null);
  if (loaded !== name) {
    setLoaded(name);
    setD(null);
    setErr(null);
    Promise.all([run(`PRAGMA table_info(${name})`), run(`SELECT COUNT(*) AS n FROM ${name}`), run(`SELECT * FROM ${name} LIMIT 10`)])
      .then(([info, count, sample]) => setD({ info, count: count.rows[0][0], sample }))
      .catch((e) => setErr(e.message));
  }
  const fks = RELATIONS.filter((r) => r[0] === name);
  return (
    <section data-testid="table-panel" className="mt-6 min-w-0 space-y-4">
      <h2 className="font-head text-2xl font-bold">{name}</h2>
      {err && <ErrorNote msg={err} />}
      {!d && !err && <Pending text="Opening the file" />}
      {d && (
        <>
          <p className="font-mono text-sm" data-testid="table-panel-count">{num.format(d.count)} rows</p>
          <ul className="flex flex-wrap gap-2">
            {d.info.rows.map((c) => {
              const fk = fks.find((r) => r[1] === c[1]);
              return (
                <li key={c[1]} className="rounded bg-paper px-2 py-1 font-mono text-xs text-ink">
                  {c[1]} <span className="opacity-70">{c[2]}</span>
                  {c[5] > 0 && <span className="ml-1 font-semibold">PK</span>}
                  {fk && <span className="ml-1 font-semibold text-redtext">FK → {fk[2]}</span>}
                </li>
              );
            })}
          </ul>
          <ResultTable result={{ ...d.sample, ms: undefined, total: d.sample.total }} pageSize={10} testid="table-panel-sample" />
        </>
      )}
    </section>
  );
}

export default function Board() {
  const [sel, setSel] = useState(null);
  const offsets = {};
  return (
    <div data-testid="evidence-board">
      <h1 className="font-head text-3xl font-bold sm:text-4xl">Evidence board</h1>
      <p className="mt-2 text-sm">Eight tables, pinned together by their keys. Pick a table to open its file.</p>
      <svg viewBox="0 0 900 560" className="mt-6 w-full max-w-4xl" role="group" aria-label="Database tables and relationships">
        {RELATIONS.map(([a, , b], i) => {
          const k = a + b;
          const off = (offsets[k] = (offsets[k] ?? -1) + 1) * 10;
          const [x1, y1] = center(a);
          const [x2, y2] = center(b);
          return <line key={i} x1={x1 + off} y1={y1 + off} x2={x2 + off} y2={y2 + off} stroke="#D7263D" strokeWidth="2.5" />;
        })}
        {TABLES.map((t) => (
          <g
            key={t.name}
            tabIndex={0}
            role="button"
            aria-label={`Open ${t.name}`}
            aria-pressed={sel === t.name}
            data-testid={`board-table-${t.name}`}
            className="svg-focus cursor-pointer"
            onClick={() => setSel(t.name)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel(t.name))}
          >
            <rect className="card" x={t.x} y={t.y} width={W} height={H} rx="3" fill="#E3EAE2" stroke={sel === t.name ? '#D7263D' : '#17212B'} strokeWidth={sel === t.name ? 4 : 1} />
            <circle cx={t.x + W / 2} cy={t.y + 6} r="4" fill="#D7263D" />
            <text x={t.x + 14} y={t.y + 32} fill="#17212B" fontFamily="Bricolage Grotesque" fontWeight="700" fontSize="17">{t.name}</text>
            <text x={t.x + 14} y={t.y + 52} fill="#17212B" fontFamily="IBM Plex Mono" fontSize="13">{num.format(t.rows)} rows</text>
          </g>
        ))}
      </svg>
      {sel && <Panel name={sel} />}
    </div>
  );
}
