import notes from '../data/productNotes.json';

const human = (k) => {
  const s = k.replace(/([A-Z])/g, ' $1').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const has = (v) => (Array.isArray(v) ? v.length > 0 : v && (typeof v !== 'object' || Object.keys(v).length > 0));

const H2 = ({ k }) => <h2 className="mt-12 font-head text-2xl font-bold">{human(k)}</h2>;

function List({ items }) {
  return <ul className="mt-3 list-disc space-y-2 pl-5">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

function Bars({ items }) {
  return (
    <div className="mt-4 space-y-2" data-testid="survey-bars">
      {items.map((t) => (
        <div key={t.topic}>
          <div className="flex justify-between gap-2 text-sm"><span>{t.topic}</span><span className="font-mono">{t.average.toFixed(2)}</span></div>
          <svg width="100%" height="10" aria-hidden="true"><rect width={`${(t.average / 5) * 100}%`} height="10" fill="#D7263D" /></svg>
        </div>
      ))}
    </div>
  );
}

function Table({ rows }) {
  const cols = Object.keys(rows[0]);
  return (
    <div className="mt-4 overflow-x-auto rounded bg-paper text-ink">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-ink/20">{cols.map((c) => <th key={c} className="px-3 py-2">{human(c)}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-ink/10 align-top last:border-0">
              {cols.map((c, j) => <td key={c} className={`px-3 py-2 ${j === 0 ? 'font-semibold' : ''}`}>{r[c]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Survey({ s }) {
  return (
    <section>
      <H2 k="survey" />
      {s.who && <p className="mt-3"><span className="font-mono">n = {s.n}</span>. {s.who}</p>}
      {has(s.topicAverages) && <Bars items={s.topicAverages} />}
      {s.topicNote && <p className="mt-2 text-sm text-paper/80">{s.topicNote}</p>}
      {has(s.findings) && <><h3 className="mt-6 font-head text-lg font-bold">{human('findings')}</h3><List items={s.findings} /></>}
    </section>
  );
}

function Metrics({ m }) {
  return (
    <section>
      <H2 k="metrics" />
      {Object.entries(m).filter(([, v]) => has(v)).map(([k, v]) => (
        <div key={k} className="mt-4">
          <h3 className="font-head text-lg font-bold">{human(k)}</h3>
          {Array.isArray(v) ? <List items={v} /> : <p className="mt-2">{v}</p>}
        </div>
      ))}
    </section>
  );
}

function Roadmap({ r }) {
  const cols = ['now', 'next', 'later'].filter((k) => has(r[k]));
  return (
    <section>
      <H2 k="roadmap" />
      <div className="mt-4 grid gap-6 sm:grid-cols-3">
        {cols.map((k) => (
          <div key={k}>
            <h3 className="font-head text-lg font-bold">{human(k)}</h3>
            <List items={r[k]} />
            {k === 'later' && r.laterNote && <p className="mt-3 text-sm text-paper/80">{r.laterNote}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

function Credits({ c }) {
  return (
    <section>
      <H2 k="credits" />
      {c.dataset && <p className="mt-3">{c.dataset}</p>}
      {c.license && <p className="mt-2">{c.licenseUrl ? <a className="underline underline-offset-4" href={c.licenseUrl} target="_blank" rel="noreferrer">{c.license}</a> : c.license}</p>}
      {c.changes && <p className="mt-2">{c.changes}</p>}
      {c.synthetic && <p className="mt-2">{c.synthetic}</p>}
    </section>
  );
}

export default function BehindTheBuild() {
  const n = notes;
  return (
    <article className="mx-auto max-w-[65ch] leading-relaxed" data-testid="behind-the-build">
      {n.title && <h1 className="font-head text-4xl font-bold sm:text-5xl">{n.title}</h1>}
      {n.intro && <p className="mt-6 text-base md:text-lg">{n.intro}</p>}
      {has(n.survey) && <Survey s={n.survey} />}
      {has(n.decisions) && <section><H2 k="decisions" /><Table rows={n.decisions} /></section>}
      {has(n.cuts) && <section><H2 k="cuts" /><Table rows={n.cuts} /></section>}
      {has(n.metrics) && <Metrics m={n.metrics} />}
      {has(n.roadmap) && <Roadmap r={n.roadmap} />}
      {has(n.limits) && <section><H2 k="limits" /><List items={n.limits} /></section>}
      {has(n.credits) && <Credits c={n.credits} />}
    </article>
  );
}
