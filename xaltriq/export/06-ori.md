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

## Requirements (0)
