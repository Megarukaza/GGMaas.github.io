# Local development

## Requirements

- .NET 10 SDK
- Node.js
- A reachable PostgreSQL database configured for the backend

## Start the apps

From the `Portfoliosite` workspace root:

```powershell
.\start-dev.bat
```

Open `http://localhost:5500`. The local API uses `https://localhost:7279`; trust the development certificate if prompted. Install frontend packages first with `npm install` in `Portfoliosite-Frontend`.

## Build the frontend

From `Portfoliosite-Frontend`:

```powershell
npm run build
```

## More guides

- [Azure deployment](./AZURE_DEPLOYMENT.md)
- [Database migration and data transfer](./DATABASE_MIGRATION.md)

Docker Compose runs the services locally; it does not deploy them to Azure. See the Azure guide for releases.
