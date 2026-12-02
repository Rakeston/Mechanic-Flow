/**
 * Live fleet simulation for the city maps.
 *
 * Each city gets a set of units per profession (tow operators, mobile
 * mechanics, tire techs and so on). Every unit travels back and forth along a
 * real corridor from the city's street/highway network, so the dots visibly
 * move along streets and interstates instead of floating randomly.
 *
 * The server owns all movement and positions; browsers only render what the
 * stream sends, which keeps every viewer's map consistent.
 */
import { CITIES, PROFESSIONS, getCity, professionFor } from './cities.js';

const UNITS_PER_PROFESSION = 3;
const TICK_MS = 1000;
const KM_PER_DEGREE = 111;

/** Small deterministic PRNG so a restart produces the same sensible layout. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFrom(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Cumulative distance (in degrees, longitude corrected) along a polyline. */
function measure(points, kx) {
  const cumulative = [0];
  for (let i = 1; i < points.length; i += 1) {
    const dLat = points[i][0] - points[i - 1][0];
    const dLng = (points[i][1] - points[i - 1][1]) * kx;
    cumulative.push(cumulative[i - 1] + Math.hypot(dLat, dLng));
  }
  return cumulative;
}

const geometryCache = new Map();

function geometryFor(city, way) {
  const key = `${city.id}:${way.id}`;
  if (!geometryCache.has(key)) {
    const kx = Math.cos((city.center.lat * Math.PI) / 180);
    const cumulative = measure(way.points, kx);
    geometryCache.set(key, {
      cumulative,
      total: cumulative[cumulative.length - 1] || 1,
      kx,
      kmPerUnit: (KM_PER_DEGREE * cumulative[cumulative.length - 1] || 0),
    });
  }
  return geometryCache.get(key);
}

/** Position and heading at normalised distance t (0..1) along the polyline. */
function positionAt(city, way, t) {
  const { cumulative, total, kx } = geometryFor(city, way);
  const target = Math.min(Math.max(t, 0), 1) * total;

  let index = 1;
  while (index < cumulative.length - 1 && cumulative[index] < target) index += 1;

  const segmentStart = cumulative[index - 1];
  const segmentLength = cumulative[index] - segmentStart || 1;
  const ratio = (target - segmentStart) / segmentLength;

  const [lat0, lng0] = way.points[index - 1];
  const [lat1, lng1] = way.points[index];

  const lat = lat0 + (lat1 - lat0) * ratio;
  const lng = lng0 + (lng1 - lng0) * ratio;
  const heading = (Math.atan2((lng1 - lng0) * kx, lat1 - lat0) * 180) / Math.PI;

  return {
    lat: Math.round(lat * 1e5) / 1e5,
    lng: Math.round(lng * 1e5) / 1e5,
    heading: Math.round(heading),
  };
}

const fleets = new Map();
let lastTickMs = Date.now();

function seedCity(city) {
  const random = mulberry32(seedFrom(city.id));
  const units = [];

  for (const profession of PROFESSIONS) {
    for (let index = 0; index < UNITS_PER_PROFESSION; index += 1) {
      // Spread professions across highways and side streets so dots appear on both.
      const way = city.ways[Math.floor(random() * city.ways.length)];
      const onHighway = way.kind === 'highway';
      units.push({
        id: `u-${city.id}-${profession.id}-${index + 1}`,
        cityId: city.id,
        profession: profession.id,
        wayId: way.id,
        t: random(),
        direction: random() > 0.5 ? 1 : -1,
        // Fraction of the corridor covered per second.
        speed: (onHighway ? 0.02 : 0.012) + random() * 0.016,
        cruisingMph: Math.round(onHighway ? 38 + random() * 28 : 18 + random() * 16),
        label: `${profession.label} ${index + 1}`,
      });
    }
  }

  return units;
}

export function resetFleet() {
  fleets.clear();
  for (const city of CITIES) fleets.set(city.id, seedCity(city));
  lastTickMs = Date.now();
}

resetFleet();

/** Advance every unit. Exposed so tests can step the simulation deterministically. */
export function tick(nowMs = Date.now()) {
  const elapsedSeconds = Math.min(Math.max((nowMs - lastTickMs) / 1000, 0), 5);
  lastTickMs = nowMs;

  for (const units of fleets.values()) {
    for (const unit of units) {
      unit.t += unit.direction * unit.speed * elapsedSeconds;
      // Reflect at the ends of the corridor so units patrol it continuously.
      if (unit.t > 1) {
        unit.t = 2 - unit.t;
        unit.direction = -1;
      } else if (unit.t < 0) {
        unit.t = -unit.t;
        unit.direction = 1;
      }
      unit.t = Math.min(Math.max(unit.t, 0), 1);
    }
  }
}

function viewUnit(city, unit) {
  const way = city.ways.find((candidate) => candidate.id === unit.wayId) ?? city.ways[0];
  const profession = professionFor(unit.profession);
  const position = positionAt(city, way, unit.t);
  const { kmPerUnit } = geometryFor(city, way);

  return {
    id: unit.id,
    cityId: city.id,
    profession: unit.profession,
    professionLabel: profession.label,
    color: profession.color,
    label: unit.label,
    lat: position.lat,
    lng: position.lng,
    heading: position.heading,
    wayId: way.id,
    wayName: way.name,
    wayKind: way.kind,
    direction: unit.direction,
    // Rough live speed derived from the corridor length and progress rate.
    speedMph: Math.round(unit.cruisingMph * (way.kind === 'highway' ? 1 : 0.85)),
    corridorMiles: Math.round(kmPerUnit * 0.621371),
  };
}

export function snapshot(nowMs = Date.now()) {
  tick(nowMs);

  return {
    type: 'fleet',
    serverTimeMs: nowMs,
    intervalMs: TICK_MS,
    professions: PROFESSIONS,
    cities: CITIES.map((city) => ({
      id: city.id,
      name: city.name,
      state: city.state,
      timeZone: city.timeZone,
      center: city.center,
      bounds: city.bounds,
      ways: city.ways,
      units: (fleets.get(city.id) ?? []).map((unit) => viewUnit(city, unit)),
    })),
  };
}

export function citySnapshot(cityId, nowMs = Date.now()) {
  const city = getCity(cityId);
  if (!city) return null;
  const full = snapshot(nowMs);
  return full.cities.find((entry) => entry.id === city.id) ?? null;
}

const listeners = new Set();
let broadcastTimer = null;

/**
 * Broadcast to every open map stream once per second. The timer only runs
 * while at least one browser is watching.
 */
export function subscribe(listener) {
  listeners.add(listener);

  if (!broadcastTimer) {
    broadcastTimer = setInterval(() => {
      const data = snapshot();
      for (const notify of listeners) notify(data);
    }, TICK_MS);
    broadcastTimer.unref?.();
  }

  return () => {
    listeners.delete(listener);
    if (!listeners.size && broadcastTimer) {
      clearInterval(broadcastTimer);
      broadcastTimer = null;
    }
  };
}

export function listenerCount() {
  return listeners.size;
}
