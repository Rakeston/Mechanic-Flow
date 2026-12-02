import { api, el, money } from './api.js';

function openingsLabel(count) {
  return `${count.toLocaleString('en-US')} openings`;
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
  titles.append(el('p', 'eyebrow', role.employment), el('h3', null, role.title));
  const badge = el('div', 'openings-badge');
  badge.append(el('strong', null, role.openings.toLocaleString('en-US')), el('span', null, 'open roles'));
  head.append(titles, badge);

  const pay = el('p', 'career-pay');
  pay.append(
    el('strong', null, `${money(role.payRange.minCents)}–${money(role.payRange.maxCents)}`),
    el('span', null, ` per ${role.payRange.unit}`),
  );

  const blurb = el('p', 'career-blurb', role.blurb);

  const reqHeading = el('h4', null, 'What you need');
  const reqs = el('ul', 'career-list');
  for (const requirement of role.requirements) reqs.append(el('li', null, requirement));

  const perkHeading = el('h4', null, 'What you get');
  const perks = el('ul', 'career-list');
  for (const benefit of role.benefits) perks.append(el('li', null, benefit));

  const citiesHeading = el('h4', null, `Openings by city — ${openingsLabel(role.openings)}`);
  const apply = el('a', 'btn btn-primary career-apply', 'Apply for this role');
  apply.href = `mailto:${role.applyEmail ?? 'careers@mechanic-flow.example'}?subject=${encodeURIComponent(
    `Application — ${role.title}`,
  )}`;
  apply.textContent = `Apply — ${role.openings.toLocaleString('en-US')} openings`;

  card.append(head, pay, blurb, citiesHeading, cityChips(role), reqHeading, reqs, perkHeading, perks, apply);
  return card;
}

async function render() {
  const grid = document.querySelector('#career-grid');
  const totalNode = document.querySelector('#career-total');
  const noteNode = document.querySelector('#career-total-note');
  const splitNode = document.querySelector('#career-total-split');
  const updatedNode = document.querySelector('#career-updated');

  try {
    const data = await api('/api/careers');

    if (totalNode) totalNode.textContent = data.totalOpenings.toLocaleString('en-US');
    if (noteNode) {
      noteNode.textContent = `${data.roles.length} trades hiring across ${data.roles[0]?.cities.length ?? 0} cities — free to apply.`;
    }
    if (updatedNode && data.updatedAt) updatedNode.textContent = data.updatedAt;

    if (splitNode) {
      splitNode.replaceChildren(
        ...data.roles.map((role) => {
          const row = el('div', 'career-split-row');
          row.append(
            el('span', null, role.title),
            el('strong', null, openingsLabel(role.openings)),
          );
          return row;
        }),
      );
    }

    grid.replaceChildren(...data.roles.map(roleCard));
  } catch (error) {
    grid.replaceChildren(el('p', 'hint', `Could not load openings: ${error.message}`));
    if (noteNode) noteNode.textContent = 'Openings feed unavailable right now — please try again shortly.';
  }
}

render();
