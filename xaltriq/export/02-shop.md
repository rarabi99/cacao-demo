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

## Requirements (0)
