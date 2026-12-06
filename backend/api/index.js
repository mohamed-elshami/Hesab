/**
 * Vercel Serverless Function entry.
 * Loads the compiled Express app from `dist/` (produced by `npm run build`).
 * Local `npm run dev` / `npm start` still use `src/server.ts` → `app.listen`.
 *
 * Kept as plain JS so it stays outside the TypeScript `rootDir: "src"` project
 * and does not trigger IDE/tsconfig rootDir errors.
 */
module.exports = require('../dist/app').default;
