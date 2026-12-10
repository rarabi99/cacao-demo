# CocoaTrace Phase 2 — Web App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the CocoaTrace tablet web app — React UI, Express API with server-side rules, SQLite demo data, presenter panel and requirement-ID overlay — with every software requirement implemented, annotated and tested, ready to deploy for live tablet testing.

**Architecture:** npm workspaces repo. `api/` (Express + TypeScript) owns all rules and data; `web/` (React + TypeScript + Vite) only renders API results; in production the API serves the built web app, so one service and one URL. External services (weather, origin registry) are adapters with database-backed simulated implementations.

**Tech Stack:** Node ≥ 22.13 (built-in `node:sqlite`), TypeScript (strict), Express 4, React 18, Vite 5, Vitest + Supertest + Testing Library, Playwright (iPad profiles), GitHub Actions, Render.

**Spec:** `docs/specs/2026-12-10-cocoatrace-demo-design.md`; requirement texts and acceptance criteria in `xaltriq/source/*.yaml` are binding.

## Global Constraints

- Money in integer euro cents; display `€x.xx`.
- Heat thresholds: standard ≤ 25 °C < insulated ≤ 32 °C < blocked; surcharge 350 cents.
- Recall effective on the next request (no caching); tablet polls catalog and cart every 3 s while visible.
- Refusal reasons (exact strings): `ALLERGEN_ACK_REQUIRED`, `RECALLED_BATCH`, `ORIGIN_UNVERIFIED`, `HEAT_BLOCKED`, `INVALID_REQUEST`.
- No outbound network calls from the service; no card-data fields accepted.
- Every function that fulfils a software requirement carries `// Implements: SW-…`; every test name starts with `[ID] `; system tests use `SYS-…` IDs.
- Presenter passcode from env `PRESENTER_PASSCODE` (default `cocoa-demo` in development only).
- Touch targets ≥ 44 × 44 px; layouts 768–1366 px wide, both orientations.
- Seed baseline: products gh (Ghana 72% dark, 590, B-2231), hz (Hazelnut milk 45%, 690, B-2244), ec (Ecuador 85% intense, 650, B-2207 **recalled**), bl (House blend 70%, 620, B-2250, Ghana 60 / Ecuador 40), md (Madagascar 68%, 640, B-2260 **unverified** — never listed); forecasts Seville 34 °C, Berlin 18 °C, Lisbon 29 °C for the next delivery date.

## Review Focus

1. Recall issued between "add to cart" and "pay" — order must be refused at payment time (`RECALLED_BATCH`), not just hidden in the UI.
2. Missing or unknown cart session id — returns a new empty cart, never a 500.
3. Quantity 0, negative, non-integer or > 20 — `400 INVALID_REQUEST`.
4. Presenter token after service restart or reset — clean `401`, UI asks for the passcode again.
5. Forecast exactly 25 / 32 °C and non-integer values (25.1, 32.1) — classified per thresholds above.

---

## File structure

```
package.json                 workspaces: api, web, e2e, tools; scripts: build, start, test
.github/workflows/ci.yml     install, typecheck, unit tests, e2e (Playwright), JUnit artifacts
render.yaml                  one web service: build web + api, start api
api/
  src/server.ts              createApp(db, opts) → express app; serves web/dist in production
  src/db/schema.sql, db.ts, seed.ts      openDb(), resetDb()
  src/rules/allergen.ts heat.ts recall.ts origin.ts types.ts
  src/adapters/weather.ts origin.ts      interfaces + SimWeather/SimOrigin (DB-backed)
  src/routes/catalog.ts cart.ts orders.ts presenter.ts
  test/*.test.ts
web/
  src/api.ts                 typed client
  src/screens/Catalog.tsx Product.tsx Checkout.tsx Presenter.tsx
  src/overlay/ids.ts Overlay.tsx         ID map + chip component
  src/App.tsx main.tsx styles.css
  test/*.test.tsx
e2e/
  playwright.config.ts       projects: iPad landscape, iPad portrait; JUnit reporter
  tests/*.spec.ts
```

**Shared types** (`api/src/types.ts`, imported by web via path alias):
`Product { id, name, priceCents, contains: string[], mayContain: string[], batch, recalled: boolean, origin: { steps: string[], verifiedAt: string }, originShare?: {country, percent}[] }`
`RuleResult = { ok: true } | { ok: false, reason: Reason, detail?: string }`
`ShippingCondition = 'standard' | 'insulated' | 'blocked'`

---

### Task 1: Workspace skeleton and CI

**Files:** root `package.json`, `tsconfig.base.json`, `api/package.json`, `api/src/server.ts`, `api/test/health.test.ts`, `web/` (Vite React TS scaffold), `.github/workflows/ci.yml`
- [ ] Failing test `[SW-ARC-01] health endpoint responds` — `GET /api/health` → 200 `{ ok: true }`.
- [ ] Implement `createApp(db: Db, opts?: { webDist?: string }): Express`.
- [ ] `npm test` at root runs api, web and tools suites — Expected: PASS. CI workflow runs the same on push.
- [ ] Commit `chore: workspace skeleton and CI`.

