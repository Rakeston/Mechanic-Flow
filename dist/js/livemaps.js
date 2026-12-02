/**
 * Shared live city map renderer.
 *
 * Used by the full city-map page and by the section on the home page. One SVG
 * map per city is built from the street/highway network the server publishes;
 * each provider dot is created once and then repositioned as frames arrive, so
 * the dots glide along streets and highways instead of being rebuilt.
 */
import { hasKey, t } from './i18n.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP_W = 520;
const MAP_H = 320;
const PAD = 22;

function svgEl(name, attrs = {}) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function projector(city) {
  const { minLat, maxLat, minLng, maxLng } = city.bounds;
  const kx = Math.cos((city.center.lat * Math.PI) / 180);
  const spanLng = Math.max((maxLng - minLng) * kx, 1e-6);
  const spanLat = Math.max(maxLat - minLat, 1e-6);
  const scale = Math.min((MAP_W - PAD * 2) / spanLng, (MAP_H - PAD * 2) / spanLat);
  const offsetX = (MAP_W - spanLng * scale) / 2;
  const offsetY = (MAP_H - spanLat * scale) / 2;

  return (lat, lng) => [
    offsetX + (lng - minLng) * kx * scale,
    offsetY + (maxLat - lat) * scale,
  ];
}

function cityTime(serverTimeMs, timeZone) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(serverTimeMs));
  } catch {
    return new Date(serverTimeMs).toLocaleTimeString();
  }
}

function renderLegend(legend, professions) {
  if (!legend) return;
  legend.replaceChildren(
    ...professions.map((profession) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      const swatch = document.createElement('span');
      swatch.className = 'chip-dot';
      swatch.style.background = profession.color;
      chip.append(swatch, document.createTextNode(profession.label));
      return chip;
    }),
  );
}

