/**
 * City coverage for the live map.
 *
 * Each city carries a small street/highway network as polylines in lat/lng.
 * The network is intentionally compact but keeps the shape of the real
 * corridors (interstates run through, arterials cross them) so the live dots
 * visibly travel along streets and highways.
 */

export const PROFESSIONS = Object.freeze([
  { id: 'mechanic', label: 'Mobile mechanic', color: '#ff7a1a', icon: 'wrench' },
  { id: 'tow', label: 'Tow operator', color: '#4d9bff', icon: 'truck' },
  { id: 'tire', label: 'Tire tech', color: '#38d39f', icon: 'tire' },
  { id: 'locksmith', label: 'Locksmith', color: '#a78bfa', icon: 'key' },
  { id: 'electric', label: 'Auto electrician', color: '#ffd166', icon: 'bolt' },
  { id: 'fuel', label: 'Fuel delivery', color: '#ff6b9d', icon: 'fuel' },
]);

export const PROFESSION_BY_ID = Object.freeze(
  Object.fromEntries(PROFESSIONS.map((profession) => [profession.id, profession])),
);

/** [deltaLat, deltaLng] pairs, expanded against the city center below. */
const CITY_SPECS = [
  {
    id: 'austin',
    name: 'Austin',
    state: 'TX',
    timeZone: 'America/Chicago',
    center: { lat: 30.2672, lng: -97.7431 },
    ways: [
      { id: 'i35', name: 'I-35', kind: 'highway', points: [[0.062, -0.006], [0.03, -0.005], [0.0, -0.003], [-0.03, 0.0], [-0.062, 0.004]] },
      { id: 'us183', name: 'US-183', kind: 'highway', points: [[0.03, -0.105], [0.026, -0.06], [0.022, -0.01], [0.018, 0.04], [0.014, 0.1]] },
      { id: 'sh71', name: 'SH-71', kind: 'highway', points: [[-0.028, -0.1], [-0.024, -0.05], [-0.02, 0.0], [-0.016, 0.05], [-0.012, 0.1]] },
      { id: 'mopac', name: 'Loop 1 / MoPac', kind: 'highway', points: [[0.062, 0.024], [0.03, 0.026], [0.0, 0.028], [-0.03, 0.03], [-0.06, 0.032]] },
      { id: 'congress', name: 'Congress Ave', kind: 'street', points: [[0.05, -0.002], [0.0, -0.002], [-0.05, -0.001]] },
      { id: 'guadalupe', name: 'Guadalupe St', kind: 'street', points: [[0.052, -0.02], [0.0, -0.018], [-0.05, -0.016]] },
      { id: 'sixth', name: 'E 6th St', kind: 'street', points: [[0.0, -0.032], [0.0, -0.012], [0.0, 0.008], [0.0, 0.03]] },
      { id: 'riverside', name: 'Riverside Dr', kind: 'street', points: [[-0.04, -0.05], [-0.042, -0.02], [-0.044, 0.02], [-0.046, 0.05]] },
      { id: 'burnet', name: 'Burnet Rd', kind: 'street', points: [[0.058, 0.008], [0.028, 0.006], [0.0, 0.004], [-0.03, 0.002]] },
      { id: 'airport', name: 'Airport Blvd', kind: 'street', points: [[0.042, 0.048], [0.01, 0.042], [-0.02, 0.036], [-0.05, 0.03]] },
    ],
  },
  {
    id: 'dallas',
    name: 'Dallas',
    state: 'TX',
    timeZone: 'America/Chicago',
    center: { lat: 32.7767, lng: -96.797 },
    ways: [
      { id: 'i35e', name: 'I-35E', kind: 'highway', points: [[0.06, -0.02], [0.02, -0.016], [-0.02, -0.012], [-0.06, -0.008]] },
      { id: 'i30', name: 'I-30', kind: 'highway', points: [[0.02, -0.09], [0.018, -0.04], [0.016, 0.0], [0.014, 0.05], [0.012, 0.09]] },
      { id: 'us75', name: 'US-75 Central Expwy', kind: 'highway', points: [[0.062, 0.012], [0.03, 0.014], [0.0, 0.016], [-0.03, 0.018], [-0.06, 0.02]] },
      { id: 'i635', name: 'I-635 LBJ', kind: 'highway', points: [[0.07, 0.0], [0.05, 0.005], [0.02, 0.01], [-0.02, 0.015]] },
      { id: 'main', name: 'Main St', kind: 'street', points: [[0.04, -0.002], [0.0, -0.002], [-0.04, 0.0]] },
      { id: 'elm', name: 'Elm St', kind: 'street', points: [[0.042, 0.004], [0.0, 0.004], [-0.04, 0.006]] },
      { id: 'commerce', name: 'Commerce St', kind: 'street', points: [[0.038, -0.01], [0.0, -0.008], [-0.04, -0.006]] },
      { id: 'ross', name: 'Ross Ave', kind: 'street', points: [[0.05, 0.02], [0.02, 0.018], [-0.01, 0.016], [-0.04, 0.014]] },
      { id: 'greenville', name: 'Greenville Ave', kind: 'street', points: [[0.055, 0.03], [0.02, 0.028], [-0.02, 0.026]] },
      { id: 'mockingbird', name: 'Mockingbird Ln', kind: 'street', points: [[0.045, -0.05], [0.02, -0.045], [0.0, -0.04], [-0.02, -0.035]] },
    ],
  },
  {
    id: 'houston',
    name: 'Houston',
    state: 'TX',
    timeZone: 'America/Chicago',
    center: { lat: 29.7604, lng: -95.3698 },
    ways: [
      { id: 'i45', name: 'I-45', kind: 'highway', points: [[0.06, -0.01], [0.02, -0.008], [-0.02, -0.006], [-0.06, -0.004]] },
      { id: 'i10', name: 'I-10', kind: 'highway', points: [[0.015, -0.09], [0.012, -0.04], [0.01, 0.0], [0.008, 0.05], [0.006, 0.09]] },
      { id: 'loop610', name: 'I-610 Loop', kind: 'highway', points: [[0.05, 0.03], [0.02, 0.05], [-0.02, 0.05], [-0.05, 0.03], [-0.05, -0.01]] },
      { id: 'us59', name: 'US-59', kind: 'highway', points: [[0.04, -0.06], [0.01, -0.04], [-0.02, -0.02], [-0.05, 0.0]] },
      { id: 'main', name: 'Main St', kind: 'street', points: [[0.045, -0.004], [0.0, -0.003], [-0.045, -0.002]] },
      { id: 'travis', name: 'Travis St', kind: 'street', points: [[0.042, 0.004], [0.0, 0.005], [-0.042, 0.006]] },
      { id: 'fannin', name: 'Fannin St', kind: 'street', points: [[0.04, -0.012], [0.0, -0.011], [-0.04, -0.01]] },
      { id: 'westheimer', name: 'Westheimer Rd', kind: 'street', points: [[0.0, -0.06], [0.002, -0.02], [0.004, 0.02], [0.006, 0.06]] },
      { id: 'kirby', name: 'Kirby Dr', kind: 'street', points: [[0.045, 0.02], [0.015, 0.018], [-0.015, 0.016], [-0.045, 0.014]] },
      { id: 'washington', name: 'Washington Ave', kind: 'street', points: [[0.05, -0.02], [0.02, -0.018], [-0.01, -0.016], [-0.04, -0.014]] },
    ],
  },
  {
    id: 'san-antonio',
    name: 'San Antonio',
    state: 'TX',
    timeZone: 'America/Chicago',
    center: { lat: 29.4241, lng: -98.4936 },
    ways: [
      { id: 'i35', name: 'I-35', kind: 'highway', points: [[0.06, -0.006], [0.02, -0.004], [-0.02, -0.002], [-0.06, 0.0]] },
      { id: 'i10', name: 'I-10', kind: 'highway', points: [[0.01, -0.09], [0.008, -0.04], [0.006, 0.0], [0.004, 0.05], [0.002, 0.09]] },
      { id: 'us281', name: 'US-281', kind: 'highway', points: [[0.062, 0.02], [0.03, 0.018], [0.0, 0.016], [-0.03, 0.014], [-0.06, 0.012]] },
      { id: 'loop410', name: 'Loop 410', kind: 'highway', points: [[0.05, -0.04], [0.02, -0.05], [-0.02, -0.05], [-0.05, -0.04], [-0.055, 0.0]] },
      { id: 'commerce', name: 'Commerce St', kind: 'street', points: [[0.03, -0.004], [0.0, -0.003], [-0.03, -0.002]] },
      { id: 'houston', name: 'Houston St', kind: 'street', points: [[0.032, 0.004], [0.0, 0.004], [-0.03, 0.005]] },
      { id: 'broadway', name: 'Broadway', kind: 'street', points: [[0.045, 0.012], [0.02, 0.014], [-0.01, 0.016], [-0.04, 0.018]] },
      { id: 'stmarys', name: "St Mary's St", kind: 'street', points: [[0.04, -0.014], [0.01, -0.012], [-0.02, -0.01]] },
      { id: 'zarzamora', name: 'Zarzamora St', kind: 'street', points: [[0.04, -0.03], [0.01, -0.028], [-0.02, -0.026], [-0.05, -0.024]] },
      { id: 'culebra', name: 'Culebra Rd', kind: 'street', points: [[0.0, -0.05], [0.002, -0.02], [0.004, 0.01], [0.006, 0.04]] },
    ],
  },
  {
    id: 'phoenix',
    name: 'Phoenix',
    state: 'AZ',
    timeZone: 'America/Phoenix',
    center: { lat: 33.4484, lng: -112.074 },
    ways: [
      { id: 'i10', name: 'I-10', kind: 'highway', points: [[0.06, -0.03], [0.02, -0.026], [-0.02, -0.022], [-0.06, -0.018]] },
      { id: 'loop202', name: 'Loop 202', kind: 'highway', points: [[0.03, -0.09], [0.026, -0.05], [0.022, -0.01], [0.018, 0.03], [0.014, 0.09]] },
      { id: 'i17', name: 'I-17', kind: 'highway', points: [[0.062, 0.01], [0.03, 0.012], [0.0, 0.014], [-0.03, 0.016], [-0.06, 0.018]] },
      { id: 'us60', name: 'US-60', kind: 'highway', points: [[-0.02, -0.09], [-0.024, -0.05], [-0.028, -0.01], [-0.032, 0.04]] },
      { id: 'central', name: 'Central Ave', kind: 'street', points: [[0.05, -0.002], [0.0, -0.002], [-0.05, -0.002]] },
      { id: 'seventh', name: '7th St', kind: 'street', points: [[0.048, 0.006], [0.0, 0.006], [-0.048, 0.006]] },
      { id: 'camelback', name: 'Camelback Rd', kind: 'street', points: [[0.03, -0.05], [0.028, -0.02], [0.026, 0.01], [0.024, 0.045]] },
      { id: 'indian-school', name: 'Indian School Rd', kind: 'street', points: [[0.045, -0.05], [0.042, -0.015], [0.04, 0.02], [0.038, 0.05]] },
      { id: 'van-buren', name: 'Van Buren St', kind: 'street', points: [[0.008, -0.05], [0.006, -0.02], [0.004, 0.01], [0.002, 0.045]] },
      { id: 'mcdowell', name: 'McDowell Rd', kind: 'street', points: [[-0.006, -0.05], [-0.008, -0.015], [-0.01, 0.02], [-0.012, 0.05]] },
    ],
  },
];

const round5 = (value) => Math.round(value * 1e5) / 1e5;

function buildCity(spec) {
  const ways = spec.ways.map((way) => ({
    id: way.id,
    name: way.name,
    kind: way.kind,
    points: way.points.map(([dLat, dLng]) => [
      round5(spec.center.lat + dLat),
      round5(spec.center.lng + dLng),
    ]),
  }));

  const lats = ways.flatMap((way) => way.points.map((point) => point[0]));
  const lngs = ways.flatMap((way) => way.points.map((point) => point[1]));

  return {
    id: spec.id,
    name: spec.name,
    state: spec.state,
    timeZone: spec.timeZone,
    center: spec.center,
    bounds: {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs),
    },
    ways,
  };
}

export const CITIES = Object.freeze(CITY_SPECS.map(buildCity));

export function getCity(id) {
  return CITIES.find((city) => city.id === id) ?? null;
}

export function professionFor(id) {
  return PROFESSION_BY_ID[id] ?? PROFESSION_BY_ID.mechanic;
}
