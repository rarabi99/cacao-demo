# CocoaTrace — paste into Xaltriq

Order: project → features 1–8 → requirements under each feature. Field names match Xaltriq's forms. Paste feature descriptions as-is, including the ```mermaid fences. Requirement Status: Draft.


<!-- ===================== 00-project.md ===================== -->

# Project

Title: CocoaTrace
Description:

CocoaTrace is an online chocolate shop used on a tablet. Shoppers browse bars, see exactly where the cocoa came from, and buy. Behind the scenes the shop follows four simple rules that keep people safe and the business compliant:

1. **Allergens** — the shop always shows whether a bar contains milk, nuts or soy, and asks the shopper to confirm before paying.
2. **Heat** — the shop will not ship chocolate when it is too hot at the destination and the bar would melt.
3. **Recalls** — when a batch is found to be faulty, it is taken off sale immediately.
4. **Origin** — every bar shows the farm its cocoa came from and proof that no forest was cut down to grow it.

**Why this project exists.** CocoaTrace is a demonstration product for EIS. It is built through the full development life cycle — stakeholder needs, system requirements, system architecture, software requirements, software architecture, code and tests — with every step linked to the one above it. Any button on the tablet can be traced back to the requirement it fulfils and forward to the test that proves it.

*CocoaTrace traces chocolate from farm to box. EIS traces CocoaTrace from idea to tested code.*

**Why it matters to every industry.** Each rule mirrors a problem regulated industries face: allergen warnings ↔ safety warnings (medical devices, automotive); heat-safe shipping ↔ cold-chain control (logistics, pharma distribution); batch recall ↔ product recall (pharma, manufacturing); origin proof ↔ supply-chain compliance (ESG, EU deforestation regulation).

**Scope.** Tablet web app (React), API (Node/Express), SQLite database, simulated weather and origin-registry services. Payments, accounts and suppliers are simulated; no real personal or card data is processed. Currency EUR, language English.


<!-- ===================== 01-vision.md ===================== -->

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


<!-- ===================== 02-shop.md ===================== -->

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


<!-- ===================== 03-alg.md ===================== -->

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


<!-- ===================== 04-heat.md ===================== -->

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

## Requirements (7)

---

### SYS-HEAT-01 Add insulated packaging above 25 °C

Summary: SYS-HEAT-01 Add insulated packaging above 25 °C
Description:

Derived from: STK-04
When the forecast temperature at the delivery destination on the delivery date is above 25 °C and not above 32 °C, the system shall ship with insulated packaging and add a surcharge of €3.50.
Acceptance criteria:
- 26 °C and 32 °C give insulated packaging with €3.50 added to the total.
- 25 °C gives standard shipping with no surcharge.

Type: Functional
Status: Draft

---

### SYS-HEAT-02 Block shipping above 32 °C

Summary: SYS-HEAT-02 Block shipping above 32 °C
Description:

Derived from: STK-04
When the forecast temperature at the delivery destination on the delivery date is above 32 °C, the system shall not ship the order and shall offer another delivery date or store pickup.
Acceptance criteria:
- 33 °C blocks shipping; the order cannot be paid with delivery on that date.
- The shopper is offered another date and store pickup.

Type: Functional
Status: Draft

---

### SYS-HEAT-03 Show shipping condition before payment

Summary: SYS-HEAT-03 Show shipping condition before payment
Description:

Derived from: STK-04
The system shall show the shipping condition (standard, insulated with surcharge, or blocked), the forecast temperature and any surcharge on the checkout screen before the shopper pays.
Acceptance criteria:
- The checkout screen shows condition, temperature and surcharge before the pay button.

Type: Functional
Status: Draft

---

### SW-HEAT-01 HeatRule classifies the forecast

Summary: SW-HEAT-01 HeatRule classifies the forecast
Description:

Derived from: SYS-HEAT-01, SYS-HEAT-02
HeatRule in SWA-RULES shall classify a forecast temperature t (°C) as "standard" when t ≤ 25, "insulated" when 25 < t ≤ 32 and "blocked" when t > 32.
Acceptance criteria:
- 25 → standard; 25.1 → insulated; 32 → insulated; 32.1 → blocked.

