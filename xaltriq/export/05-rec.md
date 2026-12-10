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

## Requirements (7)

---

### SYS-REC-01 Stop sale of a recalled batch within 5 seconds

Summary: SYS-REC-01 Stop sale of a recalled batch within 5 seconds
Description:

Derived from: STK-03
When a production batch is recalled, the system shall make every bar from that batch unsellable within 5 seconds, and shall refuse any order containing it.
Acceptance criteria:
- Within 5 seconds of the recall, an order containing the batch is refused.
- The refusal names the recalled batch.

Type: Functional
Status: Draft

---

### SYS-REC-02 Remove recalled items from carts

Summary: SYS-REC-02 Remove recalled items from carts
Description:

Derived from: STK-03
The system shall remove bars from a recalled batch from any cart and shall tell the shopper which item was removed and why.
Acceptance criteria:
- A cart containing the recalled bar shows it as removed with a recall notice.
- The cart total excludes the removed item.

Type: Functional
Status: Draft

---

### SYS-REC-03 Show recall status on the product

Summary: SYS-REC-03 Show recall status on the product
Description:

Derived from: STK-03
The system shall show a recalled bar as "Recalled" with its batch number on the catalog card and product page, without an add-to-cart option.
Acceptance criteria:
- The recalled bar shows "Recalled" and the batch number.
- No add-to-cart control is offered for it.

Type: Functional
Status: Draft

---

### SW-REC-01 Product data exposes recall status

Summary: SW-REC-01 Product data exposes recall status
Description:

Derived from: SYS-REC-03
SWA-CATALOG-API shall include recalled: true/false and the batch number for every product; SWA-UI-CATALOG and SWA-UI-PRODUCT shall show "Recalled · <batch>" and hide add-to-cart when recalled.
Acceptance criteria:
- Recalled product shows the badge and no add-to-cart button.

Type: Functional
Status: Draft

---

### SW-REC-02 Order API refuses recalled batches

Summary: SW-REC-02 Order API refuses recalled batches
Description:

Derived from: SYS-REC-01
RecallRule in SWA-RULES shall refuse an order containing any item from a recalled batch with reason RECALLED_BATCH and the batch number.
Acceptance criteria:
- Order with an item from batch B-2207 after its recall → refused, reason RECALLED_BATCH, batch B-2207.

Type: Functional
Status: Draft

---

### SW-REC-03 Cart drops recalled items with a notice

Summary: SW-REC-03 Cart drops recalled items with a notice
Description:

Derived from: SYS-REC-02
SWA-ORDER-SVC shall return recalled cart items as removed with a notice and exclude them from the total; SWA-UI-CHECKOUT shall show the notice on the line.
Acceptance criteria:
- Cart [B-2244 €6.90, B-2250 €6.20], B-2250 recalled → total 690 cents and one notice.

Type: Functional
Status: Draft

---

### SW-REC-04 Recall effective on the next request

Summary: SW-REC-04 Recall effective on the next request
Description:

Derived from: SYS-REC-01
The API shall read recall status from the database on every catalog, cart and order request, without caching, and the tablet shall refresh catalog and cart at least every 3 seconds while visible.
Acceptance criteria:
- An order placed immediately after the recall call is refused.
- The tablet shows the recall within 5 seconds without manual reload.

Type: Non-functional
Status: Draft
