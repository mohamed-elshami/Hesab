# Phase 2: Frontend Architecture, Auth & Profile Setup

## Role & Scope
Act as a Senior Frontend Engineer. Read `ARCHITECTURE.md` and inspect `/backend` API contracts first.
Implement **ONLY** the core frontend foundation, authentication flows, and user profile/budget settings inside `/frontend/src` (respecting the existing `app/`, `features/`, `hooks/`, `i18n/`, `utils/` structure).

## Technical Requirements
1. **Dependencies & HTTP Layer:**
   - Configure Axios client in `src/utils/` with base URL from `VITE_API_URL`, auth token attachment (`cookies.ts` / `localStorage.ts`), and 401 auto-logout/redirect handling.
   - Configure TanStack Query provider at the app root.
2. **Routing & Guards (`src/app/`):**
   - Set up public auth routes (`/login`, `/register`) and protected app layout routes (`/dashboard`, `/bills`, `/profile`).
   - Redirect unauthenticated users to `/login` and authenticated users away from `/login` & `/register` to `/dashboard`.
3. **Auth Feature (`src/features/auth/`):**
   - Build Login and Register forms with React Hook Form + Zod validation, loading states, and clear API error display.
4. **Profile & Budget Feature (`src/features/profile/`):**
   - Build Profile & Budget settings UI allowing the user to view/update `name`, `currency` (e.g., EGP, USD, SAR, EUR), and `monthlyBudget` via `GET /api/users/me` and `PATCH /api/users/me`.
5. **App Shell & Navigation:**
   - Responsive dashboard shell (sidebar/topbar) displaying user info, active currency, and navigation links (`Dashboard`, `Bills`, `Profile`, `Logout`).

## Definition of Done
- TypeScript compiles with zero errors.
- Users can register, log in, persist session across refresh, update currency/monthly budget, and log out.
- **STOP** after completing Phase 2 and wait for review.