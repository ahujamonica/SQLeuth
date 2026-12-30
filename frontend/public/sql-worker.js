self.importScripts('/sql-wasm.js');

let db = null;

async function fetchBytes(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const total = Number(res.headers.get('content-length')) || 5068996;
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress(Math.min(got / total, 1));
  }
  const out = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

async function gunzip(bytes) {
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function isSqlite(b) {
  return b.length > 100 && String.fromCharCode(...b.slice(0, 15)) === 'SQLite format 3';
}

async function load() {
  const progress = (v) => postMessage({ type: 'progress', value: v * 0.95 });
  let bytes = null;
  try {
    bytes = await gunzip(await fetchBytes('/sqleuth.sqlite.gz', progress));
    if (!isSqlite(bytes)) throw new Error('not sqlite');
  } catch (e) {
    try {
      bytes = await fetchBytes('/sqleuth.sqlite', progress);
      if (!isSqlite(bytes)) throw new Error('not sqlite');
    } catch (e2) {
      throw new Error('The database file is missing. Add sqleuth.sqlite.gz to /public.');
    }
  }
  const SQL = await self.initSqlJs({ locateFile: (f) => '/' + f });
  db = new SQL.Database(bytes);
  postMessage({ type: 'ready' });
}

function runAll(sql) {
  const st = db.prepare(sql);
  try { while (st.step()); } finally { st.free(); }
}

function run(sql) {
  const t = performance.now();
  const st = db.prepare(sql);
  try {
    const columns = st.getColumnNames();
    const rows = [];
    let total = 0;
    while (st.step()) {
      if (rows.length < 100) rows.push(st.get());
      total++;
    }
    return { columns, rows, total, ms: performance.now() - t };
  } finally {
    st.free();
  }
}

function timeRuns(sql, n) {
  runAll(sql);
  const t = performance.now();
  for (let i = 0; i < n; i++) runAll(sql);
  return (performance.now() - t) / n;
}

self.onmessage = async (e) => {
  const { id, type, sql, n } = e.data;
  if (type === 'load') {
    try { await load(); } catch (err) { postMessage({ type: 'loadError', error: err.message }); }
    return;
  }
  try {
    let result = null;
    if (type === 'run') result = run(sql);
    else if (type === 'exec') db.exec(sql);
    else if (type === 'timeRuns') result = timeRuns(sql, n);
    postMessage({ type: 'result', id, result });
  } catch (err) {
    postMessage({ type: 'result', id, error: err.message || String(err) });
  }
};