Type: Functional
Status: Draft

---

### SW-HEAT-02 Shipping quote and orders blocked above 32 °C

Summary: SW-HEAT-02 Shipping quote and orders blocked above 32 °C
Description:

Derived from: SYS-HEAT-02
SWA-ORDER-SVC shall return a shipping quote with condition "blocked" and the alternatives "other date" and "store pickup" when HeatRule returns blocked, and shall refuse delivery orders for that date.
Acceptance criteria:
- Forecast 33 °C → quote blocked with two alternatives; delivery order refused with reason HEAT_BLOCKED.
- Store pickup order is accepted.

Type: Functional
Status: Draft

---

### SW-HEAT-03 Insulated surcharge of €3.50

Summary: SW-HEAT-03 Insulated surcharge of €3.50
Description:

Derived from: SYS-HEAT-01
SWA-ORDER-SVC shall add 350 cents to the order total when HeatRule returns insulated.
Acceptance criteria:
- Cart 1180 cents at 30 °C → total 1530 cents.

Type: Functional
Status: Draft

---

### SW-HEAT-04 Shipping banner on checkout

Summary: SW-HEAT-04 Shipping banner on checkout
Description:

Derived from: SYS-HEAT-03
SWA-UI-CHECKOUT shall show a banner with the shipping condition, forecast temperature and surcharge above the pay button, refreshed whenever the quote changes.
Acceptance criteria:
- At 30 °C the banner reads insulated packaging, 30 °C, €3.50.

Type: Functional
Status: Draft


<!-- ===================== 05-rec.md ===================== -->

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


<!-- ===================== 06-ori.md ===================== -->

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


<!-- ===================== 07-sysarch.md ===================== -->

# System architecture

## Feature

Title: System architecture
Tags: architecture, system
Description:

CocoaTrace runs as one deployed service reached from a tablet browser over HTTPS. All rules are enforced on the server; the tablet only displays outcomes. External services (weather forecast, origin registry) are simulated inside the service so the demo never depends on the internet.

```mermaid
flowchart TD
    SA_TABLET["SA-TABLET: Tablet browser"] -->|HTTPS| SA_UI
    subgraph SVC["One deployed service"]
        SA_UI["SA-UI: Tablet web app"] --> SA_API["SA-API: CocoaTrace API"]
        SA_API --> SA_RULES["SA-RULES: Rules engine"]
        SA_API --> SA_DB[("SA-DB: Database")]
        SA_RULES --> SA_WEATHER["SA-WEATHER: Weather service (simulated)"]
        SA_RULES --> SA_ORIGIN["SA-ORIGIN: Origin registry (simulated)"]
    end
```

**Elements.**
- **SA-TABLET** — any modern tablet browser; landscape and portrait.
- **SA-UI** — screens: catalog, product, cart and checkout, presenter panel; requirement-ID overlay.
- **SA-API** — the only entry point for data and orders; runs every rule before answering.
- **SA-RULES** — allergen, heat, recall and origin rules.
- **SA-DB** — products, batches, origins, carts, orders; resettable demo data.
- **SA-WEATHER** — forecast per destination and date; set by the presenter in the demo.
- **SA-ORIGIN** — deforestation-free verification per origin batch.

**Presenter features.** A presenter panel behind a demo passcode sets the forecast, recalls batches, switches on the regulator rule, resets the demo data, and turns on the requirement-ID overlay that shows on every screen which requirement each element fulfils.

## Requirements (5)

---

### SYS-ARC-01 Enforce all rules on the server

Summary: SYS-ARC-01 Enforce all rules on the server
Description:

Derived from: STK-03, STK-04, STK-06
The system shall enforce the allergen, heat, recall and origin rules on the server, so that an outdated or manipulated tablet screen cannot bypass them.
Acceptance criteria:
- Orders sent directly to the API that break any rule are refused.

