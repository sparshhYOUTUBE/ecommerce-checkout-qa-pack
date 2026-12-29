# E-Commerce Checkout QA — Manual Test Design, Execution and Defect Reporting

**Category: QA / Manual Testing** | Test Planning | Test Case Design | Boundary Value Analysis | Defect Reporting | Regression Testing | RTM

A complete manual-QA cycle on a demo e-commerce checkout application: test plan → 74 documented test cases → execution with recorded actual results → 3 real defects found, logged, fixed and regression-retested → execution report with requirement traceability and sign-off.

> **Honest note:** The checkout application is a demo logic module built for this portfolio project. There are no real users, orders or payments. All test data is sample data.

## Results at a glance

- **74 documented test cases** (Cart 12, Discount 12, Delivery 10, Order Total 6, Address 13, Payment 13, Order 8)
- Types: 29 functional, 23 negative, 22 boundary value · Priorities: 36 P1, 29 P2, 9 P3
- First execution: **69 Pass / 5 Fail (93.2%)** — failures traced to **3 Major defects**, all boundary-value errors
- After fixes, full regression: **74/74 Pass (100%)**, 0 open defects

## The 3 defects found

1. **DEF-001** — Discount codes rejected at the exact minimum-subtotal threshold (₹999 / ₹2,499)
2. **DEF-002** — Free delivery not applied at exactly ₹499 net amount (customer overcharged ₹49)
3. **DEF-003** — Card expiring in the current month wrongly rejected as expired

Full reproduction steps, severity/priority and retest results: [DEFECT_LOG.md](DEFECT_LOG.md)

## Contents

- `TEST_PLAN.md` — scope, 13 requirements under test, approach, entry/exit criteria, severity/priority definitions, bug life cycle
- `test-cases.csv` — 74 documented manual test cases (ID, module, scenario, preconditions, steps, expected result, priority, type)
- `execution-results.csv` — final execution: actual result and Pass/Fail per case
- `execution-results-v1.csv` — first-run results showing the 5 failures before fixes
- `DEFECT_LOG.md` — 3 defects with steps to reproduce, expected vs actual, root cause, fix and retest
- `EXECUTION_REPORT.md` — pass/fail summary, module coverage, RTM (requirement → test cases), sign-off recommendation
- `src/checkout.js` — demo checkout module (cart, discounts, delivery, address/payment validation, order placement), zero dependencies
- `test/cases.js` + `test/run-execution.js` — executable form of the documented cases and the execution runner

## How to run

```bash
node test/run-execution.js
```

Regenerates `test-cases.csv` and `execution-results.csv` and prints the pass/fail summary. Requires only Node.js; no packages to install.

## Skills demonstrated

QA methodology and STLC, test planning, test case design from requirements, boundary value analysis, negative testing, defect reporting with severity vs priority, bug life cycle, regression testing, requirement traceability (RTM), execution reporting against targets.
