# OPPE Lab — SQL & Python-PostgreSQL Practice Platform

A minimal, responsive, black-and-white coding practice platform for **68 DBMS OPPE questions** (**52 SQL** + **16 Python-PostgreSQL `psycopg2`**) running **100% in the browser** — ready for one-click deployment on **Vercel** with no external database server required.

# Link: https://iitm-oppe-practice-site.vercel.app/

## Features

- **Pure Monochrome Light & Dark Themes** — Zero distractions; switch smoothly between white (default) and black themes from the top bar (persisted in `localStorage`).
- **Write Every Line Yourself (No Spoilers)** — Every question opens with a **blank editor**, autocomplete disabled, and no auto-shown hints. Solutions stay hidden until you explicitly click **View Solution**.
- **Interactive ER Diagrams with Foreign-Key Arrows** — Full arrowed ER diagrams on the **Schemas** page and compact inline arrowed schemas inside every **Question** tab, with hover highlighting, zoom controls, and clickable **Rows** previews.
- **4 Real PostgreSQL Databases (`@electric-sql/pglite` WASM)**:
  - `flisdb` — Football League Information System (`6` tables)
  - `lisdb` — Library Information System (`10` tables)
  - `universitydb` — University Schema (`11` tables)
  - `ecommercedb` — E-Commerce Schema (`7` tables)
- **61 Curated OPPE Questions**:
  - **52 SQL** (`SQL-01`–`SQL-30` from the PDF set + `SQL-31`–`SQL-42` extra OPPE set + `SQL-43`–`SQL-52` Week 2 & Week 3 graded set)
  - **16 Python-PostgreSQL (`psycopg2`)** (`PY-01`–`PY-16`), framed exactly like the exam (`sys.argv[1]`, `PGUSER`, `PGPASSWORD`, `PGHOST`, `PGPORT`, virtual input files such as `city.txt`, `dept.txt`, `member.txt`, `manager.txt`, `category.txt`, `number.txt`, `date.txt`, `building.txt`, `player.txt`, `name.txt`, `team.txt`, `parameter.txt`) with **44 automated test cases**.
- **Real In-Browser Python + `psycopg2` Runtime** — Runs genuine Python via Pyodide in a Web Worker, bridged synchronously (`SharedArrayBuffer` + `Atomics`) to the live PGlite PostgreSQL engine. Supports `%s` / `%(name)s` parameterized queries, `datetime.date`, `Decimal`, `fetchall`/`fetchone`/`fetchmany`, and real PostgreSQL errors.
- **Unlimited Practice Tools**:
  - Automated SQL grading with missing/extra row diffs and `ORDER BY` validation
  - Multi-test-case Python grading with `Your Output` vs `Expected Output`
  - Persistent **Attempt History** (`localStorage`) with one-click restore into the editor
  - **SQL Sandbox**, **Schema Explorer**, and timed **Mock Exam** mode
- **Responsive Design** — Works cleanly across desktop split-pane, tablet, and mobile screens (stacked question cards, mobile nav strip, overlay question drawer, and touch-scrollable ER diagrams).

## Project Structure

```text
├── public/
├── scripts/
│   └── verify-all.mjs          # Verifies all 42 SQL & 24 Python-PG test cases
├── src/
│   ├── components/
│   │   ├── CatalogView.tsx     # Searchable question bank & mobile card list
│   │   ├── DataTable.tsx       # Scrollable monochrome result table + CSV export
│   │   ├── MarkdownLite.tsx    # Lightweight problem-statement renderer
│   │   ├── MockExamView.tsx    # Configurable timed mock OPPE exam
│   │   ├── Navbar.tsx          # Responsive top nav, solved count & theme toggle
│   │   ├── PracticeView.tsx    # Split-pane IDE, grading & attempt history
│   │   ├── SandboxView.tsx     # Freeform PostgreSQL SQL sandbox
│   │   ├── SchemaDiagram.tsx   # Full & inline SVG ER diagrams with FK arrows
│   │   ├── SchemaExplorerView.tsx
│   │   └── TableSchemaCard.tsx
│   ├── data/
│   │   ├── databases.ts        # CREATE TABLE + seed SQL for all 4 databases
│   │   ├── pythonQuestions.ts  # PY-01 to PY-08 + test cases + solutions
│   │   ├── questions.ts        # Combined question barrel
│   │   ├── schemas.ts          # Structured table/column/FK metadata
│   │   └── sqlQuestions.ts     # SQL-01 to SQL-42 + solutions
│   ├── lib/
│   │   ├── pgEngine.ts         # PGlite runner & SQL evaluator
│   │   ├── pythonEngine.ts     # Main-thread Pyodide + SharedArrayBuffer bridge
│   │   └── storage.ts          # localStorage helpers (attempts, drafts, theme)
│   ├── workers/
│   │   └── pythonWorker.ts     # Pyodide worker + psycopg2 shim
│   ├── App.tsx
│   ├── index.css               # Monochrome light/dark theme variables
│   ├── main.tsx
│   └── types.ts
├── index.html
├── package.json
├── vercel.json                 # COOP/COEP headers for SharedArrayBuffer + SPA rewrite
└── vite.config.ts
```

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server (with COOP/COEP headers enabled) |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run verify` | Execute all 42 SQL solutions & 24 Python-PG test cases against real PGlite & Python |

## Adding More Questions

- Append new SQL entries to `src/data/sqlQuestions.ts` or Python-PG entries to `src/data/pythonQuestions.ts`.
- Run `npm run verify` to confirm every reference solution passes and returns non-empty output against the seeded databases.

## Deploying to Vercel

1. Push this repository to GitHub (or run `npx vercel`).
2. Import the project in Vercel — the **Vite** preset is detected automatically.
3. `vercel.json` is already configured with:
   - `Cross-Origin-Opener-Policy: same-origin`
   - `Cross-Origin-Embedder-Policy: credentialless`
   (required for `SharedArrayBuffer` so Python's synchronous `psycopg2` bridge runs directly in the browser)
   - SPA fallback rewrite to `index.html`.
