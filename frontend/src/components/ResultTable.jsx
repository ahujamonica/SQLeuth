import { useState } from 'react';
import { Cell, num } from '../lib/format.jsx';

export function ResultTable({ result, shade = [], pageSize = 20, testid = 'result-table' }) {
  const [shown, setShown] = useState(pageSize);
  const rows = result.rows.slice(0, shown);
  const shadeSet = new Set(shade);
  return (
    <div data-testid={testid} className="min-w-0">
      <div className="overflow-x-auto rounded bg-paper text-ink">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/20">
              {result.columns.map((c) => (
                <th key={c} className="whitespace-nowrap px-3 py-2 font-mono text-xs font-medium">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-ink/10 last:border-0">
                {r.map((v, j) => (
                  <td key={j} className={`whitespace-nowrap px-3 py-1.5 ${shadeSet.has(result.columns[j]) ? 'bg-nullc' : ''}`}>
                    <Cell col={result.columns[j]} v={v} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
        <span data-testid={`${testid}-count`}>
          Showing {num.format(rows.length)} of {num.format(result.total)} rows
          {result.ms !== undefined && <span className="font-mono"> · {result.ms.toFixed(1)} ms</span>}
        </span>
        {shown < result.rows.length && (
          <button data-testid={`${testid}-more`} onClick={() => setShown(shown + 20)} className="rounded border border-paper/40 px-2 py-1 hover:bg-board2">
            Show 20 more
          </button>
        )}
      </div>
    </div>
  );
}
