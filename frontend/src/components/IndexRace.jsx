import { useState } from 'react';
import { run, exec, timeRuns } from '../db/client.js';
import { ErrorNote } from './Visual.jsx';

const planText = (r) => r.rows.map((row) => row[r.columns.indexOf('detail')]).join(' / ');

function Lane({ label, plan, ms, max }) {
  return (
    <div className="rounded bg-paper p-3 text-ink">
      <p className="font-semibold">{label}</p>
      <p className="mt-1 font-mono text-xs">{plan}</p>
      <svg width="100%" height="12" className="mt-2" aria-hidden="true">
        <rect className="grow-bar" width={`${Math.max((100 * ms) / max, 1)}%`} height="12" fill="#D7263D" />
      </svg>
      <p className="mt-1 font-mono text-sm">{ms.toFixed(3)} ms average</p>
    </div>
  );
}

export function IndexRace({ c }) {
  const v = c.visual;
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState(null);
  const race = async () => {
    setBusy(true);
    setErr(null);
    setRes(null);
    try {
      await exec(v.dropSql);
      const p1 = planText(await run(v.planSql));
      const t1 = await timeRuns(c.sql, v.runs);
      await exec(v.indexSql);
      const p2 = planText(await run(v.planSql));
      const t2 = await timeRuns(c.sql, v.runs);
      setRes({ p1, t1, p2, t2 });
    } catch (e) {
      setErr(e.message);
    } finally {
      await exec(v.dropSql).catch(() => {});
      setBusy(false);
    }
  };
  const max = res ? Math.max(res.t1, res.t2) : 1;
  return (
    <div data-testid="index-race">
      <button data-testid="race-button" onClick={race} disabled={busy} className="rounded bg-string px-4 py-2 font-semibold text-white hover:bg-redtext disabled:opacity-60">
        {busy ? `Racing (${v.runs} runs each)` : 'Race it'}
      </button>
      {err && <ErrorNote msg={err} />}
      {res && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Lane label="Without an index" plan={res.p1} ms={res.t1} max={max} />
          <Lane label="With an index" plan={res.p2} ms={res.t2} max={max} />
          <p data-testid="race-speedup" className="font-head text-2xl font-bold sm:col-span-2">
            {(res.t1 / Math.max(res.t2, 0.0001)).toFixed(1)}× faster in your browser
          </p>
        </div>
      )}
    </div>
  );
}
