# Deploying Kutt on Cloudflare

Kutt is a long-running Node.js/Express application, so deploy it with **Workers Containers**, not as a static Pages project. Workers Containers requires a Workers Paid plan and Docker running on the machine used for deployment.

## Before deploying

1. Create a PostgreSQL database that is reachable from the public internet (with TLS enabled). The container filesystem is not a durable database, so do not use SQLite for production data.
2. Install Docker Desktop and make sure Docker is running.
3. Use Node.js 22 or newer and authenticate Wrangler with your Cloudflare account:

   ```powershell
   npx wrangler login
   ```

## Configure secrets

Set the database and app values as Worker secrets. Wrangler prompts for each value:

```powershell
npx wrangler secret put JWT_SECRET
npx wrangler secret put DEFAULT_DOMAIN
npx wrangler secret put DB_HOST
npx wrangler secret put DB_PORT
npx wrangler secret put DB_NAME
npx wrangler secret put DB_USER
npx wrangler secret put DB_PASSWORD
npx wrangler secret put DB_SSL
```

Use `DB_SSL=true` for a TLS PostgreSQL connection. `DEFAULT_DOMAIN` should be the hostname where Kutt will be served, without `https://` (for example `links.example.com`). `JWT_SECRET` should be a long random value. Optional Kutt settings can also be added as Worker variables or secrets; the Worker forwards the app settings it recognizes to the container.

## Deploy

From the repository root:

```powershell
npx wrangler deploy
```

Wrangler builds the existing `Dockerfile`, publishes the container and Worker, and prints a `workers.dev` URL. The first container start can take a few minutes. Once it works, add the custom hostname under **Workers & Pages → kutt-cloudflare → Settings → Domains & Routes**.

The container runs `npm run migrate` on startup, then starts Kutt. Keep the database credentials and `JWT_SECRET` set in the Worker environment. Do not put secret values in `wrangler.jsonc` or commit them to Git.

## Why the Pages build failed

The repository has no frontend build script or static output directory. Its `npm start` command starts an Express server and expects a database. Pages' normal static build flow does not run this server; Workers Containers provides the Docker runtime Kutt needs.
