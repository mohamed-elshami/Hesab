# Hesab (حساب)

Bilingual personal bill tracker and monthly budget ledger — calm cashflow clarity in **English** and **Arabic (RTL)**.

## Live Demo

| | |
|--|--|
| **Frontend App** | [https://hesab-liard.vercel.app](https://hesab-liard.vercel.app) |
| **Backend API Health** | [https://hesab-api.vercel.app/api/health](https://hesab-api.vercel.app/api/health) |

---

## Overview

**Hesab** is a full-stack monorepo for tracking rent, utilities, subscriptions, and recurring obligations against an optional monthly budget. It focuses on due-date clarity, safe recurring pay/undo flows, and a production-ready cross-origin auth model suitable for a public portfolio.

## Core Features

- **Bill tracking** — create, edit, delete, and filter bills by status and category
- **Recurring bills** — `ONE_TIME` / `MONTHLY` / `YEARLY` with automatic next-cycle generation on pay and safe undo when the next bill is unmodified
- **Monthly dashboard** — totals, paid/remaining, budget progress, over-budget warnings, overdue & due-soon alerts
- **Bilingual AR / EN** — full i18n with RTL/LTR layout, localized errors, and Arabic-Indic digit support in money fields
- **Responsive UX** — soft month switching, skeletons on first load, RTL-aware toasts, confirmation modals

## Tech Stack

| Layer | Technologies |
|-------|----------------|
| **Frontend** | React Router Framework, TypeScript, TanStack Query, Tailwind CSS, i18next, Zod + RHF |
| **Backend** | Node.js, Express, TypeScript, Prisma ORM, Zod validation |
| **Database** | PostgreSQL on Supabase (pooler `:6543` + direct `:5432`) |
| **Deploy** | Two Vercel projects from one GitHub monorepo (`frontend/`, `backend/`) |

## Security Architecture

- **Session cookie** — `HttpOnly` + `Secure` (production) + `SameSite=None` for cross-origin HTTPS (FE ↔ API on Vercel)
- **Helmet** — standard HTTP security headers
- **CORS** — explicit origin allowlist with `credentials: true` (no wildcard)
- **Auth rate limiting** — 15 attempts / 15 minutes on `/api/auth`
- **Payload limits** — `express.json({ limit: '16kb' })`
- **Trust proxy** — enabled in production / on Vercel for correct secure cookies behind the edge

The browser never stores a JS-readable copy of `hesab_token`; the client uses `withCredentials: true` and hydrates via `/api/users/me`.

## Repository Structure

```text
hesab/
├── backend/          # Express + Prisma API (Vercel serverless entry in api/)
├── frontend/         # React Router + Tailwind UI
├── docs/             # Phase task briefs
├── ARCHITECTURE.md   # Pointer to system design
└── README.md
```

## Local Setup

### 1. Environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**Backend** (`backend/.env`): `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `COOKIE_NAME`, `CORS_ORIGIN`  
**Frontend** (`frontend/.env`): `VITE_API_URL=http://localhost:4000/api`

### 2. Database

```bash
cd backend
npm install
npx prisma migrate deploy
npx prisma generate
```

### 3. Run

```bash
# Terminal A — API
cd backend && npm run dev
# → http://localhost:4000  ·  GET /api/health

# Terminal B — UI
cd frontend && npm run dev
# → http://localhost:5173 (typical)
```

Set backend `CORS_ORIGIN` to your Vite origin (e.g. `http://localhost:5173`).

### Scripts

| | Backend | Frontend |
|--|---------|----------|
| Dev | `npm run dev` | `npm run dev` |
| Typecheck | `npm run typecheck` | `npm run typecheck` |
| Build | `npm run build` | `npm run build` |

## Production (Vercel)

Two projects, same repo:

| Project | Root Directory | Key env |
|---------|----------------|---------|
| Frontend | `frontend` | Build: `VITE_API_URL=https://hesab-api.vercel.app/api` |
| API | `backend` | `NODE_ENV=production`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` (≥32), `CORS_ORIGIN=https://hesab-liard.vercel.app` |

## License

Private / portfolio project — contact the author for reuse.
