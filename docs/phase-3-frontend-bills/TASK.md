# Phase 3: Bills CRUD, Recurring Pay/Unpay & Budget Dashboard

## Role & Scope
Act as a Senior Frontend Engineer. Read `ARCHITECTURE.md` and review Phase 1 & Phase 2 implementations first.
Implement the complete Bills management, Monthly Summary, and Alert system inside `/frontend/src/features/bills/` and connect it to `/dashboard` and `/bills`.

## Technical Requirements
1. **Month/Year Navigation & Filters:**
   - Month/Year selector defaulting to the current month/year, synced cleanly with React Query keys (`['bills', { month, year, status, category }]` and `['bills-summary', { month, year }]`).
   - Filters for status (`ALL`, `PENDING`, `PAID`, `OVERDUE`) and category (`HOUSING`, `UTILITIES`, `SUBSCRIPTIONS`, `LOANS`, `OTHER`).
2. **Monthly Summary & Non-Blocking Budget Warning (`/dashboard`):**
   - Summary cards: Total Bills, Paid Amount, Remaining Amount, and Monthly Budget status.
   - Prominent, non-blocking warning banner when `isOverBudget === true` showing `overBudgetAmount`.
   - In-app alerts section highlighting `overdueBills` and `dueSoonBills` (due within 3 days).
3. **Bills CRUD (`src/features/bills/`):**
   - Create & Edit Bill modal/drawer using React Hook Form + Zod (`title`, `amount`, `dueDate`, `frequency`, `category`, `notes`).
   - Delete Bill action with confirmation dialog.
   - Distinct visual badges for `PAID`, `PENDING`, `OVERDUE`, and recurring tags (`MONTHLY`, `YEARLY`).
4. **Optimistic / Safe Pay & Unpay Actions:**
   - `Pay` button (`PATCH /api/bills/:id/pay`) and `Undo Pay` button (`PATCH /api/bills/:id/unpay`) with disabled state while `isPending` to prevent double-clicks.
   - Invalidate both `bills` and `bills-summary` queries on mutation success and show clear toast feedback (e.g., notifying when the next recurring cycle bill was auto-generated).

## Definition of Done
- Full end-to-end bill lifecycle works smoothly without page reloads.
- Overdue items, recurring auto-generation, undo pay, and over-budget warnings reflect backend rules accurately.
- **STOP** after completing Phase 3 and wait for review.

---

## Status
**Implemented** in `/frontend/src/features/bills/` (CRUD modal, pay/unpay + optimistic UI, summary/alerts, month nav, filters, i18n).  
Production & deployment readiness is **Phase 4** — see [`../phase-4-polish-deploy/TASK.md`](../phase-4-polish-deploy/TASK.md).