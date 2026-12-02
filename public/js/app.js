import { api, el, money } from './api.js';
import {
  createServerClock,
  formatClockTime,
  formatDayLabel,
  formatFullDateTime,
  formatOffset,
  formatRelative,
} from './clock.js';

const clock = createServerClock();

const state = {
  services: [],
  paymentMethod: 'card',
  booking: null,
  session: null,
  messages: [],
  stream: null,
  lastGpsAtMs: null,
  paid: false,
};

const $ = (selector) => document.querySelector(selector);

function setAlert(node, message) {
  if (!node) return;
  node.hidden = !message;
  node.textContent = message || '';
}

/* ---------------------------------------------------------------- quoting */

async function refreshQuote() {
  const serviceId = $('#service').value;
  if (!serviceId) return;
  const box = $('#quote');
  try {
    const { quote } = await api('/api/quote', {
      method: 'POST',
      body: { serviceId, paymentMethod: state.paymentMethod },
    });
    renderQuote(quote);
  } catch (error) {
    box.replaceChildren(el('p', 'hint', `Could not price this job: ${error.message}`));
  }
}

function renderQuote(quote) {
  const box = $('#quote');
  const rows = [
    ['Service subtotal', money(quote.subtotalCents), ''],
    [
      'Mandatory cash handling fee (10%)',
      quote.cashFeeCents ? money(quote.cashFeeCents) : 'Not applicable — paying by card',
      quote.cashFeeCents ? 'fee-row fee' : '',
    ],
    ['Service total', money(quote.totalCents), ''],
    [
      'Due now by credit or debit card',
      money(quote.paymentMethod === 'cash' ? quote.cashFeeCents : quote.totalCents),
      'fee-row total',
    ],
  ];

  const fragment = document.createDocumentFragment();
  for (const [label, value, className] of rows) {
    const row = el('div', `fee-row ${className}`.trim());
    row.append(el('span', null, label), el('strong', null, value));
    fragment.append(row);
  }

  if (quote.paymentMethod === 'cash') {
    fragment.append(
      el(
        'p',
        'hint',
        `Cash jobs need the 10% fee (${money(quote.cashFeeCents)}) paid by card before dispatch. The remaining ${money(quote.subtotalCents)} is paid in cash to the mechanic.`,
      ),
    );
  }

  box.replaceChildren(fragment);
}

/* --------------------------------------------------------------- booking */

async function onBook(event) {
  event.preventDefault();
  setAlert($('#booking-error'), '');

  const payload = {
    serviceId: $('#service').value,
    paymentMethod: state.paymentMethod,
    customerName: $('#customer').value,
    vehicle: $('#vehicle').value,
    address: $('#address').value,
  };

  if (!payload.serviceId || !payload.vehicle.trim() || !payload.customerName.trim()) {
    setAlert($('#booking-error'), 'Add the service, your vehicle and your name to continue.');
    return;
  }

  const button = $('#book-btn');
  button.disabled = true;
  try {
    const { booking } = await api('/api/bookings', { method: 'POST', body: payload });
    state.booking = booking;
    openPaymentStep(booking);
  } catch (error) {
    setAlert($('#booking-error'), error.message);
  } finally {
    button.disabled = false;
  }
}

