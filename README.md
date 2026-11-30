# NAS Insights

**India ke National Accounts Statistics (GDP, GVA, sectors, trade) ka full-stack analytics dashboard**: CSV → ETL → Postgres → FastAPI (REST + GraphQL) → React, aur Prophet se quarterly GDP forecast.

> Data: MoSPI National Accounts Statistics (annual + quarterly, base years 2011-12 aur 2022-23).

## Features

| | |
|---|---|
| **Narrative** | Ek chart, paanch chapters: GDP ka lamba safar, pandemic ka jhatka, sector mix, seasonality, trade balance |
| **Dashboard** | GDP + Prophet forecast (confidence band), growth bars, top sectors, backtest accuracy (MAPE) |
| **Sectors** | Fastest/slowest sectors, stacked GVA chart, har sector ka drill-down page (share, rank, current vs constant price) |
| **Seasonality** | Kis quarter me economy saal ke average se upar ya neeche rehti hai |
| **Live ledger feed** | GraphQL subscription (WebSocket): ingestion, review aur model-train events bina refresh ke turant dikhte hain |
| **Anomaly review** | IQR se flag hui rows par approve / reject (soft delete, audit trail bacha rehta hai) |
| **Data provenance** | Har row ka `source_run_id` → kaun si file (SHA-256), kab ingest hui |
| **Dark / light** | Neo-brutalist "ledger paper" theme, dono modes me |

## Architecture

```mermaid
flowchart LR
  CSV[(CSV)] --> ETL["ETL<br/>clean · dedupe · anomaly flag · audit log"]
  ETL --> DB[("Postgres<br/>(ya SQLite)")]
  DB --> API["FastAPI<br/>REST + GraphQL"]
  ML["Prophet<br/>quarterly GDP"] --- API
  API -- "REST /api" --> UI["React + Recharts"]
  API -- "GraphQL query + WebSocket subscription" --> UI
```

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind v4, React Query, Recharts, React Router, graphql-ws |
| Backend | Python 3.14, FastAPI, Strawberry GraphQL, SQLAlchemy 2, pandas, Prophet, uv |
| Database | PostgreSQL (psycopg 3), SQLite fallback |
| Tests | pytest, Vitest |
| Deploy | Docker, docker compose, Render / Vercel / Neon |

## Quickstart (SQLite, kuch install nahi chahiye)

```powershell
# 1) Backend  (backend/ folder se)
cd backend
uv sync
uv run python -m etl.ingest                      # CSV -> DB, Prophet train
uv run uvicorn main:app --reload --port 8000     # API docs: http://localhost:8000/docs

# 2) Frontend  (project root se, naye terminal me)
npm install
npm run dev                                      # http://localhost:5173
```

Zero se dobara shuru: `backend/nas_data.db` delete karo aur ingest chalao.

## Postgres ke saath

**Docker compose (sabse aasan)**: Postgres + app, ek command me:
```powershell
docker compose up --build                        # http://localhost:8000
```

**Local backend + apna Postgres (jaise Neon)**:
```powershell
cd backend
$env:DATABASE_URL = "postgresql://user:pass@host/dbname?sslmode=require"
uv run python -m etl.ingest
uv run uvicorn main:app --reload --port 8000
```
`DATABASE_URL` set na ho to SQLite chalta hai. `postgres://` aur `postgresql://` dono chalte hain (psycopg driver apne aap lagta hai). Template: [`.env.example`](.env.example).

## GraphQL

Endpoint: `/graphql` (browser me kholo, GraphiQL playground milta hai).

```graphql
# Query: sirf wahi fields jo chahiye
{ kpiSummary { latestYear gdpCurrent gdpConstant yoyGrowth sectors dataPoints yearsSpan } }

# Subscription: live events (WebSocket, graphql-transport-ws)
subscription { ledgerFeed { kind message timestamp } }
```

Events ke sources: **ingestion** (ETL alag process hai, isliye server DB ka audit log poll karta hai), **review** (approve/reject), **model** (Prophet train), **system**.

## REST API

