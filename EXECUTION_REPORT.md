# Test Execution Report — E-Commerce Checkout QA

**Application:** Demo checkout module (`src/checkout.js`) · **Test basis:** `TEST_PLAN.md` requirements R1–R13 · **Cases:** `test-cases.csv` · **Results:** `execution-results.csv` (final), `execution-results-v1.csv` (first run)

## 1. Execution summary

| Run | Executed | Pass | Fail | Blocked | Pass % |
|-----|---------:|-----:|-----:|--------:|-------:|
| v1 (first implementation) | 74 | 69 | 5 | 0 | 93.2% |
| Regression after defect fixes | 74 | 74 | 0 | 0 | **100%** |

Daily-target style summary (final run): target 74 cases, executed 74 (100% of target), 74 pass, 0 fail, 0 blocked, 3 defects raised and closed.

## 2. Coverage by module

| Module | Cases | Final result |
|--------|------:|--------------|
| Cart | 12 | 12 Pass |
| Discount | 12 | 12 Pass |
| Delivery | 10 | 10 Pass |
| Order Total | 6 | 6 Pass |
| Address | 13 | 13 Pass |
| Payment | 13 | 13 Pass |
| Order | 8 | 8 Pass |

By priority: P1 = 36, P2 = 29, P3 = 9 — all passing, including 100% of P1.
By type: Functional = 29, Negative = 23, Boundary value = 22.

## 3. Defects

3 defects found in v1, all Major severity / P1 priority, all boundary-value errors (discount threshold, free-delivery threshold, card expiry month). All fixed and regression-retested; 0 open. Detail: `DEFECT_LOG.md`.

## 4. Requirement Traceability Matrix (RTM)

| Requirement | Test case IDs | Status |
|-------------|---------------|--------|
| R1 Subtotal calculation & rounding | TC-CART-01, 02, 03, 12; TC-TOT-05 | Pass |
| R2 Quantity limits (1–5, stock) | TC-CART-04–11; TC-ORD-06 | Pass |
| R3 WELCOME10 (≥₹999, cap ₹300) | TC-DISC-01–04 | Pass |
| R4 FEST20 (≥₹2,499, cap ₹800) | TC-DISC-05–07 | Pass |
| R5 FREESHIP behaviour | TC-DISC-12; TC-DEL-08–10 | Pass |
| R6 Code format/unknown code | TC-DISC-08–11; TC-TOT-06 | Pass |
| R7 Delivery charges & free threshold | TC-DEL-01–07 | Pass |
| R8 COD fee | TC-TOT-02, 03 | Pass |
| R9 Order total formula | TC-TOT-01, 04–06; TC-ORD-01, 02 | Pass |
| R10 Address validation | TC-ADDR-01–13; TC-ORD-04 | Pass |
| R11 Card validation (Luhn/expiry/CVV) | TC-PAY-01–09; TC-ORD-05 | Pass |
| R12 UPI / COD validation | TC-PAY-10–13 | Pass |
| R13 Order placement rules & estimate | TC-ORD-01–08 | Pass |

Every requirement maps to at least one executed, passing test case; no requirement is untested and no test case is untraced.

## 5. Exit criteria check and sign-off recommendation

- 100% of P1 cases pass: **Yes** (36/36)
- Overall pass rate ≥ 95%: **Yes** (100%)
- No open Critical/Major defects: **Yes** (0 open)
- Fixed defects regression-retested: **Yes** (full 74-case regression)
- Execution report published: **Yes** (this document)

**Recommendation: Sign-off approved** for the demo checkout module against requirements R1–R13. Suggested next cycle: add UI-level manual testing if a storefront front end is built, and exploratory testing around combined discount + express + COD scenarios.