function openPaymentStep(booking) {
  const isCash = booking.payment.method === 'cash';
  $('#payment-panel').hidden = false;
  $('#payment-pill').textContent = `${money(booking.payment.amountDueCents)} due now`;
  $('#payment-pill').classList.remove('ok');

  const notice = $('#payment-notice');
  notice.hidden = false;
  if (isCash) {
    notice.textContent = `Cash job ${booking.id}: the mandatory 10% cash handling fee of ${money(
      booking.payment.feeCents,
    )} must be paid by credit or debit card before the technician can be en route. The remaining ${money(
      booking.payment.totalCents - booking.payment.feeCents,
    )} is paid in cash to the mechanic.`;
  } else {
    notice.textContent = `Card job ${booking.id}: ${money(
      booking.payment.amountDueCents,
    )} is charged now and your mechanic is dispatched as soon as the payment clears.`;
  }

  $('#pay-btn').textContent = `Pay ${money(booking.payment.amountDueCents)} by card`;
  $('#receipt').hidden = true;
  $('#payment-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('#card-name').focus({ preventScroll: true });
}

async function onPay(event) {
  event.preventDefault();
  if (!state.booking) return;
  setAlert($('#payment-error'), '');

  const button = $('#pay-btn');
  button.disabled = true;

  try {
    const { booking, payment } = await api(`/api/bookings/${state.booking.id}/payment`, {
      method: 'POST',
      body: {
        cardNumber: $('#card-number').value,
        cardName: $('#card-name').value,
        expMonth: Number($('#card-exp-month').value),
        expYear: Number($('#card-exp-year').value),
        cvc: $('#card-cvc').value,
      },
    });

    state.booking = booking;
    state.paid = true;
    renderReceipt(payment, booking);
    $('#payment-form')
      .querySelectorAll('input')
      .forEach((input) => {
        input.value = '';
      });
    $('#payment-pill').textContent = 'Paid — dispatching';
    $('#payment-pill').classList.add('ok');

    await startTracking(booking);
  } catch (error) {
    setAlert($('#payment-error'), error.message);
  } finally {
    button.disabled = false;
  }
}

function renderReceipt(payment, booking) {
  const receipt = $('#receipt');
  const lines = [
    `Paid ${money(payment.amountDueCents)} with ${payment.cardBrand} ending ${payment.cardLast4}.`,
    `Receipt ${payment.receiptId} · processor ${payment.processor} (sandbox, no real charge).`,
    `Paid at ${formatFullDateTime(payment.paidAtMs)}.`,
  ];
  if (booking.payment.method === 'cash') {
    lines.push(
      `Cash balance payable to the mechanic: ${money(
        booking.payment.totalCents - booking.payment.feeCents,
      )}.`,
    );
  }
  receipt.hidden = false;
  receipt.replaceChildren(...lines.map((line) => el('span', null, line)));
}

/* -------------------------------------------------------------- tracking */

async function startTracking(booking) {
  const { session } = await api(`/api/bookings/${booking.id}/tracking`, { method: 'POST' });
  state.session = session;
  state.messages = [...(session.messages ?? [])];
  state.lastGpsAtMs = session.latestPosition?.atMs ?? null;

  $('#tracking-locked').hidden = true;
  $('#tracking-body').hidden = false;
  $('#dispatch-pill').textContent = 'Mechanic dispatched';
  $('#dispatch-pill').classList.add('ok');
  $('#tracking-status').textContent = `${session.mechanic.name} is en route to ${session.route.destinationLabel}`;
  $('#mechanic-name').textContent = session.mechanic.name;

  updateEta(session);
  renderMap();
  renderMessages();
  updateGpsFreshness();
  connectStream(session.id);
}

function updateEta(session) {
  $('#eta').textContent = session.etaMinutes === 0 ? 'Arrived' : `${session.etaMinutes} min`;
  $('#progress').textContent = `${Math.round((session.progress ?? 0) * 100)}%`;
}

function connectStream(sessionId) {
  state.stream?.close();
  const stream = new EventSource(`/api/sessions/${sessionId}/stream`);
  state.stream = stream;

  stream.onmessage = (event) => {
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      return;
    }
    clock.observe(payload.serverTimeMs);
    updateClockStatus();

    if (payload.type === 'hello') {
      state.session = payload.session;
      state.messages = [...payload.session.messages];
      state.lastGpsAtMs = payload.session.latestPosition?.atMs ?? state.lastGpsAtMs;
      updateEta(payload.session);
      renderMap();
      renderMessages();
    } else if (payload.type === 'position') {
      state.session.latestPosition = payload.position;
      state.session.progress = payload.position.progress;
      state.session.etaMinutes = payload.position.etaMinutes;
      state.session.positions = [...(state.session.positions ?? []), payload.position].slice(-40);
      state.lastGpsAtMs = payload.position.atMs;
      updateEta(state.session);
      renderMap();
      updateGpsFreshness();
    } else if (payload.type === 'message') {
      upsertMessage(payload.message);
    }
  };

  stream.onerror = () => {
    const dot = $('#clock-dot');
    dot.classList.add('warn');
    $('#clock-text').textContent = 'Live stream reconnecting…';
  };
}

/* ------------------------------------------------------------------- map */

const MAP_WIDTH = 400;
const MAP_HEIGHT = 260;

function project({ lat, lng }) {
  const { start, end } = state.session.route;
  const minLat = Math.min(start.lat, end.lat) - 0.006;
  const maxLat = Math.max(start.lat, end.lat) + 0.006;
  const minLng = Math.min(start.lng, end.lng) - 0.006;
  const maxLng = Math.max(start.lng, end.lng) + 0.006;
  const x = ((lng - minLng) / (maxLng - minLng)) * (MAP_WIDTH - 68) + 34;
  const y = (1 - (lat - minLat) / (maxLat - minLat)) * (MAP_HEIGHT - 68) + 34;
  return {
    x: Math.min(MAP_WIDTH - 14, Math.max(14, x)),
    y: Math.min(MAP_HEIGHT - 14, Math.max(14, y)),
  };
}

function renderMap() {
  if (!state.session) return;
  const { start, end } = state.session.route;
  const startPoint = project(start);
  const endPoint = project(end);

  $('#route-line').setAttribute(
    'points',
    `${startPoint.x},${startPoint.y} ${endPoint.x},${endPoint.y}`,
  );
  $('#customer-pin').setAttribute('cx', String(endPoint.x));
  $('#customer-pin').setAttribute('cy', String(endPoint.y));

  const trail = (state.session.positions ?? []).map((position) => {
    const point = project(position);
    return `${point.x},${point.y}`;
  });
  $('#trail-line').setAttribute('points', trail.join(' '));

  const latest = state.session.latestPosition ?? start;
  const mechanicPoint = project(latest);
  $('#mechanic-pin').setAttribute('cx', String(mechanicPoint.x));
  $('#mechanic-pin').setAttribute('cy', String(mechanicPoint.y));
  $('#mechanic-halo').setAttribute('cx', String(mechanicPoint.x));
  $('#mechanic-halo').setAttribute('cy', String(mechanicPoint.y));

  const label = $('#mechanic-label');
  label.setAttribute('x', String(Math.min(MAP_WIDTH - 110, mechanicPoint.x + 12)));
  label.setAttribute('y', String(Math.max(14, mechanicPoint.y - 10)));
  label.textContent = latest.label ?? '';
}

