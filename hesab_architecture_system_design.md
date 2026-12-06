# Hesab — System Architecture & API Specification

## 1. Project Overview & Goals

**Hesab** is a responsive full-stack web application for tracking recurring bills, subscriptions, and monthly cashflow. It is architected with a decoupled REST API (`backend`) and a React Router framework application (`frontend`) to support future native mobile clients (iOS/Android) without re-architecting the core business logic.

### Repository Structure (Monorepo)

```text
hesab/
├── ARCHITECTURE.md   # Single source of truth for system design, rules & API contracts
├── README.md         # Setup, environment variables, and deployment instructions
├── frontend/         # React Router Framework + TypeScript (feature-based architecture)
└── backend/          # Node.js + Express + TypeScript + PostgreSQL (Prisma ORM)
```

---

## 2. Tech Stack

* **Frontend:** React, TypeScript, React Router Framework (`react-router` / `@react-router/dev` via `create-react-dose`), TanStack Query (`@tanstack/react-query`), Axios, React Hook Form + Zod, `date-fns`, Lucide Icons, Sonner.
* **Backend:** Node.js, Express, TypeScript, Zod (request validation), JWT + `bcrypt` (authentication).
* **Database & ORM:** PostgreSQL (free tier via Neon/Supabase or local instance) with **Prisma ORM** (`prisma/schema.prisma`).
* **Deployment:** Vercel (two separate Vercel projects linked to the same GitHub repository with root directories set to `frontend` and `backend`).

---

## 3. MVP Scope & Boundaries

### Included in MVP (2-Week Target)

* User registration, login, and logout with persistent sliding session (14 days of inactivity expiration).
* Full bill/subscription management (Create, Read, Update, Delete).
* Payment confirmation (`Mark as Paid`) with automatic next-cycle generation for recurring bills (`MONTHLY` / `YEARLY`) and clean `Undo Payment` capability.
* Monthly navigation to inspect current, past, and upcoming financial commitments.
* Dashboard summary comparing total monthly commitments against the user's optional `monthlyBudget` (non-blocking over-budget warning).
* In-app alerts highlighting `OVERDUE` bills and `DUE_SOON` bills (due within `< 3` days).
* Simple user profile settings (`name`, `currency`, `monthlyBudget`).

### Deferred Post-MVP (Phase 2 Roadmap)

* **Payment Receipt Attachments:** Upload and preview proof-of-payment images/PDFs (`receiptUrl`) stored via external cloud object storage (e.g., Cloudinary / Supabase Storage / S3) to stay compatible with Vercel's read-only serverless filesystem.
* Email/SMS reminder notifications.
* Fixed-term recurring installments (e.g., auto-stop after 12 cycles).
* Native mobile apps (iOS / Android).

---

## 4. Data Models (PostgreSQL + Prisma Schema)

### `User`

| Field | Prisma Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `String @id @default(uuid())` | Primary Key |
| `name` | `String` | Required |
| `email` | `String @unique` | Required, Unique, Indexed |
| `passwordHash` | `String` | Required (never returned in API responses) |
| `currency` | `String @default("EGP")` | Editable in profile |
| `monthlyBudget` | `Decimal?` (`@db.Decimal(12, 2)`) | Optional (`null` if unset) |
| `createdAt` | `DateTime @default(now())` | Auto-generated |
| `updatedAt` | `DateTime @updatedAt` | Auto-updated |

### `Bill`

| Field | Prisma Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `String @id @default(uuid())` | Primary Key |
| `userId` | `String` | Foreign Key (`User`), Required, Indexed (`@@index([userId, dueDate])`) |
| `title` | `String` | Required (e.g., "Electricity", "Home Internet") |
| `amount` | `Decimal` (`@db.Decimal(12, 2)`) | Required, must be `> 0` |
| `dueDate` | `DateTime` | Required, Indexed |
| `frequency` | `BillFrequency` (Enum) | `ONE_TIME`, `MONTHLY`, `YEARLY` |
| `category` | `BillCategory` (Enum) | `HOUSING`, `UTILITIES`, `SUBSCRIPTIONS`, `LOANS`, `OTHER` |
| `status` | `BillStatus` (Enum) | `PENDING`, `PAID` (Default: `PENDING`) |
| `paidAt` | `DateTime?` | Nullable (`null` when `PENDING`) |
| `nextGeneratedBillId` | `String? @unique` | Self-relation FK (`Bill`) — tracks the auto-created next cycle bill to ensure idempotency and clean undo |
| `receiptUrl` | `String?` | Optional — reserved for Phase 2 cloud receipt image/PDF attachment URL |
| `notes` | `String?` | Optional |
| `createdAt` | `DateTime @default(now())` | Auto-generated |
| `updatedAt` | `DateTime @updatedAt` | Auto-updated |

> **Dynamic `OVERDUE` Computation:** `OVERDUE` is not stored as a static database enum. It is computed dynamically whenever `status === 'PENDING'` and `dueDate < startOfToday`. This prevents stale data and avoids background cron job complexity in serverless environments.

---

## 5. Core Business Rules & Edge Cases

1. **Strict Ownership & Authorization:**
   * Every `/api/bills` endpoint validates `bill.userId === req.user.id`. Accessing or modifying another user's record returns `403 Forbidden`.
2. **Sliding Session Persistence (14 Days):**
   * Users remain authenticated while active. Sessions expire after 14 days of inactivity or immediately upon logout.
