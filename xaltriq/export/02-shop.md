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

## Requirements (9)

---

### SYS-SHOP-01 Show a catalog of chocolate bars

Summary: SYS-SHOP-01 Show a catalog of chocolate bars
Description:

Derived from: STK-05
The system shall present a catalog of sellable chocolate bars showing, for each bar, its name, price in EUR, allergen badges, recall status and origin verification status.
Acceptance criteria:
- Every listed bar shows name, price (EUR, two decimals), allergen badges and origin status.
- Selecting a bar opens its product page.

Type: Functional
Status: Draft

---

### SYS-SHOP-02 Let shoppers manage a cart

Summary: SYS-SHOP-02 Let shoppers manage a cart
Description:

Derived from: STK-05
The system shall let the shopper add bars to a cart, change quantities and remove bars, and shall show the cart total at all times.
Acceptance criteria:
- Adding, changing and removing items updates the total immediately.
- The cart survives a page reload on the same tablet.

Type: Functional
Status: Draft

---

### SYS-SHOP-03 Check out with simulated payment

Summary: SYS-SHOP-03 Check out with simulated payment
Description:

Derived from: STK-05
The system shall let the shopper place an order with a simulated payment, without entering or storing real card data, and shall show an order confirmation.
Acceptance criteria:
- No field asks for card number, expiry or security code.
- A successful order shows an order number and total.

Type: Functional
Status: Draft

---

### SYS-SHOP-04 Be usable on a tablet by touch

Summary: SYS-SHOP-04 Be usable on a tablet by touch
Description:

Derived from: STK-05
The system shall be fully usable on a tablet browser in landscape and portrait orientation, with all interactive elements at least 44 × 44 px.
Acceptance criteria:
- All screens work at 1024 × 768 and 768 × 1024 without horizontal scrolling.
- No interactive element is smaller than 44 × 44 px.

Type: Non-functional
Status: Draft

---

### SW-SHOP-01 Catalog API lists sellable products

Summary: SW-SHOP-01 Catalog API lists sellable products
Description:

Derived from: SYS-SHOP-01
SWA-CATALOG-API shall provide GET /api/products returning each sellable product with id, name, price in euro cents, allergens (contains, mayContain), batch number, recall status and origin verification.
Acceptance criteria:
- Response contains every field above for each product.

Type: Functional
Status: Draft

---

### SW-SHOP-02 Catalog screen shows product cards

Summary: SW-SHOP-02 Catalog screen shows product cards
Description:

Derived from: SYS-SHOP-01
SWA-UI-CATALOG shall render one card per product with name, price formatted as EUR with two decimals, allergen badges and status badge, and open the product page on tap.
Acceptance criteria:
- A product priced 590 cents shows "€5.90".

Type: Functional
Status: Draft

---

### SW-SHOP-03 Cart API keeps the cart per tablet session

Summary: SW-SHOP-03 Cart API keeps the cart per tablet session
Description:

Derived from: SYS-SHOP-02
SWA-ORDER-SVC shall provide endpoints to read, add, change and remove cart items for a session id stored on the tablet, and shall return the recalculated total with every response.
Acceptance criteria:
- Adding 2 × €5.90 returns total 1180 cents.
- The same session id returns the same cart after reload.

Type: Functional
Status: Draft

---

### SW-SHOP-04 Order API accepts orders with simulated payment

Summary: SW-SHOP-04 Order API accepts orders with simulated payment
Description:

Derived from: SYS-SHOP-03
SWA-ORDER-SVC shall provide POST /api/orders that runs all rules, records the order with a simulated payment reference and returns an order number and total. The API shall accept no card data fields.
Acceptance criteria:
- A valid order returns status 201 with order number and total.
- A request containing a card number field is refused.

Type: Functional
Status: Draft

---

### SW-SHOP-05 Responsive tablet layout with 44 px touch targets

Summary: SW-SHOP-05 Responsive tablet layout with 44 px touch targets
Description:

Derived from: SYS-SHOP-04
The tablet web app shall use a responsive layout for 768–1366 px wide viewports in both orientations, with a minimum hit area of 44 × 44 px on every button, link and checkbox.
Acceptance criteria:
- Automated check on iPad landscape and portrait finds no element under 44 × 44 px and no horizontal scroll.

Type: Non-functional
Status: Draft
