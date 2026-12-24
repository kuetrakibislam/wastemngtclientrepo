<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# GreenLoop client app

GreenLoop's Next.js 16 App Router frontend **and** its Better Auth server. This app owns identity (`/api/auth/*`, JWKS, `/api/auth/token`); all business APIs live in the sibling Express app `../../wastemngt_server`. Root `../../AGENTS.md` has repo-wide commands, architecture, and backend notes. Package name is still `pizzahub-client-app` from an earlier project — ignore the name. The stock `README.md` is create-next-app boilerplate. `src/` is GreenLoop; old PizzaHub notes have been removed.

## Commands and current baseline

- `npm run dev` — Turbopack dev server on `:3000`.
- `npm run build` / `npm run start` — production build/serve. `next build` runs TypeScript but not ESLint; currently builds 29 routes successfully.
- `npx tsc --noEmit` — typecheck (no npm script); currently passes.
- `npm run lint` — ESLint; currently **passes with 0 errors / 0 warnings** (the old `react-hooks/set-state-in-effect` / `react-hooks/refs` baseline was fixed). Keep it clean, especially the `set-state-in-effect` rule: derive state, key child components, use `defaultValues`, or use `useApiQuery` instead of synchronous `setState` inside effects.
- No test runner or test script exists.
- Live deployment: https://wastemngt-client.vercel.app (Vercel project linked via local `.vercel/`, deployed with `vercel --prod`). Express API lives at https://wastemngt-server.vercel.app. Root `../../README.md` and `../../docs/` hold full project docs; `README.md` in this repo is project-specific (not create-next-app boilerplate).

## Framework config that changes defaults

- `next.config.ts`: `reactCompiler` enabled, `experimental.agentFeedback` enabled; `cacheComponents` and `partialPrefetching` explicitly `false`. Don't assume Cache Components semantics. React Compiler is on, so don't add `useMemo`/`useCallback` purely for memoization.
- Tailwind v4 via `@tailwindcss/turbopack` rules; no `tailwind.config.*`; theme tokens live in `src/app/globals.css` under `@theme inline`.
- Route protection is `src/proxy.ts` (Next 16's replacement for `middleware.ts`). It only checks that a Better Auth session cookie exists for `/dashboard`, `/operator`, `/admin`, `/payment` and redirects to `/login?callbackUrl=...`. Real page gating is in `DashboardShell` (`src/components/dashboard/dashboard-shell.tsx`): client `useSession`, signed-out → `/login`, role mismatch → `/access-denied?required=...&current=...`. Authorization authority is still the Express API.
- Use generated route helpers (`PageProps<'/path'>`, `LayoutProps<'/path'>`) and never edit `next-env.d.ts`; after adding a route run `next dev`/`next build` once so its type exists. Server components reading request-bound APIs (`headers()`, `cookies()`) need a page-level `<Suspense>`.

## Structure and conventions

- `@/*` maps to `src/*`. Routes in `src/app`, UI primitives in `src/components/ui`, hooks in `src/hooks`, API/auth/types/status helpers in `src/lib`.
- Data fetching convention: `src/hooks/use-api-query.ts` exports `useApiQuery(key, fetcher, fallbackMessage)`. `key` can be `null` to skip the request (used by dialogs/queries gated on mode); keyed results derive `loading`/`error` from state rather than synchronous `setState` in effects. It keeps previous `data` while reloading, so render skeletons only when `loading && !data`. Returned `{ data, loading, error, reload, setData }`; use `setData` for optimistic local updates. `useIsMobile` uses `useSyncExternalStore`.
- Modal dialogs that need fresh state per opening render a keyed inner content component (e.g. `RecyclingRecordDialog` → `RecyclingRecordDialogContent`) with form `defaultValues` initialized from props instead of resetting in effects.
- Layout groups: `(public)` (landing, services, waste categories, payment return pages), `(auth)` (`/login`, `/register`), and role workspaces `/dashboard` (customer), `/operator`, `/admin` whose shells/nav live in `src/components/dashboard/role-shells.tsx`.
- Better Auth config is `src/lib/auth.ts` (MongoDB adapter on the shared `smartwaste` DB, `jwt` plugin, `nextCookies()` last). Catch-all handler is `src/app/api/auth/[...all]/route.ts`. `role` and `isActive` are `input: false`, forced on create and stripped on update; public registration only ever creates an active `CUSTOMER`. Admin creation of operators happens in the Express server, which calls this app's sign-up endpoint and then promotes the role in MongoDB.
- `src/lib/auth-client.ts` exports the browser `authClient` plus `signIn`/`signUp`/`signOut`/`useSession`/`getSession`. `src/lib/api.ts` (`apiFetch`, `publicFetch`, `uploadImage`, `buildQuery`) fetches a short-lived JWT from same-origin `/api/auth/token` and sends `Authorization: Bearer` to Express; it unwraps `{ success, message, data }` and throws `ApiError`. Server components use `serverPublicFetch` (`src/lib/server-api.ts`) for public catalog data and get `null` on failure. Don't add business route handlers under `src/app/api`.
- shadcn uses the `base-nova` style (`components.json`) built on `@base-ui/react`, not Radix. Triggers compose with `render={<Button/>}`, not `asChild`; copy existing usage. Generated files import `cn` from the `cn` package (also re-exported by `@/lib/utils`). Toasts use `toast.add({ title, description, type })` from `@/components/ui/toast`.
- Client env is in `.env.example` (`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_BASE_URL`, MongoDB/Better Auth/Google vars). Auth base URL defaults to `http://localhost:3000`; the Express API expects JWTs from `http://localhost:3000/api/auth/jwks` with issuer/audience `http://localhost:3000`. Never expose server secrets with `NEXT_PUBLIC_`.

## Next.js 16 docs

Read the installed, version-matched docs under `node_modules/next/dist/docs/` (start at `llms.txt`) before writing Next.js code; APIs may differ from your training data. The managed Next.js blocks at the top of this file are regenerated by `next dev` — keep them and put project notes outside them.
