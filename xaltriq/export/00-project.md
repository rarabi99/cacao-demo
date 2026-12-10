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
