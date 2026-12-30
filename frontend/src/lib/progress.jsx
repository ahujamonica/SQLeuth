import { createContext, useContext, useState } from 'react';

const KEY = 'sqleuth-progress';
const Ctx = createContext(null);

function load() {
  try {
    return { completed: [], feedback: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch (e) {
    return { completed: [], feedback: {} };
  }
}

export function ProgressProvider({ children }) {
  const [p, setP] = useState(load);
  const update = (fn) =>
    setP((prev) => {
      const next = fn(prev);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { /* ignore */ }
      return next;
    });
  return <Ctx.Provider value={[p, update]}>{children}</Ctx.Provider>;
}

export const useProgress = () => useContext(Ctx);
