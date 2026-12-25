# NEIP dashboard

## Run locally

Install dependencies once:

```bash
npm install --prefix backend
npm install --prefix frontend
```

Start the API and frontend together:

```bash
npm run dev
```

Open the frontend URL printed by Vite (normally `http://localhost:5173`). The
frontend proxies `/api` to the backend on port 4000. The backend requires the
database values in `backend/.env`.
