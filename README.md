# Portfolio frontend

The portfolio frontend uses React, TypeScript, and Vite. Its existing CSS and image assets remain in the `css/` and `img/` folders.

## Run locally

From the portfolio workspace root, run:

```powershell
.\start-dev.bat
```

This opens the backend and frontend in separate terminal windows so their output stays visible. Open `http://localhost:5500` in your browser. Close each terminal window to stop its app.

Before using the launcher for the first time, make sure:

- The .NET 10 SDK and Node.js are installed.
- PostgreSQL is reachable and the backend connection string points to that database.
- Frontend dependencies have been installed once with `npm install` from `Portfoliosite-Frontend`.
- The local database has been migrated. From the backend folder, run:

```powershell
dotnet ef database update
```

The API uses its HTTPS launch profile; Swagger is available at `https://localhost:7279`. Trust the local .NET development certificate if prompted.

The frontend calls the API at `https://localhost:7279/api`; the dev server uses port `5500` to match the backend's local CORS settings. Override the API URL with `VITE_API_BASE_URL` if needed.

## Pages

- `/` — portfolio home
- `/projects` and `/projects/:id` — project overview and details
- `/blog` and `/blog/:id` — blog overview and post details
- Other paths show a not-found page

When deploying to a static web host, configure it to serve `index.html` for unknown paths so direct links to React Router pages work.

## Build

```powershell
npm run build
```

## Run with Docker Compose

From the `Portfoliosite` workspace root, create `.env` from the example if needed. Set the Azure PostgreSQL connection string:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# If you copied the example, replace the Azure PostgreSQL values.
docker compose up --build -d
```

Compose applies EF Core migrations to Azure PostgreSQL with a one-shot migration service, starts the API, and serves the production frontend through Nginx. Open `http://localhost:8080`. Do not commit `.env` or send its secrets to anyone.
