# Portfolio frontend

The portfolio frontend uses React, TypeScript, and Vite. Its existing CSS and image assets remain in the `css/` and `img/` folders.

## Run locally

Start the backend and frontend in separate terminals.

### 1. Start the backend API

Make sure SQL Server LocalDB is installed and the connection string in the backend's `appsettings.json` points to your local database. From the portfolio workspace:

```powershell
cd .\Portfoliosite-Backend
dotnet ef database update
dotnet run
```

The API uses its HTTPS launch profile; Swagger is available at `https://localhost:7279`. Trust the local .NET development certificate if prompted.

### 2. Start the React frontend

In a second terminal, from the portfolio workspace:

```powershell
cd .\Portfoliosite-Frontend
npm install
npm run dev
```

Open `http://localhost:5500`. The frontend calls the API at `https://localhost:7279/api`; the dev server uses port `5500` to match the backend's local CORS settings. Override the API URL with `VITE_API_BASE_URL` if needed.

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
