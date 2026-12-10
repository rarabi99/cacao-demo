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

## Requirements (0)
