const MONEY = new Set(['amount', 'current_balance', 'annual_income', 'total_inr', 'total_sent']);
export const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
export const num = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export const isMono = (col, v) =>
  typeof v === 'number' || col.endsWith('_id') || col === 'account_number' || col === 'sender_account' || col === 'receiver_account' || col.includes('ifsc');

export function NullChip() {
  return <span className="inline-block rounded bg-nullc px-1.5 font-mono text-xs font-medium text-ink">NULL</span>;
}

export function Cell({ col, v }) {
  if (v === null || v === undefined) return <NullChip />;
  if (typeof v === 'number') return <span className="font-mono">{MONEY.has(col) ? inr.format(v) : num.format(v)}</span>;
  return <span className={isMono(col, v) ? 'font-mono' : ''}>{String(v)}</span>;
}

export function formatValue(v, format) {
  if (typeof v !== 'number') return String(v);
  return format === 'inr' ? inr.format(v) : num.format(v);
}
