# Defect Log — E-Commerce Checkout QA

Defects found during execution of the documented test cases against the first implementation (v1). Initial run: **74 executed, 69 Pass, 5 Fail** (see `execution-results-v1.csv`). The 5 failures traced to 3 root-cause defects below. All were fixed and regression-retested with the full suite: **74/74 Pass** (`execution-results.csv`).

---

## DEF-001 — Discount codes rejected at the exact minimum-subtotal threshold

- **Linked test cases:** TC-DISC-02, TC-DISC-06
- **Severity:** Major · **Priority:** P1 · **Status:** Closed (fixed + regression retest passed)
- **Steps to reproduce:**
  1. Cart subtotal exactly ₹999, apply code WELCOME10 → rejected with "minimum subtotal" error.
  2. Cart subtotal exactly ₹2,499, apply code FEST20 → rejected the same way.
- **Expected:** Code accepted at the threshold (requirement R3/R4: subtotal **≥** threshold); discount ₹99.90 / ₹499.80.
- **Actual:** Code rejected; discount ₹0.
- **Root cause:** Eligibility check used `subtotal <= minSubtotal` instead of `subtotal < minSubtotal` — a classic boundary-value (off-by-one) error.
- **Fix:** Changed comparison to `<`. **Retest:** TC-DISC-02 and TC-DISC-06 pass; full regression 74/74.

## DEF-002 — Free delivery not applied at exactly ₹499 net amount

- **Linked test cases:** TC-DEL-02, TC-DEL-05
- **Severity:** Major · **Priority:** P1 · **Status:** Closed (fixed + regression retest passed)
- **Steps to reproduce:**
  1. Net amount exactly ₹499, standard delivery → charged ₹49.
  2. Subtotal ₹599 with ₹100 discount (net ₹499), standard delivery → charged ₹49.
- **Expected:** Delivery ₹0 (requirement R7: free when net amount **≥** ₹499).
- **Actual:** Delivery ₹49 charged — customer overcharged at the exact threshold.
- **Root cause:** Free-delivery check used `net > threshold` instead of `net >= threshold`.
- **Fix:** Changed comparison to `>=`. **Retest:** TC-DEL-02 and TC-DEL-05 pass; full regression 74/74.

## DEF-003 — Card expiring in the current month wrongly rejected as expired

- **Linked test cases:** TC-PAY-06
- **Severity:** Major · **Priority:** P1 · **Status:** Closed (fixed + regression retest passed)
- **Steps to reproduce:**
  1. On 29 Dec 2026, pay with a valid card expiring 12/26 → rejected as "Card has expired".
- **Expected:** Accepted — a card is valid through the **end** of its expiry month (requirement R11).
- **Actual:** Rejected, blocking a valid customer at payment.
- **Root cause:** Expiry was compared against the **first** day of the expiry month instead of the last day.
- **Fix:** Compare against end of expiry month (23:59:59 on the last day). **Retest:** TC-PAY-06 passes; TC-PAY-05 (genuinely expired card) still correctly rejected; full regression 74/74.

---

## Summary

| Severity | Found | Fixed | Open |
|----------|------:|------:|-----:|
| Critical | 0 | 0 | 0 |
| Major | 3 | 3 | 0 |
| Minor | 0 | 0 | 0 |
| Trivial | 0 | 0 | 0 |

All three defects were boundary-value errors — exactly the class of bug boundary value analysis is designed to catch, and all three sat on P1 (money/payment) paths.
