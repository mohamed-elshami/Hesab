# Phase 1: Backend Foundation & Core REST API

## Role & Scope
Act as a Senior Backend Engineer. Read `ARCHITECTURE.md` at the repository root thoroughly before writing any code.
Implement **ONLY** the backend inside `/backend`. Do **NOT** touch `/frontend`.

## Technical Requirements
1. **Stack & Structure:** Node.js + Express + TypeScript + PostgreSQL + Prisma ORM following the exact folder structure in `ARCHITECTURE.md` (`prisma/`, `src/config/`, `src/middlewares/`, `src/modules/auth/`, `src/modules/users/`, `src/modules/bills/`, `src/utils/`, `src/types/express.d.ts`, `src/app.ts`).
2. **Prisma Schema:** Implement `User` and `Bill` models with `Decimal(12, 2)` for money fields, enums (`Frequency`, `Category`, `BillStatus`), `receiptUrl` (nullable), `nextGeneratedBillId` (nullable unique relation), and indexes on `userId` and `dueDate`.
3. **API Endpoints:**
   - Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` (14-day sliding session/token window).
   - Profile: `GET /api/users/me`, `PATCH /api/users/me`.
   - Bills: `GET /api/bills` (filters: `month`, `year`, `status`, `category`), `POST /api/bills`, `PATCH /api/bills/:id`, `DELETE /api/bills/:id`.
   - Actions & Summary: `PATCH /api/bills/:id/pay`, `PATCH /api/bills/:id/unpay`, `GET /api/bills/summary` (`month`, `year`).
4. **Business Rules & Edge Cases:**
   - Strict ownership validation (`403 Forbidden` if `bill.userId !== req.user.id`).
   - Dynamic `OVERDUE` calculation (`status === 'PENDING'` and `dueDate < startOfToday`).
   - Transactional & idempotent `/pay`: mark `PAID` (`paidAt = now`), and for `MONTHLY`/`YEARLY` bills without `nextGeneratedBillId`, create the next bill with clamped end-of-month dates and link `nextGeneratedBillId`.
   - Transactional `/unpay`: revert to `PENDING` (`paidAt = null`) and delete the linked auto-generated next bill only if it is still `PENDING` and unmodified.
   - Non-blocking budget warning fields (`isOverBudget`, `overBudgetAmount`) and 3-day `dueSoonBills` alerts in `/summary`.
   - Unified JSON response format `{ success, data, message, errors }` and Zod validation.

## Definition of Done
- `/backend` compiles cleanly with TypeScript (`tsc --noEmit`).
- `.env.example` and Prisma migrations are ready.
- Provide local setup/run commands and curl test examples, then **STOP** for review.