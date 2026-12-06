# Hesab Frontend

Frontend web application for **Hesab**, built with **React Router Framework**, **TypeScript**, and **Tailwind CSS** using a modular feature-based structure.

## Scaffolding

Initialized with **[`create-react-dose`](https://react-dose-docs.vercel.app/)** (`npx create-react-dose@latest`) using the **React Router** framework option, then extended with feature-based modules (`features/`), bilingual `i18n` (`ar`/`en`) with `RTL`/`LTR` support, Arabic-Indic numeral normalization, and production UX polish.

## Architecture & Highlights

- **Feature-Based Structure:** Organizes domain logic and UI around `features/` (`auth`, `bills`, `user`) alongside shared `app/`, `components/`, `hooks/`, `i18n/`, and `utils/`.
- **Localization & RTL:** Seamless switching between Arabic (`dir="rtl"`) and English (`dir="ltr"`), with localized validation/API errors and Arabic numeral normalization (`٠-٩` → `0-9`).
- **Polished User Flows:**
  - Authentication (`Login` / `Register`) with `401` session expiration handling
  - Dashboard with monthly summary cards, soft month switching, bills table/list, and pay/unpay actions
  - Add/Edit Bill modal & Delete Confirmation modal with double-submit protection
  - Profile settings for monthly budget, currency, and preferences

## Environment Variables

Copy `.env.example` to `.env` and configure:

- `VITE_API_URL` — Base URL of the Hesab backend API (for example, `http://localhost:4000/api` locally or your production API URL)

## Scripts & Local Workflow

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Typecheck
npx tsc --noEmit

# Build for production
npm run build
```