Type: Non-functional
Status: Draft

---

### SYS-ARC-02 Simulate external services

Summary: SYS-ARC-02 Simulate external services
Description:

Derived from: STK-08
The system shall use simulated weather-forecast and origin-registry services inside the deployed service, so that it works without any internet connection to third parties.
Acceptance criteria:
- All features work with outbound internet access to third parties blocked.

Type: Non-functional
Status: Draft

---

### SYS-ARC-03 Protect the presenter panel with a passcode

Summary: SYS-ARC-03 Protect the presenter panel with a passcode
Description:

Derived from: STK-08
The system shall make presenter controls (forecast, recalls, regulator rule, reset, overlay) available only after entering the demo passcode.
Acceptance criteria:
- Presenter controls and their API endpoints refuse access without the passcode.

Type: Non-functional
Status: Draft

---

### SYS-ARC-04 Show requirement IDs on screen when switched on

Summary: SYS-ARC-04 Show requirement IDs on screen when switched on
Description:

Derived from: STK-08
When the presenter switches on the requirement-ID overlay, the system shall show next to each element the ID of the requirement it fulfils. The overlay shall be off by default.
Acceptance criteria:
- The overlay is off after loading the app.
- Switched on, the recall badge shows SYS-REC-03 and the shipping banner shows SYS-HEAT-03.

Type: Functional
Status: Draft

---

### SYS-ARC-05 Reset demo data to a known baseline

Summary: SYS-ARC-05 Reset demo data to a known baseline
Description:

Derived from: STK-08
The system shall let the presenter reset all demo data (products, batches, recalls, forecasts, carts, orders) to the same known baseline.
Acceptance criteria:
- After a reset, the catalog, recalls and forecast match the baseline.

Type: Functional
Status: Draft


<!-- ===================== 08-swarch.md ===================== -->

# Software architecture

## Feature

Title: Software architecture
Tags: architecture, software
Description:

The software is a React + TypeScript web app (built with Vite), an Express + TypeScript API and a SQLite database. Rules are separate modules called by the API services. External services sit behind adapter interfaces with simulated implementations.

```mermaid
flowchart LR
    subgraph UI["Tablet web app (React + TypeScript)"]
        UC["SWA-UI-CATALOG"]
        UP["SWA-UI-PRODUCT"]
        UK["SWA-UI-CHECKOUT"]
        UPR["SWA-UI-PRESENTER"]
        OV["SWA-ID-OVERLAY"]
    end
    subgraph API["API (Express + TypeScript)"]
        CAT["SWA-CATALOG-API"]
        ORD["SWA-ORDER-SVC"]
        PRS["SWA-PRESENTER-API"]
    end
    subgraph RULES["SWA-RULES"]
        RA[AllergenRule]
        RH[HeatRule]
        RR[RecallRule]
        RO[OriginRule]
    end
    subgraph ADP["Adapters (simulated)"]
        WA["SWA-WEATHER-ADAPTER"]
        OA["SWA-ORIGIN-ADAPTER"]
    end
    DB[("SWA-DB: SQLite")]
    UC --> CAT
    UP --> CAT
    UK --> ORD
    UPR --> PRS
    CAT --> RR
    CAT --> RO
    ORD --> RA
    ORD --> RH
    ORD --> RR
    RH --> WA
    RO --> OA
    CAT --> DB
    ORD --> DB
    PRS --> DB
```

**Components.**
- **SWA-UI-CATALOG** — product grid, badges, allergen filter.
- **SWA-UI-PRODUCT** — allergen panel, origin journey, recall status.
- **SWA-UI-CHECKOUT** — cart lines, shipping condition banner, allergen acknowledgement, simulated payment.
- **SWA-UI-PRESENTER** — passcode, forecast, recalls, regulator rule, reset, overlay switch.
- **SWA-ID-OVERLAY** — one module mapping UI elements to requirement IDs; draws ID chips when switched on.
- **SWA-CATALOG-API** — lists sellable products with allergen, recall and origin data.
- **SWA-ORDER-SVC** — cart and order handling; runs all rules before accepting an order.
- **SWA-PRESENTER-API** — passcode-protected endpoints for demo controls.
- **SWA-RULES** — AllergenRule, HeatRule, RecallRule, OriginRule; pure functions, unit-tested.
- **SWA-WEATHER-ADAPTER / SWA-ORIGIN-ADAPTER** — interfaces with simulated implementations.
- **SWA-DB** — SQLite schema and seed data, resettable.

