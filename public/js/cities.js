import { mountLiveMaps } from './livemaps.js';

mountLiveMaps({
  grid: document.querySelector('#city-grid'),
  legend: document.querySelector('#legend'),
  status: document.querySelector('#stream-status'),
  compact: false,
});
