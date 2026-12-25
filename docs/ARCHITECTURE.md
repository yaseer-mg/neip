# Architecture

```mermaid
flowchart LR
  User[Public or admin user] --> Web[React + Vite SPA]
  Web -->|HTTPS /api| API[Express TypeScript API]
  API --> DB[(PostgreSQL + PostGIS)]
  Web -->|OSM tiles| OSM[OpenStreetMap]
```

The frontend is a static single-page application. Vite proxies `/api` locally; production uses `VITE_API_URL` and restricted CORS.

## Request flows

The dashboard loads metadata, summaries, state rows, rankings, and GeoJSON through typed fetch helpers. The map requests `/api/geo/states`; the API converts PostGIS geometries with `ST_AsGeoJSON`. GeoJSON coordinates are `[longitude, latitude]`, while Leaflet uses `[latitude, longitude]`.

For uploads, the admin signs in for a JWT, sends a workbook or CSV, receives a server-side dry-run validation report, and confirms valid rows. The API commits accepted rows in a transaction and records upload history. Files are processed in memory because the deployment filesystem is ephemeral.

## Database schema

```mermaid
erDiagram
  ADMINS ||--o{ UPLOADS : creates
  STATES ||--o{ STATE_INDICATORS : has
  STATES ||--o{ PROJECTS : contains
  ADMINS { int id PK string email }
  UPLOADS { int id PK string filename string dataset_type int admin_id FK }
  STATES { int id PK string code string name geometry geom }
  STATE_INDICATORS { int id PK int state_id FK int reporting_year float electricity_access_pct string data_status }
  PROJECTS { string project_id PK int state_id FK string project_type string status geometry geom }
```

PostGIS stores state and project reference points in SRID 4326. SQL values are parameterised, and metric/sort choices use server-side whitelists.

## Deployment

The intended deployment is Vercel for the frontend, Render for the API, and Neon for PostgreSQL/PostGIS. Render can sleep on its free tier, so the frontend displays a waking state and retries requests.
