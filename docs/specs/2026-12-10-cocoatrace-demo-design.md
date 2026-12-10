# CocoaTrace — EIS (Xaltriq) traceability demo: design

Date: 2026-12-10 · Status: draft for approval

## 1. Intent and why

We need one demo that proves EIS (Xaltriq) can carry and support the **entire SDLC** for a customer,
from idea to tested, scanned code. The audience is **mixed industries**, so the product must be
instantly understandable by anyone, while its rules mirror what regulated industries deal with.

The single message the audience should leave with: **traceability**. Any requirement can be followed
down to architecture, code, tests and results, and any test result can be followed back up to the
customer need it protects.

The demo product is **CocoaTrace**: a tablet-first chocolate shop where every bar is traceable from
farm to box. It gives a built-in hook: *the product traces chocolate; EIS traces the product.*

## 2. Goals, non-goals, anti-goals

**Goals**
- A complete, readable V-model chain in Xaltriq: stakeholder needs → system requirements → system
  architecture → software requirements → software architecture → code → tests → test results.
- A working web app that looks like a real product and runs in a tablet browser.
- Four safety/compliance rules of equal depth, each mapped to an industry story, so the presenter
  can pick the thread that fits the audience.
- A scripted **live change**: a "regulator" adds a requirement mid-demo, EIS shows its impact, the
  change is implemented and the tablet tests are re-run.
- Later phases in Xaltriq: test plans, test cases, test cycles, releases, and an SBOM/dependency
  cybersecurity scan of the repository.

**Non-goals**
- No real payments, real customer accounts, real suppliers or live third-party data.
- No multi-language, no mobile-phone optimisation beyond "doesn't break".
- Not a production-grade shop (no inventory sync, emails, shipping labels).

**Anti-goals** (failure even if it technically works)
- A chain so big it can't be read on screen in a 10-minute walkthrough.
- Traceability that only *looks* linked: an ID in a test name that doesn't match a real requirement,
  or a requirement with no test.
- A demo that depends on internet services or timing that can fail live (real weather API, etc.).
- An app that looks like a toy or a template — it must feel like a credible product.

## 3. Constraints

- **Xaltriq data model** (observed read-only in an existing project):
  - Feature: identifier, title, description (Markdown, supports Mermaid diagrams), tags.
  - Requirement: belongs to one feature; identifier, summary, description, type, status.
  - Test plan → test case: title, objective, priority, testing scope, steps, one **main requirement**.
- **Writes**: the assistant can only *propose* changes; the user approves each in the Xaltriq app.
  The user creates the CocoaTrace project; until it is added to the assistant's access, content is
  delivered in a copy-paste format matching the fields above.
