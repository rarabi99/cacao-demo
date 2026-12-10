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

## Requirements (5)

---

### SYS-ARC-01 Enforce all rules on the server

Summary: SYS-ARC-01 Enforce all rules on the server
Description:

Derived from: STK-03, STK-04, STK-06
The system shall enforce the allergen, heat, recall and origin rules on the server, so that an outdated or manipulated tablet screen cannot bypass them.
Acceptance criteria:
- Orders sent directly to the API that break any rule are refused.

Type: Non-functional
Status: Draft

---

### SYS-ARC-02 Simulate external services

Summary: SYS-ARC-02 Simulate external services
Description:

Derived from: STK-08
The system shall use simulated weather-forecast and origin-registry services inside the deployed service, so that it works without any internet connection to third parties.
Acceptance criteria:
- All features work with outbound internet access to third parties blocked.

Type: Non-functional
Status: Draft

---

### SYS-ARC-03 Protect the presenter panel with a passcode

Summary: SYS-ARC-03 Protect the presenter panel with a passcode
Description:

Derived from: STK-08
The system shall make presenter controls (forecast, recalls, regulator rule, reset, overlay) available only after entering the demo passcode.
Acceptance criteria:
- Presenter controls and their API endpoints refuse access without the passcode.

Type: Non-functional
Status: Draft

---

### SYS-ARC-04 Show requirement IDs on screen when switched on

Summary: SYS-ARC-04 Show requirement IDs on screen when switched on
Description:

Derived from: STK-08
When the presenter switches on the requirement-ID overlay, the system shall show next to each element the ID of the requirement it fulfils. The overlay shall be off by default.
Acceptance criteria:
- The overlay is off after loading the app.
- Switched on, the recall badge shows SYS-REC-03 and the shipping banner shows SYS-HEAT-03.

Type: Functional
Status: Draft

---

### SYS-ARC-05 Reset demo data to a known baseline

Summary: SYS-ARC-05 Reset demo data to a known baseline
Description:

Derived from: STK-08
The system shall let the presenter reset all demo data (products, batches, recalls, forecasts, carts, orders) to the same known baseline.
Acceptance criteria:
- After a reset, the catalog, recalls and forecast match the baseline.

Type: Functional
Status: Draft