### Task 2: Database, seed and reset

**Files:** `api/src/db/*`, `api/test/db.test.ts`
**Produces:** `openDb(path = ':memory:'): Db`, `resetDb(db): void`, tables `products, batches, product_batches, origins, forecasts, carts, cart_items, orders, settings`.
- [ ] Failing tests: `[SW-ARC-07] reset restores seed baseline` (after mutating recall + forecast, reset → B-2207 recalled, Seville 34 °C, carts empty); seed contains exactly the five products above.
- [ ] Implement; run; commit `feat(api): sqlite schema, seed, reset`.

### Task 3: Rules (pure functions)

**Files:** `api/src/rules/*`, `api/test/rules.test.ts`
**Produces:** `heatCondition(tempC: number): ShippingCondition`; `allergenCheck(items: Product[], ack: string[]): RuleResult`; `recallCheck(items: Product[]): RuleResult`; `originCheck(batches: {verified: boolean}[]): RuleResult`.
- [ ] Failing tests with exact values:
  - `[SW-HEAT-01]` 25 → standard, 25.1 → insulated, 32 → insulated, 32.1 → blocked.
  - `[SW-ALG-03]` milk items, ack [] → `ALLERGEN_ACK_REQUIRED`; ack ['milk','nuts'] for items containing milk+nuts → ok; ack missing one → refused.
  - `[SW-REC-02]` item from recalled B-2207 → `RECALLED_BATCH`, detail `B-2207`.
  - `[SW-ORI-01]` two batches, one unverified → `ORIGIN_UNVERIFIED`.
- [ ] Implement with `// Implements:` comments; run; commit `feat(api): rules`.

### Task 4: Adapters

**Files:** `api/src/adapters/*`, `api/test/adapters.test.ts`
**Produces:** `interface WeatherAdapter { forecast(destination: string): number }`, `interface OriginAdapter { verification(batch: string): { verified: boolean; date: string } }`, `SimWeather(db)`, `SimOrigin(db)`.
- [ ] Failing test `[SW-ARC-02] simulated adapters read from the database` (Seville → 34; B-2260 → unverified) and `[SW-ARC-02] no outbound network` (stub `globalThis.fetch` to throw; full API test suite still passes).
- [ ] Implement; commit.

### Task 5: Catalog API

**Files:** `api/src/routes/catalog.ts`, `api/test/catalog.test.ts`
**Produces:** `GET /api/products?exclude=milk,nuts` → `Product[]`; `GET /api/products/:id` → `Product | 404`.
- [ ] Failing tests: `[SW-SHOP-01]` every product has all fields; `[SW-ALG-01]` exclude=milk omits hz, ec and bl (contains or mayContain); `[SW-ORI-02]` md absent and `/api/products/md` → 404; `[SW-REC-01]` ec has `recalled: true`, batch B-2207; `[SW-REC-04]` recall via DB then immediate GET shows recalled.
- [ ] Implement; commit.

### Task 6: Cart, shipping quote and orders

**Files:** `api/src/routes/cart.ts`, `orders.ts`, `api/test/cart.test.ts`, `orders.test.ts`
**Produces:** `GET/POST/PATCH/DELETE /api/cart/:session/items` → `{ items, removed: {id, reason}[], totalCents }`; `POST /api/shipping/quote {session, destination}` → `{ condition, tempC, surchargeCents, alternatives }`; `POST /api/orders {session, destination, pickup?, allergenAck}` → 201 `{ orderNo, totalCents }` or 409 `{ reason, detail }`.
- [ ] Failing tests:
  - `[SW-SHOP-03]` add 2 × gh → total 1180; unknown session → empty cart (Review Focus 2); qty 0 / -1 / 1.5 / 21 → 400 (Review Focus 3).
  - `[SW-REC-03]` cart hz + bl, recall B-2250 → total 690, one removed notice.
  - `[SW-HEAT-03]` Lisbon (29 °C), cart 1180 → total 1530; `[SW-HEAT-02]` Seville 34 °C → quote blocked with `['other-date','pickup']`, delivery order 409 `HEAT_BLOCKED`, pickup order 201.
  - `[SW-ALG-03]` order with hz and no ack → 409 `ALLERGEN_ACK_REQUIRED`.
  - `[SW-REC-02]` adding ec (recalled B-2207) to a cart → 409 `RECALLED_BATCH`; Review Focus 1: add bl, recall B-2250, then order → 409 `RECALLED_BATCH`, detail `B-2250`.
  - `[SW-SHOP-04]` body with `cardNumber` → 400; valid order → 201 with orderNo.
  - `[SW-ARC-01]` each rule violation refused when calling the API directly.
- [ ] Implement; commit.

### Task 7: Presenter API

