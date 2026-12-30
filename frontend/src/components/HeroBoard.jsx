const LOOSE = [
  'M290,200 C236,250 262,104 230,68',
  'M270,344 C344,336 238,196 290,178',
];
const TAUT = [
  'M290,200 C270,160 250,108 230,68',
  'M270,344 C290,292 276,224 290,178',
];

const CARDS = [
  { name: 'customers', x: 20, y: 20, w: 210, cols: [['customer_id', 'pk'], ['full_name'], ['city'], ['kyc_level']] },
  { name: 'accounts', x: 290, y: 130, w: 210, cols: [['account_id', 'pk'], ['customer_id', 'fk'], ['account_type'], ['current_balance']] },
  { name: 'transactions', x: 40, y: 270, w: 230, cols: [['transaction_id', 'pk'], ['sender_account', 'fk'], ['amount'], ['timestamp']] },
];

function KeyIcon({ x, y, kind }) {
  const c = kind === 'pk' ? '#17212B' : '#B81D32';
  return (
    <g stroke={c} strokeWidth="1.6" fill="none">
      <circle cx={x} cy={y} r="3.2" />
      <path d={`M${x + 3.2},${y} h7 m-2.5,0 v3 m-2.5,-3 v2.5`} />
    </g>
  );
}

function Card({ c }) {
  const h = 52 + c.cols.length * 22;
  return (
    <g>
      <rect x={c.x} y={c.y} width={c.w} height={h} rx="3" fill="#E3EAE2" stroke="#17212B" strokeOpacity="0.4" />
      <line x1={c.x + 30} y1={c.y} x2={c.x + 30} y2={c.y + h} stroke="#D7263D" strokeOpacity="0.35" />
      <text x={c.x + 40} y={c.y + 30} fill="#17212B" fontFamily="Bricolage Grotesque" fontWeight="700" fontSize="17">{c.name}</text>
      {c.cols.map(([name, key], i) => {
        const ry = c.y + 52 + i * 22;
        return (
          <g key={name}>
            <line x1={c.x} y1={ry - 15} x2={c.x + c.w} y2={ry - 15} stroke="#17212B" strokeOpacity="0.12" />
            {key && <KeyIcon x={c.x + 12} y={ry - 4} kind={key} />}
            <text x={c.x + 40} y={ry} fill="#17212B" fontFamily="IBM Plex Mono" fontSize="12.5">{name}</text>
          </g>
        );
      })}
      <circle cx={c.x + c.w / 2} cy={c.y + 7} r="5" fill="#D7263D" />
    </g>
  );
}

export function HeroBoard({ taut }) {
  const d = taut ? TAUT : LOOSE;
  return (
    <svg viewBox="0 0 520 420" className="w-full max-w-xl" role="img" aria-label="Three linked tables: accounts.customer_id points to customers.customer_id, and transactions.sender_account points to accounts.account_id" data-testid="hero-board">
      {CARDS.map((c) => <Card key={c.name} c={c} />)}
      {d.map((p, i) => (
        <path key={i} className="hero-string" style={{ d: `path('${p}')` }} d={p} fill="none" stroke="#D7263D" strokeWidth="2.5" strokeLinecap="round" />
      ))}
      {[[290, 200], [230, 68], [270, 344], [290, 178]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#D7263D" />)}
    </svg>
  );
}