/* ------------------------------------------------------------------ chat */

function upsertMessage(message) {
  if (!message || state.messages.some((entry) => entry.id === message.id)) return;
  state.messages.push(message);
  state.messages.sort((a, b) => a.seq - b.seq);
  renderMessages();
}

function renderMessages() {
  const list = $('#messages');
  if (!list) return;
  const fragment = document.createDocumentFragment();
  let lastDay = '';

  for (const message of [...state.messages].sort((a, b) => a.seq - b.seq)) {
    const day = formatDayLabel(message.createdAtMs);
    if (day !== lastDay) {
      fragment.append(el('div', 'chat-day', day));
      lastDay = day;
    }

    const article = el('article', `msg msg-${message.role}`);
    article.dataset.created = String(message.createdAtMs);

    const header = el('header');
    header.append(el('span', 'author', message.author));

    const stamp = el('time', 'stamp', formatClockTime(message.createdAtMs));
    stamp.dateTime = message.createdAt;
    stamp.title = `${formatFullDateTime(message.createdAtMs)} — server timestamp, shown in your timezone`;
    header.append(stamp);

    const ago = el('span', 'ago', formatRelative(message.createdAtMs, clock.now()));
    header.append(ago);

    article.append(header, el('p', null, message.text));
    fragment.append(article);
  }

  if (!state.messages.length) {
    fragment.append(el('p', 'hint', 'No messages yet — say hello to your mechanic.'));
  }

  list.replaceChildren(fragment);
  list.scrollTop = list.scrollHeight;
}

function updateAgoLabels() {
  const now = clock.now();
  document.querySelectorAll('.msg[data-created]').forEach((node) => {
    const created = Number(node.dataset.created);
    const ago = node.querySelector('.ago');
    if (ago && Number.isFinite(created)) ago.textContent = formatRelative(created, now);
  });
}

async function onSend(event) {
  event.preventDefault();
  setAlert($('#chat-error'), '');
  const input = $('#chat-text');
  const text = input.value.trim();
  if (!text || !state.session) return;

  input.value = '';
  try {
    const { message } = await api(`/api/sessions/${state.session.id}/messages`, {
      method: 'POST',
      body: { text, role: $('#chat-role').value },
    });
    upsertMessage(message);
  } catch (error) {
    setAlert($('#chat-error'), error.message);
    input.value = text;
  }
}

/* ----------------------------------------------------------------- clock */

function updateClockStatus() {
  const dot = $('#clock-dot');
  const text = $('#clock-text');
  if (clock.synced) {
    dot.classList.remove('warn');
    text.textContent = `Server clock synced · device offset ${formatOffset(
      clock.offsetMs,
    )} · ${formatClockTime(clock.now())}`;
  } else {
    dot.classList.add('warn');
    text.textContent = 'Using this device clock — not synced with the server yet';
  }
}

function updateGpsFreshness() {
  const badge = $('#gps-freshness');
  if (!state.lastGpsAtMs) {
    badge.textContent = 'GPS waiting…';
    return;
  }
  badge.textContent = `GPS updated ${formatRelative(state.lastGpsAtMs, clock.now())}`;
}

/* ------------------------------------------------------------------ boot */

function bindEvents() {
  document.querySelectorAll('.method').forEach((label) => {
    label.addEventListener('click', () => {
      document.querySelectorAll('.method').forEach((node) => node.classList.remove('selected'));
      label.classList.add('selected');
    });
  });

  document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      state.paymentMethod = radio.value;
      refreshQuote();
    });
  });

  $('#service').addEventListener('change', refreshQuote);
  $('#booking-form').addEventListener('submit', onBook);
  $('#payment-form').addEventListener('submit', onPay);
  $('#chat-form').addEventListener('submit', onSend);
  $('#card-number').addEventListener('input', (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 19);
    event.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
  });
}

async function boot() {
  bindEvents();

  clock.sync().then(updateClockStatus).catch(updateClockStatus);
  setInterval(updateClockStatus, 10000);
  setInterval(updateAgoLabels, 10000);
  setInterval(updateGpsFreshness, 10000);
  setInterval(() => clock.sync().then(updateClockStatus).catch(() => {}), 300000);

  try {
    const { services } = await api('/api/services');
    state.services = services;
    const select = $('#service');
    select.replaceChildren(
      ...services.map((service) => {
        const option = el('option', null, `${service.name} — ${money(service.priceCents)}`);
        option.value = service.id;
        return option;
      }),
    );
    await refreshQuote();
  } catch (error) {
    setAlert($('#booking-error'), `Could not load services: ${error.message}`);
  }
}

boot();
