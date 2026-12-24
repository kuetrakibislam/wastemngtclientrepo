# EcoCollect — Client App (Next.js 16 + Better Auth)

The frontend and identity service for **EcoCollect**, a Smart Waste Collection & Recycling Platform built for Assignment 10 (CAT-0014).

- **UI:** Next.js 16 App Router, React 19, Tailwind CSS v4, shadcn `base-nova` (Base UI), React Hook Form + Zod, Recharts.
- **Identity:** Better Auth with the MongoDB adapter, email/password + optional Google OAuth, JWT plugin (`/api/auth/token`) and JWKS (`/api/auth/jwks`).
- **Business APIs:** none live here — every `/api/*` business route is implemented in the sibling Express app [`wastemngt_server`](../../wastemngt_server). This app only exposes Better Auth under `/api/auth/*`.

> Live frontend: https://wastemngt-client.vercel.app
> Live API: https://wastemngt-server.vercel.app
> Full project documentation (features, API reference, auth, database, deployment): [`../../README.md`](../../README.md) and [`../../docs`](../../docs).

## Quick start

```bash
npm install
cp .env.example .env   # fill in MONGODB_URI, MONGODB_DATABASE, BETTER_AUTH_SECRET, URLs
npm run dev            # http://localhost:3000
```

The Express API must also be running on `http://localhost:5000`, and the server's `npm run seed` creates the demo accounts (the Next.js app must be running while seeding):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@greenloop.test` | `GreenLoop@2026` |
| Operator | `operator@greenloop.test` | `GreenLoop@2026` |
| Customer | `customer@greenloop.test` | `GreenLoop@2026` |

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string (shared with the Express API) |
| `MONGODB_DATABASE` | no | Defaults to `smartwaste` |
| `BETTER_AUTH_SECRET` | yes | Long random secret; server-side only, never `NEXT_PUBLIC_` |
| `BETTER_AUTH_URL` | yes | Public origin of this app; becomes the JWT issuer/audience |
| `NEXT_PUBLIC_APP_URL` | yes | Public origin of this app |
| `NEXT_PUBLIC_API_BASE_URL` | yes | Public origin of the Express API |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | no | Enables Google OAuth when both are set; redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google` |

Never commit `.env` files or expose server secrets with `NEXT_PUBLIC_`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Turbopack dev server on `:3000` |
| `npm run build` | Production build (runs TypeScript) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (passes with 0 errors / 0 warnings) |
| `npx tsc --noEmit` | TypeScript type-check |

## Structure

```text
src/
├── app/
│   ├── (public)/            landing, services, about, waste categories, privacy, terms, payment return pages
│   ├── (auth)/              /login, /register
│   ├── dashboard/           customer workspace (pickup request, requests, payments, profile)
│   ├── operator/            operator workspace (dashboard, assigned requests, recycling)
│   ├── admin/               admin workspace (dashboard, requests, operators, categories, areas, centers)
│   ├── access-denied/        role-mismatch screen
│   └── api/auth/[...all]/   Better Auth catch-all route (identity only)
├── components/              site, dashboard, customer, operator, admin, payment, shared, ui primitives
├── hooks/                   use-current-user, use-api-query, use-mobile
└── lib/                     auth.ts (Better Auth config), auth-client.ts, api.ts (apiFetch/publicFetch/uploadImage),
                             mongodb.ts, constants.ts, types.ts, format.ts, server-api.ts
```

## Auth and routing notes

- `src/lib/auth.ts` is Better Auth's single source of truth. `role` and `isActive` are `input: false`, forced to `CUSTOMER`/`true` on create and stripped on update, so public registration can never escalate privileges. Operators are created by the admin-only Express endpoint (`POST /api/operators`), which signs the account up through this app and promotes the role in MongoDB.
- `src/proxy.ts` (Next.js 16's replacement for `middleware.ts`) only performs an optimistic session-cookie check for protected workspaces. Real page gating happens client-side in `DashboardShell`, which redirects signed-out users to `/login?callbackUrl=...` and wrong-role users to `/access-denied?required=...&current=...`.
- `src/lib/api.ts` fetches a short-lived JWT from same-origin `/api/auth/token` on demand and sends it as `Authorization: Bearer` to the Express API; tokens are never kept in `localStorage`. Authorization authority always remains the Express API, which reloads role and active status from MongoDB on every request.
- React Compiler is enabled in `next.config.ts`; React 19 features and hooks such as `useApiQuery` (`src/hooks/use-api-query.ts`) are used for data fetching with loading/error/retry states.

## More documentation

- [`../../docs/API.md`](../../docs/API.md) — every Express endpoint, Better Auth routes, payloads and error codes.
- [`../../docs/AUTHENTICATION.md`](../../docs/AUTHENTICATION.md) — JWT/JWKS flow and authorization model.
- [`../../docs/DATABASE.md`](../../docs/DATABASE.md) — MongoDB collections and indexes.
- [`../../docs/DEPLOYMENT.md`](../../docs/DEPLOYMENT.md) — Vercel deployment and environment configuration.