| Endpoint | Kaam |
|---|---|
| `GET /health` | server, DB aur model status |
| `GET /api/data/status` | latest ingestion run |
| `GET /api/data/all` | data + provenance (`?indicator=&frequency=&base_year=&unit=`) |
| `GET /api/anomalies/` | flagged rows (`limit`, `offset`) |
| `POST /api/anomalies/{id}/approve` · `/reject` | review (reject = soft delete) |
| `GET /api/forecast/gdp?periods=4` | Prophet forecast + confidence band |
| `GET /api/forecast/history` · `/backtest` · `/status` | training data, backtest (MAE / RMSE / MAPE), model info |
| `POST /api/forecast/train` | model dobara train |

## Environment variables

| Variable | Kahan | Matlab |
|---|---|---|
| `DATABASE_URL` | backend | Postgres connection string. Khaali = SQLite |
| `CORS_ORIGINS` | backend | Frontend ke domains (comma se alag), jaise `https://app.vercel.app` |
| `PORT` | backend | Render/Railway apne aap set karte hain (default 8000) |
| `VITE_API_URL` | frontend (build time) | Backend ka base URL. Khaali = same origin / Vite proxy |

## Deploy

**Option A: sirf Render (sabse simple).** Docker image me frontend + backend dono hain, to ek hi URL par poora app chalta hai.
1. [Neon](https://neon.tech) par free Postgres banao, connection string copy karo.
2. [Render](https://render.com) → New **Web Service** → apna repo → Runtime: **Docker**.
3. Env: `DATABASE_URL` = Neon string. Health check path: `/health`.
4. Pehli start par ETL chalta hai aur Prophet train hota hai, to 1–2 minute lag sakte hain.

**Option B: Vercel (frontend) + Render (API).**
1. Option A ke steps 1–3, plus `CORS_ORIGINS` = apna Vercel URL.
2. Vercel me repo import karo (Framework: Vite). Env: `VITE_API_URL` = Render URL (bina trailing `/`). [`vercel.json`](vercel.json) React Router ke URLs ko sambhalta hai.

> Backend ko Vercel par seedha nahi chala sakte: Prophet function-size limit me nahi aata, aur wahan persistent disk nahi hoti.

## Tests

```powershell
cd backend ; uv run pytest        # ETL (clean, anomaly) + API tests, alag in-memory DB par
cd .. ; npm test                  # frontend helpers (Vitest)
```

## Design decisions

- **Idempotent ingestion:** file ka SHA-256; same file dobara = skip.
- **Provenance:** har data row `source_run_id` se audit log tak trace hoti hai.
- **Anomalies flag hoti hain, delete nahi:** IQR rule, har series ke andar (min 8 points). Review ke baad approve ya soft-reject.
- **Missing = NULL, 0 nahi.** Frontend `null` ko `—` dikhata hai.
- **Forecast:** quarterly GDP, constant price (base 2011-12), fiscal quarters (Q1 = Apr–Jun). Ek quarter ki kai revisions hon to median.
- **Backtest hardcoded nahi:** latest poore saal par apne aap chalta hai.
- **REST + GraphQL dono:** REST data ke liye, GraphQL KPI query aur live subscription ke liye.

## Project structure

```
backend/
  main.py             app, CORS, GraphQL, React build serve
  graphql_api.py      query + subscription
  events.py           pub/sub + ingestion watcher
  api/routes/         data · anomalies · forecast
  db/                 SQLAlchemy models, Postgres/SQLite engine
  etl/                ingest (clean, dedupe, anomaly, audit)
  ml/                 Prophet (train, forecast, backtest)
  tests/
src/
  pages/              Home · Narrative · Dashboard · Sectors · SectorDetail · Seasonality
  components/         AppLayout, Card, Odometer, charts/
  hooks/              useApi (REST), useKpi (GraphQL), useLedgerFeed (WebSocket)
  lib/                api-client, graphql, data-utils, types
data/                 Merged_Annually_Quarterly.csv
Dockerfile · docker-compose.yml · vercel.json · .env.example
```

## Roadmap

Alembic migrations, auth for review actions, Prophet holidays/regressors, model comparison (ARIMA / ETS).
