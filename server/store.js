/**
 * In-memory data store for services, mechanics, bookings and tracking sessions.
 *
 * Chat messages get their timestamps from the server clock at the moment they
 * are accepted, so the live chat during GPS tracking never depends on a
 * customer or mechanic device clock being correct.
 */
import { randomUUID } from 'node:crypto';
import { calculateQuote } from './pricing.js';

export const services = [
  {
    id: 'oil-change',
    name: 'Oil & Filter Change',
    priceCents: 8900,
    minutes: 45,
    description: 'Full synthetic oil, new filter and a 20-point fluid check at your driveway.',
  },
  {
    id: 'brake-pads',
    name: 'Brake Pad Replacement',
    priceCents: 18950,
    minutes: 90,
    description: 'Front or rear pads, rotor inspection and a road test by a certified mechanic.',
  },
  {
    id: 'battery',
    name: 'Battery Replacement',
    priceCents: 14999,
    minutes: 30,
    description: 'New battery, terminal clean-up and a charging system test.',
  },
  {
    id: 'diagnostic',
    name: 'Diagnostic Scan',
    priceCents: 7500,
    minutes: 40,
    description: 'OBD-II scan, fault tracing and a written report of what needs attention.',
  },
  {
    id: 'tire-rotation',
    name: 'Tire Rotation & Balance',
    priceCents: 4500,
    minutes: 25,
    description: 'Four-wheel rotation, pressure set and tread depth check.',
  },
  {
    id: 'full-service',
    name: 'Full Service Inspection',
    priceCents: 29900,
    minutes: 120,
    description: 'Oil, filters, brakes, suspension and a 60-point inspection before your trip.',
  },
];

export const mechanics = [
  {
    id: 'm-1',
    name: 'Alicia Reyes',
    specialty: 'Brakes & suspension',
    rating: 4.9,
    jobs: 412,
    location: { lat: 30.2672, lng: -97.7431 },
  },
  {
    id: 'm-2',
    name: 'Marcus Hill',
    specialty: 'Electrical & diagnostics',
    rating: 4.8,
    jobs: 356,
    location: { lat: 30.25, lng: -97.76 },
  },
  {
    id: 'm-3',
    name: 'Priya Raman',
    specialty: 'Engine & drivetrain',
    rating: 5.0,
    jobs: 289,
    location: { lat: 30.2905, lng: -97.721 },
  },
];

export const CUSTOMER_LOCATION = {
  lat: 30.2849,
  lng: -97.7341,
  label: 'Customer driveway, Austin, TX',
};

const bookings = new Map();
const sessions = new Map();

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function notFound(message) {
  const error = new Error(message);
  error.status = 404;
  return error;
}

function cleanText(value, maxLength) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function listServices() {
  return services.map((service) => ({
    ...service,
    pricing: {
      card: calculateQuote({ items: [{ priceCents: service.priceCents }], paymentMethod: 'card' }),
      cash: calculateQuote({ items: [{ priceCents: service.priceCents }], paymentMethod: 'cash' }),
    },
  }));
}

export function getService(id) {
  return services.find((service) => service.id === id) ?? null;
}

export function getMechanic(id) {
  return mechanics.find((mechanic) => mechanic.id === id) ?? null;
}

export function quoteService({ serviceId, paymentMethod }) {
  const service = getService(serviceId);
  if (!service) throw badRequest('Unknown service');
  try {
    return calculateQuote({
      items: [{ priceCents: service.priceCents }],
      paymentMethod,
    });
  } catch (error) {
    throw badRequest(error.message);
  }
}

export function createBooking(input = {}) {
  const service = getService(input.serviceId);
  if (!service) throw badRequest('Unknown service');

  // The quote is always recalculated here: any client-supplied fee or total is ignored.
  const quote = quoteService({ serviceId: service.id, paymentMethod: input.paymentMethod });
  const mechanic = mechanics[services.indexOf(service) % mechanics.length];
  const createdAtMs = Date.now();

  const booking = {
    id: `bk_${randomUUID().slice(0, 8)}`,
    status: 'confirmed',
    serviceId: service.id,
    serviceName: service.name,
    serviceMinutes: service.minutes,
    paymentMethod: quote.paymentMethod,
    quote,
    customer: {
      name: cleanText(input.customerName, 80) || 'Guest customer',
      vehicle: cleanText(input.vehicle, 80) || 'Vehicle not specified',
      address: cleanText(input.address, 160) || CUSTOMER_LOCATION.label,
    },
    mechanic: { id: mechanic.id, name: mechanic.name, rating: mechanic.rating },
    createdAtMs,
    createdAt: new Date(createdAtMs).toISOString(),
  };

  bookings.set(booking.id, booking);
  return booking;
}