- **Order of entry** (user's decision): project → features → requirements; later test plans, test
  cases, test cycles, releases, cybersecurity scan.
- **Cybersecurity scan** = SBOM/dependency analysis of a repository prepared in Xaltriq's repository
  picker (no penetration test of a running site). The code must therefore live in a Git repository
  Xaltriq can reach, with a real dependency tree (lockfiles committed).
- Must run in a tablet browser over a public URL.

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Front end only (React + TS + Vite, data in the app, static hosting) | Fastest; but architecture is one box, little to trace; small SBOM |
| **B** | **Front end + small API + database** (React UI, Node/Express API, SQLite, simulated external services, one deployed service) | More to build/host; but real architecture boundaries to trace, rules enforced server-side (good tests), richer SBOM |
| C | Single HTML page shared as a link | Dropped: no repo to scan, no architecture to trace |

**Picked: B** (user's decision), because traceability across architecture boundaries and a meaningful
security scan are the point of the demo.

## 5. The product

### 5.1 Screens (tablet, landscape-first, touch-sized targets)

```
┌──────────────────────────────────────────────────────────────┐
│ CocoaTrace        [Allergen filter ▾]        🛒 2   ⚙ Presenter │
├──────────────────────────────────────────────────────────────┤
│ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐                  │
│ │ Bar    │ │ Bar    │ │ Bar    │ │ Bar    │   ← catalog grid   │
│ │ ⚠ nuts │ │ 72% GH │ │RECALLED│ │ 🌿 OK  │                  │
│ └────────┘ └────────┘ └────────┘ └────────┘                  │
└──────────────────────────────────────────────────────────────┘
```

1. **Catalog** — grid of bars; allergen filter; badges for allergens, recall, origin-verified.
2. **Product detail** — allergen panel (cannot be collapsed), **origin journey** (farm → co-op →
   factory → batch → shop) with deforestation-free status.
3. **Cart & checkout** — delivery address/region, **heat-safe shipping check** (block, or require
   insulated packaging), simulated payment (no real card data).
4. **Presenter panel** (behind a simple demo passcode) — set outside temperature per region,
   recall/un-recall a batch, toggle the "regulator rule" used in the live change, reset demo data,
   and switch on the **requirement-ID overlay** (5.4).

### 5.4 Requirement-ID overlay (presenter feature)

When switched on from the presenter panel, every element that fulfils a requirement shows a small ID
chip next to it on every screen: e.g. the recall badge shows `SYS-REC-01`, the heat banner
`SYS-HEAT-01` / `SW-HEAT-02`, the allergen acknowledgement `SW-ALG-03`. The presenter taps a chip on
the tablet, reads the ID, and opens the same ID in Xaltriq to show its parent requirements, tests and
results — traceability made visible on the product itself.

- Off by default; customers using the shop never see it.
- The ID-to-element mapping lives in one place in the UI code, so it stays consistent and is itself
  testable (a test checks every chip refers to an existing requirement ID).
- Optional (builder's call, depends on Xaltriq's URL format): tapping a chip opens the requirement in
  Xaltriq directly.
- Has its own requirements: `SYS-ARC-nn` (overlay shows the satisfied requirement per element) and
  matching `SW-ARC-nn`.

### 5.2 The four rules (equal depth)

| Rule | What the app does | Industry story |
|---|---|---|
| Allergen safety | Allergens always shown on card, detail and checkout; filter by allergen; checkout requires acknowledgement when cart contains a declared allergen | Safety-critical: medical, automotive |
| Heat-safe shipping | Forecast above threshold → insulated packaging surcharge; above a hard limit → shipping blocked for that region/date | Logistics, cold chain |
| Batch recall | Recalling a batch makes its bars unsellable immediately, removes them from carts, blocks checkout server-side | Pharma, manufacturing |
| Origin compliance | Every bar has a traceable origin journey and deforestation-free verification; unverified bars cannot be listed for sale | Regulated supply chains, ESG (EU deforestation rules) |

### 5.3 Live change (scripted)

A "regulator" requirement arrives: **"Products shall display cocoa origin share by country for
blended bars."** Flow: enter it in Xaltriq → show impact/dependency graph (touches Origin feature,
product detail component, API, tests) → implement (prepared change, behind the presenter toggle so it
is safe live) → re-run tablet tests → result traced back to the new requirement.

## 6. Traceability scheme

**ID conventions** (assistant's call; Xaltriq may auto-assign its own identifiers, so our ID is also
put at the start of each summary):

| Level | ID pattern | Lives in Xaltriq as |
|---|---|---|
| Stakeholder needs | `STK-nn` | Requirements (type e.g. Business/Stakeholder) under feature *Product vision* |
| System requirements | `SYS-<AREA>-nn` | Requirements under each capability feature |
| System architecture | `SA-<element>` | Mermaid diagram + text in feature *System architecture*; architecture requirements `SYS-ARC-nn` |
| Software requirements | `SW-<AREA>-nn` | Requirements under each capability feature; description starts with `Derived from: SYS-…` |
| Software architecture | `SWA-<component>` | Mermaid component diagram + text in feature *Software architecture* |
| Code | — | Comments `// Implements: SW-REC-02` at the enforcing function |
| Tests | — | Test names start with the ID: `[SW-REC-02] blocks checkout of recalled batch` |

Areas: `SHOP` (core shop), `ALG` (allergen), `HEAT` (shipping), `REC` (recall), `ORI` (origin),
`ARC` (architecture/non-functional: security, performance, tablet usability).

**Features in Xaltriq** (8): Product vision & stakeholder needs · Shop core · Allergen safety ·
Heat-safe shipping · Batch recall · Origin compliance · System architecture · Software architecture.

**Size targets**: ~8 stakeholder needs, ~20 system requirements, ~30 software requirements. Every
system requirement traces to ≥1 stakeholder need and ≥1 software requirement; every software
requirement gets ≥1 test.

Upward links (SW→SYS, SYS→STK) are written in each requirement's description ("Derived from: …")
so they are visible even if Xaltriq's graph does not hold explicit requirement-to-requirement links.

## 7. Architecture (approach B)

```
 Tablet browser
   │  HTTPS
   ▼
 ┌──────────────── one deployed service ─────────────────┐
 │  React + TypeScript UI (Vite build, served statically) │
 │  Express API (TypeScript)                              │
 │    ├─ Catalog service                                  │
 │    ├─ Rules engine: allergen · heat · recall · origin  │
 │    ├─ Order/checkout service (simulated payment)       │
 │    └─ Presenter/admin endpoints (passcode)             │
 │  SQLite (seeded demo data, resettable)                 │
 │  Simulated externals (in-process adapters):            │
 │    ├─ Weather forecast service (presenter-controlled)  │
 │    └─ Origin registry / deforestation check            │
 └───────────────────────────────────────────────────────┘
```

- Rules are enforced **server-side**; the UI only displays the outcome.
- External services are adapters behind interfaces with fixed/controllable demo data — no live
  internet dependency during a demo.
- Hosting: one service on Render or Fly (builder's call), public HTTPS URL for the tablet.
- Repository: Git (GitHub) with committed lockfiles so the SBOM scan is meaningful.

## 8. Testing and later phases

- **Unit/integration (software-requirement level)**: Vitest (+ Supertest for API), each test named
  with its `SW-…` ID.
- **System level**: Playwright with tablet device profiles (e.g. iPad landscape), each test named with
  its `SYS-…` ID; also runnable by hand on a physical tablet against the public URL.
- **In Xaltriq (later)**: one test plan per level (System, Software); test cases with main
  requirement set; test cycles per run; releases (e.g. *v1.0 demo baseline*, *v1.1 regulator change*).
- **Cybersecurity**: SBOM/dependency scan of the repository in Xaltriq; findings fed back as
  requirements/tasks if relevant (good demo story).

## 9. Delivery phases

1. **Xaltriq content**: project description, 8 features (with Mermaid diagrams), requirements
   (STK, SYS, SW). Delivered as proposals or copy-paste blocks.
2. **Build the app** following the software architecture, code annotated with IDs.
3. **Tests** + Xaltriq test plans, test cases, cycles, releases.
4. **Security scan** of the repository in Xaltriq.
5. **Demo script**: 10-minute walkthrough + per-industry variants + the live-change sequence.

## 10. Decisions and calls

**User's decisions**: traceability as the key message · mixed-industry audience · CocoaTrace concept
· Xaltriq as EIS · entry order project → features → requirements → tests/cycles/releases → scan ·
approach B · requirement-ID overlay as a presenter feature (5.4).

**Screens** follow the clickable mockup reviewed on 2026-12-10 (catalog, product detail with origin
journey, checkout with heat banner and allergen acknowledgement, presenter panel).

**Assistant's calls** (correct any): four rules at equal depth · ID scheme and "Derived from" text
links · 8 features · size targets · presenter panel with passcode · simulated externals · EUR
currency, English only · Vitest + Playwright · Render/Fly hosting · the live-change requirement text.

## 11. Left to the builder

Exact requirement wording, Xaltriq requirement type values available in the project, visual style,
seed data (bars, farms, batches), hosting provider, exact thresholds (e.g. heat limits).

## 12. Open questions

- Where the GitHub repository lives (needed for phase 2 and the Xaltriq scan).
- Whether the new CocoaTrace project can be added to the assistant's Xaltriq access (proposals) or
  content is entered manually.
