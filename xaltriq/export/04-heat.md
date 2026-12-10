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
