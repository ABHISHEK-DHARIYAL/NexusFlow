# Deploy: TiDB Cloud (database) + Render (app)

TiDB Cloud hosts only the database. Render runs the website/API and the Java worker.

## 1. Database
1. At tidbcloud.com, create a **Starter** instance. Keep the spending limit at 0.
2. In **SQL Editor** run: `CREATE DATABASE nexusflow;`
3. Click **Connect**, generate a password, and build:
   `mysql://PREFIX.root:PASSWORD@HOST:4000/nexusflow?sslaccept=strict`

If the password has characters such as `@ : / ? #`, URL-encode them.

## 2. App
1. Push this folder to a GitHub repository (never commit `.env`).
2. In Render: **New > Blueprint**, pick the repository (it reads `render.yaml`).
3. Enter `DATABASE_URL`, `GEMINI_API_KEY`, `FRONTEND_URL` and `BACKEND_URL`
   (both URLs are your `https://...onrender.com` address).
4. Deploy. `npm start` runs `prisma migrate deploy`, which creates the tables.

For an existing Render service, change `DATABASE_URL` and redeploy.

## Java worker
The Blueprint creates `nexusflow-worker` too and shares `JAVA_WORKER_SECRET`.
Set `JAVA_WORKER_URL` on `nexusflow` to the worker's `https://...onrender.com` address.
If you already have these services, add the variables by hand.

## 3. Check
Open `/api/health`, then register an account.