**Files:** `api/src/routes/presenter.ts`, `api/test/presenter.test.ts`
**Produces:** `POST /api/presenter/login {passcode}` → `{ token }`; with `Authorization: Bearer`: `PUT /api/presenter/forecast {destination, tempC}` (10–40), `PUT /api/presenter/recall/:batch {recalled}`, `PUT /api/presenter/regulator {on}`, `POST /api/presenter/reset`; `GET /api/settings` (public) → `{ regulatorRule }`.
- [ ] Failing tests: `[SW-ARC-03]` no token → 401, wrong passcode → 401 no token; `[SW-ARC-06]` set Seville 20 → next quote standard, recall B-2231 → gh recalled; `[SW-ARC-07]` reset endpoint → seed snapshot; Review Focus 4: token issued before reset still valid, token after restart (new app instance) → 401.
- [ ] Implement (tokens in memory, random 32 bytes); commit.

### Task 8: Tablet screens

**Files:** `web/src/api.ts`, `web/src/screens/{Catalog,Product,Checkout}.tsx`, `web/src/styles.css`, `web/test/*.test.tsx`
Visual language and layout follow the clickable mockup (catalog grid, product page with allergen panel and origin journey, checkout with banner and acknowledgement).
- [ ] Failing component tests (API mocked at `api.ts` boundary):
  - `[SW-SHOP-02]` 590 cents renders `€5.90`; tap opens product.
  - `[SW-ALG-04]` contains [milk, nuts] + mayContain [soy] → three badges, one "may".
  - `[SW-ALG-02]` allergen panel visible, contains no button.
  - `[SW-ALG-01]` filter chips set `exclude`; empty result shows clear-filter message.
  - `[SW-ORI-03]` journey shows 5 steps in order ending "Your box"; `[SW-ORI-04]` `2026-11-02` → "verified 2 Nov 2026".
  - `[SW-REC-01]` recalled product: "Recalled · B-2207", no add-to-cart.
  - `[SW-HEAT-04]` quote insulated 30 °C → banner text includes "30 °C" and "€3.50", above Pay.
  - `[SW-REC-04]` catalog refetches on a 3 s interval (fake timers).
  - `[SW-SHOP-05]` all buttons/links/checkboxes have CSS min 44 px (checked in e2e too).
- [ ] Implement; commit.

### Task 9: Presenter screen and requirement-ID overlay

**Files:** `web/src/screens/Presenter.tsx`, `web/src/overlay/{ids.ts,Overlay.tsx}`, `web/test/overlay.test.tsx`
**Produces:** `OVERLAY_IDS: Record<string, string[]>` (element key → requirement IDs), `<Req k="recall-badge">` wrapper that renders chips when overlay is on.
- [ ] Failing tests: `[SW-ARC-04]` overlay off by default, on → chips rendered for mapped elements (recall badge shows SYS-REC-03, banner shows SYS-HEAT-03); `[SW-ARC-05]` every ID in `OVERLAY_IDS` exists in `xaltriq/source/*.yaml` (includes live-change file) — an unknown ID fails naming it; `[SW-ARC-06]` presenter slider and recall toggles call the API.
- [ ] Implement; commit.

### Task 10: Regulator change, built and switched off

**Files:** api catalog route, `web/src/screens/Product.tsx`, tests
- [ ] Failing tests: `[SW-ORI-05]` bl has `originShare` summing to 100; product page shows the share bar only when `settings.regulatorRule` is on; single-origin products never show it.
- [ ] Implement; commit `feat: origin share behind regulator rule (live demo change)`.

### Task 11: Tablet system tests

**Files:** `e2e/playwright.config.ts`, `e2e/tests/*.spec.ts`
Runs against the production build served by the API with a fresh in-memory DB; projects iPad (gen 7) landscape and portrait; JUnit to `e2e/results/junit.xml`; Vitest JUnit to `api/results`, `web/results`.
- [ ] One spec per system requirement, named `[SYS-…] …`, covering all 21 plus `[SYS-ORI-04]`. Exact checks follow each requirement's acceptance criteria (e.g. `[SYS-REC-01]` presenter recalls B-2231, within 5 s catalog shows Recalled and an order attempt is refused; `[SYS-SHOP-04]` no horizontal scroll and no target < 44 px in both orientations).
- [ ] Run `npm run test:e2e` — Expected: all pass in both projects. Commit.

### Task 12: Deploy configuration

**Files:** `render.yaml`, root `package.json` `build`/`start`, `docs/deploy.md`
- [ ] `npm run build && PRESENTER_PASSCODE=x npm start` serves the app on `$PORT`; smoke `curl /api/health` → `{ok:true}`.
- [ ] Write `render.yaml` (Node 22, build `npm ci && npm run build`, start `npm start`, env `PRESENTER_PASSCODE` as secret) and `docs/deploy.md` (connect repo in Render, set passcode, open URL on tablet).
- [ ] Commit and push. **Stop:** creating the Render service needs the user's Render account — hand over the steps.
