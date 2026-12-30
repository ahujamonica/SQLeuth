# SQLeuth

Learn SQL by solving 13 cases on a synthetic Indian retail-bank database. Everything runs in your browser (sql.js inside a Web Worker). There is no backend.

## How it works
The whole bank database (one SQLite file) downloads into your browser when you open the site. A background worker runs each case's saved SQL against it, so the page never freezes. Each case then shows the SQL, the result rows, a picture of what the query did, and a step-by-step explanation. Your progress is saved in your own browser only.

## Run in VS Code
1. Open this `frontend` folder in VS Code and open a terminal.
2. `npm install` (the postinstall script copies `sql-wasm.js` and `sql-wasm.wasm` into `public/`).
3. `npm run dev`, then open the URL it prints.

## Add the database file
Put `sqleuth.sqlite.gz` in `public/`. If you only have an uncompressed copy, name it `public/sqleuth.sqlite`; the app uses it as a fallback.

## Optional analytics
Create `.env.local` containing `VITE_POSTHOG_KEY=your_key`. Without a key, analytics does nothing.

## Deploy on Vercel
Import the repo and set the root directory to `frontend`. Framework: Vite. Build command: `npm run build`. Output directory: `dist`. `vercel.json` already handles deep links like `/cases/3`.

## Self test
Open `/selftest`. It runs all 13 cases and checks each row count against `expectedRowCount`.
