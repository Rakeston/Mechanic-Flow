import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/index.js';

let server;
let baseUrl;

const VALID_CARD = {
  cardNumber: '4242 4242 4242 4242',
  cardName: 'Sam Carter',
  expMonth: 12,
  expYear: new Date().getFullYear() + 3,
  cvc: '123',
};

async function call(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server?.closeAllConnections?.();
  server?.close();
});

test('/api/time returns an authoritative server clock reading', async () => {
  const before = Date.now();
  const { status, data } = await call('/api/time');
  const after = Date.now();

  assert.equal(status, 200);
  assert.ok(data.serverTimeMs >= before && data.serverTimeMs <= after);
  assert.ok(typeof data.timeZone === 'string' && data.timeZone.length > 0);
});

test('cash quotes add the 10% fee and ignore client-supplied totals', async () => {
  const { status, data } = await call('/api/quote', {
    method: 'POST',
    body: {
      serviceId: 'brake-pads',
      paymentMethod: 'cash',
      // A malicious client trying to zero out the mandatory fee.
      cashFeeCents: 0,
      totalCents: 1,
    },
  });

  assert.equal(status, 200);
  assert.equal(data.quote.subtotalCents, 18950);
  assert.equal(data.quote.cashFeeCents, 1895);
  assert.equal(data.quote.totalCents, 20845);
  assert.equal(data.quote.cashFeeMandatory, true);
});

test('a cash booking cannot be dispatched until the 10% fee is paid by card', async () => {
  const booked = await call('/api/bookings', {
    method: 'POST',
    body: {
      serviceId: 'brake-pads',
      paymentMethod: 'cash',
      customerName: 'Dana Ruiz',
      vehicle: '2016 Honda Civic',
      address: '12 Elm Street, Austin, TX',
    },
  });

  assert.equal(booked.status, 201);
  const booking = booked.data.booking;
  assert.equal(booking.payment.method, 'cash');
  assert.equal(booking.payment.status, 'unpaid');
  assert.equal(booking.payment.feeCents, 1895);
  assert.equal(booking.payment.amountDueCents, 1895);
  assert.equal(booking.status, 'awaiting_payment');

  const blocked = await call(`/api/bookings/${booking.id}/tracking`, { method: 'POST' });
  assert.equal(blocked.status, 402);
  assert.match(blocked.data.error, /10% cash handling fee/);

  const paid = await call(`/api/bookings/${booking.id}/payment`, {
    method: 'POST',
    body: VALID_CARD,
  });
  assert.equal(paid.status, 201);
  assert.equal(paid.data.payment.status, 'paid');
  assert.equal(paid.data.payment.amountDueCents, 1895);
  assert.equal(paid.data.payment.cardBrand, 'visa');
  assert.equal(paid.data.payment.cardLast4, '4242');
  // The PAN and security code must never come back to the client.
  assert.ok(!JSON.stringify(paid.data).includes('4242 4242'));

  const dispatched = await call(`/api/bookings/${booking.id}/tracking`, { method: 'POST' });
  assert.equal(dispatched.status, 201);
  assert.ok(dispatched.data.session.id.startsWith('trk_'));

  await call(`/api/sessions/${dispatched.data.session.id}/stop`, { method: 'POST' });
});

test('an invalid card is rejected and the booking stays unpaid', async () => {
  const booked = await call('/api/bookings', {
    method: 'POST',
    body: { serviceId: 'oil-change', paymentMethod: 'cash' },
  });
  const bookingId = booked.data.booking.id;

  const declined = await call(`/api/bookings/${bookingId}/payment`, {
    method: 'POST',
    body: { ...VALID_CARD, cardNumber: '4242 4242 4242 4241' },
  });
  assert.equal(declined.status, 400);

  const expired = await call(`/api/bookings/${bookingId}/payment`, {
    method: 'POST',
    body: { ...VALID_CARD, expMonth: 1, expYear: 2020 },
  });
  assert.equal(expired.status, 400);
  assert.match(expired.data.error, /expired/);

  const booking = await call(`/api/bookings/${bookingId}`);
  assert.equal(booking.data.booking.payment.status, 'unpaid');

  const stillBlocked = await call(`/api/bookings/${bookingId}/tracking`, { method: 'POST' });
  assert.equal(stillBlocked.status, 402);
});

test('card payments charge the full total with no cash fee', async () => {
  const booked = await call('/api/bookings', {
    method: 'POST',
    body: { serviceId: 'diagnostic', paymentMethod: 'card' },
  });
  const booking = booked.data.booking;

  assert.equal(booking.payment.feeCents, 0);
  assert.equal(booking.payment.amountDueCents, 7500);

  const paid = await call(`/api/bookings/${booking.id}/payment`, {
    method: 'POST',
    body: VALID_CARD,
  });
  assert.equal(paid.status, 201);
  assert.equal(paid.data.payment.amountDueCents, 7500);

  const repeat = await call(`/api/bookings/${booking.id}/payment`, {
    method: 'POST',
    body: VALID_CARD,
  });
  assert.equal(repeat.status, 200);
  assert.equal(repeat.data.alreadyPaid, true);
});

test('chat timestamps come from the server clock, not the device clock', async () => {
  const booked = await call('/api/bookings', {
    method: 'POST',
    body: { serviceId: 'oil-change', paymentMethod: 'card' },
  });
  const bookingId = booked.data.booking.id;
  await call(`/api/bookings/${bookingId}/payment`, { method: 'POST', body: VALID_CARD });
  const started = await call(`/api/bookings/${bookingId}/tracking`, { method: 'POST' });
  const sessionId = started.data.session.id;

  const beforeSend = Date.now();
  const sent = await call(`/api/sessions/${sessionId}/messages`, {
    method: 'POST',
    body: {
      role: 'customer',
      text: 'Where are you parked?',
      // A device with a badly wrong clock trying to force its own timestamp.
      createdAtMs: 1,
      createdAt: '1999-01-01T00:00:00.000Z',
    },
  });
  const afterSend = Date.now();

  assert.equal(sent.status, 201);
  const message = sent.data.message;
  assert.ok(
    message.createdAtMs >= beforeSend && message.createdAtMs <= afterSend,
    `timestamp ${message.createdAtMs} should be within the send window`,
  );
  assert.equal(new Date(message.createdAtMs).toISOString(), message.createdAt);

  const second = await call(`/api/sessions/${sessionId}/messages`, {
    method: 'POST',
    body: { role: 'mechanic', text: 'Two streets away, silver van.' },
  });
  assert.equal(second.data.message.seq, message.seq + 1);

  const session = await call(`/api/sessions/${sessionId}`);
  const stamps = session.data.session.messages.map((entry) => entry.createdAtMs);
  assert.deepEqual(
    [...stamps].sort((a, b) => a - b),
    stamps,
    'messages must be ordered by server timestamp',
  );
  for (const stamp of stamps) {
    assert.ok(Math.abs(stamp - Date.now()) < 60_000, 'stored timestamps must be current server time');
  }

  await call(`/api/sessions/${sessionId}/stop`, { method: 'POST' });
});
