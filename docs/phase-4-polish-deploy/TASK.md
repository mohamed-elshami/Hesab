# Phase 4: Edge-Case Verification, UX Polish & Vercel Deployment Prep

## Role & Scope
Act as a Senior Full-Stack Engineer performing final QA, hardening, and deployment readiness for **Hesab** across `/backend` and `/frontend`.

## Technical Requirements
1. **End-to-End Edge-Case Audit:**
   - Verify end-of-month recurring date clamping (e.g., Jan 31 -> Feb 28/29).
   - Verify undo-pay safety when the next auto-generated bill was already edited or paid.
   - Verify empty states (no bills in selected month, no budget set yet) and loading skeletons across all dashboard/bills views.
   - Verify mobile responsiveness across all forms, tables/cards, and modals.
2. **Deployment Configuration:**
   - Verify `/backend` builds and runs cleanly in production mode (`npm run build && npm start`) and is ready for Vercel / Node hosting with proper CORS configuration (`CORS_ORIGIN` / `FRONTEND_URL` alias).
   - Verify `/frontend` production build (`npm run build`) succeeds with zero TypeScript or bundler warnings.
   - Update root `README.md` with clear architecture overview, environment variables guide, and local/production setup steps.

## Definition of Done
- Both `/backend` and `/frontend` pass production builds cleanly.
- All MVP acceptance criteria in `ARCHITECTURE.md` are verified.

---

## Deployment readiness checklist (status)

| Item | Status | Notes |
|------|--------|--------|
| Backend CORS allowlist via `CORS_ORIGIN` (credentials) | Done | `*` ignored; prod rejects empty/`localhost` origins |
| `FRONTEND_URL` alias → `CORS_ORIGIN` | Done | Applied when `CORS_ORIGIN` is unset |
| Auth cookie `httpOnly` + prod `secure` + `sameSite=none` | Done | Overridable via `COOKIE_SECURE` / `COOKIE_SAMESITE` |
| Matching `clearCookie` attributes | Done | `clearAuthCookie()` |
| `trust proxy` in production | Done | Render / Railway / Fly / reverse proxies |
| Frontend `VITE_API_URL` + `withCredentials` | Done | Dev-only localhost fallback; prod requires env |
| `backend/.env.example` (pooler `:6543`, direct `:5432`) | Done | |
| `frontend/.env.example` | Done | |
| Backend `build` / `start` / `typecheck` scripts | Done | `prisma` in dependencies for generate on hosts |
| Frontend `build` / `start` / `typecheck` scripts | Done | |
| Root `README.md` + `ARCHITECTURE.md` pointer | Done | |
| Express on Vercel serverless (`api/index.ts` + `vercel.json`) | Done | App export without `listen`; local `server.ts` unchanged |
| Prisma singleton + `rhel-openssl-3.0.x` binary + `postinstall` | Done | Serverless-safe client reuse |
| Root `.gitignore` (`.env`, `dist`, `build`, `.vercel`) | Done | |
| Full manual E2E edge-case / mobile QA pass | Open | See requirements §1 — verify on staging |

## Final deploy steps (summary)

1. Set Supabase `DATABASE_URL` (`:6543` + pgbouncer) and `DIRECT_URL` (`:5432`); run `npm run prisma:deploy` in `backend/`.
2. **Vercel project (Root `backend`)**: build `npm run build`; env `NODE_ENV`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CORS_ORIGIN=https://<frontend>.vercel.app`.
3. **Vercel project (Root `frontend`)**: build `npm run build`; build env `VITE_API_URL=https://<api>.vercel.app/api`.
4. Smoke-test `/api/health`, login cookie flags (`HttpOnly; Secure; SameSite=None`), logout, and one pay/unpay cycle.
