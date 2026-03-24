# Workspace

## Overview

pnpm workspace monorepo using TypeScript. The main product is the **Tradeo Dashboard** — a premium dark-themed crypto trading SaaS frontend located at `artifacts/botrade-dashboard/`.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/botrade-dashboard` (`@workspace/botrade-dashboard`)

Premium dark-themed crypto trading SaaS dashboard built with React 19 + Vite 7 + Tailwind CSS. All user-facing data is backed by real per-user DB rows via the API server — `src/lib/fake-data.ts` now serves only as a source for TypeScript type definitions.

- **Port**: 24586 (`PORT` env var)
- **Entry**: `src/main.tsx` → `src/App.tsx`
- **Theme**: Dark (`#0B0B0F` bg, `#FF7A00` primary orange, `#F5F5F5` foreground)
- **Auth**: `src/context/auth-context.tsx` — real session-based auth via API; role from DB (`admin` or `user`)
- **Routing**: wouter with route-based code splitting

**User-facing pages** (register a new account or use an existing user):
- `/dashboard` — Real portfolio stats from DB, active bots, recent transactions
- `/my-bots` — Bot instance management: pause/resume, add funds, duplicate, withdraw — all DB-persisted
- `/cash-out` — Submit crypto withdrawal requests (BTC, ETH, LTC) with server-side balance validation
- `/withdrawal-history` — View all past withdrawals with admin notes and processed dates
- `/bot-access-history` — Full history of bot access requests and their status
- `/notifications` — User notification center (read/unread)
- `/deposit` — Fund account via crypto: 2-step flow (choose amount/method → send to address → confirm), shows deposit history sidebar, accepted crypto list
- `/contact` — Bot access request form + link to full history
- `/settings` — Account settings + account deletion request form

**Admin panel** (login as `admin@tradeo.io`):
- `/admin` — Admin dashboard with platform stats and pending item previews
- `/admin/users` — User management table with status/access filters and profile modal
- `/admin/withdrawals` — Review and approve/reject all withdrawal requests with admin notes
- `/admin/bot-requests` — Approve/reject bot access requests
- `/admin/deletions` — Review account deletion requests
- `/admin/notifications-center` — Send notifications to all users or individual accounts
- `/admin/activity-log` — Full audit trail of admin actions
- `/admin/bot-instances` — Admin view of all bot instances across all users with status/capital/P&L controls, edit modal with delta adjustments
- `/admin/settings` — Platform settings, security config, notification preferences
- `/admin/finance` — Finance ledger: full audit trail of all platform wallet transactions, filterable by user/direction/type with running balance snapshots
- `/admin/deposits` — Deposit request management: approve/reject with admin notes, search/filter by status, atomic conditional approval prevents double-credit
- `/admin/market-control` — Real-time market engine control panel: mode selector (bull/bear/range/chaos), trend/volatility/speed sliders, price override, event triggers (pump/crash/volatilitySpike/freeze/trendShift/whale/flashCrash), active event monitor with countdown

**Design System** (all in `src/index.css`):
- `.glass-card` — primary section container (glassmorphism), `.glass-modal` (dialogs), `.glass-panel` (side drawers)
- `.stat-card` — metric card, `.card-premium` — premium hover-lift card
- `.chip-filter` + `.chip-active` — pill filter toggles
- `.input-dark` — dark form input with orange focus glow
- `.btn-pill` — orange gradient primary CTA, `.btn-glass` — ghost secondary, `.btn-danger-premium` — destructive red
- `.alloc-bar` — allocation bar visualization
- Global overflow defence: `* { box-sizing: border-box }`, `.flex > * { min-width: 0 }`, line-clamp utilities

**My Bots** (`src/pages/my-bots.tsx`):
- Premium bot CARDS (not flat rows) — one card per strategy group
- Card shows: name, pair, risk badge, live status, signal-bar visualization, capital/P&L/win-rate metrics, instance pills, description
- Expandable instance list per card (Manage toggle)
- "Buy Instance" modal — fully working with balance validation, min deposit check, instant UI refresh
- Closed instances only appear in collapsed History section; never pollute active metrics
- Side drawer for instance detail (overview + activity timeline)

**Marketplace** (`src/pages/marketplace.tsx`):
- Premium card grid (2-3 columns, not table rows)
- Owned strategies section with live green pulse indicators
- "+ Instance" / "Buy Instance" always works — finds best reference instance (active > paused > any)
- 3-step Request Access modal, Payment modal, New Instance modal

