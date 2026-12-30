import { Link, NavLink } from 'react-router-dom';
import { useDb } from '../db/client.js';
import { useProgress } from '../lib/progress.jsx';
import cases from '../data/cases.json';
import { Alert } from './icons.jsx';

const navCls = ({ isActive }) => `rounded px-2 py-1 text-sm hover:bg-board2 ${isActive ? 'underline underline-offset-4' : ''}`;

function LoadBar() {
  const db = useDb();
  if (db.status === 'error')
    return (
      <div role="alert" data-testid="db-error-banner" className="flex items-center gap-2 bg-paper px-4 py-2 text-sm text-redtext">
        <Alert /> <span className="font-semibold">Error:</span> {db.error}
      </div>
    );
  if (db.status === 'ready') return null;
  return (
    <div data-testid="db-load-bar" className="h-1 w-full bg-board2" aria-label="Loading database">
      <div className="h-1 bg-string transition-[width] duration-200" style={{ width: `${Math.round(db.progress * 100)}%` }} />
    </div>
  );
}

export function Layout({ children }) {
  const [p] = useProgress();
  const total = cases.cases.length;
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-board2">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link to="/" data-testid="logo-link" className="font-head text-xl font-bold">
            SQL<span className="text-string">eu</span>th
          </Link>
          <nav className="flex gap-1">
            <NavLink to="/cases/1" className={navCls} data-testid="nav-cases">Cases</NavLink>
            <NavLink to="/board" className={navCls} data-testid="nav-board">Evidence board</NavLink>
            <NavLink to="/behind-the-build" className={navCls} data-testid="nav-behind">Behind the build</NavLink>
          </nav>
          <span data-testid="progress-count" className="ml-auto font-mono text-sm">
            {p.completed.length} of {total} cases
          </span>
        </div>
        <LoadBar />
      </header>
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-8">{children}</main>
      <footer data-testid="footer-citation" className="border-t border-board2 px-4 py-5 text-xs leading-relaxed text-paper/80">
        <p className="mx-auto max-w-6xl">
          Data: Panda, A. (2026), Multi-Dimensional Banking Dataset for Fraud Research, Mendeley Data, doi 10.17632/wsc4tkgk26.1, CC BY 4.0. Synthetic data: no real customers.
        </p>
      </footer>
    </div>
  );
}
