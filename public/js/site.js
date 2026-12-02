import { mountLiveMaps } from './livemaps.js';
import './banners.js';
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

/**
 * Live bid board on the home page: real bids from the bidding API, cheapest
 * first, so customers can see help arriving before they spend or sign up.
 */
async function renderBidBoard() {
  const board = document.querySelector('#bid-board');
  const status = document.querySelector('#bid-board-status');
  if (!board) return;

  try {
    const { job } = await api('/api/bidding/sample');
    const bids = job.bids.slice(0, 6);

    const cards = bids.map((bid, index) => {
      const card = el('article', 'bid-card');
      if (index === 0) card.classList.add('is-lowest');

      const top = el('div', 'bid-top');
      const dot = el('span', 'dot');
      dot.style.background = bid.technician.color;
      top.append(
        dot,
        el('strong', null, bid.technician.name),
        el('span', 'bid-profession', bid.technician.professionLabel),
      );

      const price = el('div', 'bid-price', money(bid.priceCents));
      const meta = el('div', 'bid-meta');
      meta.append(
        el('span', null, `${bid.etaMinutes} min away`),
        el('span', null, `★ ${bid.technician.rating.toFixed(1)} · ${bid.technician.jobsCompleted} jobs`),
      );

      card.append(top, price, meta, el('p', 'bid-note', bid.note));
      if (index === 0) card.append(el('span', 'bid-badge', 'Lowest bid'));
      return card;
    });

    board.replaceChildren(...cards);
    if (status) {
      status.textContent = `${job.bids.length} bids on “${job.serviceName}” in ${job.cityName} · free to post`;
    }
  } catch (error) {
    board.replaceChildren(el('p', 'hint', `Bids are unavailable right now: ${error.message}`));
    if (status) status.textContent = 'Bid feed unavailable';
  }
}

renderBidBoard();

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
