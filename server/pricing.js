/**
 * Pricing rules for Mechanic-Flow.
 *
 * All money is handled in integer cents so totals never drift through floating
 * point arithmetic. The cash handling fee is mandatory: it is derived from the
 * subtotal on the server and is never accepted from the client.
 */

export const CASH_FEE_RATE = 0.1;
export const PAYMENT_METHODS = Object.freeze(['card', 'cash']);

export function isValidPaymentMethod(method) {
  return PAYMENT_METHODS.includes(method);
}

/**
 * Calculate a quote for the given line items and payment method.
 *
 * Cash payments carry a mandatory 10% handling fee. Card payments carry none.
 *
 * @param {{ items: Array<{priceCents: number, quantity?: number}>, paymentMethod: string }} input
 * @returns {{paymentMethod: string, currency: string, subtotalCents: number,
 *   cashFeeCents: number, cashFeeRate: number, cashFeeMandatory: boolean,
 *   totalCents: number, items: Array<{priceCents: number, quantity: number, lineTotalCents: number}>}}
 */
export function calculateQuote({ items, paymentMethod } = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('At least one line item is required');
  }
  if (!isValidPaymentMethod(paymentMethod)) {
    throw new Error(`Unsupported payment method: ${String(paymentMethod)}`);
  }

  const pricedItems = items.map((item) => {
    const priceCents = Number(item?.priceCents);
    const quantity = item?.quantity == null ? 1 : Number(item.quantity);
    if (!Number.isInteger(priceCents) || priceCents < 0) {
      throw new Error('Line item price must be a non-negative integer amount of cents');
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error('Line item quantity must be a positive integer');
    }
    return { priceCents, quantity, lineTotalCents: priceCents * quantity };
  });

  const subtotalCents = pricedItems.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const isCash = paymentMethod === 'cash';
  // 10% of the subtotal, rounded to the nearest cent.
  const cashFeeCents = isCash ? Math.round(subtotalCents * CASH_FEE_RATE) : 0;

  return {
    paymentMethod,
    currency: 'USD',
    items: pricedItems,
    subtotalCents,
    cashFeeCents,
    cashFeeRate: isCash ? CASH_FEE_RATE : 0,
    cashFeeMandatory: isCash,
    totalCents: subtotalCents + cashFeeCents,
  };
}

/** Format an integer amount of cents as a USD string, e.g. 18950 -> "189.50". */
export function formatCents(cents) {
  return (Number(cents) / 100).toFixed(2);
}