export function getBooking(id) {
  return bookings.get(id) ?? null;
}

export function serializeBooking(booking) {
  if (!booking) return null;
  return { ...booking, quote: { ...booking.quote, items: booking.quote.items.map((item) => ({ ...item })) } };
}

function emit(session, event) {
  for (const listener of session.listeners) {
    try {
      listener(event);
    } catch {
      // A broken client stream must never break the tracking session.
    }
  }
}

export function subscribe(session, listener) {
  session.listeners.add(listener);
  return () => session.listeners.delete(listener);
}

export function findSessionByBooking(bookingId) {
  for (const session of sessions.values()) {
    if (session.bookingId === bookingId) return session;
  }
  return null;
}

export function getSession(id) {
  return sessions.get(id) ?? null;
}

export function createSession(bookingId) {
  const booking = bookings.get(bookingId);
  if (!booking) throw notFound('Booking not found');

  const existing = findSessionByBooking(bookingId);
  if (existing) return existing;

  const mechanic = getMechanic(booking.mechanic.id) ?? mechanics[0];
  const session = {
    id: `trk_${randomUUID().slice(0, 8)}`,
    bookingId,
    mechanicId: mechanic.id,
    mechanicName: mechanic.name,
    startedAtMs: Date.now(),
    status: 'en_route',
    progress: 0,
    etaMinutes: 18,
    route: {
      start: { lat: mechanic.location.lat, lng: mechanic.location.lng },
      end: { lat: CUSTOMER_LOCATION.lat, lng: CUSTOMER_LOCATION.lng },
      destinationLabel: booking.customer.address,
    },
    positions: [],
    messages: [],
    nextSeq: 0,
    listeners: new Set(),
  };

  sessions.set(session.id, session);
  addMessage(session, {
    role: 'system',
    text: `${mechanic.name} accepted your ${booking.serviceName} job and is heading to ${booking.customer.address}.`,
  });
  return session;
}

/**
 * Append a chat message. The timestamp is always assigned by the server clock,
 * and `seq` gives a stable ordering even when two messages land in the same
 * millisecond.
 */
export function addMessage(session, { role, author, text } = {}) {
  const messageText = cleanText(text, 500);
  if (!messageText) throw badRequest('Message text is required');

  const allowedRoles = ['customer', 'mechanic', 'system'];
  const safeRole = allowedRoles.includes(role) ? role : 'customer';
  const createdAtMs = Date.now();

  const message = {
    id: `msg_${randomUUID().slice(0, 10)}`,
    sessionId: session.id,
    seq: (session.nextSeq += 1),
    role: safeRole,
    author:
      safeRole === 'system'
        ? 'Mechanic-Flow'
        : cleanText(author, 60) || (safeRole === 'mechanic' ? session.mechanicName : 'Customer'),
    text: messageText,
    createdAtMs,
    createdAt: new Date(createdAtMs).toISOString(),
  };

  session.messages.push(message);
  emit(session, { type: 'message', message, serverTimeMs: createdAtMs });
  return message;
}

export function appendPosition(session, { lat, lng, progress, etaMinutes, label }) {
  const position = {
    lat,
    lng,
    progress,
    etaMinutes,
    label,
    atMs: Date.now(),
  };

  session.positions.push(position);
  if (session.positions.length > 400) session.positions.shift();
  session.progress = progress;
  session.etaMinutes = etaMinutes;
  emit(session, { type: 'position', position, serverTimeMs: position.atMs });
  return position;
}

export function serializeSession(session) {
  const booking = bookings.get(session.bookingId);
  const latestPosition = session.positions.at(-1) ?? null;

  return {
    id: session.id,
    bookingId: session.bookingId,
    status: session.status,
    startedAtMs: session.startedAtMs,
    etaMinutes: session.etaMinutes,
    progress: Number(session.progress.toFixed(4)),
    route: session.route,
    mechanic: { id: session.mechanicId, name: session.mechanicName },
    booking: serializeBooking(booking),
    latestPosition,
    positions: session.positions.slice(-40).map((position) => ({ ...position })),
    messages: session.messages.map((message) => ({ ...message })),
    serverTimeMs: Date.now(),
    serverTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

/** Test helper: clear bookings and sessions between test cases. */
export function resetStore() {
  bookings.clear();
  sessions.clear();
}
