import { mountLiveMaps } from './livemaps.js';
import { api, el, money } from './api.js';

async function renderServices() {
  const grid = document.querySelector('#service-grid');
  try {
    const { services } = await api('/api/services');
    grid.replaceChildren(
      ...services.map((service) => {
        const card = el('article', 'card');
        card.append(
          el('h3', null, service.name),
          el('p', null, service.description),
          el('div', 'price', money(service.pricing.card.totalCents)),
        );

        const cashRow = el('div', 'fee-row fee');
        cashRow.append(
          el('span', null, 'Cash total incl. mandatory 10% fee'),
          el('strong', null, money(service.pricing.cash.totalCents)),
        );

        const meta = el('div', 'meta');
        meta.append(
          el('span', null, `${service.minutes} min`),
          el('span', null, `Cash fee ${money(service.pricing.cash.cashFeeCents)}`),
        );

        card.append(cashRow, meta);
        return card;
      }),
    );
  } catch (error) {
    grid.replaceChildren(el('p', 'hint', `Could not load services: ${error.message}`));
  }
}

renderServices();

// Live city maps sit directly under the "Your mechanic comes to you" hero.
const homeMapGrid = document.querySelector('#home-city-grid');
if (homeMapGrid) {
  mountLiveMaps({
    grid: homeMapGrid,
    legend: document.querySelector('#home-city-legend'),
    status: document.querySelector('#home-city-status'),
    compact: true,
  });
}
