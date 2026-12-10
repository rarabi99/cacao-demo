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

## Requirements (7)

---

### SYS-ORI-01 List only verified deforestation-free bars

Summary: SYS-ORI-01 List only verified deforestation-free bars
Description:

Derived from: STK-06
The system shall list a bar for sale only if every origin batch it contains is verified deforestation-free by the origin registry.
Acceptance criteria:
- A bar with one unverified origin batch is not listed and cannot be ordered.
- A bar whose batches are all verified is listed.

Type: Functional
Status: Draft

---

### SYS-ORI-02 Show the origin journey from farm to box

Summary: SYS-ORI-02 Show the origin journey from farm to box
Description:

Derived from: STK-07
The system shall show on each product page the origin journey of the bar: farm or co-operative, fermentation site, factory, production batch and the shopper's box.
Acceptance criteria:
- All five journey steps are shown in order for every listed bar.

Type: Functional
Status: Draft

---

### SYS-ORI-03 Show the verification date

Summary: SYS-ORI-03 Show the verification date
Description:

Derived from: STK-06
The system shall show on each product page that the bar's origin is verified deforestation-free and the date of the verification.
Acceptance criteria:
- The product page shows "Deforestation-free, verified <date>".

Type: Functional
Status: Draft

---

### SW-ORI-01 OriginRule checks every origin batch

Summary: SW-ORI-01 OriginRule checks every origin batch
Description:

Derived from: SYS-ORI-01
OriginRule in SWA-RULES shall ask SWA-ORIGIN-ADAPTER for the verification of every origin batch of a product and return verified only if all batches are verified.
Acceptance criteria:
- Two batches, one unverified → not verified.

Type: Functional
Status: Draft

---

### SW-ORI-02 Catalog and orders exclude unverified products

Summary: SW-ORI-02 Catalog and orders exclude unverified products
Description:

Derived from: SYS-ORI-01
SWA-CATALOG-API shall omit products that OriginRule does not verify, and SWA-ORDER-SVC shall refuse them with reason ORIGIN_UNVERIFIED.
Acceptance criteria:
- Unverified product is absent from GET /api/products and refused in an order.

Type: Functional
Status: Draft

---

### SW-ORI-03 Origin journey component

Summary: SW-ORI-03 Origin journey component
Description:

Derived from: SYS-ORI-02
SWA-UI-PRODUCT shall render the journey steps farm or co-operative → fermentation site → factory → batch → "Your box" in that order from the product's origin data.
Acceptance criteria:
- All five steps appear in order for each product.

Type: Functional
Status: Draft

---

### SW-ORI-04 Verification date on product page

Summary: SW-ORI-04 Verification date on product page
Description:

Derived from: SYS-ORI-03
SWA-UI-PRODUCT shall show "Deforestation-free, verified <d MMM yyyy>" using the latest verification date returned by the origin adapter.
Acceptance criteria:
- Verification on 2026-11-02 shows "verified 2 Nov 2026".

Type: Functional
Status: Draft
