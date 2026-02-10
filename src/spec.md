# Specification

## Summary
**Goal:** Make “any logged-in user can edit” the default authorization rule across all mutating backend actions, and align the frontend profile setup and UI wording accordingly.

**Planned changes:**
- Update backend authorization so any authenticated user (#user) can perform all mutation actions across products, sales/new sale, customers, and inventory-related mutations (add stock, record sale, record partial payment).
- Replace admin-only mutation guards with a centralized, reusable “logged-in user required” (#user) guard and apply it consistently across mutation endpoints to make the rule the default for future modules.
- Update the frontend profile setup flow to stop saving new users as “admin” and ensure UI copy does not imply admin-only editing.

**User-visible outcome:** Any logged-in user (not just admins) can create/edit/delete products and customers, manage inventory, and record sales/payments without authorization errors; logged-out users still cannot perform these actions.
