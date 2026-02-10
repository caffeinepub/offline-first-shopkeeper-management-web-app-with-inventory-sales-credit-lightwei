# Specification

## Summary
**Goal:** Build an offline-first shopkeeper management web app to manage products/categories, inventory, sales (including credit/partial payments), lightweight explainable inventory insights, customer credit risk, voice-command input, dashboards, exports, syncing, and documentation.

**Planned changes:**
- Add dynamic Category CRUD and Product CRUD with required product fields (name, category, cost/selling price, stock qty, purchase dates/history, optional supplier) and explicit handling when deleting categories with products.
- Implement sales recording with multiple line items, payment modes (Cash/UPI/Credit), partial payments, automatic stock decrement, and customer selection/creation for outstanding balances.
- Add rule-based/statistical inventory insights per product (moving average, exponential smoothing, stock velocity, aging, stock-out estimate, reorder suggestion with lead time + safety stock inputs, dead stock detection) with plain-English explanations.
- Implement customer (udhaar) management with per-customer dashboard totals (credit taken/paid/outstanding, average repayment delay) plus configurable-weight risk scoring and Low/Medium/High classification with explanations.
- Add offline-capable voice input (free/open-source STT) + regex/rule command parsing for sales and stock-add commands, including a confirmation UI and ambiguity resolution.
- Create small-screen-friendly dashboards: category-wise sales summary, fast vs slow movers, inventory health indicator, and credit exposure summary.
- Implement offline-first local persistence for core flows and online sync to the Motoko backend with visible status (offline/online, last sync) and defined conflict handling.
- Add free CSV/PDF export for inventory, sales (date range), and customer credit/outstanding, including at least one readable PDF report with totals and date range.
- Apply a consistent, high-contrast, low-end-phone-friendly theme (large tap targets, simple typography, neutral palette not dominated by blue/purple).
- Add documentation pages covering feature list, data schema, ML formulas/explanations, voice grammar, offline-first architecture, and an optional future upgrade path.

**User-visible outcome:** Users can fully manage products/categories, record sales (cash/UPI/credit with partial payments) that update stock, track customer credit and risk, view explainable inventory predictions and simple dashboards, use offline voice commands with confirmation, export data to CSV/PDF, and keep working offline with clear sync status and conflict rules when coming back online.