**Live Market Data** (`src/hooks/use-market-ws.ts`):
- `useMarketWebSocket()` hook — dual-mode: HTTP polling fallback (every 2.5s via `/api/market/price` + `/api/market/bots`) with WebSocket upgrade when available. Polling starts immediately; WS replaces it on successful connect.
- Provides: `connected` (boolean), `price` (LivePrice with price/volume/change/event), `priceHistory` (120 ticks), `bots` (LiveBot[] with position/pnl/pnlRate/trades/marketCondition)
- **Live unrealized P&L**: User pages never see market prices/charts. Only unrealized P&L moves live: `liveUnrealizedPnl = Σ(instance.capital × liveBot.pnlRate)`. The `pnlRate` is ratio of unrealizedPnl/capital from the engine, so it scales to any user's capital.
- Used on: Dashboard (live unrealized P&L stat card), My Bots (per-bot live unrealized P&L), Admin Market Control (live bot positions table)
- DB `unrealized_pnl` stays 0 for active instances; `simulateInstance()` returns `unrealizedPnl: 0` — only WebSocket/polling drives the live display

**Key files**:
- `src/lib/fake-data.ts` — TypeScript type definitions only (no longer used as data source)
- `src/hooks/use-dashboard-data.ts` — All React Query hooks (user + admin), all backed by real `/api/*` endpoints; `invalidateUserData` refreshes My Bots + Dashboard + Marketplace + balance on any mutation
- `src/hooks/use-market-ws.ts` — WebSocket hook for live market data (price, bots, events)
- `src/components/sidebar-layout.tsx` — Sidebar navigation (adapts for user vs admin)
- `src/components/ui/core.tsx` — Shared UI primitives (Card, Badge, Button, Input, etc.)

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — creates HTTP server, attaches WebSocket server (`/ws`), starts market engine, then listens on `PORT`
- App setup: `src/app.ts` — mounts CORS (credentials), cookie-parser, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health`; `src/routes/auth.ts` exposes full auth flow at `/api/auth/*`
- Auth: session cookies (`tradeo_session`, httpOnly, 30-day), bcryptjs password hashing, nodemailer password reset (logs to console if SMTP not configured)
- Depends on: `@workspace/db`, `@workspace/api-zod`, `ws`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

**Simulated Market Engine** (`src/engine/`):
- `state.ts` — Global singleton: price, trend, volatility, speed, mode (`bull|bear|range|chaos`), active event, 500-tick price history
- `random.ts` — Gaussian noise, smooth sine-octave noise, clamp, lerp, seeded random
- `marketEngine.ts` — Price tick engine (default 500ms): Gaussian noise + trend + event impact + mean reversion + calm periods + reversal candles. Starts on server boot, seeds 50 warmup ticks.
- `eventEngine.ts` — 7 event types (pump, crash, volatilitySpike, freeze, trendShift, whale, flashCrash). Events have durations, auto-reset, and per-mode auto-triggering. Timer-safe with token guards.
- `botEngine.ts` — 6 premium simulated bots with live-market-aware strategies: TitanFlow (BTC trend), NovaGrid X (ETH adaptive grid), VoltaEdge (SOL momentum), Apex Sniper (BTC precision scalper), Orbit Reversal (BNB mean reversion), BlackWave VIP (ETH chaos/AI). Each reads market state (trend, volatility, mode, active event) for context-aware trading decisions.
- `wsServer.ts` — WebSocket server on `/ws`. Broadcasts `price` every tick, `bots` every 5 ticks. Clients can subscribe/unsubscribe to channels. Vite proxy forwards `/ws` from dashboard to API server.

**Market REST endpoints** (public, no auth):
- `GET /api/market/price` — live price, volume, change (ratio), event (matches LivePrice interface)
- `GET /api/market/state` — full state snapshot (mode, trend, volatility, speed)
- `GET /api/market/history?limit=N` — OHLC candles + raw ticks (max 500)
- `GET /api/market/bots` — all simulated bot positions with pnlRate (ratio for scaling to user capital)

**Market Admin endpoints** (behind `requireAdmin`):
- `POST /api/admin/market/set-mode` — bull/bear/range/chaos
- `POST /api/admin/market/set-trend`, `set-volatility`, `set-speed`, `set-price`
- `POST /api/admin/market/trigger-event` — pump/crash/volatilitySpike/freeze/trendShift/whale/flashCrash
- `POST /api/admin/market/clear-event`
- `GET /api/admin/market/status` — full internal diagnostics

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas
- Auth tables: `users`, `sessions`, `password_reset_tokens`, `email_verification_tokens`
- Seed: `src/seed-auth.ts` — creates admin@tradeo.io (Admin1234!) if not present. No fake/test users in DB.
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
