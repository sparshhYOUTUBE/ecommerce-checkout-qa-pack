'use strict';
/**
 * Demo e-commerce checkout logic (portfolio project, sample application).
 * Plain JavaScript, zero dependencies. Rules are documented in TEST_PLAN.md.
 */

const MAX_QTY_PER_ITEM = 5;
const FREE_DELIVERY_THRESHOLD = 499;
const STANDARD_DELIVERY_CHARGE = 49;
const EXPRESS_DELIVERY_CHARGE = 99;
const COD_FEE = 25;

const DISCOUNT_CODES = {
  WELCOME10: { percent: 10, minSubtotal: 999, maxDiscount: 300 },
  FEST20: { percent: 20, minSubtotal: 2499, maxDiscount: 800 },
  FREESHIP: { percent: 0, minSubtotal: 0, maxDiscount: 0 },
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

function calculateSubtotal(items) {
  const total = (items || []).reduce((sum, it) => sum + it.price * it.quantity, 0);
  return round2(total);
}

function validateCart(items) {
  const errors = [];
  if (!items || items.length === 0) {
    errors.push({ field: 'cart', message: 'Cart is empty' });
    return { valid: false, errors };
  }
  items.forEach((it, i) => {
    if (!Number.isInteger(it.quantity) || it.quantity < 1) {
      errors.push({ field: `items[${i}].quantity`, message: 'Quantity must be a whole number of at least 1' });
    } else if (it.quantity > MAX_QTY_PER_ITEM) {
      errors.push({ field: `items[${i}].quantity`, message: `Maximum ${MAX_QTY_PER_ITEM} units per item` });
    } else if (typeof it.stock === 'number' && it.quantity > it.stock) {
      errors.push({ field: `items[${i}].quantity`, message: 'Quantity exceeds available stock' });
    }
  });
  return { valid: errors.length === 0, errors };
}

function applyDiscount(subtotal, code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return { valid: true, code: null, discount: 0, error: null };
  const rule = DISCOUNT_CODES[normalized];
  if (!rule) return { valid: false, code: normalized, discount: 0, error: 'Invalid discount code' };
  if (subtotal < rule.minSubtotal) {
    return { valid: false, code: normalized, discount: 0, error: `Code requires a minimum subtotal of ₹${rule.minSubtotal}` };
  }
  const discount = Math.min(round2((subtotal * rule.percent) / 100), rule.maxDiscount);
  return { valid: true, code: normalized, discount, error: null };
}

function calculateDelivery({ subtotal, discount = 0, method = 'STANDARD', code = null }) {
  const normalizedCode = String(code || '').trim().toUpperCase();
  if (method === 'EXPRESS') {
    return normalizedCode === 'FREESHIP' ? 50 : EXPRESS_DELIVERY_CHARGE;
  }
  if (normalizedCode === 'FREESHIP') return 0;
  const net = subtotal - discount;
  return net >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
}

function calculateTotal({ items, code = null, deliveryMethod = 'STANDARD', paymentMethod = 'CARD' }) {
  const subtotal = calculateSubtotal(items);
  const discountResult = applyDiscount(subtotal, code);
  const discount = discountResult.discount;
  const delivery = calculateDelivery({
    subtotal, discount, method: deliveryMethod,
    code: discountResult.valid ? discountResult.code : null,
  });
  const codFee = paymentMethod === 'COD' ? COD_FEE : 0;
  return {
    subtotal,
    discount,
    delivery,
    codFee,
    total: round2(subtotal - discount + delivery + codFee),
    codeError: discountResult.valid ? null : discountResult.error,
  };
}

function validateAddress(address) {
  const a = address || {};
  const errors = [];
  const name = String(a.name || '').trim();
  if (name.length < 3 || !/^[A-Za-z ]+$/.test(name)) {
    errors.push({ field: 'name', message: 'Enter a valid name (at least 3 letters)' });
  }
  const phone = String(a.phone || '').replace(/^\+91/, '');
  if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.push({ field: 'phone', message: 'Enter a valid 10-digit mobile number' });
  }
  if (!/^[1-9]\d{5}$/.test(String(a.pincode || ''))) {
    errors.push({ field: 'pincode', message: 'Enter a valid 6-digit PIN code' });
  }
  if (String(a.line || '').trim().length < 10) {
    errors.push({ field: 'line', message: 'Enter a complete address (at least 10 characters)' });
  }
  if (!String(a.city || '').trim()) errors.push({ field: 'city', message: 'City is required' });
  if (!String(a.state || '').trim()) errors.push({ field: 'state', message: 'State is required' });
  return { valid: errors.length === 0, errors };
}

function luhnValid(digits) {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

function validatePayment(payment, now = new Date()) {
  const p = payment || {};
  const errors = [];
  if (p.method === 'COD') {
    return { valid: true, errors };
  }
  if (p.method === 'UPI') {
    if (!/^[A-Za-z0-9._-]{2,}@[A-Za-z]{2,}$/.test(String(p.upiId || ''))) {
      errors.push({ field: 'upiId', message: 'Enter a valid UPI ID (name@bank)' });
    }
    return { valid: errors.length === 0, errors };
  }
  if (p.method !== 'CARD') {
    errors.push({ field: 'method', message: 'Unsupported payment method' });
    return { valid: false, errors };
  }
  const digits = String(p.cardNumber || '').replace(/[\s-]/g, '');
  if (!/^\d{16}$/.test(digits) || !luhnValid(digits)) {
    errors.push({ field: 'cardNumber', message: 'Enter a valid 16-digit card number' });
  }
  const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(String(p.expiry || ''));
  if (!expiryMatch || Number(expiryMatch[1]) < 1 || Number(expiryMatch[1]) > 12) {
    errors.push({ field: 'expiry', message: 'Enter expiry as MM/YY' });
  } else {
    // A card is valid through the end of its expiry month.
    const expiryDate = new Date(2000 + Number(expiryMatch[2]), Number(expiryMatch[1]), 0, 23, 59, 59);
    if (expiryDate < now) {
      errors.push({ field: 'expiry', message: 'Card has expired' });
    }
  }
  if (!/^\d{3}$/.test(String(p.cvv || ''))) {
    errors.push({ field: 'cvv', message: 'Enter the 3-digit CVV' });
  }
  return { valid: errors.length === 0, errors };
}

let orderCounter = 100000;
function placeOrder({ items, address, payment, code = null, deliveryMethod = 'STANDARD' }, now = new Date()) {
  const errors = [];
  const cart = validateCart(items);
  if (!cart.valid) errors.push(...cart.errors);
  const addr = validateAddress(address);
  if (!addr.valid) errors.push(...addr.errors);
  const pay = validatePayment(payment, now);
  if (!pay.valid) errors.push(...pay.errors);
  if (errors.length > 0) return { success: false, errors };

  const totals = calculateTotal({ items, code, deliveryMethod, paymentMethod: payment.method });
  if (totals.codeError) return { success: false, errors: [{ field: 'code', message: totals.codeError }] };

  orderCounter += 1;
  return {
    success: true,
    errors: [],
    order: {
      id: `ORD-${orderCounter}`,
      status: 'CONFIRMED',
      items: items.map((it) => ({ ...it })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      delivery: totals.delivery,
      codFee: totals.codFee,
      total: totals.total,
      estimatedDelivery: deliveryMethod === 'EXPRESS' ? '1-2 days' : '3-5 days',
    },
  };
}

module.exports = {
  calculateSubtotal,
  validateCart,
  applyDiscount,
  calculateDelivery,
  calculateTotal,
  validateAddress,
  validatePayment,
  placeOrder,
};
