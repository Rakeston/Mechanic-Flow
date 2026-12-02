/**
 * Clock helpers.
 *
 * Chat times used to look wrong because they were rendered from the receiving
 * device's clock. Every message now carries a server-assigned epoch timestamp,
 * and this module keeps a measured offset between the server clock and the
 * local device so relative labels ("2 min ago") stay accurate even when the
 * device clock is off.
 */

export function createServerClock() {
  let offsetMs = 0;
  let lastSyncMs = 0;
  let synced = false;

  return {
    async sync(fetchImpl = fetch) {
      const startedAt = Date.now();
      const response = await fetchImpl('/api/time', { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not reach the server clock');
      const data = await response.json();
      const receivedAt = Date.now();
      const roundTripMs = receivedAt - startedAt;
      // Assume the response arrived halfway through the round trip.
      offsetMs = Math.round(data.serverTimeMs + roundTripMs / 2 - receivedAt);
      lastSyncMs = receivedAt;
      synced = true;
      return { offsetMs, roundTripMs, serverTimeMs: data.serverTimeMs, timeZone: data.timeZone };
    },

    /** Apply a server timestamp carried by a live stream event. */
    observe(serverTimeMs) {
      if (!Number.isFinite(serverTimeMs)) return;
      offsetMs = Math.round(serverTimeMs - Date.now());
      lastSyncMs = Date.now();
      synced = true;
    },

    now() {
      return Date.now() + offsetMs;
    },

    get offsetMs() {
      return offsetMs;
    },

    get synced() {
      return synced;
    },

    get lastSyncMs() {
      return lastSyncMs;
    },
  };
}

const formatterCache = new Map();

function formatter(locale, timeZone, options) {
  const key = `${locale ?? ''}|${timeZone ?? ''}|${JSON.stringify(options)}`;
  if (!formatterCache.has(key)) {
    formatterCache.set(key, new Intl.DateTimeFormat(locale, { ...options, timeZone }));
  }
  return formatterCache.get(key);
}

/** "3:42:07 PM" in the viewer's own timezone. */
export function formatClockTime(ms, { locale, timeZone } = {}) {
  return formatter(locale, timeZone, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(new Date(ms));
}

/** "2 Dec 2026, 15:42:07 GMT+0" for tooltips. */
export function formatFullDateTime(ms, { locale, timeZone } = {}) {
  return formatter(locale, timeZone, { dateStyle: 'medium', timeStyle: 'long' }).format(new Date(ms));
}

/** "Wednesday, 2 December" for chat day separators. */
export function formatDayLabel(ms, { locale, timeZone } = {}) {
  return formatter(locale, timeZone, { weekday: 'long', month: 'short', day: 'numeric' }).format(
    new Date(ms),
  );
}

/** Compact elapsed label for chat messages and GPS freshness. */
export function formatRelative(ms, nowMs) {
  const diff = Math.max(0, nowMs - ms);
  const seconds = Math.round(diff / 1000);
  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.round(hours / 24)} d ago`;
}

export function formatOffset(offsetMs) {
  const sign = offsetMs < 0 ? '−' : '+';
  return `${sign}${Math.abs(offsetMs)} ms`;
}
