# Hesab (حساب)

A bilingual (**Arabic / English**) personal bill and budget tracking web application built as a full-stack monorepo with a feature-based architecture.

## Key Features

- **Bilingual UI & RTL/LTR Support:** Full Arabic (`RTL`) and English (`LTR`) localization, localized API error mapping, and Arabic-Indic digit (`٠-٩`) normalization in numeric inputs.
- **Monthly Budget & Bill Insights:** Track monthly budget limits, remaining balance, over-budget warnings, overdue items, and upcoming due dates.
- **Automated Recurring Bills:** Supports one-time, monthly, and yearly recurring bills with automatic next-cycle generation when marked paid and safe handling on undo.
- **Responsive UX & State Polish:** Layout-matched loading skeletons, soft month switching, RTL-aware toast notifications, and delete confirmation modals.

## Scaffolding & Tooling

- **Frontend CLI (`create-react-dose`):** The frontend was scaffolded using [`create-react-dose`](https://react-dose-docs.vercel.app/) (`npx create-react-dose@latest`) with the **React Router** framework preset, establishing a clean modular starting point before organizing domain features (`features/auth`, `features/bills`, `features/user`).

## Tech Stack

- **Frontend:** React Router Framework, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript, Prisma ORM
- **Database:** PostgreSQL via Supabase (Connection Pooler `:6543` & Direct `:5432`)
- **API Testing & Docs:** Bruno

## Repository Structure

```text
hesab/
├── backend/          # Express + TypeScript + Prisma API
├── frontend/         # React Router + TypeScript + Tailwind UI
├── docs/             # Project phases, tasks, and notes
├── ARCHITECTURE.md   # System & feature architecture overview
└── README.md         # Root overview
```

## Sub-Project Documentation

- [Backend Documentation](./backend/README.md)
- [Frontend Documentation](./frontend/README.md)

## Quick Start (Local Development)

1. Configure environment variables in `backend/.env` and `frontend/.env` using each folder's `.env.example` as a reference.
2. Start the backend server from `backend/` (see [backend/README.md](./backend/README.md)).
3. Start the frontend app from `frontend/` (see [frontend/README.md](./frontend/README.md)).