/**
 * Disappearing reassurance banners for the home page.
 *
 * Two rails scroll in opposite directions (one down, one up) and advertise
 * customer bidding plus the features that make it safe to start: posting a job
 * is free, no account is needed, and no card is taken until a bid is accepted.
 * After one full pass the section fades away and stays gone for the session.
 */

const CARDS = [
  {
    accent: '#ff7a1a',
    title: 'Bidding is live',
    text: 'Post your job free and let tow operators, mobile mechanics and tyre techs bid for it.',
  },
  {
    accent: '#4d9bff',
    title: 'You choose the bid',
    text: 'Compare price, ETA and rating side by side before you commit to anything.',
  },
  {
    accent: '#38d39f',
    title: 'No sign-up to look',
    text: 'Browse services, live bids and estimates without creating an account.',
  },
  {
    accent: '#a78bfa',
    title: 'Nothing charged yet',
    text: 'No card is taken until you accept a bid — and technicians bid at no cost either.',
  },
  {
    accent: '#ffd166',
    title: 'Help is on the way',
    text: 'Accept a bid and a vetted technician heads straight to you, tracked live.',
  },
  {
    accent: '#ff6b9d',
    title: 'Live GPS + chat',
    text: 'Watch the drive on the map and message your technician with accurate times.',
  },
  {
    accent: '#ff7a1a',
    title: 'Cash? 10% fee by card',
    text: 'Cash jobs carry the mandatory 10% fee by card before dispatch — shown upfront.',
  },
  {
    accent: '#4d9bff',
    title: 'Every city covered',
    text: 'Austin, Dallas, Houston, San Antonio and Phoenix, with live provider maps.',
  },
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
  title.textContent = card.title;
  const text = document.createElement('span');
  text.textContent = card.text;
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

  fillTrack(downTrack ?? document.querySelector('#banner-track-down'));
  fillTrack(upTrack ?? document.querySelector('#banner-track-up'));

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
