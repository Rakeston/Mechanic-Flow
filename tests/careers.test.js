import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CAREER_ROLES, getCareers } from '../server/careers.js';
import { CITIES } from '../server/cities.js';

test('both roles list hundreds of openings, not a token two', () => {
  const data = getCareers();

  assert.equal(data.roles.length, 2, 'the careers page lists the two trades');
  for (const role of data.roles) {
    assert.ok(role.openings >= 300, `${role.title} should have hundreds of openings, got ${role.openings}`);
  }
  assert.ok(data.totalOpenings >= 600, `total openings should be in the hundreds, got ${data.totalOpenings}`);
});

test('openings are broken down across every covered city', () => {
  const data = getCareers();

  for (const role of data.roles) {
    assert.equal(role.cities.length, CITIES.length);
    for (const city of role.cities) {
      assert.ok(city.openings > 0, `${role.title} should be hiring in ${city.name}`);
      assert.ok(city.name.length > 0);
      assert.ok(city.state.length > 0);
    }
    const sum = role.cities.reduce((total, city) => total + city.openings, 0);
    assert.equal(role.openings, sum, 'role total matches its city breakdown');
  }
});

test('each role carries pay, requirements, benefits and a free application route', () => {
  const data = getCareers();

  for (const role of data.roles) {
    assert.ok(role.payRange.minCents > 0);
    assert.ok(role.payRange.maxCents > role.payRange.minCents);
    assert.ok(role.requirements.length >= 3);
    assert.ok(role.benefits.length >= 3);
    assert.match(role.blurb, /\w/);
  }

  assert.equal(data.freeToApply, true);
  assert.match(data.applyEmail, /@/);
  assert.ok(CAREER_ROLES.every((role) => role.openingsByCity));
});

test('the careers page advertises the hundreds of openings', async () => {
  const html = await readFile(new URL('../public/careers.html', import.meta.url), 'utf8');

  assert.match(html, /hundreds of openings/i);
  assert.match(html, /id="career-grid"/);
  assert.match(html, /id="career-total"/);
  assert.match(html, /data-terms-open/);
  assert.match(html, /© 2026 Mechanic-Flow\. All Rights Reserved\./);
});
