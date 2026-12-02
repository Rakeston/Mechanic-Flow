/**
 * Simulated GPS tracking for a booked job.
 *
 * The mechanic's position advances along a straight route from the shop to the
 * customer. Every update is broadcast to connected clients so the map, ETA and
 * chat stay live.
 */
import { appendPosition } from './store.js';

const timers = new Map();

export function stopSimulation(sessionId) {
  const timer = timers.get(sessionId);
  if (timer) {
    clearInterval(timer);
    timers.delete(sessionId);
  }
}

export function startSimulation(session, { intervalMs = 3000, step = 0.035 } = {}) {
  if (timers.has(session.id)) return;

  const tick = () => {
    if (session.status === 'arrived') {
      stopSimulation(session.id);
      return;
    }

    const advance = step * (0.8 + Math.random() * 0.4);
    const progress = Math.min(1, Number((session.progress + advance).toFixed(4)));
    const { start, end } = session.route;

    const lat = start.lat + (end.lat - start.lat) * progress + (Math.random() - 0.5) * 0.0008;
    const lng = start.lng + (end.lng - start.lng) * progress + (Math.random() - 0.5) * 0.0008;
    const etaMinutes = Math.max(0, Math.round(18 * (1 - progress)));
    const label =
      progress >= 1
        ? 'Arrived at your location'
        : progress > 0.66
          ? 'Two blocks away'
          : progress > 0.33
            ? 'Halfway there'
            : 'Leaving the shop';

    appendPosition(session, { lat, lng, progress, etaMinutes, label });

    if (progress >= 1) {
      session.status = 'arrived';
      stopSimulation(session.id);
    }
  };

  const timer = setInterval(tick, intervalMs);
  timer.unref?.();
  timers.set(session.id, timer);
  tick();
}
