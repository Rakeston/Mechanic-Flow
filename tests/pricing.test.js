import test from 'node:test';
import assert from 'node:assert/strict';
import { CASH_FEE_RATE, calculateQuote, formatCents } from '../server/pricing.js';

test('cash payments carry a mandatory 10% fee on top of the subtotal', () => {
  const quote = calculateQuote({ items: [{ priceCents: 18950 }], paymentMethod: 'cash' });

  assert.equal(CASH_FEE_RATE, 0.1);
  assert.equal(quote.subtotalCents, 18950);
  assert.equal(quote.cashFeeCents, 1895);
  assert.equal(quote.cashFeeRate, 0.1);
  assert.equal(quote.cashFeeMandatory, true);
  assert.equal(quote.totalCents, 20845);
});

test('card payments have no cash fee', () => {
  const quote = calculateQuote({ items: [{ priceCents: 18950 }], paymentMethod: 'card' });

  assert.equal(quote.cashFeeCents, 0);
  assert.equal(quote.cashFeeRate, 0);
  assert.equal(quote.cashFeeMandatory, false);
  assert.equal(quote.totalCents, 18950);
});

test('the cash fee rounds to the nearest cent', () => {
  const quote = calculateQuote({ items: [{ priceCents: 14999 }], paymentMethod: 'cash' });

  // 10% of 149.99 is 14.999, which must round to 15.00 rather than truncate.
  assert.equal(quote.cashFeeCents, 1500);
  assert.equal(quote.totalCents, 16499);
  assert.equal(formatCents(quote.totalCents), '164.99');
});

test('quantities multiply before the fee is applied', () => {
  const quote = calculateQuote({
    items: [{ priceCents: 4500, quantity: 2 }],
    paymentMethod: 'cash',
  });

  assert.equal(quote.subtotalCents, 9000);
  assert.equal(quote.cashFeeCents, 900);
  assert.equal(quote.totalCents, 9900);
});

test('unsupported payment methods are rejected', () => {
  assert.throws(
    () => calculateQuote({ items: [{ priceCents: 100 }], paymentMethod: 'cheque' }),
    /Unsupported payment method/,
  );
  assert.throws(() => calculateQuote({ items: [], paymentMethod: 'cash' }), /line item/i);
});

test('invalid amounts are rejected instead of producing a bogus total', () => {
  assert.throws(
    () => calculateQuote({ items: [{ priceCents: 12.5 }], paymentMethod: 'cash' }),
    /integer amount of cents/,
  );
  assert.throws(
    () => calculateQuote({ items: [{ priceCents: 100, quantity: 0 }], paymentMethod: 'cash' }),
    /positive integer/,
  );
});
