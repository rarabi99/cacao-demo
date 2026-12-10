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

## Requirements (0)
