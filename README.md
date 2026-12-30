# SQLeuth

**Learn SQL by investigating a bank.** 13 guided cases on a synthetic Indian retail-bank database, running entirely in your browser.

**Live demo:** https://sq-leuth.vercel.app

## The problem

Beginners often learn SQL as a list of separate commands on tiny toy tables. It is hard to see how tables connect or what a query does to the rows. SQLeuth teaches each concept on one connected dataset and shows what happens behind the query.

## Research

I surveyed 22 students (mostly friends and classmates) before building.

| Finding | Product decision |
|---|---|
| Window functions and indexes were rated lowest (3.27 out of 5) | 5 of the 13 cases are deep dives |
| JOINs averaged 4.05, so my "joins are the biggest pain" hypothesis was wrong | Joins became a bridge, not the headline |
| 17 of 22 had never used a visual tool to learn SQL | Visuals support the cases |
| Several asked for one connected scenario | One bank dataset for every case |

The sample is small and self-reported, so it shows direction, not proof.

## The 13 cases

| # | Case | Concept |
|---|---|---|
| **Foundations** | | |
| 1 | The Big Balances | WHERE, AND, ORDER BY |
| 2 | The Ten Biggest Moves | ORDER BY, LIMIT |
| **Connecting tables** | | |
| 3 | Who Owns What | INNER JOIN, primary and foreign keys |
| 4 | The Silent Accounts | LEFT JOIN, IS NULL |
| 5 | Follow the Payment | Joining three or more tables |
| 6 | The Device Trail | Bridge tables, many-to-many |
| **Summarising** | | |
| 7 | Where Fraud Hides | GROUP BY, AVG, COUNT, SUM |
| 8 | The Big Earners | HAVING vs WHERE |
| **Deep dives** | | |
| 9 | Above the Line | Subqueries |
| 10 | The Shared-Device Theory | CTEs, CASE, testing a hypothesis |
| 11 | The Top Three | Window functions |
| 12 | The Slow Search | Indexes, query plans |
| 13 | Why So Many Tables? | Normalization |

## Features

- Visual explanations: row matching for joins, bar charts, window groups and an index speed race
- Evidence board showing the 8 tables and how their keys connect
- Step-by-step explanation and an optional hint for every case
- "That makes sense" / "Still confusing" feedback
- Progress saved in your browser, with no sign-up

Each case runs a prepared query. A free-text SQL editor was deliberately left out of this version.

## Data

| Table | Rows |
|---|---|
| transactions | 100,057 |
| account_ip_map | 20,419 |
| account_device_map | 16,637 |
| ip_addresses | 8,000 |
| accounts | 6,500 |
| devices | 5,800 |
| customers | 5,000 |
| merchants | 1,000 |

All records are synthetic and contain no real customers. Some values, such as account balances, are unrealistically high.

## Success metrics

- **North star:** learners who complete at least 5 cases in their first session
- **Supporting:** time to first case, "Still confusing" rate per case, self-rated confidence before and after
- **Guardrails:** dataset load time and query errors

## Tech stack

React, Vite, Tailwind CSS, SQLite via sql.js in a Web Worker, deployed on Vercel. There is no backend.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

- Open `/selftest` to check all 13 queries against their expected row counts.
- For optional analytics, add `VITE_POSTHOG_KEY=your_key` to `frontend/.env.local`.

## Roadmap

- **Now:** watch where learners drop off and talk to five of them
- **Next:** rewrite the most confusing case and add five more on the hardest topics
- **Later:** a guarded SQL editor, a second dataset and shareable case links

## Credits

Panda, A. (2026). *Multi-Dimensional Banking Dataset for Fraud Research* (Version 1). Mendeley Data. https://doi.org/10.17632/wsc4tkgk26.1. Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Converted from CSV to SQLite with keys added.
