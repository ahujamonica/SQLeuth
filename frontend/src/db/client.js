import { useSyncExternalStore } from 'react';

let worker = null;
let seq = 0;
const pending = new Map();
const subs = new Set();
let state = { status: 'idle', progress: 0, error: null };

function setState(patch) {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
}

function subscribe(f) {
  subs.add(f);
  return () => subs.delete(f);
}

export function startLoading() {
  if (worker) return;
  worker = new Worker('/sql-worker.js');
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'progress') setState({ status: 'loading', progress: m.value });
    else if (m.type === 'ready') setState({ status: 'ready', progress: 1 });
    else if (m.type === 'loadError') setState({ status: 'error', error: m.error });
    else {
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      if (m.error) p.reject(new Error(m.error));
      else p.resolve(m.result);
    }
  };
  setState({ status: 'loading' });
  worker.postMessage({ type: 'load' });
}

function waitReady() {
  return new Promise((resolve, reject) => {
    const check = () => {
      if (state.status === 'ready') { unsub(); resolve(); }
      else if (state.status === 'error') { unsub(); reject(new Error(state.error)); }
    };
    const unsub = subscribe(check);
    check();
  });
}

async function call(type, payload) {
  startLoading();
  await waitReady();
  return new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    worker.postMessage({ id, type, ...payload });
  });
}

export const run = (sql) => call('run', { sql });
export const exec = (sql) => call('exec', { sql });
export const timeRuns = (sql, n) => call('timeRuns', { sql, n });

export function useDb() {
  return useSyncExternalStore(subscribe, () => state);
}