3. **Marking a Bill as Paid (`PATCH /api/bills/:id/pay`):**
   * Executed inside a Prisma `$transaction` to guarantee atomic updates.
   * Updates `status = 'PAID'` and `paidAt = now()`.
   * **Recurring Generation:** If `frequency` is `MONTHLY` or `YEARLY` and `nextGeneratedBillId` is `null`, the service creates the next cycle's bill (`status = 'PENDING'`, `dueDate` advanced by 1 month or 1 year) and stores its ID in `nextGeneratedBillId`.
   * **End-of-Month Date Safety:** Advancing a `MONTHLY` bill due on Jan 31 clamps cleanly to Feb 28/29 (using `date-fns` `addMonths`), preventing month overflow into March.
   * **Idempotency:** Re-calling `/pay` on an already `PAID` bill is a safe no-op and never generates duplicate future bills.
4. **Undoing a Payment (`PATCH /api/bills/:id/unpay`):**
   * Executed inside a Prisma `$transaction`.
   * Reverts `status = 'PENDING'` and clears `paidAt = null`.
   * If `nextGeneratedBillId` is present and the linked future bill is still `PENDING` and unmodified, it is deleted automatically and `nextGeneratedBillId` is reset to `null`.
5. **Non-Blocking Monthly Budget Warning:**
   * Users can always add bills even if `totalAmount > monthlyBudget`.
   * The summary endpoint computes `isOverBudget` and `overBudgetAmount` so the UI displays a clear warning banner without blocking entry.
6. **In-App Alerts:**
   * Highlights `OVERDUE` bills (`dueDate < today` & `PENDING`) and `DUE_SOON` bills (`0 <= daysUntilDue < 3` & `PENDING`).

---

## 6. API Contract

### Standard Response Envelopes

**Success:**

```json
{
  "success": true,
  "data": {},
  "message": "Optional success message"
}
```

**Error:**

```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": [
    { "field": "amount", "message": "Amount must be greater than 0" }
  ]
}
```

### Auth & User Profile Endpoints

| Method | Endpoint | Auth | Description & Payload |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`). Returns user & token/cookie. |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`). Sets 14-day sliding session. |
| `POST` | `/api/auth/logout` | Required | Invalidates current session/token. |
| `GET` | `/api/users/me` | Required | Returns current user profile (`id`, `name`, `email`, `currency`, `monthlyBudget`). |
| `PATCH` | `/api/users/me` | Required | Updates `name`, `currency`, and/or `monthlyBudget` (`number \| null`). |

### Bills Endpoints

| Method | Endpoint | Auth | Description & Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bills` | Required | Query params: `?month=12&year=2026&status=PENDING&category=UTILITIES`. Returns bills with computed `isOverdue` and `isDueSoon` flags. |
| `POST` | `/api/bills` | Required | Creates a new bill (`title`, `amount`, `dueDate`, `frequency`, `category`, `notes?`). |
| `PATCH` | `/api/bills/:id` | Required | Updates bill fields (ownership checked). |
| `DELETE` | `/api/bills/:id` | Required | Deletes a bill (ownership checked). |
| `PATCH` | `/api/bills/:id/pay` | Required | Marks bill `PAID` and generates next recurring cycle if applicable. |
| `PATCH` | `/api/bills/:id/unpay` | Required | Reverts bill to `PENDING` and cleans up unmodified auto-generated next cycle. |

### Dashboard Summary Endpoint

| Method | Endpoint | Auth | Description & Response Shape |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bills/summary` | Required | Query params: `?month=12&year=2026`. Returns totals, budget comparison, and alerts. |

**Sample `GET /api/bills/summary?month=12&year=2026` Response:**

```json
{
  "success": true,
  "data": {
    "month": 12,
    "year": 2026,
    "currency": "EGP",
    "totalAmount": 16500,
    "paidAmount": 9000,
    "remainingAmount": 7500,
    "monthlyBudget": 15000,
    "remainingBudget": -1500,
    "isOverBudget": true,
    "overBudgetAmount": 1500,
    "alerts": {
      "overdueCount": 1,
      "dueSoonCount": 2,
      "overdueBills": [],
      "dueSoonBills": []
    }
  }
}
```

---

## 7. Backend & Frontend Layering

### Backend (`backend/`)

```text
backend/
├── prisma/
│   └── schema.prisma     # PostgreSQL models, enums, relations & indexes
├── src/
│   ├── config/           # Environment validation (Zod) & Prisma client singleton
│   ├── middlewares/      # authGuard, validateRequest, globalErrorHandler
│   ├── modules/
│   │   ├── auth/         # auth.routes.ts, auth.controller.ts, auth.service.ts, auth.schema.ts
│   │   ├── users/        # user.routes.ts, user.controller.ts, user.service.ts, user.schema.ts
│   │   └── bills/        # bill.routes.ts, bill.controller.ts, bill.service.ts, bill.schema.ts
│   ├── types/            # express.d.ts (req.user type augmentation)
│   ├── utils/            # dateHelpers.ts, apiError.ts, apiResponse.ts
│   ├── app.ts            # Express app export (Vercel serverless ready)
│   └── server.ts         # Local development HTTP server entry point
├── package.json
└── tsconfig.json
```

### Frontend (`frontend/` — React Router Framework & Feature-Based Architecture)

```text
frontend/
├── react-router.config.ts
└── src/
    ├── app/              # React Router framework routes, layouts & auth guards
    ├── features/
    │   ├── auth/         # Login, register forms, auth hooks & Zod schemas
    │   ├── bills/        # Bills list, bill form modal, pay/unpay actions, summary & alerts
    │   └── profile/      # User profile, currency & monthly budget settings
    ├── hooks/            # Shared custom React hooks
    ├── i18n/             # Localization / copy management
    └── utils/            # Axios client, cookies.ts, localStorage.ts, date/currency formatters
```