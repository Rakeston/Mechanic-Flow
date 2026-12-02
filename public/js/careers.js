import { api, el, money } from './api.js';
import { t, hasKey, locale, onLanguageChange } from './i18n.js';

let payload = null;

function openingsLabel(count) {
  return t('car.openings', { count: count.toLocaleString(locale()) });
}

function roleText(role, field, index) {
  const key = index === undefined ? `role.${role.id}.${field}` : `role.${role.id}.${field}${index}`;
  if (hasKey(key)) return t(key);
  if (index === undefined) return role[field];
  return role[field][index];
}

function cityChips(role) {
  const wrap = el('div', 'career-cities');
  for (const city of role.cities) {
    const chip = el('span', 'career-city');
    chip.append(el('strong', null, String(city.openings)), el('span', null, `${city.name}, ${city.state}`));
    wrap.append(chip);
  }
  return wrap;
}

function roleCard(role) {
  const card = el('article', 'career-card');

  const head = el('div', 'career-head');
  const titles = el('div');
  titles.append(el('p', 'eyebrow', roleText(role, 'employment')), el('h3', null, roleText(role, 'title')));
  const badge = el('div', 'openings-badge');
  badge.append(
    el('strong', null, role.openings.toLocaleString(locale())),
    el('span', null, t('car.openRoles')),
  );
  head.append(titles, badge);

  const pay = el('p', 'career-pay');
  pay.append(
    el('strong', null, `${money(role.payRange.minCents)}–${money(role.payRange.maxCents)}`),
    el('span', null, ` ${t('car.per', { unit: t('unit.hour') })}`),
  );

  const blurb = el('p', 'career-blurb', roleText(role, 'blurb'));

  const reqHeading = el('h4', null, t('car.whatYouNeed'));
  const reqs = el('ul', 'career-list');
  role.requirements.forEach((_, index) => reqs.append(el('li', null, roleText(role, 'req', index))));

  const perkHeading = el('h4', null, t('car.whatYouGet'));
  const perks = el('ul', 'career-list');
  role.benefits.forEach((_, index) => perks.append(el('li', null, roleText(role, 'ben', index))));

  const citiesHeading = el('h4', null, t('car.byCity', { count: openingsLabel(role.openings) }));
  const apply = el('a', 'btn btn-primary career-apply', t('car.applyCount', { count: role.openings.toLocaleString(locale()) }));
  apply.href = `mailto:${role.applyEmail ?? 'careers@mechanic-flow.example'}?subject=${encodeURIComponent(
    `${t('car.apply')} — ${roleText(role, 'title')}`,
  )}`;

  card.append(head, pay, blurb, citiesHeading, cityChips(role), reqHeading, reqs, perkHeading, perks, apply);
  return card;
}

function paint() {
  if (!payload) return;
  const grid = document.querySelector('#career-grid');
  const totalNode = document.querySelector('#career-total');
  const noteNode = document.querySelector('#career-total-note');
  const splitNode = document.querySelector('#career-total-split');
  const updatedNode = document.querySelector('#career-updated');

  if (totalNode) totalNode.textContent = payload.totalOpenings.toLocaleString(locale());
  if (noteNode) {
    noteNode.textContent = t('car.summaryNote', {
      roles: payload.roles.length,
      cities: payload.roles[0]?.cities.length ?? 0,
    });
  }
  if (updatedNode && payload.updatedAt) updatedNode.textContent = payload.updatedAt;

  if (splitNode) {
    splitNode.replaceChildren(
      ...payload.roles.map((role) => {
        const row = el('div', 'career-split-row');
        row.append(el('span', null, roleText(role, 'title')), el('strong', null, openingsLabel(role.openings)));
        return row;
      }),
    );
  }

  grid?.replaceChildren(...payload.roles.map(roleCard));
}

async function render() {
  const grid = document.querySelector('#career-grid');
  const noteNode = document.querySelector('#career-total-note');
  try {
    payload = await api('/api/careers');
    paint();
  } catch (error) {
    grid?.replaceChildren(el('p', 'hint', t('car.error', { message: error.message })));
    if (noteNode) noteNode.textContent = t('car.unavailable');
  }
}

render();
onLanguageChange(paint);
