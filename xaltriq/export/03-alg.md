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

## Requirements (7)

---

### SYS-ALG-01 Always show declared allergens

Summary: SYS-ALG-01 Always show declared allergens
Description:

Derived from: STK-01
The system shall show the declared allergens ("contains") and precautionary allergens ("may contain") of a bar on the catalog card, on the product page and on every checkout line, and shall not allow them to be hidden.
Acceptance criteria:
- Allergens appear on all three places for every bar that declares any.
- There is no control that collapses or hides the allergen information.

Type: Functional
Status: Draft

---

### SYS-ALG-02 Filter out bars by allergen

Summary: SYS-ALG-02 Filter out bars by allergen
Description:

Derived from: STK-02
The system shall let the shopper select one or more allergens and shall then hide every bar that contains or may contain any selected allergen.
Acceptance criteria:
- Selecting "milk" hides bars that contain or may contain milk.
- Clearing the filter shows all sellable bars again.
- When no bar matches, the shopper is told so and how to clear the filter.

Type: Functional
Status: Draft

---

### SYS-ALG-03 Require allergen acknowledgement at checkout

Summary: SYS-ALG-03 Require allergen acknowledgement at checkout
Description:

Derived from: STK-01
When an order contains at least one bar with declared allergens, the system shall require the shopper to acknowledge the listed allergens before payment, and shall refuse the order without that acknowledgement.
Acceptance criteria:
- The acknowledgement names every declared allergen in the order.
- An order without acknowledgement is refused, even if sent directly to the API.

Type: Functional
Status: Draft

---

### SW-ALG-01 Allergen filter in catalog API and screen

Summary: SW-ALG-01 Allergen filter in catalog API and screen
Description:

Derived from: SYS-ALG-02
SWA-CATALOG-API shall accept an "exclude" list of allergens and omit products whose contains or mayContain lists include any of them; SWA-UI-CATALOG shall offer toggle chips for milk, nuts and soy that set this list.
Acceptance criteria:
- exclude=milk omits a product with mayContain [milk].
- With no match, the screen shows how to clear the filter.

Type: Functional
Status: Draft

---

### SW-ALG-02 Non-collapsible allergen panel on product page

Summary: SW-ALG-02 Non-collapsible allergen panel on product page
Description:

Derived from: SYS-ALG-01
SWA-UI-PRODUCT shall render an allergen panel listing "Contains" and "May contain" allergens as static content with no collapse, close or hide control.
Acceptance criteria:
- The panel is visible on load and has no interactive control.

Type: Functional
Status: Draft

---

### SW-ALG-03 Order API requires allergen acknowledgement

Summary: SW-ALG-03 Order API requires allergen acknowledgement
Description:

Derived from: SYS-ALG-03
AllergenRule in SWA-RULES shall refuse an order whose items declare allergens unless the request carries an acknowledgement listing exactly those allergens; SWA-UI-CHECKOUT shall show the acknowledgement checkbox naming them.
Acceptance criteria:
- Order with milk items and no acknowledgement → refused with reason ALLERGEN_ACK_REQUIRED.
- Order with matching acknowledgement → accepted.

Type: Functional
Status: Draft

---

### SW-ALG-04 Allergen badges on cards and checkout lines

Summary: SW-ALG-04 Allergen badges on cards and checkout lines
Description:

Derived from: SYS-ALG-01
SWA-UI-CATALOG and SWA-UI-CHECKOUT shall show an allergen badge for each "contains" allergen and a distinct "may contain" badge for each precautionary allergen.
Acceptance criteria:
- A bar with contains [milk, nuts] and mayContain [soy] shows three badges, one marked "may".

Type: Functional
Status: Draft