export function mountLiveMaps({ grid, legend, status, compact = false }) {
  if (!grid) return null;

  const state = {
    professions: [],
    cities: new Map(),
    frames: 0,
  };

  function renderCity(city) {
    const card = document.createElement('article');
    card.className = compact ? 'city-card city-card-compact' : 'city-card';
    card.dataset.city = city.id;

    const head = document.createElement('header');
    head.className = 'city-head';

    const title = document.createElement('div');
    const heading = document.createElement('h3');
    heading.append(document.createTextNode(city.name), document.createTextNode(' '));
    const stateTag = document.createElement('span');
    stateTag.className = 'state';
    stateTag.textContent = city.state;
    heading.append(stateTag);

    const sub = document.createElement('p');
    sub.className = 'city-sub';
    const highways = city.ways.filter((way) => way.kind === 'highway').length;
    sub.textContent = t('map.highways', { highways, corridors: city.ways.length });

    title.append(heading, sub);

    const live = document.createElement('span');
    live.className = 'live-pill';
    const pulse = document.createElement('span');
    pulse.className = 'pulse';
    live.append(pulse, document.createTextNode(t('map.live')));

    head.append(title, live);

    const map = document.createElement('div');
    map.className = 'city-map';

    const svg = svgEl('svg', {
      viewBox: `0 0 ${MAP_W} ${MAP_H}`,
      role: 'img',
      'aria-label': `Live map of ${city.name}, ${city.state}`,
      preserveAspectRatio: 'xMidYMid meet',
    });

    const project = projector(city);
    const wayLayer = svgEl('g', { class: 'way-layer' });
    const labelLayer = svgEl('g', { class: 'way-labels' });
    const dotLayer = svgEl('g', { class: 'dot-layer' });

    let labelled = 0;
    for (const way of city.ways) {
      const points = way.points.map(([lat, lng]) => project(lat, lng));
      wayLayer.append(
        svgEl('polyline', {
          points: points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
          class: `way way-${way.kind}`,
          'stroke-width': way.kind === 'highway' ? 3.4 : 1.6,
        }),
      );

      if (way.kind === 'highway' && labelled < 2) {
        const [midLat, midLng] = way.points[Math.floor(way.points.length / 2)];
        const [x, y] = project(midLat, midLng);
        const text = svgEl('text', { x: x.toFixed(1), y: (y - 6).toFixed(1), class: 'way-label' });
        text.textContent = way.name;
        labelLayer.append(text);
        labelled += 1;
      }
    }

    svg.append(wayLayer, labelLayer, dotLayer);
    map.append(svg);

    const foot = document.createElement('footer');
    foot.className = 'city-foot';
    const counts = document.createElement('span');
    counts.className = 'city-counts';
    const clock = document.createElement('span');
    clock.className = 'city-clock';
    foot.append(counts, clock);

    card.append(head, map, foot);
    grid.append(card);

    state.cities.set(city.id, {
      project,
      dotLayer,
      counts,
      clock,
      timeZone: city.timeZone,
      units: new Map(),
    });
  }

  function unitTitle(unit) {
    return `${unit.label} · ${unit.wayName} · ${unit.speedMph} mph`;
  }

  function updateCity(city, serverTimeMs) {
    const view = state.cities.get(city.id);
    if (!view) return;

    const seen = new Set();

    for (const unit of city.units) {
      seen.add(unit.id);
      const [x, y] = view.project(unit.lat, unit.lng);
      let entry = view.units.get(unit.id);

      if (!entry) {
        const group = svgEl('g', { class: 'unit' });
        const halo = svgEl('circle', {
          class: 'unit-halo',
          r: 9,
          fill: unit.color,
          opacity: 0.22,
        });
        const dot = svgEl('circle', {
          class: 'unit-dot',
          r: unit.wayKind === 'highway' ? 4.6 : 4.1,
          fill: unit.color,
          'data-profession': unit.profession,
          'data-city': city.id,
        });
        const title = svgEl('title');
        title.textContent = unitTitle(unit);
        group.append(halo, dot, title);
        view.dotLayer.append(group);
        entry = { group, dot, halo, title };
        view.units.set(unit.id, entry);
      }

      entry.dot.setAttribute('cx', x.toFixed(1));
      entry.dot.setAttribute('cy', y.toFixed(1));
      entry.halo.setAttribute('cx', x.toFixed(1));
      entry.halo.setAttribute('cy', y.toFixed(1));
      entry.title.textContent = unitTitle(unit);
    }

    for (const [id, entry] of view.units) {
      if (!seen.has(id)) {
        entry.group.remove();
        view.units.delete(id);
      }
    }

    const tally = new Map();
    for (const unit of city.units) {
      tally.set(unit.profession, (tally.get(unit.profession) ?? 0) + 1);
    }

    view.counts.replaceChildren(
      ...state.professions
        .filter((profession) => tally.get(profession.id))
        .map((profession) => {
          const item = document.createElement('span');
          item.className = 'count';
          const swatch = document.createElement('span');
          swatch.className = 'chip-dot';
          swatch.style.background = profession.color;
          item.append(
            swatch,
            document.createTextNode(
              `${tally.get(profession.id)} ${
                hasKey(`prof.${profession.id}`) ? t(`prof.${profession.id}`) : profession.label
              }`,
            ),
          );
          return item;
        }),
    );

    view.clock.textContent = t('map.localTime', { time: cityTime(serverTimeMs, view.timeZone) });
  }

  function renderFrame(frame) {
    if (!state.cities.size) {
      state.professions = frame.professions;
      renderLegend(legend, frame.professions);
      for (const city of frame.cities) renderCity(city);
    }

    for (const city of frame.cities) updateCity(city, frame.serverTimeMs);

    state.frames += 1;

    const total = frame.cities.reduce((sum, city) => sum + city.units.length, 0);
    if (status) {
      status.textContent = t('map.status', { total, cities: frame.cities.length });
    }
    document.body.dataset.live = 'true';
  }

  const source = new EventSource('/api/fleet/stream');

  source.addEventListener('fleet', (event) => {
    try {
      renderFrame(JSON.parse(event.data));
    } catch {
      /* ignore a malformed frame and keep waiting for the next one */
    }
  });

  source.addEventListener('error', () => {
    if (status) status.textContent = t('map.reconnect');
  });

  source.addEventListener('open', () => {
    if (state.frames && status) status.textContent = t('map.restored');
  });

  return { source, state };
}
