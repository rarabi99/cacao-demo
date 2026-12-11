## Test Environment Guide: CocoaTrace tablet shop

### 1. Purpose

This document gives test engineers what they need to run the CocoaTrace test cases, by hand on a tablet or automated: the environment, the demo data, the presenter controls and the API calls used by the test steps.

### 2. Test Environment Setup

| Component | Requirement / Details |
| :--- | :--- |
| **Tablet** | iPad (or any tablet browser) 768–1366 px wide; test both landscape and portrait. |
| **Service** | One CocoaTrace web service (tablet app + API). Locally: `npm ci && npm run build && PRESENTER_PASSCODE=<passcode> npm start` → `http://localhost:3000`. Hosted: the Render address from `docs/deploy.md`. |
| **Automated runs** | `npm test` (API and screen tests) and `npm run test:e2e` (system tests, iPad gen 7 landscape and portrait). Results: `api/results/junit.xml`, `web/results/junit.xml`, `e2e/results/junit.xml`. GitHub Actions runs all of them on every push. |
| **Outside services** | None. Weather and origin registry are simulated from the demo database; the shop makes no outside calls. |
| **Payment** | Simulated. No card data is collected or accepted. |

### 3. Demo Data (baseline after Reset)

Use only this data. **Reset**: presenter panel (⚙) → **Reset demo data**, or `POST /api/presenter/reset`.

**Products:**

| ID | Bar | Price | Contains | May contain | Batch | State |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `gh` | Ghana 72% dark | €5.90 | soy | — | B-2231 | Sellable, verified 2 Nov 2026 |
| `hz` | Hazelnut milk 45% | €6.90 | milk, nuts | soy | B-2244 | Sellable |
| `ec` | Ecuador 85% intense | €6.50 | — | milk | B-2207 | **Recalled** |
| `bl` | House blend 70% | €6.20 | soy | milk, nuts | B-2250 | Sellable; blend Ghana 60% / Ecuador 40% |
| `md` | Madagascar 68% | €6.40 | — | nuts | B-2260 | **Origin unverified** — never listed |

**Forecast for the next delivery date:**

| Destination | Forecast | Shipping condition |
| :--- | :--- | :--- |
| Berlin | 18 °C | Standard |
| Lisbon | 29 °C | Insulated packaging, +€3.50 |
| Seville | 34 °C | Blocked — store pickup only |

**Rule thresholds:** standard ≤ 25 °C < insulated ≤ 32 °C < blocked. Recall effective on the next request; the tablet refreshes every 3 seconds.

**Settings:** regulator rule off; requirement-ID overlay off.

### 4. Presenter Controls

Open ⚙ on the tablet and enter the demo passcode (configured as `PRESENTER_PASSCODE`; ask the demo owner — never stored in the test cases).

| Control | Effect | Used by |
| :--- | :--- | :--- |
| Forecast slider per destination (10–40 °C) | Changes the next shipping quote | SYS-HEAT-03, SW-ARC-06 |
| Recall switch per batch | Recalls or releases a batch | SYS-REC-01, SYS-REC-02 |
| Requirement-ID overlay | Shows requirement-ID chips on the screens | SYS-ARC-04 |
| Regulator rule | Shows origin share for blends | SYS-ORI-04 (live change) |
| Reset demo data | Restores section 3 | SYS-ARC-05, every test's setup |

### 5. API Calls Used by the Test Steps

All requests and responses are JSON. Presenter calls need `Authorization: Bearer <token>` from the login call.

| Operation | Call | Expected |
| :--- | :--- | :--- |
| Catalog | `GET /api/products?exclude=milk,nuts` | Sellable, verified products without those allergens |
| Product | `GET /api/products/{id}` | Product, or 404 for unknown/unverified |
| Cart | `GET /api/cart/{session}` | `{ items, removed, totalCents }` |
| Add to cart | `POST /api/cart/{session}/items` `{ "productId": "gh", "qty": 1 }` | Cart; 409 `RECALLED_BATCH` for a recalled batch; 400 for qty outside 1–20 |
| Shipping quote | `POST /api/shipping/quote` `{ "destination": "Lisbon" }` | `{ condition, tempC, surchargeCents, alternatives }` |
| Order | `POST /api/orders` `{ "session": "s1", "destination": "Berlin", "pickup": false, "allergenAck": ["soy"] }` | 201 `{ orderNo, totalCents }`; 409 with `ALLERGEN_ACK_REQUIRED`, `RECALLED_BATCH`, `ORIGIN_UNVERIFIED` or `HEAT_BLOCKED`; 400 for card fields |
| Presenter login | `POST /api/presenter/login` `{ "passcode": "…" }` | `{ token }`, or 401 |
| Recall | `PUT /api/presenter/recall/{batch}` `{ "recalled": true }` | 200; 401 without token |
| Forecast | `PUT /api/presenter/forecast` `{ "destination": "Berlin", "tempC": 30 }` | 200; 400 outside 10–40 °C |
| Regulator | `PUT /api/presenter/regulator` `{ "on": true }` | 200 |
| Reset | `POST /api/presenter/reset` | Baseline restored |

### 6. Results and Evidence

Each test case names its automated test (file › test name). Test names start with the requirement ID, so the JUnit result files map one-to-one to the Xaltriq test cases. `node tools/cli.mjs tests --junit <results dir> --run-url <GitHub run>` rebuilds the cycle results; `xaltriq/excel/tests/CocoaTrace-cycle-v1.0-and-release.xlsx` holds the v1.0 cycle, the coverage per requirement and the release summary.
