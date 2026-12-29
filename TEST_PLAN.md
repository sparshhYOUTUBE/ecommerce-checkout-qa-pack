# Test Plan — E-Commerce Checkout (Demo Application)

**Project:** E-Commerce Checkout QA — Manual Test Design, Execution and Defect Reporting
**Application under test:** Demo checkout logic module (`src/checkout.js`), plain JavaScript, zero dependencies
**Version:** 1.0 · **Author:** Sparsh Dixit · **Type:** Portfolio QA project (sample/demo application, no real users or orders)

---

## 1. Objective

Verify that the checkout flow — cart totals, quantity limits, discount codes, delivery charges, address validation, payment validation and order placement — behaves exactly as documented in the requirements below, and report every deviation with a reproducible defect record.

## 2. Scope

**In scope**

- Cart: add/update quantities, per-item quantity limits, stock limits, subtotal calculation
- Discount codes: eligibility thresholds, percentage calculation, maximum discount caps, invalid/expired-style codes
- Delivery charges: free-delivery threshold, standard vs express, FREESHIP code, COD fee
- Address validation: name, Indian mobile number, PIN code, address line, city/state
- Payment validation: card number (Luhn), expiry, CVV, UPI ID format, Cash on Delivery
- Order placement: end-to-end success path, blocked on invalid data, order summary accuracy

**Out of scope**

- Real payment gateway integration, refunds, order tracking, user accounts/login, UI/visual testing of a storefront (the demo app is a logic module; UI testing would be added if a front end existed)
- Performance, load and security testing

## 3. Requirements under test

| ID | Requirement |
|----|-------------|
| R1 | Cart subtotal = sum of (unit price × quantity), rounded to 2 decimals. Empty cart subtotal is 0. |
| R2 | Quantity per item must be an integer between 1 and 5 (inclusive) and must not exceed available stock. |
| R3 | Discount code WELCOME10: 10% off when subtotal ≥ ₹999, maximum discount ₹300. |
| R4 | Discount code FEST20: 20% off when subtotal ≥ ₹2,499, maximum discount ₹800. |
| R5 | Discount code FREESHIP: no price discount; standard delivery becomes ₹0; express delivery becomes ₹50. |
| R6 | Codes are case-insensitive and ignore surrounding spaces. Unknown codes are rejected with an error and no discount is applied. Only one code applies per order. |
| R7 | Standard delivery: ₹49, free when (subtotal − discount) ≥ ₹499. Express delivery: ₹99 flat. |
| R8 | Cash on Delivery adds a ₹25 fee. Card/UPI add no fee. |
| R9 | Order total = subtotal − discount + delivery charge + COD fee, rounded to 2 decimals. |
| R10 | Address: name ≥ 3 characters (letters and spaces); mobile = 10 digits starting 6–9, optional +91 prefix; PIN code = 6 digits, first digit non-zero; address line ≥ 10 characters; city and state required. |
| R11 | Card payment: 16-digit number passing the Luhn check (spaces allowed); expiry MM/YY must be a valid month and not in the past; CVV = 3 digits. |
| R12 | UPI payment: ID in `name@bank` format. COD requires no payment fields. |
| R13 | Order placement succeeds only with a non-empty valid cart, valid address and valid payment; it returns a confirmed order with ID, totals and delivery estimate (standard 3–5 days, express 1–2 days). Any invalid part blocks the order and reports all errors found. |

## 4. Test approach

- **Manual test design first:** test cases are documented in `test-cases.csv` (ID, module, scenario, preconditions, steps, expected result, priority, type) before execution, following the documented-instruction style of Quality Services work.
- **Execution:** each documented case is executed against the module by `test/run-execution.js`, which records the actual result and Pass/Fail status in `execution-results.csv`. Automating the *execution* of documented manual cases gives repeatable regression runs; the design, expected results and defect analysis are the manual QA work.
- **Test types:** functional (positive), negative (invalid inputs), boundary value analysis (exact thresholds: ₹999, ₹2,499, ₹499, quantity 1/5/6, discount caps), and regression (full re-run after every defect fix).
- **Priority:** P1 = core checkout path / money calculation; P2 = important validation; P3 = edge/format cases. P1 cases must pass for sign-off.

## 5. Entry and exit criteria

**Entry:** requirements documented (Section 3); test cases reviewed against requirements; module runs without syntax errors.

**Exit (sign-off):** 100% of P1 cases pass; overall pass rate ≥ 95%; no open Critical/Major defects; every fixed defect regression-retested; execution report published.

## 6. Defect severity and priority

| Severity | Meaning | Example |
|----------|---------|---------|
| Critical | Checkout blocked or money charged wrongly for most users | Order total miscalculated |
| Major | A feature fails or a valid user is blocked / invalid input accepted | Valid discount rejected at exact threshold; invalid card accepted |
| Minor | Wrong message or small deviation, workaround exists | Error text unclear |
| Trivial | Cosmetic only | Formatting of a label |

**Priority** (fix urgency) is set separately from severity: P1 fix immediately, P2 fix in current cycle, P3 fix when convenient. A Major-severity defect in a rarely used path can be P2; a Minor defect on the payment page can be P1. Severity = impact; priority = urgency.

## 7. Bug life cycle

`New → Assigned → Open (in progress) → Fixed → Retest → Closed` (or `Reopened` if retest fails; `Rejected`/`Deferred` with a documented reason). Every defect in `DEFECT_LOG.md` records: ID, title, steps to reproduce, expected vs actual result, severity, priority, status, and the regression retest result after the fix.

## 8. Test environment and deliverables

- Node.js (built-ins only), no external packages, no network.
- Deliverables: this test plan, `test-cases.csv`, `execution-results.csv`, `DEFECT_LOG.md`, `EXECUTION_REPORT.md` (with RTM), `src/checkout.js`, `test/run-execution.js`.
- Reproduce everything with: `node test/run-execution.js`
