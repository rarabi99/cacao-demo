# CocoaTrace Phase 1 — Xaltriq Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce the complete, trace-checked CocoaTrace project content for Xaltriq — project description, 8 features (with Mermaid architecture diagrams) and all stakeholder, system and software requirements — in a form the user can paste (or later propose) into Xaltriq.

**Architecture:** One YAML source of truth (`xaltriq/source/*.yaml`) holds features and requirements with their upward links. A small Node tool checks traceability rules and exports paste-ready Markdown (one file per feature, fields in Xaltriq's order) plus a CSV for bulk import. The same source later feeds the app's ID overlay and test names.

**Tech Stack:** Node 20+ (ES modules), `yaml` npm package, `node:test` for tool tests.

**Spec:** `docs/specs/2026-12-10-cocoatrace-demo-design.md`

## Global Constraints

- Language English; currency EUR.
- ID patterns: `STK-nn`, `SYS-<AREA>-nn`, `SW-<AREA>-nn`; AREA ∈ `SHOP, ALG, HEAT, REC, ORI, ARC`; nn two digits.
- Architecture element IDs: `SA-<NAME>` (system), `SWA-<NAME>` (software), uppercase.
- Every requirement summary starts with its ID: `SYS-REC-01 Block sale of recalled batches`.
- Every SYS/SW description starts with `Derived from: <ID>[, <ID>]` on its own line.
- Requirement status `Draft`; type `Functional` or `Non-functional` (STK: see Task 3 step 1).
- Pinned values: insulated packaging above **25 °C**, shipping blocked above **32 °C**, insulated surcharge **€3.50**, recall effective within **5 seconds**, overlay off by default, presenter panel behind a demo passcode.
- Size targets: ~8 STK, ~20 SYS, ~30 SW. Rules: every STK covered by ≥1 SYS; every SYS derives from ≥1 STK and is covered by ≥1 SW; every SW derives from ≥1 SYS.
- Live-change requirements (`SYS-ORI-04`, `SW-ORI-05`) are kept in a separate file and **not** part of the v1.0 export.
- Language in requirement text: "The system shall …" (SYS), "The <component> shall …" (SW); one testable behaviour per requirement.

## Review Focus

1. A `Derived from` pointing at a misspelt or non-existent ID — trace check must fail, naming both IDs.
2. Duplicate ID across files (e.g. same SW ID in two features) — trace check must fail.
3. Live-change IDs leaking into the v1.0 export — export must exclude `live-change.yaml` unless `--include-live` is passed.
4. Description text containing commas, quotes or line breaks breaking the CSV — export must quote per RFC 4180.
5. A requirement assigned to a feature key that doesn't exist — trace check must fail.

---

## File structure

```
xaltriq/
  source/
    project.yaml          project title + description
    features.yaml         8 features: key, title, description (Markdown + Mermaid), tags
    stk.yaml              STK requirements
    sys.yaml              SYS requirements
    sw.yaml               SW requirements
    live-change.yaml      SYS-ORI-04, SW-ORI-05 (held back for demo)
  export/                 generated — do not edit
    00-project.md
    01-…08-<feature>.md   paste-ready, one per feature with its requirements
    requirements.csv
    trace-matrix.md       STK → SYS → SW table
  README.md               entry order for the user
tools/
  package.json
  lib/load.mjs            loadSource(dir, {includeLive}) → {project, features, reqs}
  lib/check.mjs           checkTrace(model) → string[] (errors)
  lib/export.mjs          toFeatureMarkdown, toCsv, toMatrix
  cli.mjs                 `node cli.mjs check|export [--include-live]`
  test/check.test.mjs
  test/export.test.mjs
```

Requirement record shape (YAML): `{ id, feature, summary, description, type, derivedFrom: [ids] }` (`derivedFrom` empty for STK).

---

### Task 1: Trace-check tool

**Files:** Create `tools/package.json`, `tools/lib/load.mjs`, `tools/lib/check.mjs`, `tools/cli.mjs`, `tools/test/check.test.mjs`

**Interfaces:**
- Produces: `loadSource(dir: string, opts?: {includeLive?: boolean}) => {project, features: Feature[], reqs: Req[]}`; `checkTrace(model) => string[]` (empty = OK); CLI `node tools/cli.mjs check` exits 1 and prints errors when any.

- [ ] **Step 1: Init** — `tools/package.json` with `"type":"module"`, dependency `yaml`, script `"test": "node --test test/"`; run `npm install` in `tools/`.
- [ ] **Step 2: Write failing tests** in `tools/test/check.test.mjs` using in-memory models:
  - `valid model returns no errors` — 1 feature, STK-01, SYS-SHOP-01 (derivedFrom STK-01), SW-SHOP-01 (derivedFrom SYS-SHOP-01) → `[]`.
  - `bad id pattern` — `SYS-FOO-1` → error includes `SYS-FOO-1`.
  - `duplicate id` — two `SW-SHOP-01` → error includes `duplicate SW-SHOP-01`.
  - `unknown parent` — SW derivedFrom `SYS-SHOP-99` → error includes both `SW-SHOP-01` and `SYS-SHOP-99`.
  - `wrong level parent` — SYS derivedFrom another SYS → error.
  - `uncovered STK` / `uncovered SYS` — error names the uncovered ID.
  - `summary must start with id` and `description must start with Derived from` (SYS/SW only).
  - `unknown feature key` — error names the key.
- [ ] **Step 3: Run** `cd tools && npm test` — Expected: FAIL (module not found).
- [ ] **Step 4: Implement** `checkTrace` (pure function over the model) and `loadSource` (reads the YAML files; skips `live-change.yaml` unless `includeLive`).
- [ ] **Step 5: Run** `npm test` — Expected: all PASS.
- [ ] **Step 6: Commit** (if repo exists) `feat(tools): traceability checker`.

### Task 2: Export tool

**Files:** Create `tools/lib/export.mjs`, `tools/test/export.test.mjs`; modify `tools/cli.mjs` (add `export`)

**Interfaces:**
- Consumes: `loadSource`, `checkTrace` (Task 1).
- Produces: `toFeatureMarkdown(feature, reqs) => string`; `toCsv(reqs, features) => string` with header `Feature,Identifier,Summary,Description,Type,Status`; `toMatrix(reqs) => string`; CLI `export` refuses to export when `checkTrace` returns errors.

- [ ] **Step 1: Write failing tests:**
  - `feature markdown lists fields in Xaltriq order` — output contains, in order, `## Feature`, `Title:`, `Description:`, `## Requirements`, and for each req `Summary:`, `Description:`, `Type:`, `Status: Draft`.
  - `csv quotes commas, quotes and newlines` — description `He said "hi",\nbye` → field `"He said ""hi"",\nbye"`.
  - `matrix row per SYS` — row `| STK-01 | SYS-SHOP-01 | SW-SHOP-01 |`.
  - `live-change excluded by default` — fixture dir with `live-change.yaml` → `SYS-ORI-04` absent; present with `includeLive`.
- [ ] **Step 2: Run** `npm test` — Expected: new tests FAIL.
- [ ] **Step 3: Implement** the three functions; CLI writes `xaltriq/export/` (files numbered `01`–`08` in features.yaml order).
- [ ] **Step 4: Run** `npm test` — Expected: all PASS.
- [ ] **Step 5: Commit** `feat(tools): paste-ready export`.

### Task 3: Project, product vision feature, stakeholder needs

**Files:** Create `xaltriq/source/project.yaml`, `features.yaml` (all 8 feature stubs with keys/titles), `stk.yaml`

- [ ] **Step 1: Check type values** — read requirement types in existing Xaltriq projects (read-only `search` + `get_requirement_details`); if a stakeholder/business type exists use it for STK, else `Functional`. Note the result in `README.md`.
- [ ] **Step 2: Write** `project.yaml`: title `CocoaTrace`, description = 4–6 sentence plain-language pitch (from the design's "simple words" summary) + the one-liner *"CocoaTrace traces chocolate from farm to box. EIS traces CocoaTrace from idea to tested code."*
- [ ] **Step 3: Write** `features.yaml` keys and titles: `vision` Product vision and stakeholder needs · `shop` Shop core · `alg` Allergen safety · `heat` Heat-safe shipping · `rec` Batch recall · `ori` Origin compliance · `sysarch` System architecture · `swarch` Software architecture. `vision` description: purpose, users (shopper, quality manager, shop owner, regulator, presenter), the four rules with industry stories, scope/non-goals.
- [ ] **Step 4: Write** `stk.yaml` (feature `vision`):
  STK-01 shopper with allergies sees allergens before buying · STK-02 shopper finds bars safe for them · STK-03 quality manager stops unsafe product immediately · STK-04 owner never ships melted chocolate and shopper knows delivery conditions/costs up front · STK-05 shopper browses and buys easily on a tablet · STK-06 regulator gets proof cocoa is deforestation-free · STK-07 shopper sees where the cocoa came from · STK-08 presenter can show which requirement each element fulfils and control demo conditions.
- [ ] **Step 5: Run** `node tools/cli.mjs check` — Expected: only "uncovered STK-xx" errors (no SYS yet).

### Task 4: System architecture feature + SYS-ARC requirements

**Files:** Modify `features.yaml` (`sysarch` description); create `sys.yaml` (ARC section)

- [ ] **Step 1: Write** `sysarch` description: Mermaid `flowchart` matching design §7 with nodes `SA-TABLET`, `SA-UI`, `SA-API`, `SA-RULES`, `SA-DB`, `SA-WEATHER`, `SA-ORIGIN`; one line per element on its responsibility; note that rules are enforced server-side and externals are simulated.
- [ ] **Step 2: Write** SYS-ARC requirements:
  SYS-ARC-01 rules enforced server-side, UI only displays outcome (STK-03, STK-04, STK-06) · SYS-ARC-02 externals (weather, origin registry) simulated, no live internet dependency (STK-08) · SYS-ARC-03 presenter panel behind a demo passcode (STK-08) · SYS-ARC-04 requirement-ID overlay, off by default, shows the satisfied requirement per element (STK-08) · SYS-ARC-05 demo data resettable to a known baseline (STK-08).
- [ ] **Step 3: Run** `check` — Expected: "uncovered SYS-ARC-xx" errors only (no SW yet).

### Task 5: Capability features + their SYS requirements

**Files:** Modify `features.yaml` (`shop`, `alg`, `heat`, `rec`, `ori` descriptions, each with a short Mermaid flow of the rule); modify `sys.yaml`

- [ ] **Step 1: Write** each feature description: behaviour in 3–5 sentences, rule flow as Mermaid, industry story line.
- [ ] **Step 2: Write** SYS requirements (parents in brackets):
  - SHOP: 01 catalog of bars with price and badges [STK-05] · 02 cart add/remove [STK-05] · 03 checkout with simulated payment, no real card data [STK-05] · 04 usable on tablet landscape and portrait, touch targets ≥ 44 px [STK-05]
  - ALG: 01 declared allergens shown on card, detail and checkout [STK-01] · 02 filter out bars containing or possibly containing chosen allergens [STK-02] · 03 checkout requires acknowledgement when order contains a declared allergen [STK-01]
  - HEAT: 01 forecast > 25 °C at destination → insulated packaging, €3.50 surcharge [STK-04] · 02 forecast > 32 °C → shipping blocked with alternatives (other date, pickup) [STK-04] · 03 shipping condition shown before payment [STK-04]
  - REC: 01 recalled batch unsellable within 5 s [STK-03] · 02 recalled items removed from carts with notice [STK-03] · 03 recall status visible on product [STK-03]
  - ORI: 01 only bars with all batches verified deforestation-free are listed [STK-06] · 02 origin journey farm → batch → box on product page [STK-07] · 03 verification date shown [STK-06]
- [ ] **Step 3: Run** `check` — Expected: only "uncovered SYS-…" errors.

### Task 6: Software architecture feature + SW requirements

**Files:** Modify `features.yaml` (`swarch`); create `sw.yaml`

- [ ] **Step 1: Write** `swarch` description: Mermaid component diagram with `SWA-CATALOG-API`, `SWA-ORDER-SVC`, `SWA-RULES` (`AllergenRule`, `HeatRule`, `RecallRule`, `OriginRule`), `SWA-WEATHER-ADAPTER`, `SWA-ORIGIN-ADAPTER`, `SWA-DB`, `SWA-UI-CATALOG`, `SWA-UI-PRODUCT`, `SWA-UI-CHECKOUT`, `SWA-UI-PRESENTER`, `SWA-ID-OVERLAY`; one line each; tech: React+TS+Vite, Express+TS, SQLite.
- [ ] **Step 2: Write** SW requirements (feature = its capability; `SW-ARC-*` go under `swarch`, as `SYS-ARC-*` go under `sysarch`; parents in brackets), each naming its component:
  - SHOP: 01 catalog API lists sellable products [SYS-SHOP-01] · 02 catalog UI grid with badges [SYS-SHOP-01] · 03 cart state API [SYS-SHOP-02] · 04 order API, simulated payment [SYS-SHOP-03] · 05 responsive layout + 44 px targets [SYS-SHOP-04]
  - ALG: 01 allergen filter UI + query param [SYS-ALG-02] · 02 non-collapsible allergen panel [SYS-ALG-01] · 03 order API rejects without acknowledgement when allergens present [SYS-ALG-03] · 04 allergen badges on card and checkout lines [SYS-ALG-01]
  - HEAT: 01 HeatRule classifies ok / insulated / blocked at 25/32 °C [SYS-HEAT-01, SYS-HEAT-02] · 02 shipping quote API returns Blocked > 32 °C [SYS-HEAT-02] · 03 quote adds €3.50 when insulated [SYS-HEAT-01] · 04 checkout banner shows condition before pay [SYS-HEAT-03]
  - REC: 01 product API exposes recall status [SYS-REC-03] · 02 order API rejects recalled batch [SYS-REC-01] · 03 cart drops recalled items with notice [SYS-REC-02] · 04 recall takes effect on next request (no caching) [SYS-REC-01]
  - ORI: 01 OriginRule via origin adapter [SYS-ORI-01] · 02 catalog API excludes unverified [SYS-ORI-01] · 03 origin journey component [SYS-ORI-02] · 04 verification date display [SYS-ORI-03]
  - ARC: 01 all rules executed in API before responses [SYS-ARC-01] · 02 adapter interfaces with simulated impls [SYS-ARC-02] · 03 presenter endpoints require passcode [SYS-ARC-03] · 04 overlay ID map in one module, chips per element [SYS-ARC-04] · 05 every overlay ID exists in source (test hook) [SYS-ARC-04] · 06 presenter temperature/recall controls [SYS-ARC-02, SYS-ARC-03] · 07 reset endpoint restores seed [SYS-ARC-05]
- [ ] **Step 3: Run** `node tools/cli.mjs check` — Expected: exit 0, no errors.

### Task 7: Live-change pack, export, hand-off

**Files:** Create `xaltriq/source/live-change.yaml`, `xaltriq/README.md`; generate `xaltriq/export/*`

- [ ] **Step 1: Write** `live-change.yaml`: SYS-ORI-04 "Products shall display cocoa origin share by country for blended bars" [STK-07] and SW-ORI-05 product page origin-share bar for blends [SYS-ORI-04].
- [ ] **Step 2: Run** `node tools/cli.mjs check --include-live` — Expected: exit 0.
- [ ] **Step 3: Run** `node tools/cli.mjs export` — Expected: `xaltriq/export/` holds `00-project.md`, `01`–`08` feature files, `requirements.csv`, `trace-matrix.md`; no `SYS-ORI-04` in any of them.
- [ ] **Step 4: Write** `README.md`: entry order (project → features 01–08 → requirements per feature), the type decision from Task 3, how to re-run export, and that live-change items are entered only during the demo.
- [ ] **Step 5: Verify counts** — STK 8, SYS 21, SW 28 (from `trace-matrix.md`).
