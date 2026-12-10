# Software architecture

## Feature

Title: Software architecture
Tags: architecture, software
Description:

The software is a React + TypeScript web app (built with Vite), an Express + TypeScript API and a SQLite database. Rules are separate modules called by the API services. External services sit behind adapter interfaces with simulated implementations.

```mermaid
flowchart LR
    subgraph UI["Tablet web app (React + TypeScript)"]
        UC["SWA-UI-CATALOG"]
        UP["SWA-UI-PRODUCT"]
        UK["SWA-UI-CHECKOUT"]
        UPR["SWA-UI-PRESENTER"]
        OV["SWA-ID-OVERLAY"]
    end
    subgraph API["API (Express + TypeScript)"]
        CAT["SWA-CATALOG-API"]
        ORD["SWA-ORDER-SVC"]
        PRS["SWA-PRESENTER-API"]
    end
    subgraph RULES["SWA-RULES"]
        RA[AllergenRule]
        RH[HeatRule]
        RR[RecallRule]
        RO[OriginRule]
    end
    subgraph ADP["Adapters (simulated)"]
        WA["SWA-WEATHER-ADAPTER"]
        OA["SWA-ORIGIN-ADAPTER"]
    end
    DB[("SWA-DB: SQLite")]
    UC --> CAT
    UP --> CAT
    UK --> ORD
    UPR --> PRS
    CAT --> RR
    CAT --> RO
    ORD --> RA
    ORD --> RH
    ORD --> RR
    RH --> WA
    RO --> OA
    CAT --> DB
    ORD --> DB
    PRS --> DB
```

**Components.**
- **SWA-UI-CATALOG** — product grid, badges, allergen filter.
- **SWA-UI-PRODUCT** — allergen panel, origin journey, recall status.
- **SWA-UI-CHECKOUT** — cart lines, shipping condition banner, allergen acknowledgement, simulated payment.
- **SWA-UI-PRESENTER** — passcode, forecast, recalls, regulator rule, reset, overlay switch.
- **SWA-ID-OVERLAY** — one module mapping UI elements to requirement IDs; draws ID chips when switched on.
- **SWA-CATALOG-API** — lists sellable products with allergen, recall and origin data.
- **SWA-ORDER-SVC** — cart and order handling; runs all rules before accepting an order.
- **SWA-PRESENTER-API** — passcode-protected endpoints for demo controls.
- **SWA-RULES** — AllergenRule, HeatRule, RecallRule, OriginRule; pure functions, unit-tested.
- **SWA-WEATHER-ADAPTER / SWA-ORIGIN-ADAPTER** — interfaces with simulated implementations.
- **SWA-DB** — SQLite schema and seed data, resettable.

**Traceability in code.** The function that enforces a software requirement carries a comment `// Implements: SW-…`; every test name starts with the requirement ID it verifies.

## Requirements (7)

---

### SW-ARC-01 All rules run in the API

Summary: SW-ARC-01 All rules run in the API
Description:

Derived from: SYS-ARC-01
SWA-CATALOG-API and SWA-ORDER-SVC shall call AllergenRule, HeatRule, RecallRule and OriginRule before every response that lists products or accepts an order; the web app shall contain no rule logic.
Acceptance criteria:
- API tests that bypass the UI are refused for each rule violation.

Type: Non-functional
Status: Draft

---

### SW-ARC-02 Adapter interfaces with simulated implementations

Summary: SW-ARC-02 Adapter interfaces with simulated implementations
Description:

Derived from: SYS-ARC-02
SWA-WEATHER-ADAPTER and SWA-ORIGIN-ADAPTER shall be interfaces; the deployed service shall use simulated implementations backed by the database and shall make no outbound network calls.
Acceptance criteria:
- The test suite passes with outbound network access disabled.

Type: Non-functional
Status: Draft

---

### SW-ARC-03 Presenter endpoints require the passcode

Summary: SW-ARC-03 Presenter endpoints require the passcode
Description:

Derived from: SYS-ARC-03
SWA-PRESENTER-API shall refuse every request without a valid presenter token (status 401); the token is issued only for the configured demo passcode.
Acceptance criteria:
- Recall request without token → 401; with token → 200.
- Wrong passcode → no token.

Type: Non-functional
Status: Draft

---

### SW-ARC-04 Requirement-ID overlay from one ID map

Summary: SW-ARC-04 Requirement-ID overlay from one ID map
Description:

Derived from: SYS-ARC-04
SWA-ID-OVERLAY shall keep the mapping of UI elements to requirement IDs in one module and, when switched on, render an ID chip beside each mapped element. The overlay state shall default to off.
Acceptance criteria:
- On load no chips are rendered; after switching on, chips appear on every mapped element.

Type: Functional
Status: Draft

---

### SW-ARC-05 Overlay IDs exist in the requirement set

Summary: SW-ARC-05 Overlay IDs exist in the requirement set
Description:

Derived from: SYS-ARC-04
The build shall check that every ID in the overlay map exists in the CocoaTrace requirement source, and shall fail otherwise.
Acceptance criteria:
- An unknown ID in the map fails the test suite, naming the ID.

Type: Non-functional
Status: Draft

---

### SW-ARC-06 Presenter controls for forecast and recalls

Summary: SW-ARC-06 Presenter controls for forecast and recalls
Description:

Derived from: SYS-ARC-02, SYS-ARC-03
SWA-UI-PRESENTER shall let an authorised presenter set the forecast temperature (10–40 °C) per destination and recall or un-recall any batch, via SWA-PRESENTER-API.
Acceptance criteria:
- Setting 35 °C makes the next shipping quote blocked.
- Recalling a batch makes its product show as recalled.

Type: Functional
Status: Draft

---

### SW-ARC-07 Reset endpoint restores the seed data

Summary: SW-ARC-07 Reset endpoint restores the seed data
Description:

Derived from: SYS-ARC-05
SWA-PRESENTER-API shall provide POST /api/presenter/reset that restores SWA-DB to the seed baseline (products, batches, recall B-2207, forecast 34 °C for Seville, empty carts and orders).
Acceptance criteria:
- After reset, GET /api/products equals the seed snapshot.

Type: Functional
Status: Draft
