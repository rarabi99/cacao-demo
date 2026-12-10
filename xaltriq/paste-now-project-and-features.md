# CocoaTrace — paste into Xaltriq: project and 8 features

Enter in this order. Each block lists the Xaltriq field name followed by what to paste. Diagrams go into the feature Description as-is (including the ```mermaid fences).


<!-- source: 00-project.md -->

# Project

Title: CocoaTrace
Description:

CocoaTrace is an online chocolate shop used on a tablet. Shoppers browse bars, see exactly where the cocoa came from, and buy. Behind the scenes the shop follows four simple rules that keep people safe and the business compliant:

1. **Allergens** — the shop always shows whether a bar contains milk, nuts or soy, and asks the shopper to confirm before paying.
2. **Heat** — the shop will not ship chocolate when it is too hot at the destination and the bar would melt.
3. **Recalls** — when a batch is found to be faulty, it is taken off sale immediately.
4. **Origin** — every bar shows the farm its cocoa came from and proof that no forest was cut down to grow it.

**Why this project exists.** CocoaTrace is a demonstration product for EIS. It is built through the full development life cycle — stakeholder needs, system requirements, system architecture, software requirements, software architecture, code and tests — with every step linked to the one above it. Any button on the tablet can be traced back to the requirement it fulfils and forward to the test that proves it.

*CocoaTrace traces chocolate from farm to box. EIS traces CocoaTrace from idea to tested code.*

**Why it matters to every industry.** Each rule mirrors a problem regulated industries face: allergen warnings ↔ safety warnings (medical devices, automotive); heat-safe shipping ↔ cold-chain control (logistics, pharma distribution); batch recall ↔ product recall (pharma, manufacturing); origin proof ↔ supply-chain compliance (ESG, EU deforestation regulation).

**Scope.** Tablet web app (React), API (Node/Express), SQLite database, simulated weather and origin-registry services. Payments, accounts and suppliers are simulated; no real personal or card data is processed. Currency EUR, language English.


<!-- source: 01-vision.md -->

# Product vision and stakeholder needs

## Feature

Title: Product vision and stakeholder needs
Tags: vision, stakeholders
Description:

CocoaTrace is a tablet-first chocolate shop where every bar is traceable from farm to box. This feature holds the product vision and the stakeholder needs (STK) that every system requirement traces back to.

```mermaid
flowchart LR
    SH[Shopper] --> APP[CocoaTrace tablet shop]
    QM[Quality manager] --> APP
    OW[Shop owner] --> APP
    RG[Regulator] --> APP
    PR[Presenter] --> APP
    APP --> R1[Allergen safety]
    APP --> R2[Heat-safe shipping]
    APP --> R3[Batch recall]
    APP --> R4[Origin compliance]
```

**Stakeholders.**
- **Shopper** — wants to find, understand and buy chocolate easily, and to be safe if they have allergies.
- **Quality manager** — must be able to stop an unsafe product from reaching customers immediately.
- **Shop owner** — must not deliver melted chocolate and wants delivery conditions to be clear up front.
- **Regulator** — needs proof that the cocoa was not grown on deforested land.
- **Presenter** — needs to show which requirement each part of the app fulfils and to control demo conditions.

**The four rules and their industry stories.**
| Rule | What the app does | Industry story |
|---|---|---|
| Allergen safety | Always shows allergens; filter; acknowledgement at checkout | Safety warnings — medical devices, automotive |
| Heat-safe shipping | Insulated packaging above 25 °C, shipping blocked above 32 °C | Cold chain — logistics, pharma distribution |
| Batch recall | A recalled batch becomes unsellable within 5 seconds | Product recall — pharma, manufacturing |
| Origin compliance | Only deforestation-free verified bars are listed; origin journey shown | Supply-chain compliance — ESG, EU deforestation regulation |

**Out of scope.** Real payments, real customer accounts, real suppliers, live third-party data, multiple languages.

Requirements: coming in the next step.


<!-- source: 02-shop.md -->

# Shop core

## Feature

Title: Shop core
Tags: catalog, cart, checkout, tablet
Description:

The shopper browses a catalog of chocolate bars on a tablet, opens a product, adds bars to the cart and checks out. Payment is simulated; no card data is entered or stored. Before an order is accepted, the API runs all four rules (allergen, heat, recall, origin) on the server, so the tablet only displays the outcome. The interface is designed for touch, in landscape and portrait.

```mermaid
flowchart LR
    A[Catalog] --> B[Product detail]
    B --> C[Cart]
    C --> D[Checkout]
    D --> E{All rules pass?}
    E -- Yes --> F[Simulated payment]
    F --> G[Order confirmed]
    E -- No --> H[Show reason and how to fix]
    H --> C
```

**Behavioural intent.** Every screen shows rule outcomes (allergen badges, recall status, origin verification, shipping condition) before the shopper commits. Nothing that a rule forbids can be bought, even if the tablet screen is out of date.

Requirements: coming in the next step.


<!-- source: 03-alg.md -->

# Allergen safety

## Feature

Title: Allergen safety
Tags: safety, allergen, medical, automotive
Description:

Declared allergens (for example milk, nuts, soy) are shown on the product card, the product page and every checkout line, and can never be hidden or collapsed. Shoppers can filter out bars that contain, or may contain, chosen allergens. If an order contains a declared allergen, checkout requires an explicit acknowledgement before payment.

```mermaid
flowchart TD
    P[Product data with declared allergens] --> C1[Card: allergen badges]
    P --> C2[Product page: allergen panel, cannot collapse]
    P --> C3[Checkout lines: allergen badges]
    F[Shopper allergen filter] --> L{Contains or may contain chosen allergen?}
    L -- Yes --> X[Hidden from list]
    L -- No --> S[Shown in list]
    C3 --> A{Order contains declared allergen?}
    A -- Yes --> K[Acknowledgement required before payment]
    A -- No --> PAY[Payment allowed]
    K --> PAY
```

**Industry story.** The same pattern as a safety warning that must always be visible and acknowledged — medical devices, automotive driver warnings.

Requirements: coming in the next step.


<!-- source: 04-heat.md -->

# Heat-safe shipping

## Feature

Title: Heat-safe shipping
Tags: logistics, cold-chain, temperature
Description:

Chocolate melts. Before payment, the API asks the weather service for the forecast at the delivery destination on the delivery date and decides the shipping condition. The condition and any surcharge are shown to the shopper before they pay. In the demo, the presenter sets the forecast from the presenter panel.

```mermaid
flowchart TD
    A[Delivery address and date] --> B[Weather service forecast]
    B --> C{Forecast temperature}
    C -- "above 32 °C" --> D[Shipping blocked: offer another date or store pickup]
    C -- "above 25 °C up to 32 °C" --> E["Insulated packaging, surcharge €3.50"]
    C -- "25 °C or below" --> F[Standard shipping]
    D --> G[Condition shown before payment]
    E --> G
    F --> G
```

**Industry story.** Cold-chain control — logistics and pharma distribution, where goods outside their temperature range must not be shipped.

Requirements: coming in the next step.


<!-- source: 05-rec.md -->

# Batch recall

## Feature

Title: Batch recall
Tags: recall, quality, pharma, manufacturing
Description:

Every bar belongs to a production batch. When the quality manager recalls a batch, its bars become unsellable within 5 seconds: the catalog and product page show them as recalled, they are removed from carts with a notice, and the order API rejects any order that still contains them.

```mermaid
sequenceDiagram
    participant QM as Quality manager
    participant API as CocoaTrace API
    participant DB as Database
    participant T as Shopper tablet
    QM->>API: Recall batch B-2207
    API->>DB: Set batch status = recalled
    T->>API: Load catalog / cart
    API-->>T: Bar shown as recalled, removed from cart with notice
    T->>API: Place order containing B-2207
    API-->>T: Rejected: batch recalled
```

**Industry story.** Product recall — pharma and manufacturing, where an affected lot must be stopped everywhere at once.

Requirements: coming in the next step.


<!-- source: 06-ori.md -->

# Origin compliance

## Feature

Title: Origin compliance
Tags: origin, esg, supply-chain, eudr
Description:

Every bar has an origin journey from farm to box. Each origin batch is checked with the origin registry for deforestation-free verification. Only bars whose batches are all verified are listed for sale. The product page shows the journey and the verification date.

```mermaid
flowchart LR
    F[Cocoa farm / co-op] --> FE[Fermentation and drying]
    FE --> FA[Chocolate factory]
    FA --> B[Production batch]
    B --> BOX[Shopper's box]
    B --> V{All origin batches verified deforestation-free?}
    V -- Yes --> L[Listed for sale, journey and verification date shown]
    V -- No --> N[Not listed]
```

**Industry story.** Supply-chain compliance — ESG reporting and the EU deforestation regulation, where a company must prove where its raw materials come from.

Requirements: coming in the next step.


<!-- source: 07-sysarch.md -->

# System architecture

## Feature

Title: System architecture
Tags: architecture, system
Description:

CocoaTrace runs as one deployed service reached from a tablet browser over HTTPS. All rules are enforced on the server; the tablet only displays outcomes. External services (weather forecast, origin registry) are simulated inside the service so the demo never depends on the internet.

```mermaid
flowchart TD
    SA_TABLET["SA-TABLET: Tablet browser"] -->|HTTPS| SA_UI
    subgraph SVC["One deployed service"]
        SA_UI["SA-UI: Tablet web app"] --> SA_API["SA-API: CocoaTrace API"]
        SA_API --> SA_RULES["SA-RULES: Rules engine"]
        SA_API --> SA_DB[("SA-DB: Database")]
        SA_RULES --> SA_WEATHER["SA-WEATHER: Weather service (simulated)"]
        SA_RULES --> SA_ORIGIN["SA-ORIGIN: Origin registry (simulated)"]
    end
```

**Elements.**
- **SA-TABLET** — any modern tablet browser; landscape and portrait.
- **SA-UI** — screens: catalog, product, cart and checkout, presenter panel; requirement-ID overlay.
- **SA-API** — the only entry point for data and orders; runs every rule before answering.
- **SA-RULES** — allergen, heat, recall and origin rules.
- **SA-DB** — products, batches, origins, carts, orders; resettable demo data.
- **SA-WEATHER** — forecast per destination and date; set by the presenter in the demo.
- **SA-ORIGIN** — deforestation-free verification per origin batch.

**Presenter features.** A presenter panel behind a demo passcode sets the forecast, recalls batches, switches on the regulator rule, resets the demo data, and turns on the requirement-ID overlay that shows on every screen which requirement each element fulfils.

Requirements: coming in the next step.


<!-- source: 08-swarch.md -->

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

Requirements: coming in the next step.
