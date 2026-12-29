'use strict';
/**
 * Documented manual test cases for the demo checkout module.
 * Each case carries the documentation that goes into test-cases.csv
 * plus an executable check used by run-execution.js to record the
 * actual result. Expected results come from TEST_PLAN.md Section 3.
 */

function item(price, quantity, stock) {
  return { id: 'SKU-1', name: 'Demo Product', price, quantity, stock: stock === undefined ? 10 : stock };
}
const VALID_ADDRESS = {
  name: 'Sparsh Dixit', phone: '9876543210', pincode: '302017',
  line: '12, MG Road, Near City Mall', city: 'Jaipur', state: 'Rajasthan',
};
const VALID_CARD = { method: 'CARD', cardNumber: '4111 1111 1111 1111', expiry: '12/30', cvv: '123' };
const NOW = new Date('2026-12-29T10:00:00');

function eq(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
  return `${label} = ${JSON.stringify(actual)}`;
}
function isTrue(value, label) {
  if (!value) throw new Error(`${label}: expected true, got ${JSON.stringify(value)}`);
  return `${label} = true`;
}
function isFalse(value, label) {
  if (value) throw new Error(`${label}: expected false, got ${JSON.stringify(value)}`);
  return `${label} = false`;
}

const cases = [
  // ---------- CART ----------
  { id: 'TC-CART-01', module: 'Cart', scenario: 'Subtotal for a single item', pre: 'Cart has 1 item priced ₹500, qty 1', steps: 'Calculate subtotal', expected: 'Subtotal = 500', priority: 'P1', type: 'Functional',
    run: (c) => eq(c.calculateSubtotal([item(500, 1)]), 500, 'subtotal') },
  { id: 'TC-CART-02', module: 'Cart', scenario: 'Subtotal for multiple items', pre: 'Items ₹500x2 and ₹250x1', steps: 'Calculate subtotal', expected: 'Subtotal = 1250', priority: 'P1', type: 'Functional',
    run: (c) => eq(c.calculateSubtotal([item(500, 2), item(250, 1)]), 1250, 'subtotal') },
  { id: 'TC-CART-03', module: 'Cart', scenario: 'Empty cart subtotal', pre: 'Cart is empty', steps: 'Calculate subtotal', expected: 'Subtotal = 0', priority: 'P2', type: 'Boundary',
    run: (c) => eq(c.calculateSubtotal([]), 0, 'subtotal') },
  { id: 'TC-CART-04', module: 'Cart', scenario: 'Minimum quantity 1 is accepted', pre: 'Item qty = 1', steps: 'Validate cart', expected: 'Cart valid, no errors', priority: 'P1', type: 'Boundary',
    run: (c) => isTrue(c.validateCart([item(500, 1)]).valid, 'valid') },
  { id: 'TC-CART-05', module: 'Cart', scenario: 'Maximum quantity 5 is accepted', pre: 'Item qty = 5, stock 10', steps: 'Validate cart', expected: 'Cart valid, no errors', priority: 'P1', type: 'Boundary',
    run: (c) => isTrue(c.validateCart([item(500, 5)]).valid, 'valid') },
  { id: 'TC-CART-06', module: 'Cart', scenario: 'Quantity 6 exceeds per-item limit', pre: 'Item qty = 6, stock 10', steps: 'Validate cart', expected: 'Cart invalid with quantity error', priority: 'P1', type: 'Boundary',
    run: (c) => isFalse(c.validateCart([item(500, 6)]).valid, 'valid') },
  { id: 'TC-CART-07', module: 'Cart', scenario: 'Quantity 0 is rejected', pre: 'Item qty = 0', steps: 'Validate cart', expected: 'Cart invalid', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validateCart([item(500, 0)]).valid, 'valid') },
  { id: 'TC-CART-08', module: 'Cart', scenario: 'Negative quantity is rejected', pre: 'Item qty = -2', steps: 'Validate cart', expected: 'Cart invalid', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validateCart([item(500, -2)]).valid, 'valid') },
  { id: 'TC-CART-09', module: 'Cart', scenario: 'Fractional quantity is rejected', pre: 'Item qty = 2.5', steps: 'Validate cart', expected: 'Cart invalid', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validateCart([item(500, 2.5)]).valid, 'valid') },
  { id: 'TC-CART-10', module: 'Cart', scenario: 'Quantity above available stock is rejected', pre: 'Item qty = 4, stock = 3', steps: 'Validate cart', expected: 'Cart invalid with stock error', priority: 'P1', type: 'Negative',
    run: (c) => isFalse(c.validateCart([item(500, 4, 3)]).valid, 'valid') },
  { id: 'TC-CART-11', module: 'Cart', scenario: 'Quantity exactly equal to stock is accepted', pre: 'Item qty = 3, stock = 3', steps: 'Validate cart', expected: 'Cart valid', priority: 'P2', type: 'Boundary',
    run: (c) => isTrue(c.validateCart([item(500, 3, 3)]).valid, 'valid') },
  { id: 'TC-CART-12', module: 'Cart', scenario: 'Decimal prices round to 2 decimals', pre: 'Item ₹199.99 x 3', steps: 'Calculate subtotal', expected: 'Subtotal = 599.97', priority: 'P2', type: 'Functional',
    run: (c) => eq(c.calculateSubtotal([item(199.99, 3)]), 599.97, 'subtotal') },

  // ---------- DISCOUNT ----------
  { id: 'TC-DISC-01', module: 'Discount', scenario: 'WELCOME10 below ₹999 threshold', pre: 'Subtotal ₹998.99', steps: 'Apply WELCOME10', expected: 'Rejected, discount = 0, error shown', priority: 'P1', type: 'Boundary',
    run: (c) => { const r = c.applyDiscount(998.99, 'WELCOME10'); isFalse(r.valid, 'valid'); return eq(r.discount, 0, 'discount'); } },
  { id: 'TC-DISC-02', module: 'Discount', scenario: 'WELCOME10 at exact ₹999 threshold', pre: 'Subtotal ₹999', steps: 'Apply WELCOME10', expected: 'Accepted, discount = 99.90', priority: 'P1', type: 'Boundary',
    run: (c) => { const r = c.applyDiscount(999, 'WELCOME10'); isTrue(r.valid, 'valid'); return eq(r.discount, 99.9, 'discount'); } },
  { id: 'TC-DISC-03', module: 'Discount', scenario: 'WELCOME10 standard calculation', pre: 'Subtotal ₹1,000', steps: 'Apply WELCOME10', expected: 'Discount = 100', priority: 'P1', type: 'Functional',
    run: (c) => eq(c.applyDiscount(1000, 'WELCOME10').discount, 100, 'discount') },
  { id: 'TC-DISC-04', module: 'Discount', scenario: 'WELCOME10 capped at ₹300', pre: 'Subtotal ₹5,000 (10% = 500)', steps: 'Apply WELCOME10', expected: 'Discount capped at 300', priority: 'P1', type: 'Boundary',
    run: (c) => eq(c.applyDiscount(5000, 'WELCOME10').discount, 300, 'discount') },
  { id: 'TC-DISC-05', module: 'Discount', scenario: 'FEST20 below ₹2,499 threshold', pre: 'Subtotal ₹2,498.99', steps: 'Apply FEST20', expected: 'Rejected, discount = 0', priority: 'P1', type: 'Boundary',
    run: (c) => { const r = c.applyDiscount(2498.99, 'FEST20'); isFalse(r.valid, 'valid'); return eq(r.discount, 0, 'discount'); } },
  { id: 'TC-DISC-06', module: 'Discount', scenario: 'FEST20 at exact ₹2,499 threshold', pre: 'Subtotal ₹2,499', steps: 'Apply FEST20', expected: 'Accepted, discount = 499.80', priority: 'P1', type: 'Boundary',
    run: (c) => { const r = c.applyDiscount(2499, 'FEST20'); isTrue(r.valid, 'valid'); return eq(r.discount, 499.8, 'discount'); } },
  { id: 'TC-DISC-07', module: 'Discount', scenario: 'FEST20 capped at ₹800', pre: 'Subtotal ₹10,000 (20% = 2000)', steps: 'Apply FEST20', expected: 'Discount capped at 800', priority: 'P1', type: 'Boundary',
    run: (c) => eq(c.applyDiscount(10000, 'FEST20').discount, 800, 'discount') },
  { id: 'TC-DISC-08', module: 'Discount', scenario: 'Unknown discount code', pre: 'Subtotal ₹2,000', steps: 'Apply code BOGUS50', expected: 'Rejected with error, discount = 0', priority: 'P2', type: 'Negative',
    run: (c) => { const r = c.applyDiscount(2000, 'BOGUS50'); isFalse(r.valid, 'valid'); return eq(r.discount, 0, 'discount'); } },
  { id: 'TC-DISC-09', module: 'Discount', scenario: 'Code is case-insensitive', pre: 'Subtotal ₹1,000', steps: 'Apply code welcome10 (lowercase)', expected: 'Accepted, discount = 100', priority: 'P2', type: 'Functional',
    run: (c) => eq(c.applyDiscount(1000, 'welcome10').discount, 100, 'discount') },
  { id: 'TC-DISC-10', module: 'Discount', scenario: 'Code with surrounding spaces', pre: 'Subtotal ₹1,000', steps: 'Apply code "  WELCOME10  "', expected: 'Accepted, discount = 100', priority: 'P3', type: 'Functional',
    run: (c) => eq(c.applyDiscount(1000, '  WELCOME10  ').discount, 100, 'discount') },
  { id: 'TC-DISC-11', module: 'Discount', scenario: 'No code entered', pre: 'Subtotal ₹1,000', steps: 'Apply empty code', expected: 'Valid state, discount = 0, no error', priority: 'P2', type: 'Functional',
    run: (c) => { const r = c.applyDiscount(1000, ''); isTrue(r.valid, 'valid'); return eq(r.discount, 0, 'discount'); } },
  { id: 'TC-DISC-12', module: 'Discount', scenario: 'FREESHIP gives no price discount', pre: 'Subtotal ₹300', steps: 'Apply FREESHIP', expected: 'Accepted, discount = 0', priority: 'P2', type: 'Functional',
    run: (c) => { const r = c.applyDiscount(300, 'FREESHIP'); isTrue(r.valid, 'valid'); return eq(r.discount, 0, 'discount'); } },

  // ---------- DELIVERY ----------
  { id: 'TC-DEL-01', module: 'Delivery', scenario: 'Standard delivery below free threshold', pre: 'Net amount ₹498.99', steps: 'Calculate standard delivery', expected: 'Delivery = 49', priority: 'P1', type: 'Boundary',
    run: (c) => eq(c.calculateDelivery({ subtotal: 498.99, discount: 0, method: 'STANDARD' }), 49, 'delivery') },
  { id: 'TC-DEL-02', module: 'Delivery', scenario: 'Standard delivery free at exact ₹499', pre: 'Net amount ₹499', steps: 'Calculate standard delivery', expected: 'Delivery = 0', priority: 'P1', type: 'Boundary',
    run: (c) => eq(c.calculateDelivery({ subtotal: 499, discount: 0, method: 'STANDARD' }), 0, 'delivery') },
  { id: 'TC-DEL-03', module: 'Delivery', scenario: 'Standard delivery free above threshold', pre: 'Net amount ₹1,500', steps: 'Calculate standard delivery', expected: 'Delivery = 0', priority: 'P1', type: 'Functional',
    run: (c) => eq(c.calculateDelivery({ subtotal: 1500, discount: 0, method: 'STANDARD' }), 0, 'delivery') },
  { id: 'TC-DEL-04', module: 'Delivery', scenario: 'Discount pulls net amount below free threshold', pre: 'Subtotal ₹550, discount ₹100 (net 450)', steps: 'Calculate standard delivery', expected: 'Delivery = 49 (threshold uses net amount)', priority: 'P1', type: 'Functional',
    run: (c) => eq(c.calculateDelivery({ subtotal: 550, discount: 100, method: 'STANDARD' }), 49, 'delivery') },
  { id: 'TC-DEL-05', module: 'Delivery', scenario: 'Net amount exactly ₹499 after discount', pre: 'Subtotal ₹599, discount ₹100 (net 499)', steps: 'Calculate standard delivery', expected: 'Delivery = 0', priority: 'P1', type: 'Boundary',
    run: (c) => eq(c.calculateDelivery({ subtotal: 599, discount: 100, method: 'STANDARD' }), 0, 'delivery') },
  { id: 'TC-DEL-06', module: 'Delivery', scenario: 'Express delivery flat charge above threshold', pre: 'Net amount ₹2,000', steps: 'Calculate express delivery', expected: 'Delivery = 99', priority: 'P1', type: 'Functional',
    run: (c) => eq(c.calculateDelivery({ subtotal: 2000, discount: 0, method: 'EXPRESS' }), 99, 'delivery') },
  { id: 'TC-DEL-07', module: 'Delivery', scenario: 'Express delivery flat charge below threshold', pre: 'Net amount ₹200', steps: 'Calculate express delivery', expected: 'Delivery = 99', priority: 'P2', type: 'Functional',
    run: (c) => eq(c.calculateDelivery({ subtotal: 200, discount: 0, method: 'EXPRESS' }), 99, 'delivery') },
  { id: 'TC-DEL-08', module: 'Delivery', scenario: 'FREESHIP makes standard delivery free below threshold', pre: 'Net amount ₹300, code FREESHIP', steps: 'Calculate standard delivery', expected: 'Delivery = 0', priority: 'P1', type: 'Functional',
    run: (c) => eq(c.calculateDelivery({ subtotal: 300, discount: 0, method: 'STANDARD', code: 'FREESHIP' }), 0, 'delivery') },
  { id: 'TC-DEL-09', module: 'Delivery', scenario: 'FREESHIP reduces express delivery to ₹50', pre: 'Net amount ₹300, code FREESHIP', steps: 'Calculate express delivery', expected: 'Delivery = 50', priority: 'P2', type: 'Functional',
    run: (c) => eq(c.calculateDelivery({ subtotal: 300, discount: 0, method: 'EXPRESS', code: 'FREESHIP' }), 50, 'delivery') },
  { id: 'TC-DEL-10', module: 'Delivery', scenario: 'FREESHIP standard delivery above threshold stays free', pre: 'Net amount ₹1,000, code FREESHIP', steps: 'Calculate standard delivery', expected: 'Delivery = 0', priority: 'P3', type: 'Functional',
    run: (c) => eq(c.calculateDelivery({ subtotal: 1000, discount: 0, method: 'STANDARD', code: 'FREESHIP' }), 0, 'delivery') },

  // ---------- TOTAL / COD ----------
  { id: 'TC-TOT-01', module: 'Order Total', scenario: 'Total with standard delivery charge', pre: 'Item ₹300 x1, standard delivery, card', steps: 'Calculate total', expected: 'Total = 349 (300 + 49)', priority: 'P1', type: 'Functional',
    run: (c) => eq(c.calculateTotal({ items: [item(300, 1)], deliveryMethod: 'STANDARD', paymentMethod: 'CARD' }).total, 349, 'total') },
  { id: 'TC-TOT-02', module: 'Order Total', scenario: 'COD fee added', pre: 'Item ₹300 x1, standard delivery, COD', steps: 'Calculate total', expected: 'Total = 374 (300 + 49 + 25 COD fee)', priority: 'P1', type: 'Functional',
    run: (c) => { const r = c.calculateTotal({ items: [item(300, 1)], deliveryMethod: 'STANDARD', paymentMethod: 'COD' }); eq(r.codFee, 25, 'codFee'); return eq(r.total, 374, 'total'); } },
  { id: 'TC-TOT-03', module: 'Order Total', scenario: 'No COD fee for UPI', pre: 'Item ₹300 x1, standard delivery, UPI', steps: 'Calculate total', expected: 'COD fee = 0, total = 349', priority: 'P2', type: 'Functional',
    run: (c) => { const r = c.calculateTotal({ items: [item(300, 1)], deliveryMethod: 'STANDARD', paymentMethod: 'UPI' }); eq(r.codFee, 0, 'codFee'); return eq(r.total, 349, 'total'); } },
  { id: 'TC-TOT-04', module: 'Order Total', scenario: 'Total with discount and free delivery', pre: 'Item ₹1,000 x1, WELCOME10, standard, card', steps: 'Calculate total', expected: 'Total = 900 (1000 - 100, delivery free)', priority: 'P1', type: 'Functional',
    run: (c) => { const r = c.calculateTotal({ items: [item(1000, 1)], code: 'WELCOME10', deliveryMethod: 'STANDARD', paymentMethod: 'CARD' }); eq(r.discount, 100, 'discount'); eq(r.delivery, 0, 'delivery'); return eq(r.total, 900, 'total'); } },
  { id: 'TC-TOT-05', module: 'Order Total', scenario: 'Total rounding with decimal prices', pre: 'Item ₹333.33 x3, standard, card', steps: 'Calculate total', expected: 'Subtotal 999.99, delivery free, total = 999.99', priority: 'P2', type: 'Boundary',
    run: (c) => eq(c.calculateTotal({ items: [item(333.33, 3)], deliveryMethod: 'STANDARD', paymentMethod: 'CARD' }).total, 999.99, 'total') },
  { id: 'TC-TOT-06', module: 'Order Total', scenario: 'Invalid code does not change total and is flagged', pre: 'Item ₹1,000 x1, code BOGUS50, standard, card', steps: 'Calculate total', expected: 'Discount = 0, total = 1000, code error reported', priority: 'P2', type: 'Negative',
    run: (c) => { const r = c.calculateTotal({ items: [item(1000, 1)], code: 'BOGUS50', deliveryMethod: 'STANDARD', paymentMethod: 'CARD' }); eq(r.discount, 0, 'discount'); isTrue(Boolean(r.codeError), 'codeError reported'); return eq(r.total, 1000, 'total'); } },

  // ---------- ADDRESS ----------
  { id: 'TC-ADDR-01', module: 'Address', scenario: 'Fully valid address accepted', pre: 'All fields valid', steps: 'Validate address', expected: 'Valid, no errors', priority: 'P1', type: 'Functional',
    run: (c) => isTrue(c.validateAddress(VALID_ADDRESS).valid, 'valid') },
  { id: 'TC-ADDR-02', module: 'Address', scenario: 'Name shorter than 3 characters', pre: 'Name = "Ab"', steps: 'Validate address', expected: 'Invalid, name error', priority: 'P2', type: 'Boundary',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, name: 'Ab' }).valid, 'valid') },
  { id: 'TC-ADDR-03', module: 'Address', scenario: 'Name containing digits', pre: 'Name = "Sparsh123"', steps: 'Validate address', expected: 'Invalid, name error', priority: 'P3', type: 'Negative',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, name: 'Sparsh123' }).valid, 'valid') },
  { id: 'TC-ADDR-04', module: 'Address', scenario: 'Mobile with +91 prefix accepted', pre: 'Phone = +919876543210', steps: 'Validate address', expected: 'Valid', priority: 'P2', type: 'Functional',
    run: (c) => isTrue(c.validateAddress({ ...VALID_ADDRESS, phone: '+919876543210' }).valid, 'valid') },
  { id: 'TC-ADDR-05', module: 'Address', scenario: 'Mobile starting with 5 rejected', pre: 'Phone = 5876543210', steps: 'Validate address', expected: 'Invalid, phone error', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, phone: '5876543210' }).valid, 'valid') },
  { id: 'TC-ADDR-06', module: 'Address', scenario: 'Mobile with 9 digits rejected', pre: 'Phone = 987654321', steps: 'Validate address', expected: 'Invalid, phone error', priority: 'P2', type: 'Boundary',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, phone: '987654321' }).valid, 'valid') },
  { id: 'TC-ADDR-07', module: 'Address', scenario: 'Mobile containing letters rejected', pre: 'Phone = 98765abc10', steps: 'Validate address', expected: 'Invalid, phone error', priority: 'P3', type: 'Negative',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, phone: '98765abc10' }).valid, 'valid') },
  { id: 'TC-ADDR-08', module: 'Address', scenario: 'Valid PIN code accepted', pre: 'PIN = 302017', steps: 'Validate address', expected: 'Valid', priority: 'P2', type: 'Functional',
    run: (c) => isTrue(c.validateAddress({ ...VALID_ADDRESS, pincode: '302017' }).valid, 'valid') },
  { id: 'TC-ADDR-09', module: 'Address', scenario: 'PIN code starting with 0 rejected', pre: 'PIN = 012345', steps: 'Validate address', expected: 'Invalid, PIN error', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, pincode: '012345' }).valid, 'valid') },
  { id: 'TC-ADDR-10', module: 'Address', scenario: 'PIN code with 5 digits rejected', pre: 'PIN = 30201', steps: 'Validate address', expected: 'Invalid, PIN error', priority: 'P2', type: 'Boundary',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, pincode: '30201' }).valid, 'valid') },
  { id: 'TC-ADDR-11', module: 'Address', scenario: 'Address line shorter than 10 characters', pre: 'Line = "MG Road" (7 chars)', steps: 'Validate address', expected: 'Invalid, address error', priority: 'P3', type: 'Boundary',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, line: 'MG Road' }).valid, 'valid') },
  { id: 'TC-ADDR-12', module: 'Address', scenario: 'Missing city rejected', pre: 'City empty', steps: 'Validate address', expected: 'Invalid, city error', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, city: '' }).valid, 'valid') },
  { id: 'TC-ADDR-13', module: 'Address', scenario: 'Missing state rejected', pre: 'State empty', steps: 'Validate address', expected: 'Invalid, state error', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validateAddress({ ...VALID_ADDRESS, state: '' }).valid, 'valid') },

  // ---------- PAYMENT ----------
  { id: 'TC-PAY-01', module: 'Payment', scenario: 'Valid card accepted', pre: 'Card 4111 1111 1111 1111, expiry 12/30, CVV 123', steps: 'Validate payment', expected: 'Valid', priority: 'P1', type: 'Functional',
    run: (c) => isTrue(c.validatePayment(VALID_CARD, NOW).valid, 'valid') },
  { id: 'TC-PAY-02', module: 'Payment', scenario: 'Card failing Luhn check rejected', pre: 'Card 4111 1111 1111 1112', steps: 'Validate payment', expected: 'Invalid, card error', priority: 'P1', type: 'Negative',
    run: (c) => isFalse(c.validatePayment({ ...VALID_CARD, cardNumber: '4111 1111 1111 1112' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-03', module: 'Payment', scenario: 'Card with 15 digits rejected', pre: 'Card 4111 1111 1111 111', steps: 'Validate payment', expected: 'Invalid, card error', priority: 'P2', type: 'Boundary',
    run: (c) => isFalse(c.validatePayment({ ...VALID_CARD, cardNumber: '411111111111111' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-04', module: 'Payment', scenario: 'Card number without spaces accepted', pre: 'Card 4111111111111111', steps: 'Validate payment', expected: 'Valid', priority: 'P3', type: 'Functional',
    run: (c) => isTrue(c.validatePayment({ ...VALID_CARD, cardNumber: '4111111111111111' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-05', module: 'Payment', scenario: 'Expired card rejected', pre: 'Expiry 01/25, today Dec 2026', steps: 'Validate payment', expected: 'Invalid, expiry error', priority: 'P1', type: 'Negative',
    run: (c) => isFalse(c.validatePayment({ ...VALID_CARD, expiry: '01/25' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-06', module: 'Payment', scenario: 'Card expiring current month accepted', pre: 'Expiry 12/26, today 29 Dec 2026', steps: 'Validate payment', expected: 'Valid (valid through end of expiry month)', priority: 'P1', type: 'Boundary',
    run: (c) => isTrue(c.validatePayment({ ...VALID_CARD, expiry: '12/26' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-07', module: 'Payment', scenario: 'Expiry month 13 rejected', pre: 'Expiry 13/30', steps: 'Validate payment', expected: 'Invalid, expiry error', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validatePayment({ ...VALID_CARD, expiry: '13/30' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-08', module: 'Payment', scenario: 'CVV with 2 digits rejected', pre: 'CVV = 12', steps: 'Validate payment', expected: 'Invalid, CVV error', priority: 'P2', type: 'Boundary',
    run: (c) => isFalse(c.validatePayment({ ...VALID_CARD, cvv: '12' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-09', module: 'Payment', scenario: 'CVV containing letters rejected', pre: 'CVV = 12a', steps: 'Validate payment', expected: 'Invalid, CVV error', priority: 'P3', type: 'Negative',
    run: (c) => isFalse(c.validatePayment({ ...VALID_CARD, cvv: '12a' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-10', module: 'Payment', scenario: 'Valid UPI ID accepted', pre: 'UPI = sparsh@okhdfc', steps: 'Validate payment', expected: 'Valid', priority: 'P1', type: 'Functional',
    run: (c) => isTrue(c.validatePayment({ method: 'UPI', upiId: 'sparsh@okhdfc' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-11', module: 'Payment', scenario: 'UPI ID without @ rejected', pre: 'UPI = sparshokhdfc', steps: 'Validate payment', expected: 'Invalid, UPI error', priority: 'P2', type: 'Negative',
    run: (c) => isFalse(c.validatePayment({ method: 'UPI', upiId: 'sparshokhdfc' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-12', module: 'Payment', scenario: 'COD needs no payment fields', pre: 'Method COD, no card/UPI fields', steps: 'Validate payment', expected: 'Valid', priority: 'P1', type: 'Functional',
    run: (c) => isTrue(c.validatePayment({ method: 'COD' }, NOW).valid, 'valid') },
  { id: 'TC-PAY-13', module: 'Payment', scenario: 'Unknown payment method rejected', pre: 'Method = BITCOIN', steps: 'Validate payment', expected: 'Invalid, method error', priority: 'P3', type: 'Negative',
    run: (c) => isFalse(c.validatePayment({ method: 'BITCOIN' }, NOW).valid, 'valid') },

  // ---------- ORDER ----------
  { id: 'TC-ORD-01', module: 'Order', scenario: 'Successful standard-delivery order', pre: 'Valid cart ₹1,000, valid address, valid card', steps: 'Place order (standard)', expected: 'Order CONFIRMED, total 1000, estimate 3-5 days', priority: 'P1', type: 'Functional',
    run: (c) => { const r = c.placeOrder({ items: [item(1000, 1)], address: VALID_ADDRESS, payment: VALID_CARD, deliveryMethod: 'STANDARD' }, NOW); isTrue(r.success, 'success'); eq(r.order.status, 'CONFIRMED', 'status'); eq(r.order.total, 1000, 'total'); return eq(r.order.estimatedDelivery, '3-5 days', 'estimate'); } },
  { id: 'TC-ORD-02', module: 'Order', scenario: 'Successful express-delivery order', pre: 'Valid cart ₹1,000, valid address, valid card', steps: 'Place order (express)', expected: 'Order CONFIRMED, total 1099, estimate 1-2 days', priority: 'P1', type: 'Functional',
    run: (c) => { const r = c.placeOrder({ items: [item(1000, 1)], address: VALID_ADDRESS, payment: VALID_CARD, deliveryMethod: 'EXPRESS' }, NOW); isTrue(r.success, 'success'); eq(r.order.total, 1099, 'total'); return eq(r.order.estimatedDelivery, '1-2 days', 'estimate'); } },
  { id: 'TC-ORD-03', module: 'Order', scenario: 'Empty cart order blocked', pre: 'Cart empty, valid address/payment', steps: 'Place order', expected: 'Blocked with cart error', priority: 'P1', type: 'Negative',
    run: (c) => isFalse(c.placeOrder({ items: [], address: VALID_ADDRESS, payment: VALID_CARD, deliveryMethod: 'STANDARD' }, NOW).success, 'success') },
  { id: 'TC-ORD-04', module: 'Order', scenario: 'Invalid address blocks order', pre: 'Valid cart, PIN 012345, valid card', steps: 'Place order', expected: 'Blocked with address error', priority: 'P1', type: 'Negative',
    run: (c) => isFalse(c.placeOrder({ items: [item(1000, 1)], address: { ...VALID_ADDRESS, pincode: '012345' }, payment: VALID_CARD, deliveryMethod: 'STANDARD' }, NOW).success, 'success') },
  { id: 'TC-ORD-05', module: 'Order', scenario: 'Invalid payment blocks order', pre: 'Valid cart/address, Luhn-failing card', steps: 'Place order', expected: 'Blocked with payment error', priority: 'P1', type: 'Negative',
    run: (c) => isFalse(c.placeOrder({ items: [item(1000, 1)], address: VALID_ADDRESS, payment: { ...VALID_CARD, cardNumber: '4111111111111112' }, deliveryMethod: 'STANDARD' }, NOW).success, 'success') },
  { id: 'TC-ORD-06', module: 'Order', scenario: 'Quantity above limit blocks order', pre: 'Item qty 6, valid address/payment', steps: 'Place order', expected: 'Blocked with quantity error', priority: 'P1', type: 'Negative',
    run: (c) => isFalse(c.placeOrder({ items: [item(1000, 6)], address: VALID_ADDRESS, payment: VALID_CARD, deliveryMethod: 'STANDARD' }, NOW).success, 'success') },
  { id: 'TC-ORD-07', module: 'Order', scenario: 'Multiple problems reported together', pre: 'Empty cart + invalid PIN + expired card', steps: 'Place order', expected: 'Blocked, at least 3 errors reported at once', priority: 'P2', type: 'Negative',
    run: (c) => { const r = c.placeOrder({ items: [], address: { ...VALID_ADDRESS, pincode: '012345' }, payment: { ...VALID_CARD, expiry: '01/25' }, deliveryMethod: 'STANDARD' }, NOW); isFalse(r.success, 'success'); if (r.errors.length < 3) throw new Error(`errors: expected >=3, got ${r.errors.length}`); return `errors reported = ${r.errors.length}`; } },
  { id: 'TC-ORD-08', module: 'Order', scenario: 'Order ID format', pre: 'Valid everything', steps: 'Place order and inspect ID', expected: 'Order ID matches ORD- followed by 6 digits', priority: 'P3', type: 'Functional',
    run: (c) => { const r = c.placeOrder({ items: [item(1000, 1)], address: VALID_ADDRESS, payment: VALID_CARD, deliveryMethod: 'STANDARD' }, NOW); isTrue(/^ORD-\d{6}$/.test(r.order.id), 'id format'); return `order id = ${r.order.id}`; } },
];

module.exports = { cases, VALID_ADDRESS, VALID_CARD, NOW };
