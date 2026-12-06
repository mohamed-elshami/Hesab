# Hesab Backend API

RESTful backend service for **Hesab**, built with **Node.js**, **Express**, **TypeScript**, and **Prisma** connected to **Supabase PostgreSQL**.

## Core Capabilities

- **Authentication & Session Handling:** Cookie/token-based auth flows with ownership checks on user-owned resources.
- **Budget & Bill Management:** CRUD operations for bills, monthly filtering, summary calculations (budget, paid, unpaid, overdue, due soon), and recurring bill pay/unpay workflows.
- **Supabase Dual-Pooler Compatibility:** Uses pooled connections (`:6543`) for runtime queries and direct connections (`:5432`) for schema migrations.

## Environment Variables

Copy `.env.example` to `.env` and configure:

- `NODE_ENV` — `development` or `production`
- `PORT` — Server port for local execution
- `DATABASE_URL` — Supabase pooled connection string (`:6543`)
- `DIRECT_URL` — Supabase direct connection string (`:5432`) for migrations
- `CORS_ORIGIN` — Allowed frontend origin URL(s)
- Auth/session signing secrets as defined in `.env.example`

## Scripts & Local Workflow

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Apply database migrations (uses DIRECT_URL :5432)
npx prisma migrate deploy

# Run in development mode
npm run dev

# Typecheck & build for production
npx tsc --noEmit
npm run build
```

> **Windows Note:** Stop any running dev/watch process before running `npx prisma generate` or `npm run build` so the Prisma query engine DLL is not locked.

## API Verification

Endpoint collections and test requests are maintained in **Bruno** alongside the project.