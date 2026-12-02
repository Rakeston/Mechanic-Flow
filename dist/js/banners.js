/**
 * Disappearing reassurance banners for the home page.
 *
 * Two rails scroll in opposite directions (one down, one up) and advertise
 * customer bidding plus the features that make it safe to start: posting a job
 * is free, no account is needed, and no card is taken until a bid is accepted.
 * After one full pass the section fades away and stays gone for the session.
 * Copy comes from the language pack, so the rails re-render on a language switch.
 */
import { t, onLanguageChange } from './i18n.js';

const CARDS = [
  { accent: '#ff7a1a', title: 'bn.1t', text: 'bn.1x' },
  { accent: '#4d9bff', title: 'bn.2t', text: 'bn.2x' },
  { accent: '#38d39f', title: 'bn.3t', text: 'bn.3x' },
  { accent: '#a78bfa', title: 'bn.4t', text: 'bn.4x' },
  { accent: '#ffd166', title: 'bn.5t', text: 'bn.5x' },
  { accent: '#ff6b9d', title: 'bn.6t', text: 'bn.6x' },
  { accent: '#ff7a1a', title: 'bn.7t', text: 'bn.7x' },
  { accent: '#4d9bff', title: 'bn.8t', text: 'bn.8x' },
];

const DISMISS_KEY = 'mf.reassurance.dismissed';
const VISIBLE_MS = 16000;

function cardNode(card) {
  const node = document.createElement('div');
  node.className = 'banner-card';

  const dot = document.createElement('span');
  dot.className = 'banner-dot';
  dot.style.background = card.accent;

  const body = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = t(card.title);
  const text = document.createElement('span');
  text.textContent = t(card.text);
  body.append(title, text);

  node.append(dot, body);
  return node;
}

function fillTrack(track) {
  if (!track) return;
  const fragment = document.createDocumentFragment();
  // The list is duplicated so the -50% translate loops seamlessly.
  for (let pass = 0; pass < 2; pass += 1) {
    for (const card of CARDS) fragment.append(cardNode(card));
  }
  track.replaceChildren(fragment);
}

export function mountReassuranceBanners({ section, downTrack, upTrack, dismissButton } = {}) {
  const bannerSection = section ?? document.querySelector('#reassurance');
  if (!bannerSection) return null;

  const down = downTrack ?? document.querySelector('#banner-track-down');
  const up = upTrack ?? document.querySelector('#banner-track-up');

  fillTrack(down);
  fillTrack(up);

  // A language switch rewrites the rail copy in place.
  onLanguageChange(() => {
    fillTrack(down);
    fillTrack(up);
  });

  let dismissed = false;
  try {
    dismissed = sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    dismissed = false;
  }

  if (dismissed) {
    bannerSection.hidden = true;
    return { dismiss: () => {}, dismissed: true };
  }

  const retire = () => {
    if (bannerSection.hidden || bannerSection.classList.contains('is-retiring')) return;
    bannerSection.classList.add('is-retiring');
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Private mode without storage simply means the banners show again later.
    }
    window.setTimeout(() => {
      bannerSection.hidden = true;
    }, 700);
  };

  const timer = window.setTimeout(retire, VISIBLE_MS);
  const button = dismissButton ?? document.querySelector('#reassurance-dismiss');
  button?.addEventListener('click', () => {
    window.clearTimeout(timer);
    retire();
  });

  return { dismiss: retire, dismissed: false };
}

// Auto-mount on the home page only.
if (document.querySelector('#reassurance')) {
  mountReassuranceBanners();
}
