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

## Requirements (0)
