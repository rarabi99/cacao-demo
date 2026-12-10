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

## Requirements (0)
