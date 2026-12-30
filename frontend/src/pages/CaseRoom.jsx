import { useState } from 'react';
import { Link, NavLink, Navigate, useParams } from 'react-router-dom';
import data from '../data/cases.json';
import { run, useDb } from '../db/client.js';
import { track } from '../lib/analytics.js';
import { useProgress } from '../lib/progress.jsx';
import { ResultTable } from '../components/ResultTable.jsx';
import { Visual, ErrorNote } from '../components/Visual.jsx';
import { Confidence } from '../components/Confidence.jsx';
import { Tick } from '../components/icons.jsx';
import { SqlBlock } from '../components/SqlBlock.jsx';

const cases = data.cases;
const modules = [...new Set(cases.map((c) => c.module))];

function CaseList() {
  const [p] = useProgress();
  return (
    <nav aria-label="Cases">
      {modules.map((m) => (
        <div key={m} className="mb-4">
          <p className="mb-1 text-xs text-paper/80">{m}</p>
          {cases.filter((c) => c.module === m).map((c) => (
            <NavLink
              key={c.id}
              to={`/cases/${c.id}`}
              data-testid={`rail-case-${c.id}`}
              className={({ isActive }) => `flex items-center gap-2 rounded px-2 py-1.5 text-sm ${isActive ? 'bg-paper text-ink' : 'hover:bg-board2'}`}
            >
              <span className="w-5 font-mono text-xs">{c.id}</span>
              <span className="flex-1">{c.title}</span>
              {p.completed.includes(c.id) && <><Tick /><span className="sr-only">solved</span></>}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Feedback({ c }) {
  const [p, update] = useProgress();
  const val = p.feedback[c.id];
  const give = (value) => {
    update((s) => ({ ...s, feedback: { ...s.feedback, [c.id]: value } }));
    track('case_feedback', { case_id: c.id, value });
  };
  const btn = (value, label) => (
    <button
      data-testid={`feedback-${value}`}
      aria-pressed={val === value}
      onClick={() => give(value)}
      className={`rounded border px-4 py-2 text-sm ${val === value ? 'border-paper bg-paper text-ink' : 'border-paper/40 hover:bg-board2'}`}
    >
      {label}
    </button>
  );
  return <div className="flex flex-wrap gap-3">{btn('makes_sense', 'That makes sense')}{btn('confusing', 'Still confusing')}</div>;
}

function FinalPanel() {
  const [p] = useProgress();
  const confusing = cases.filter((c) => p.feedback[c.id] === 'confusing');
  return (
    <section data-testid="final-panel" className="rounded border border-paper/40 p-5">
      <h2 className="font-head text-lg font-bold">Case file closed</h2>
      <Confidence phase="end" question="How confident are you with SQL now?" />
      <p className="mt-6 text-sm font-semibold">Marked "Still confusing"</p>
      {confusing.length ? (
        <ul className="mt-2 space-y-1 text-sm" data-testid="confusing-list">
          {confusing.map((c) => <li key={c.id}><Link className="underline underline-offset-4" to={`/cases/${c.id}`}>Case {c.id}: {c.title}</Link></li>)}
        </ul>
      ) : (
        <p className="mt-2 text-sm">None. Nice work.</p>
      )}
    </section>
  );
}

function CaseView({ c }) {
  const db = useDb();
  const [, update] = useProgress();
  const [result, setResult] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(null);
  const [hint, setHint] = useState(false);
  const openHint = () => {
    if (!hint) track('hint_opened', { case_id: c.id });
    setHint(!hint);
  };
  const go = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await run(c.sql);
      setResult(r);
      track('case_run', { case_id: c.id, ms: Math.round(r.ms), row_count: r.total });
      update((s) => {
        if (s.completed.includes(c.id)) return s;
        track('case_completed', { case_id: c.id });
        return { ...s, completed: [...s.completed, c.id] };
      });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  const label = busy ? 'Running' : db.status === 'loading' ? `Loading database ${Math.round(db.progress * 100)}%` : 'Run case';
  return (
    <article className="min-w-0 space-y-8" data-testid="case-view">
      <header>
        <p className="font-mono text-xs text-paper/80">Case {c.id} · {c.concept}</p>
        <h1 className="mt-1 font-head text-3xl font-bold sm:text-4xl">{c.title}</h1>
        <p className="mt-3 text-base md:text-lg" data-testid="case-question">{c.question}</p>
        {c.hint && (
          <div className="mt-2">
            <button data-testid="hint-toggle" aria-expanded={hint} onClick={openHint} className="text-sm underline underline-offset-4">
              Need a clue?
            </button>
            {hint && <p data-testid="hint-text" className="mt-2 border-l-2 border-string pl-3 text-sm">{c.hint}</p>}
          </div>
        )}
        <button data-testid="run-case-btn" onClick={go} disabled={busy || db.status === 'error'} className="mt-5 rounded bg-string px-5 py-2.5 font-semibold text-white hover:bg-redtext disabled:opacity-60">
          {label}
        </button>
        {err && <ErrorNote msg={err} />}
      </header>
      {result && (
        <>
          <SqlBlock sql={c.sql} clause={active !== null ? c.steps[active].clause : null} />
          <ResultTable result={result} />
          {c.visual.type !== 'none' && <section><h2 className="mb-3 font-head text-lg font-bold">How it works</h2><Visual c={c} result={result} /></section>}
          <ol className="space-y-3" data-testid="case-steps">
            {c.steps.map((s, i) => (
              <li
                key={i}
                tabIndex={0}
                data-testid={`case-step-${i + 1}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                className={`flex cursor-pointer gap-3 rounded px-2 py-1 ${active === i ? 'bg-board2' : ''}`}
              >
                <span className="font-mono text-sm">{i + 1}.</span>
                <p><span className="font-mono font-medium">{s.clause}</span> {s.text}</p>
              </li>
            ))}
          </ol>
          <div data-testid="case-insight" className="rounded border-l-4 border-string bg-paper p-4 text-ink">
            <p className="text-sm font-semibold text-redtext">Insight</p>
            <p className="mt-1">{c.insight}</p>
          </div>
          <Feedback c={c} />
          {c.id < cases.length ? (
            <Link to={`/cases/${c.id + 1}`} data-testid="next-case-btn" className="inline-block rounded bg-paper px-5 py-2.5 font-semibold text-ink hover:bg-white">
              Next case
            </Link>
          ) : (
            <FinalPanel />
          )}
        </>
      )}
    </article>
  );
}

export default function CaseRoom() {
  const { id } = useParams();
  const c = cases.find((x) => x.id === Number(id));
  if (!c) return <Navigate to="/cases/1" replace />;
  return (
    <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
      <details className="rounded border border-board2 p-3 lg:hidden">
        <summary className="cursor-pointer text-sm" data-testid="mobile-case-list">All cases</summary>
        <div className="mt-3"><CaseList /></div>
      </details>
      <aside className="hidden lg:block"><CaseList /></aside>
      <CaseView key={c.id} c={c} />
    </div>
  );
}
