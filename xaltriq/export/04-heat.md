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

## Requirements (0)
