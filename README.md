# NEIP — Nigeria Energy Intelligence Platform

NEIP is a responsive prototype dashboard for exploring synthetic electricity-access and related energy indicators across Nigeria's 36 states and the Federal Capital Territory. It includes a public dashboard, Leaflet map, comparison charts, and an authenticated admin upload workflow.

> **Demo data — not official statistics.** All values are fictional and intended for software demonstration and testing.

## Local setup

Requirements: Node.js 20+, npm, and PostgreSQL/PostGIS.

```bash
git clone <repository-url>
cd neip
npm install --prefix backend
npm install --prefix frontend
cp backend/.env.example backend/.env
```

Set the database URLs, JWT secret, and admin credentials in `backend/.env`, then run:

```bash
npm run migrate --prefix backend
npm run import --prefix backend
npm run seed:admin --prefix backend
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to port 4000. For Vercel, add `VITE_API_URL` in Project Settings → Environment Variables with the public Render API origin, then redeploy. Never leave it pointed at localhost in production.

## Features

- KPI summary, state ranking, comparison chart, searchable table, and state detail
- Leaflet map with metric-coloured state markers and provenance popups
- Admin login, server-side upload validation, dry-run reports, imports, and history
- PostgreSQL + PostGIS persistence and retry-aware API requests

## API reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/health/db` | Database/PostGIS health check |
| GET | `/api/meta` | Years, metrics, statuses, and counts |
| GET | `/api/states` | Filtered state indicators |
| GET | `/api/states/:code` | One state |
| GET | `/api/summary` | KPI summary |
| GET | `/api/indicators/ranking` | Metric ranking |
| GET | `/api/geo/states` | State GeoJSON |
| GET | `/api/geo/projects` | Project GeoJSON |
| GET | `/api/projects` | Filtered projects |
| POST | `/api/auth/login` | Admin login |
| POST | `/api/admin/uploads` | Validate or commit an upload |
| GET | `/api/admin/uploads` | Upload history |

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Data and methodology](docs/DATA.md)

## Screenshots

![Dashboard on desktop](docs/screenshots/dashboard-desktop.png)

![Dashboard on mobile](docs/screenshots/dashboard-mobile.png)

![Admin login](docs/screenshots/admin-login.png)

## Checks

```bash
npm run typecheck
npm run build
npm test --prefix backend
```

The data is fictional, currently contains one reporting year, and uses reference points rather than state boundaries.
