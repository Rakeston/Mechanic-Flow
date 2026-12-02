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
import { CITIES, PROFESSIONS } from './cities.js';
import { citySnapshot, snapshot, subscribe as subscribeFleet } from './fleet.js';
import { acceptBid, createJob, getJob, sampleJob } from './bidding.js';
import { getCareers } from './careers.js';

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

  /**
   * City coverage for the live maps: street/highway geometry plus the live
   * provider count per profession.
   */
  app.get('/api/cities', (req, res) => {
    const data = snapshot();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      professions: data.professions,
      cities: data.cities.map(({ units, ...city }) => ({
        ...city,
        unitCount: units.length,
        liveByProfession: PROFESSIONS.map((profession) => ({
          id: profession.id,
          label: profession.label,
          color: profession.color,
          count: units.filter((unit) => unit.profession === profession.id).length,
        })),
      })),
    });
  });

  app.get('/api/cities/:id', (req, res) => {
    const city = citySnapshot(req.params.id);
    if (!city) {
      return res.status(404).json({ error: 'Unknown city', code: 'CITY_NOT_FOUND', cities: CITIES.map((entry) => entry.id) });
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({ professions: PROFESSIONS, city });
  });

  app.get('/api/fleet', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(snapshot());
  });

  /**
   * Live stream for the city maps. One frame per second, each frame carrying
   * every unit's position so dots move along the streets and highways.
   */
  app.get('/api/fleet/stream', (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    const send = (event, payload) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
    };

    send('fleet', snapshot());
    const unsubscribe = subscribeFleet((data) => send('fleet', data));
    const heartbeat = setInterval(() => res.write(': keep-alive\n\n'), 15000);
    heartbeat.unref?.();

    req.on('close', () => {
      clearInterval(heartbeat);
      unsubscribe();
    });
  });

  app.get('/api/services', (req, res) => {
    res.json({ services: listServices(), currency: 'USD', cashFeeRate: 0.1, cashFeePolicy: CASH_FEE_POLICY });
  });

  /** Careers: hundreds of openings across the covered cities. */
  app.get('/api/careers', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(getCareers());
  });

  /**
   * Customer bidding. Posting a job and reading bids is free and needs no
   * sign-up; the customer only pays after accepting a bid.
   */
  app.get('/api/bidding/sample', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ job: sampleJob(), freeToPost: true, noSignupRequired: true });
  });

  app.post(
    '/api/jobs',
    handle((req, res) => {
      const job = createJob(req.body ?? {});
      res.status(201).json({ job, freeToPost: true, noSignupRequired: true });
    }),
  );

  app.get(
    '/api/jobs/:id',
    handle((req, res) => {
      const job = getJob(req.params.id);
      if (!job) return res.status(404).json({ error: 'Job not found', code: 'JOB_NOT_FOUND' });
      res.setHeader('Cache-Control', 'no-store');
      res.json({ job });
    }),
  );

  app.post(
    '/api/jobs/:id/accept',
    handle((req, res) => {
      const result = acceptBid(req.params.id, req.body?.bidId, req.body?.paymentMethod);
      res.json(result);
    }),
  );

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