**Traceability in code.** The function that enforces a software requirement carries a comment `// Implements: SW-…`; every test name starts with the requirement ID it verifies.

## Requirements (7)

---

### SW-ARC-01 All rules run in the API

Summary: SW-ARC-01 All rules run in the API
Description:

Derived from: SYS-ARC-01
SWA-CATALOG-API and SWA-ORDER-SVC shall call AllergenRule, HeatRule, RecallRule and OriginRule before every response that lists products or accepts an order; the web app shall contain no rule logic.
Acceptance criteria:
- API tests that bypass the UI are refused for each rule violation.

Type: Non-functional
Status: Draft

---

### SW-ARC-02 Adapter interfaces with simulated implementations

Summary: SW-ARC-02 Adapter interfaces with simulated implementations
Description:

Derived from: SYS-ARC-02
SWA-WEATHER-ADAPTER and SWA-ORIGIN-ADAPTER shall be interfaces; the deployed service shall use simulated implementations backed by the database and shall make no outbound network calls.
Acceptance criteria:
- The test suite passes with outbound network access disabled.

Type: Non-functional
Status: Draft

---

### SW-ARC-03 Presenter endpoints require the passcode

Summary: SW-ARC-03 Presenter endpoints require the passcode
Description:

Derived from: SYS-ARC-03
SWA-PRESENTER-API shall refuse every request without a valid presenter token (status 401); the token is issued only for the configured demo passcode.
Acceptance criteria:
- Recall request without token → 401; with token → 200.
- Wrong passcode → no token.

Type: Non-functional
Status: Draft

---

### SW-ARC-04 Requirement-ID overlay from one ID map

Summary: SW-ARC-04 Requirement-ID overlay from one ID map
Description:

Derived from: SYS-ARC-04
SWA-ID-OVERLAY shall keep the mapping of UI elements to requirement IDs in one module and, when switched on, render an ID chip beside each mapped element. The overlay state shall default to off.
Acceptance criteria:
- On load no chips are rendered; after switching on, chips appear on every mapped element.

Type: Functional
Status: Draft

---

### SW-ARC-05 Overlay IDs exist in the requirement set

Summary: SW-ARC-05 Overlay IDs exist in the requirement set
Description:

Derived from: SYS-ARC-04
The build shall check that every ID in the overlay map exists in the CocoaTrace requirement source, and shall fail otherwise.
Acceptance criteria:
- An unknown ID in the map fails the test suite, naming the ID.

Type: Non-functional
Status: Draft

---

### SW-ARC-06 Presenter controls for forecast and recalls

Summary: SW-ARC-06 Presenter controls for forecast and recalls
Description:

Derived from: SYS-ARC-02, SYS-ARC-03
SWA-UI-PRESENTER shall let an authorised presenter set the forecast temperature (10–40 °C) per destination and recall or un-recall any batch, via SWA-PRESENTER-API.
Acceptance criteria:
- Setting 35 °C makes the next shipping quote blocked.
- Recalling a batch makes its product show as recalled.

Type: Functional
Status: Draft

---

### SW-ARC-07 Reset endpoint restores the seed data

Summary: SW-ARC-07 Reset endpoint restores the seed data
Description:

Derived from: SYS-ARC-05
SWA-PRESENTER-API shall provide POST /api/presenter/reset that restores SWA-DB to the seed baseline (products, batches, recall B-2207, forecast 34 °C for Seville, empty carts and orders).
Acceptance criteria:
- After reset, GET /api/products equals the seed snapshot.

Type: Functional
Status: Draft
