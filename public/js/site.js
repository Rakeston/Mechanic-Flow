import { mountLiveMaps } from './livemaps.js';
import './banners.js';
import { api, el, money } from './api.js';
import { t, hasKey, onLanguageChange } from './i18n.js';

let services = [];
let sampleJob = null;

function serviceLabel(service, field) {
  const key = `svc.${service.id}.${field}`;
  return hasKey(key) ? t(key) : service[field];
}

function serviceCard(service) {
  const card = el('article', 'card');
  card.append(
    el('h3', null, serviceLabel(service, 'name')),
    el('p', null, serviceLabel(service, 'desc')),
    el('div', 'price', money(service.pricing.card.totalCents)),
  );

  const cashRow = el('div', 'fee-row fee');
  cashRow.append(
    el('span', null, t('svc.cashTotal')),
    el('strong', null, money(service.pricing.cash.totalCents)),
  );

  const meta = el('div', 'meta');
  meta.append(
    el('span', null, t('svc.minutes', { n: service.minutes })),
    el('span', null, t('svc.cashFee', { amount: money(service.pricing.cash.cashFeeCents) })),
  );

  card.append(cashRow, meta);
  return card;
}

function paintServices() {
  const grid = document.querySelector('#service-grid');
  if (!grid || !services.length) return;
  grid.replaceChildren(...services.map(serviceCard));
}

async function renderServices() {
  const grid = document.querySelector('#service-grid');
  if (!grid) return;
  try {
    const data = await api('/api/services');
    services = data.services;
    paintServices();
  } catch (error) {
    grid.replaceChildren(el('p', 'hint', t('svc.error', { message: error.message })));
  }
}

/**
 * Live bid board on the home page: real bids from the bidding API, cheapest
 * first, so customers can see help arriving before they spend or sign up.
 */
function paintBidBoard() {
  const board = document.querySelector('#bid-board');
  const status = document.querySelector('#bid-board-status');
  if (!board || !sampleJob) return;

  const bids = sampleJob.bids.slice(0, 6);
  const cards = bids.map((bid, index) => {
    const card = el('article', 'bid-card');
    if (index === 0) card.classList.add('is-lowest');

    const top = el('div', 'bid-top');
    const dot = el('span', 'dot');
    dot.style.background = bid.technician.color;
    top.append(
      dot,
      el('strong', null, bid.technician.name),
      el('span', 'bid-profession', professionLabel(bid.technician)),
    );

    const price = el('div', 'bid-price', money(bid.priceCents));
    const meta = el('div', 'bid-meta');
    meta.append(
      el('span', null, t('bid.away', { min: bid.etaMinutes })),
      el(
        'span',
        null,
        t('bid.rating', {
          rating: bid.technician.rating.toFixed(1),
          jobs: bid.technician.jobsCompleted,
        }),
      ),
    );

    card.append(top, price, meta, el('p', 'bid-note', bid.note));
    if (index === 0) card.append(el('span', 'bid-badge', t('bid.lowest')));
    return card;
  });

  board.replaceChildren(...cards);
  if (status) {
    status.textContent = t('bid.status', {
      bids: sampleJob.bids.length,
      service: sampleJob.serviceName,
      city: sampleJob.cityName,
    });
  }
}

function professionLabel(technician) {
  const key = `prof.${technician.profession}`;
  return hasKey(key) ? t(key) : technician.professionLabel;
}

async function renderBidBoard() {
  const board = document.querySelector('#bid-board');
  const status = document.querySelector('#bid-board-status');
  if (!board) return;

  try {
    const { job } = await api('/api/bidding/sample');
    sampleJob = job;
    paintBidBoard();
  } catch (error) {
    board.replaceChildren(el('p', 'hint', t('bid.error', { message: error.message })));
    if (status) status.textContent = t('bid.unavailable');
  }
}

renderServices();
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

// Re-render every server-driven block when the visitor switches language.
onLanguageChange(() => {
  paintServices();
  paintBidBoard();
});

export { professionLabel };
