import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIES, PROFESSIONS, professionFor } from '../server/cities.js';
import { resetFleet, snapshot } from '../server/fleet.js';

test('every city ships a street and highway network', () => {
  assert.ok(CITIES.length >= 5, 'expected at least five covered cities');

  for (const city of CITIES) {
    const highways = city.ways.filter((way) => way.kind === 'highway');
    const streets = city.ways.filter((way) => way.kind === 'street');

    assert.ok(highways.length >= 2, `${city.name} needs highways`);
    assert.ok(streets.length >= 3, `${city.name} needs city streets`);
    assert.ok(city.ways.length >= 8, `${city.name} needs a usable network`);

    for (const way of city.ways) {
      assert.ok(way.name.length > 0);
      assert.ok(way.points.length >= 2, `${city.name}/${way.name} needs a polyline`);
    }

    assert.ok(city.bounds.maxLat > city.bounds.minLat);
    assert.ok(city.bounds.maxLng > city.bounds.minLng);
  }
});

test('professions are colour coded and include tow operators', () => {
  const colours = new Set(PROFESSIONS.map((profession) => profession.color));
  const ids = PROFESSIONS.map((profession) => profession.id);

  assert.equal(colours.size, PROFESSIONS.length, 'each profession needs its own colour');
  assert.ok(ids.includes('tow'), 'tow operators must be represented');
  assert.ok(ids.includes('mechanic'));

  for (const profession of PROFESSIONS) {
    assert.match(profession.color, /^#[0-9a-f]{6}$/i);
    assert.ok(profession.label.length > 2);
  }

  assert.equal(professionFor('tow').id, 'tow');
  assert.equal(professionFor('unknown-profession').id, 'mechanic', 'unknown ids fall back safely');
});

test('every city has live units, including tow operators', () => {
  resetFleet();
  const frame = snapshot();

  assert.equal(frame.cities.length, CITIES.length);
  assert.equal(frame.professions.length, PROFESSIONS.length);
  assert.ok(frame.serverTimeMs > 0);

  for (const city of frame.cities) {
    assert.ok(city.units.length >= 12, `${city.name} needs a live fleet`);

    const professions = new Set(city.units.map((unit) => unit.profession));
    assert.ok(professions.size >= 4, `${city.name} should cover several professions`);
    assert.ok(
      city.units.some((unit) => unit.profession === 'tow'),
      `${city.name} must include tow operators`,
    );

    const wayIds = new Set(city.ways.map((way) => way.id));
    for (const unit of city.units) {
      assert.ok(wayIds.has(unit.wayId), `${unit.id} rides an unknown corridor`);
      assert.equal(unit.color, professionFor(unit.profession).color);
      assert.ok(unit.lat >= city.bounds.minLat - 1e-6 && unit.lat <= city.bounds.maxLat + 1e-6);
      assert.ok(unit.lng >= city.bounds.minLng - 1e-6 && unit.lng <= city.bounds.maxLng + 1e-6);
      assert.ok(unit.speedMph > 0);
    }
  }
});

test('units move along their corridor over time', () => {
  resetFleet();
  const start = Date.now();
  const before = snapshot(start);
  const after = snapshot(start + 3000);

  let moved = 0;
  let total = 0;

  for (const city of before.cities) {
    const later = after.cities.find((entry) => entry.id === city.id);
    city.units.forEach((unit, index) => {
      const next = later.units[index];
      total += 1;
      if (unit.lat !== next.lat || unit.lng !== next.lng) moved += 1;
    });
  }

  assert.ok(total > 0);
  assert.equal(moved, total, 'every dot should have advanced along its street or highway');
});

test('city map endpoints expose geometry and live positions', async () => {
  const { createApp } = await import('../server/index.js');
  const server = createApp().listen(0, '0.0.0.0');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://localhost:${server.address().port}`;

  try {
    const citiesResponse = await fetch(`${base}/api/cities`);
    assert.equal(citiesResponse.status, 200);
    const cities = await citiesResponse.json();

    assert.equal(cities.cities.length, CITIES.length);
    assert.ok(cities.professions.some((profession) => profession.id === 'tow'));

    const austin = cities.cities.find((city) => city.id === 'austin');
    assert.ok(austin.ways.length >= 8);
    assert.ok(austin.unitCount >= 12);
    assert.ok(austin.liveByProfession.find((entry) => entry.id === 'tow').count >= 1);

    const fleetResponse = await fetch(`${base}/api/fleet`);
    assert.equal(fleetResponse.status, 200);
    const fleet = await fleetResponse.json();
    assert.equal(fleet.type, 'fleet');
    assert.ok(fleet.cities.every((city) => city.units.length > 0));

    const missing = await fetch(`${base}/api/cities/atlantis`);
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).code, 'CITY_NOT_FOUND');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
