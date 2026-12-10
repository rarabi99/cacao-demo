# Origin compliance — live demo change

## Feature

Title: Origin compliance — live demo change
Tags: 
Description:

Add these two requirements to feature 6 *Origin compliance* during the regulator moment of the demo.

## Requirements (2)

---

### SYS-ORI-04 Show cocoa origin share for blended bars

Summary: SYS-ORI-04 Show cocoa origin share for blended bars
Description:

Derived from: STK-07
For bars made from cocoa of more than one country, the system shall show on the product page the share of cocoa from each country, in percent, adding up to 100 %.
Acceptance criteria:
- The House blend 70% shows "Ghana 60 % · Ecuador 40 %".
- Single-origin bars show no share bar.

Type: Functional
Status: Draft

---

### SW-ORI-05 Origin share bar on the product page

Summary: SW-ORI-05 Origin share bar on the product page
Description:

Derived from: SYS-ORI-04
SWA-CATALOG-API shall return originShare [{country, percent}] for blended products, and SWA-UI-PRODUCT shall render a proportional bar with country labels when the regulator rule is switched on in the presenter panel.
Acceptance criteria:
- originShare percentages sum to 100.
- With the regulator rule on, the blend shows the bar; with it off, the bar is absent.

Type: Functional
Status: Draft
