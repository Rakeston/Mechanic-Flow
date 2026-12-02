import {
  addMessage,
  createBooking,
  createSession,
  getBooking,
  getSession,
  listServices,
  mechanics,
  payBooking,
  quoteService,
  serializeBooking,
  serializeSession,
  subscribe,
  CUSTOMER_LOCATION,
} from './store.js';
import { CASH_FEE_POLICY } from './payments.js';
import { startSimulation, stopSimulation } from './tracking.js';

function handle(handler) {
  return (req, res, next) => {
    try {
      handler(req, res, next);
    } catch (error) {
      next(error);
    }
  };
}

export function registerRoutes(app) {
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'mechanic-flow' });
  });

  /**
   * Authoritative server time. The client uses this to correct for a device
   * clock that is off, which is what made the tracking chat times look wrong.
   */
  app.get('/api/time', (req, res) => {
    const serverTimeMs = Date.now();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      serverTimeMs,
      iso: new Date(serverTimeMs).toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  });

  app.get('/api/services', (req, res) => {
    res.json({ services: listServices(), currency: 'USD', cashFeeRate: 0.1, cashFeePolicy: CASH_FEE_POLICY });
  });

  app.get('/api/mechanics', (req, res) => {
    res.json({ mechanics, customerLocation: CUSTOMER_LOCATION });
  });

  app.post(
    '/api/quote',
    handle((req, res) => {
      const quote = quoteService({
        serviceId: req.body?.serviceId,
        paymentMethod: req.body?.paymentMethod,
      });
      res.json({ quote });
    }),
  );

  app.post(
    '/api/bookings',
    handle((req, res) => {
      const booking = createBooking(req.body ?? {});
      res.status(201).json({ booking: serializeBooking(booking) });
    }),
  );

  app.get(
    '/api/bookings/:id',
    handle((req, res) => {
      const booking = getBooking(req.params.id);
      if (!booking) return res.status(404).json({ error: 'Booking not found' });
      res.json({ booking: serializeBooking(booking) });
    }),
  );

  app.post(
    '/api/bookings/:id/payment',
    handle((req, res) => {
      // Card details are validated and reduced to brand + last four; nothing sensitive is stored.
      const result = payBooking(req.params.id, req.body ?? {});
      res.status(result.alreadyPaid ? 200 : 201).json({
        booking: serializeBooking(result.booking),
        payment: result.payment,
        alreadyPaid: result.alreadyPaid,
        serverTimeMs: Date.now(),
      });
    }),
  );

  app.post(
    '/api/bookings/:id/tracking',
    handle((req, res) => {
      const session = createSession(req.params.id);
      startSimulation(session);
      res.status(201).json({ session: serializeSession(session) });
    }),
  );

  app.get(
    '/api/sessions/:id',
    handle((req, res) => {
      const session = getSession(req.params.id);
      if (!session) return res.status(404).json({ error: 'Tracking session not found' });
      res.setHeader('Cache-Control', 'no-store');
      res.json({ session: serializeSession(session) });
    }),
  );

  /** Server-Sent Events stream: live GPS positions, chat messages and clock sync. */
  app.get(
    '/api/sessions/:id/stream',
    handle((req, res) => {
      const session = getSession(req.params.id);
      if (!session) return res.status(404).json({ error: 'Tracking session not found' });

      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });

      const send = (event) => {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      };

      send({ type: 'hello', serverTimeMs: Date.now(), session: serializeSession(session) });
      const unsubscribe = subscribe(session, send);
      const heartbeat = setInterval(() => {
        send({ type: 'heartbeat', serverTimeMs: Date.now() });
      }, 15000);
      heartbeat.unref?.();

      req.on('close', () => {
        clearInterval(heartbeat);
        unsubscribe();
        res.end();
      });
    }),
  );

  app.post(
    '/api/sessions/:id/messages',
    handle((req, res) => {
      const session = getSession(req.params.id);
      if (!session) return res.status(404).json({ error: 'Tracking session not found' });

      // Client-supplied timestamps are ignored on purpose: the server clock is the source of truth.
      const message = addMessage(session, {
        role: req.body?.role,
        author: req.body?.author,
        text: req.body?.text,
      });
      res.status(201).json({ message, serverTimeMs: message.createdAtMs });
    }),
  );

  app.post(
    '/api/sessions/:id/stop',
    handle((req, res) => {
      const session = getSession(req.params.id);
      if (!session) return res.status(404).json({ error: 'Tracking session not found' });
      stopSimulation(session.id);
      session.status = 'paused';
      res.json({ session: serializeSession(session) });
    }),
  );
}
