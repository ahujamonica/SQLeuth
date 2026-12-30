import { useEffect, useState } from 'react';
import data from '../data/cases.json';
import { run } from '../db/client.js';
import { num } from '../lib/format.jsx';
import { Tick, Cross } from '../components/icons.jsx';

export default function SelfTest() {
  const [res, setRes] = useState({});
  useEffect(() => {
    let alive = true;
    (async () => {
      for (const c of data.cases) {
        let r;
        try {
          const out = await run(c.sql);
          r = { count: out.total, ms: out.ms, pass: out.total === c.expectedRowCount };
        } catch (e) {
          r = { error: e.message, pass: false };
        }
        if (!alive) return;
        setRes((s) => ({ ...s, [c.id]: r }));
      }
    })();
    return () => { alive = false; };
  }, []);
  const done = Object.keys(res).length;
  const passed = Object.values(res).filter((r) => r.pass).length;
  return (
    <div data-testid="selftest">
      <h1 className="font-head text-3xl font-bold">Self test</h1>
      <p className="mt-2 font-mono text-sm" data-testid="selftest-summary">{passed} of {data.cases.length} passed · {done} run</p>
      <div className="mt-4 overflow-x-auto rounded bg-paper text-ink">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-ink/20"><th className="px-3 py-2">Case</th><th className="px-3 py-2">Expected</th><th className="px-3 py-2">Actual</th><th className="px-3 py-2">Result</th></tr></thead>
          <tbody>
            {data.cases.map((c) => {
              const r = res[c.id];
              return (
                <tr key={c.id} className="border-b border-ink/10" data-testid={`selftest-row-${c.id}`}>
                  <td className="px-3 py-1.5">{c.id}. {c.title}</td>
                  <td className="px-3 py-1.5 font-mono">{num.format(c.expectedRowCount)}</td>
                  <td className="px-3 py-1.5 font-mono">{r ? (r.error ? r.error : `${num.format(r.count)} (${r.ms.toFixed(0)} ms)`) : '…'}</td>
                  <td className={`px-3 py-1.5 font-semibold ${r && !r.pass ? 'text-redtext' : ''}`}>
                    {r && (r.pass ? <span className="flex items-center gap-1"><Tick /> pass</span> : <span className="flex items-center gap-1"><Cross /> fail</span>)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
