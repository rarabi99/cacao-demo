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

## Requirements (8)

---

### STK-01 Shoppers with allergies see allergens before buying

Summary: STK-01 Shoppers with allergies see allergens before buying
Description:

As a shopper with a food allergy, I need to see which allergens a chocolate bar contains, or may contain, before I buy it, so that I never receive a product that could harm me.

Type: Functional
Status: Draft

---

### STK-02 Shoppers can find bars that are safe for them

Summary: STK-02 Shoppers can find bars that are safe for them
Description:

As a shopper with dietary restrictions, I want to hide bars that contain the allergens I avoid, so that I only browse products that are safe for me.

Type: Functional
Status: Draft

---

### STK-03 Quality manager can stop an unsafe product immediately

Summary: STK-03 Quality manager can stop an unsafe product immediately
Description:

As a quality manager, when a production batch is found to be unsafe, I need to stop it from being sold or shipped immediately, everywhere, so that no customer receives it.

Type: Functional
Status: Draft

---

### STK-04 Chocolate is never delivered melted

Summary: STK-04 Chocolate is never delivered melted
Description:

As the shop owner, I must not ship chocolate into heat that would melt it, and as a shopper I want to know the delivery condition and any extra cost before I pay.

Type: Functional
Status: Draft

---

### STK-05 Shoppers can browse and buy easily on a tablet

Summary: STK-05 Shoppers can browse and buy easily on a tablet
Description:

As a shopper, I want to browse chocolate, add bars to my cart and check out comfortably on a tablet using touch, without creating an account.

Type: Functional
Status: Draft

---

### STK-06 Regulator gets proof of deforestation-free cocoa

Summary: STK-06 Regulator gets proof of deforestation-free cocoa
Description:

As a regulator, I need evidence that every product offered for sale is made from cocoa that was verified as not grown on deforested land, so that the shop complies with deforestation regulation.

Type: Functional
Status: Draft

---

### STK-07 Shoppers see where their cocoa came from

Summary: STK-07 Shoppers see where their cocoa came from
Description:

As a conscious shopper, I want to see the journey of my chocolate from the cocoa farm to my box, so that I can choose products I trust.

Type: Functional
Status: Draft

---

### STK-08 Presenter can show traceability and control demo conditions

Summary: STK-08 Presenter can show traceability and control demo conditions
Description:

As a presenter demonstrating CocoaTrace, I need to show which requirement each part of the app fulfils and to control conditions (weather, recalls, regulator rules, demo data) reliably and without internet dependencies, so that the demonstration is clear and repeatable.

Type: Functional
Status: Draft
