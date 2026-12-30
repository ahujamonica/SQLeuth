# SQLeuth

**An interactive SQL learning environment built around real-world data exploration and problem-solving.**

SQLeuth is a browser-based SQL learning platform designed to help users develop practical database skills through realistic scenarios, guided exercises and hands-on query execution.

Rather than relying solely on syntax-based tutorials, SQLeuth provides an environment where learners can explore a structured banking dataset, investigate business scenarios, write SQL queries and understand the results of their analysis.

## Overview

Learning SQL involves more than understanding individual commands. It requires the ability to interpret data, identify relationships between tables, formulate queries and derive meaningful insights.

SQLeuth addresses this learning gap by combining an interactive SQL playground with scenario-based learning and visual explanations.

The platform uses a synthetic banking dataset to create practical learning experiences without exposing real customer information.

## Core Capabilities

### Interactive SQL Playground
- Write and execute SQL queries directly in the browser.
- Explore data through an interactive query environment.
- View query outputs in a structured tabular format.
- Experiment with SQL statements in a practical setting.

### Scenario-Based Learning
- 13 guided learning cases built around banking-related scenarios.
- Structured exercises that connect SQL concepts to practical problems.
- Opportunities to investigate datasets and develop query-solving approaches.

### Database Exploration
- Explore an interconnected synthetic banking database containing 8 tables.
- Understand table structures, columns and relationships.
- Work with realistic relational data rather than disconnected sample queries.

### Visual Learning Components
- Interactive representations of database concepts and query behaviour.
- Visual explanations designed to make complex SQL operations easier to understand.
- Supporting components for exploring data relationships and query results.

### Self-Assessment
- Practice SQL through structured assessments.
- Evaluate understanding through hands-on exercises.
- Build confidence through independent problem-solving.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Database Engine | SQLite |
| In-Browser SQL Execution | SQL.js |
| Backend | Python |
| Deployment | Vercel |

## System Architecture

SQLeuth uses a browser-based database execution approach for its core SQL learning experience.

1. The frontend loads the compressed SQLite database from its public assets.
2. SQL.js initializes the SQLite database within the browser.
3. Users submit SQL queries through the interactive playground.
4. Queries are executed against the loaded database.
5. Results are displayed in the application for further exploration and analysis.

This approach enables SQL practice without requiring a separate database server for the core query execution workflow.

## Project Structure

```text
SQLeuth/
├── backend/
│   ├── server.py
│   ├── requirements.txt
│   └── pytest.ini
│
├── frontend/
│   ├── public/
│   │   ├── sqleuth.sqlite.gz
│   │   ├── sql-wasm.js
│   │   ├── sql-wasm.wasm
│   │   └── sql-worker.js
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   │   ├── cases.json
│   │   │   ├── productNotes.json
│   │   │   └── schema.js
│   │   ├── db/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
