# Azure deployment

The site uses Azure Container Apps and Azure Container Registry.

| Resource | Name |
|---|---|
| Subscription | `Azure for Students` |
| Resource group | `my-app-rg` |
| Frontend Container App | `portfoliosite-frontend` |
| Backend Container App | `backend` |
| Container Registry | `megaruuniqueregistry` |
| Registry login server | `megaruuniqueregistry.azurecr.io` |

## Required backend settings

- Store the PostgreSQL connection string in an Azure Container App secret named `postgres-connection`.
- Set `ConnectionStrings__DefaultConnection` to reference that secret.
- Set the ingress target and startup, readiness, and liveness probe ports to `8080`.
- Ensure the Azure database schema has been migrated before starting the API.

Do not commit passwords, connection strings, tokens, or database exports.

## Build and deploy

Run from the `Portfoliosite` workspace root:

```powershell
az login
az account set --subscription "Azure for Students"
az acr login --name megaruuniqueregistry
if ($LASTEXITCODE -ne 0) { throw "Registry login failed" }
```

### Frontend

```powershell
$tag = "frontend-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
$image = "megaruuniqueregistry.azurecr.io/portfoliosite-frontend:$tag"

docker build --build-arg VITE_API_BASE_URL=/api --tag $image .\Portfoliosite-Frontend
if ($LASTEXITCODE -ne 0) { throw "Frontend image build failed" }
docker push $image
if ($LASTEXITCODE -ne 0) { throw "Frontend image push failed" }
az containerapp update --name portfoliosite-frontend --resource-group my-app-rg --image $image
if ($LASTEXITCODE -ne 0) { throw "Frontend deployment failed" }
```

### Backend API

```powershell
$tag = "backend-api-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
$image = "megaruuniqueregistry.azurecr.io/portfoliosite-backend:$tag"

docker build --target production --tag $image .\Portfoliosite-Backend
if ($LASTEXITCODE -ne 0) { throw "Backend image build failed" }
docker push $image
if ($LASTEXITCODE -ne 0) { throw "Backend image push failed" }
az containerapp update --name backend --resource-group my-app-rg --image $image
if ($LASTEXITCODE -ne 0) { throw "Backend deployment failed" }
```

Use the `production` Docker target for the API. The `migrations` target is an EF Core command-line image, not the web API.

## GitHub Actions deployment

The workflow in `.github/workflows/deploy-azure.yml` runs on pushes to `main` and can also be started manually from `main` with **Actions > Build and deploy Azure Container Apps > Run workflow**. Runs for the same branch are serialized to prevent overlapping deployments.

It checks out the frontend repository and `GGMaas/Portfoliosite-Backend` on `main`, runs the backend tests, publishes the backend in Release configuration, and builds the frontend. A failed test or production build stops the workflow before it can build or push any images. The deploy job then builds both production Docker images locally before authenticating to Azure, pushes both images tagged with the triggering commit SHA, and updates the backend and frontend Container Apps to those exact image tags.

### Configure GitHub and Azure

In the GitHub repository that contains the frontend workflow, add these repository variables:

| Variable | Value |
|---|---|
| `AZURE_CLIENT_ID` | Client ID of the Azure identity used for deployment |
| `AZURE_TENANT_ID` | Azure tenant ID |
| `AZURE_SUBSCRIPTION_ID` | Azure subscription ID |

Configure a federated identity credential for that Azure identity with:

- Issuer: `https://token.actions.githubusercontent.com`
- Subject: `repo:Megarukaza/GGMaas.github.io:ref:refs/heads/main`
- Audience: `api://AzureADTokenExchange`

Grant the identity permission to push images to the `megaruuniqueregistry` registry and update Container Apps in resource group `my-app-rg`. The workflow uses OpenID Connect; it does not need a saved Azure client secret.

The backend is checked out from its separate public repository at `GGMaas/Portfoliosite-Backend` on `main`. Backend-only changes do not trigger this workflow; push a frontend change to `main` or run the workflow manually to publish the current backend `main` together with the frontend.
