import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import data from '../data/cases.json';
import { useDb } from '../db/client.js';
import { track } from '../lib/analytics.js';
import { inr } from '../lib/format.jsx';
import { Confidence } from '../components/Confidence.jsx';
import { HeroBoard } from '../components/HeroBoard.jsx';

const case4 = data.cases.find((c) => c.id === 4);
const PREVIEW_COLS = ['account_id', 'customer_id', 'account_type', 'account_status', 'current_balance'];
const PREVIEW_ROWS = [
  ['ACC003712', 'CUST002867', 'Savings', 'FROZEN', 4995664.77],
  ['ACC006257', 'CUST004809', 'Savings', 'CLOSED', 4991973.98],
];
const POINTS = [
  ['Watch joins happen', 'Red strings pair up the rows, so you see which match and which get dropped.'],
  ['One bank, every concept', 'Filters, joins, groups, subqueries, windows and indexes on the same eight tables.'],
  ['Nothing to install', 'The database runs in your browser. No sign-up, no setup.'],
];

function DbStatus() {
  const db = useDb();
  const [dot, text] =
    db.status === 'ready' ? ['bg-match', 'Database ready'] : db.status === 'error' ? ['bg-string', 'Database not loaded'] : ['bg-nullc', `Loading database ${Math.round(db.progress * 100)}%`];
  return (
    <p className="mt-4 flex items-center gap-2 text-sm" data-testid="landing-db-status" role="status">
      <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
      {text}
    </p>
  );
}

function Preview() {
  return (
    <section id="how-a-case-works" className="scroll-mt-6 py-16" data-testid="case-preview">
      <h2 className="font-head text-2xl font-bold sm:text-3xl">See how a case works</h2>
      <div className="mt-6 rounded bg-paper p-5 text-ink sm:p-8">
        <p className="font-mono text-xs">Case 4 · {case4.concept}</p>
        <h3 className="mt-1 font-head text-xl font-bold">{case4.title}</h3>
        <p className="mt-2">{case4.question}</p>
        <pre className="mt-5 overflow-x-auto rounded bg-ink p-4 font-mono text-sm leading-relaxed text-paper">{case4.sql}</pre>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left font-mono text-sm">
            <thead>
              <tr className="border-b border-ink/25">{PREVIEW_COLS.map((c) => <th key={c} className="whitespace-nowrap px-3 py-2 text-xs font-medium">{c}</th>)}</tr>
            </thead>
            <tbody>
              {PREVIEW_ROWS.map((r) => (
                <tr key={r[0]} className="border-b border-ink/10">
                  {r.map((v, i) => <td key={i} className="whitespace-nowrap px-3 py-1.5">{typeof v === 'number' ? inr.format(v) : v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm">Showing 2 of 372 rows</p>
        <p className="mt-5">Every case shows how it worked, step by step.</p>
        <Link to="/cases/4" data-testid="run-preview-case-btn" className="mt-4 inline-block rounded bg-ink px-5 py-2.5 font-semibold text-paper hover:bg-board">
          Run this case
        </Link>
      </div>
    </section>
  );
}

export default function Landing() {
  const nav = useNavigate();
  const [taut, setTaut] = useState(false);
  const scrollToPreview = (e) => {
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('how-a-case-works')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <div data-testid="landing">
      <section className="grid items-center gap-10 py-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h1 className="font-head text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">Don't memorise SQL. Investigate it.</h1>
          <p className="mt-6 max-w-xl text-base md:text-lg">Solve 13 cases on a bank's database. Watch every join, filter and index work, step by step.</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              data-testid="open-case-file-btn"
              onClick={() => { track('enter_clicked'); nav('/cases/1'); }}
              onMouseEnter={() => setTaut(true)}
              onMouseLeave={() => setTaut(false)}
              onFocus={() => setTaut(true)}
              onBlur={() => setTaut(false)}
              className="rounded bg-string px-6 py-3 font-semibold text-white hover:bg-redtext"
            >
              Open the case file
            </button>
            <a href="#how-a-case-works" onClick={scrollToPreview} data-testid="see-how-link" className="underline underline-offset-4 hover:text-white">
              See how a case works
            </a>
          </div>
          <p className="mt-4 text-xs text-paper/80">Free. Nothing to install. Built for analyst and product interviews.</p>
          <DbStatus />
        </div>
        <HeroBoard taut={taut} />
      </section>
      <Preview />
      <section className="grid border-y border-paper/20 sm:grid-cols-3 sm:divide-x sm:divide-paper/20" data-testid="landing-points">
        {POINTS.map(([h, t], i) => (
          <div key={h} className={`py-6 sm:px-6 ${i ? 'border-t border-paper/20 sm:border-t-0' : ''} sm:first:pl-0`}>
            <h3 className="font-head text-lg font-bold">{h}</h3>
            <p className="mt-2 text-sm leading-relaxed">{t}</p>
          </div>
        ))}
      </section>
      <p className="mt-12 max-w-2xl leading-relaxed" data-testid="evidence-line">
        I surveyed 22 students before building this. The hardest topics were window functions and indexes, so five of the 13 cases are about the hardest topics.{' '}
        <Link to="/behind-the-build" className="underline underline-offset-4" data-testid="see-learned-link">See what I learned</Link>
      </p>
      <Confidence phase="start" question="How confident are you with SQL?" />
    </div>
  );
}
