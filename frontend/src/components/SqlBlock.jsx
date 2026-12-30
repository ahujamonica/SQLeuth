const KEY_RE = (t) => new RegExp(`(?<![A-Za-z_])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z_])`, 'gi');

function terms(clause) {
  if (!clause) return [];
  return clause.split('/').map((s) => s.trim()).filter(Boolean);
}

function findRegex(sql, clause) {
  for (const t of terms(clause)) {
    for (const cand of [t, t.split(' ')[0]]) {
      const re = KEY_RE(cand);
      if (re.test(sql)) return KEY_RE(cand);
    }
  }
  return null;
}

function Line({ text, re }) {
  if (!re) return text;
  const parts = [];
  let last = 0;
  text.replace(re, (m, off) => {
    parts.push(text.slice(last, off));
    parts.push(<mark key={off} className="rounded bg-transparent text-paper outline outline-2 outline-offset-1 outline-string">{m}</mark>);
    last = off + m.length;
  });
  parts.push(text.slice(last));
  return parts;
}

export function SqlBlock({ sql, clause }) {
  const re = findRegex(sql, clause);
  return (
    <pre data-testid="case-sql" className="overflow-x-auto rounded bg-ink p-4 font-mono text-sm leading-relaxed text-paper">
      {sql.split('\n').map((l, i) => (
        <div key={i}><Line text={l} re={re} /></div>
      ))}
    </pre>
  );
}
