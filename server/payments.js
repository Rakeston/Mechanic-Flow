/**
 * Card handling for Mechanic-Flow.
 *
 * Card details are validated here and then reduced to a brand plus last four
 * digits. The full number and security code are never stored or logged.
 *
 * The charge itself runs through a sandbox processor by default so the
 * dispatch flow can be exercised without moving money. A live gateway is
 * plugged in at `chargeCard` once provider credentials exist.
 */
import { randomUUID } from 'node:crypto';

export const CASH_FEE_POLICY =
  'Cash customers pay a mandatory 10% cash handling fee by credit or debit card before a mechanic can be dispatched.';

const BRANDS = [
  { brand: 'visa', test: /^4\d{12}(\d{3})?(\d{3})?$/ },
  { brand: 'mastercard', test: /^(5[1-5]\d{14}|2(2[2-9]\d{12}|[3-6]\d{13}|7[01]\d{12}|720\d{12}))$/ },
  { brand: 'amex', test: /^3[47]\d{13}$/ },
  { brand: 'discover', test: /^6(?:011|5\d{2})\d{12}$/ },
];

export function normalizeCardNumber(value) {
  return String(value ?? '').replace(/[\s-]+/g, '');
}

export function luhnValid(digits) {
  if (!/^\d{12,19}$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

export function detectBrand(digits) {
  const match = BRANDS.find((entry) => entry.test.test(digits));
  return match ? match.brand : 'card';
}

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

/**
 * Validate a card payment form.
 * @returns {{brand: string, last4: string}} safe, non-sensitive card summary
 */
export function validateCard(input = {}, now = new Date()) {
  const digits = normalizeCardNumber(input.cardNumber);
  if (!/^\d{13,19}$/.test(digits)) throw invalid('Enter a valid credit or debit card number');
  if (!luhnValid(digits)) throw invalid('That card number did not pass the checksum test');

  const name = String(input.cardName ?? '').trim();
  if (name.length < 2) throw invalid('Enter the name printed on the card');

  const expMonth = Number(input.expMonth);
  const rawYear = Number(input.expYear);
  if (!Number.isInteger(expMonth) || expMonth < 1 || expMonth > 12) {
    throw invalid('Enter a valid expiry month (01-12)');
  }
  if (!Number.isInteger(rawYear)) throw invalid('Enter a valid expiry year');
  const expYear = rawYear < 100 ? 2000 + rawYear : rawYear;
  // A card is valid through the last day of its expiry month.
  const expiresAt = new Date(Date.UTC(expYear, expMonth, 1));
  if (expiresAt <= now) throw invalid('That card has expired');

  const cvc = String(input.cvc ?? '').trim();
  if (!/^\d{3,4}$/.test(cvc)) throw invalid('Enter the 3 or 4 digit security code');

  return { brand: detectBrand(digits), last4: digits.slice(-4) };
}

/**
 * Charge a card. Sandbox processor: it records an authorised charge and returns
 * a receipt. Swap the body for a gateway call when live credentials exist.
 */
export function chargeCard({ amountCents, card, reference }) {
  const amount = Number(amountCents);
  if (!Number.isInteger(amount) || amount <= 0) {
    throw invalid('Charge amount must be a positive amount of cents');
  }
  const chargedAtMs = Date.now();
  return {
    processor: 'sandbox',
    receiptId: `rcpt_${randomUUID().slice(0, 10)}`,
    reference,
    amountCents: amount,
    brand: card.brand,
    last4: card.last4,
    chargedAtMs,
  };
}
