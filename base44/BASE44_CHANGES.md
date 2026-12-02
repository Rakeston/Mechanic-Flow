# Mechanic-Flow — change pack to enter into base44

This folder holds the exact changes that were built in this AppJet repository, written
so they can be entered into your base44 site. Two ways to use it:

1. **Fastest:** copy the block in **Part A** and paste it into the base44 builder prompt.
2. **Precise:** paste the individual snippets in **Part B** into the matching custom-code
   areas (theme CSS, footer HTML, pricing function, map script, careers data).

Part C is the checklist to confirm the port actually took effect.

Nothing here changes your branding: the palette, logo and the five photos stay exactly as
they are on your base44 site. Every colour value below was sampled from your existing
stylesheet, so this reinforces the current look rather than replacing it.

---

## Part A — paste-ready builder prompt

```text
Update the existing Mechanic-Flow site. Keep the current layout, logo, colours and all
existing photos exactly as they are — this is a feature pass, not a redesign. Apply the
changes below in order. Do not add any third-party builder branding, "made with" badges or
vendor names anywhere in the UI, page source, or legal copy.

1) BRAND TOKENS — define these as CSS variables on :root and use them everywhere:
   --accent #f4603a, --accent-strong #f34612, --teal #3ebdcc, --amber #fabd2e,
   --surface #161413, --surface-1 #1e1b18, --surface-2 #211e1a, --line #3b3835,
   --text #f8f6f1, --muted #b7b0a4.
   Headings and the wordmark: Space Grotesk. Body: Inter. Numbers, prices, ETAs and
   timestamps: IBM Plex Mono. Keep the existing wrench logo tile and the five photos.

2) COPYRIGHT — on every page, inside a real <footer> element, render this notice verbatim,
   four lines, --muted colour, 12-13px:
   © 2026 Mechanic-Flow. All Rights Reserved.
   Mechanic-Flow and its original branding, website content, graphics, and proprietary
   software are protected by applicable intellectual property laws.
   Unauthorized copying, reproduction, distribution, or commercial use of protected
   materials is prohibited.
   Mechanic-Flow is a proprietary automotive service marketplace.

3) MANDATORY 10% CASH FEE — when a customer chooses to pay cash, they must pay a 10%
   handling fee by credit or debit card BEFORE a technician is dispatched or shown as
   "on the way". Rules:
   - fee = round(subtotal * 0.10) in cents; card payments pay no fee.
   - compute the fee and the total on the server; ignore any total sent by the browser.
   - show the breakdown on the quote and checkout: subtotal, 10% cash handling fee,
     total charged to the card now, cash due to the technician on site.
   - block the dispatch/route state until that card payment is captured; show the exact
     reason when it is not.
   - state in the terms that the fee is mandatory for cash jobs and non-refundable once
     the technician is en route.

4) LIVE CHAT TIMESTAMPS — never use the visitor's device clock for chat times. Read the
   server clock once (an endpoint returning epoch milliseconds plus a server timestamp),
   compute an offset, and render every message time from that corrected clock, in the
   job's city timezone. Device clocks are frequently wrong; the chat must stay accurate.

5) LIVE CITY MAPS — one map per covered city (Austin, Dallas, Houston, San Antonio,
   Phoenix) showing real streets and highways with dots moving along those corridors, not
   floating randomly. Colour-code each profession and show a legend:
   Mobile mechanic #f4603a, Tow operator #4d9bff, Tire tech #38d39f, Locksmith #a78bfa.
   Each dot carries heading, live speed and the road name; positions update every second
   and come from one server-side simulation so every viewer sees the same map. Show a
   per-city live count by profession. Respect prefers-reduced-motion.

6) CUSTOMER BIDDING — make bidding the headline feature: posting a job is free and needs
   no card and no account; technicians bid for free with price, ETA and rating; the
   customer compares bids and accepts one; only then is payment taken. Copy must reassure
   the customer that no money moves until they accept a bid.

7) DISAPPEARING BANNER RAILS — directly under the hero line "Your mechanic comes to you",
   add two slim advertising rails that scroll in opposite directions (one downward, one
   upward), then retire themselves after a few seconds. They advertise customer bidding
   and the other features and reassure visitors that help is on the way before anyone
   spends money or signs up. Include a dismiss control, pause on hover, and honour
   prefers-reduced-motion.

8) CAREERS AT SCALE — the careers page shows two roles with hundreds of openings, not two.
   Tow Operator: 421 openings, $28-46/hr, across Austin 96, Dallas 104, Houston 88,
   San Antonio 61, Phoenix 72. Mobile Mechanic: 424 openings, $34-62/hr, across
   Austin 112, Dallas 98, Houston 90, San Antonio 58, Phoenix 66. Total 845 openings.
   Each role needs blurb, employment types, requirements, benefits and a free application
   path, plus a per-city breakdown table.

9) TERMS & AGREEMENTS DIALOG — one dialog opened from "Terms & Agreements" in the footer,
   accessible from a real button, containing Mechanic-Flow's own terms: bidding, the
   mandatory 10% cash handling fee, cancellation, technician conduct, data use, and the
   four copyright lines. Remove every leftover third-party builder line from this dialog.

10) LANGUAGE SELECTOR — a picker in the header offering English, Español, Français and
    العربية. Switching translates all page copy, banners, terms dialog and buttons, sets
    dir="rtl" for Arabic, persists the choice, and applies on every page.

11) INSTALLABLE APP + PRIVACY — ship a web manifest (name Mechanic-Flow, theme #f4603a,
    background #161413, standalone display, 192/512/maskable icons), a service worker
    caching the shell for offline use, and a privacy policy page linked from every footer
    that discloses the cash handling fee and the location data used for tracking.

Acceptance: no vendor branding anywhere, the copyright appears in the footer of every
page, a cash job cannot dispatch before the 10% card payment, chat times match the server
clock, every city map animates coloured dots along roads, both careers show hundreds of
openings, and all four languages work end to end.
```

---

## Part B — reference code blocks

### B1. Theme tokens

```css
:root {
  --accent: #f4603a;
  --accent-strong: #f34612;
  --teal: #3ebdcc;
  --amber: #fabd2e;
  --surface: #161413;
  --surface-1: #1e1b18;
  --surface-2: #211e1a;
  --line: #3b3835;
  --text: #f8f6f1;
  --muted: #b7b0a4;
  --font-display: 'Space Grotesk', system-ui, sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, monospace;
}
```

### B2. Footer notice (verbatim)

```html
<footer class="mf-footer">
  <p class="mf-copyright">© 2026 Mechanic-Flow. All Rights Reserved.</p>
  <p class="mf-copyright">Mechanic-Flow and its original branding, website content, graphics, and proprietary software are protected by applicable intellectual property laws.</p>
  <p class="mf-copyright">Unauthorized copying, reproduction, distribution, or commercial use of protected materials is prohibited.</p>
  <p class="mf-copyright">Mechanic-Flow is a proprietary automotive service marketplace.</p>
</footer>
```

### B3. The 10% cash fee (server-side, never trust the browser)

```js
const CASH_FEE_RATE = 0.1;

/**
 * Cash jobs carry a mandatory 10% handling fee, charged to a card before dispatch.
 * Card jobs pay the subtotal with no fee.
 */
export function quoteTotal({ subtotalCents, paymentMethod }) {
  if (!Number.isInteger(subtotalCents) || subtotalCents <= 0) {
    throw new Error('subtotalCents must be a positive integer');
  }
  const isCash = paymentMethod === 'cash';
  const feeCents = isCash ? Math.round(subtotalCents * CASH_FEE_RATE) : 0;

  return {
    subtotalCents,
    feeCents,
    feeRate: isCash ? CASH_FEE_RATE : 0,
    // Charged to the card up front: the whole amount for cash jobs, subtotal for card.
    chargeNowCents: isCash ? subtotalCents + feeCents : subtotalCents,
    dueOnSiteCents: isCash ? subtotalCents : 0,
    requiresCardBeforeDispatch: isCash,
    paymentMethod: isCash ? 'cash' : 'card',
  };
}
```

Dispatch guard — call this before a technician can be marked en route:

```js
if (quote.requiresCardBeforeDispatch && !quote.cardCapturedAt) {
  return res.status(409).json({
    error: 'cash_fee_unpaid',
    message: 'Cash jobs need the 10% handling fee paid by card before a technician can be dispatched.',
    chargeNowCents: quote.chargeNowCents,
  });
}
```

### B4. Server clock for chat (replaces the device clock)

```js
// Server: authoritative time in epoch milliseconds.
app.get('/api/time', (_req, res) => {
  res.json({ now: Date.now(), iso: new Date().toISOString() });
});

// Browser: measure the offset once, then stamp every message from the corrected clock.
let clockOffsetMs = 0;

export async function syncClock() {
  const sentAt = Date.now();
  const { now } = await fetch('/api/time').then((r) => r.json());
  const roundTrip = Date.now() - sentAt;
  clockOffsetMs = now - (sentAt + roundTrip / 2);
}

export const serverNow = () => Date.now() + clockOffsetMs;

export function formatMessageTime(iso, timeZone) {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  }).format(new Date(iso));
}
```

### B5. Profession colours for the city maps

```js
export const PROFESSIONS = [
  { id: 'mechanic', label: 'Mobile mechanic', color: '#f4603a' },
  { id: 'tow', label: 'Tow operator', color: '#4d9bff' },
  { id: 'tire', label: 'Tire tech', color: '#38d39f' },
  { id: 'locksmith', label: 'Locksmith', color: '#a78bfa' },
];

export const CITIES = [
  { id: 'austin', name: 'Austin', state: 'TX', timeZone: 'America/Chicago' },
  { id: 'dallas', name: 'Dallas', state: 'TX', timeZone: 'America/Chicago' },
  { id: 'houston', name: 'Houston', state: 'TX', timeZone: 'America/Chicago' },
  { id: 'san-antonio', name: 'San Antonio', state: 'TX', timeZone: 'America/Chicago' },
  { id: 'phoenix', name: 'Phoenix', state: 'AZ', timeZone: 'America/Phoenix' },
];
```

Dots must travel along real corridors. Keep one server simulation and have browsers render
what it sends, so two visitors never see different positions.

### B6. Careers data (hundreds of openings)

```js
export const CAREER_ROLES = [
  {
    id: 'tow-operator',
    title: 'Tow Operator',
    payRange: { min: 28, max: 46, unit: 'hour' },
    openingsByCity: { austin: 96, dallas: 104, houston: 88, 'san-antonio': 61, phoenix: 72 },
  },
  {
    id: 'mobile-mechanic',
    title: 'Mobile Mechanic',
    payRange: { min: 34, max: 62, unit: 'hour' },
    openingsByCity: { austin: 112, dallas: 98, houston: 90, 'san-antonio': 58, phoenix: 66 },
  },
];
// Totals: Tow Operator 421 · Mobile Mechanic 424 · 845 openings overall.
```

### B7. Banner rails

```html
<section id="reassurance" aria-label="Why Mechanic-Flow">
  <div class="banner-rail"><div class="banner-track" id="banner-track-down"></div></div>
  <div class="banner-rail"><div class="banner-track" id="banner-track-up"></div></div>
  <button id="reassurance-dismiss" type="button">Dismiss</button>
</section>
```

```css
@keyframes banner-down { from { transform: translateY(-100%); } to { transform: translateY(100%); } }
@keyframes banner-up   { from { transform: translateY(100%); }  to { transform: translateY(-100%); } }
@media (prefers-reduced-motion: reduce) {
  .banner-track { animation: none !important; }
}
```

Banner copy (must reassure before anyone spends money):

- "Post your job free — no account needed"
- "No card is taken until you accept a bid"
- "Technicians bid for free — you compare price, ETA and rating"
- "Live tracking from dispatch to done"

### B8. Language selector

```html
<select id="language-select" aria-label="Language">
  <option value="en">English</option>
  <option value="es">Español</option>
  <option value="fr">Français</option>
  <option value="ar">العربية</option>
</select>
```

```js
const RTL_LANGUAGES = new Set(['ar']);

export function applyLanguage(lang) {
  const dictionary = DICTIONARIES[lang] ?? DICTIONARIES.en;
  document.documentElement.lang = lang;
  document.documentElement.dir = RTL_LANGUAGES.has(lang) ? 'rtl' : 'ltr';
  localStorage.setItem('mf-lang', lang);
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const value = dictionary[node.dataset.i18n];
    if (value) node.textContent = value;
  }
}
```

---

## Part C — acceptance checklist

Run through this on the base44 site once the changes are in.

| Check | Expected |
| --- | --- |
| Footer, every page | All four copyright lines present, inside `<footer>` |
| Search page source for vendor branding | Zero matches |
| Cash quote | 10% fee line shown, total = subtotal + fee |
| Cash dispatch attempt without card payment | Blocked with the fee explanation |
| Card quote | No fee line, subtotal only |
| Chat timestamps | Match the server clock, not a skewed device clock |
| Each city map | Dots moving along roads, four colours, legend visible |
| Careers page | 845 openings total, per-city breakdown |
| Home page | Two rails scrolling opposite ways under "Your mechanic comes to you", then gone |
| Terms dialog | Mechanic-Flow terms only, no builder lines |
| Language picker | All four languages translate copy; Arabic flips to RTL |
| Privacy policy | Linked in every footer, discloses the cash fee |
| Install prompt | Manifest name, theme `#f4603a`, background `#161413` |

Contact addresses are still placeholders in the store listings
(`careers@mechanic-flow.example`); replace them with a real mailbox on your domain before
submitting to Google Play or Apple.

---

## Part D — where each piece goes in base44

base44 owns mechanic-flow.com, so this port is the live implementation. Put each piece in
the right layer rather than pasting everything into one page.

| Piece | Where it belongs |
| --- | --- |
| B1 theme tokens, B7 keyframes | Global / custom CSS for the site, so every page inherits them |
| B2 copyright notice | The shared footer used by every page — one edit, all pages |
| B7 banner rails + copy | Home page section directly under "Your mechanic comes to you" |
| B3 cash fee + dispatch guard | A **backend function**, never browser code |
| B4 `/api/time` | A **backend function** that returns the current epoch milliseconds |
| B5 professions and cities | Shared data used by the map page and the bidding job form |
| B6 careers roles | Data behind the careers page cards and the per-city table |
| Language dictionary | Client script loaded on every page (B8 `applyLanguage`) |

Two rules that matter more than placement:

1. **Money and time belong on the server.** A fee calculated in browser JavaScript can be
   edited by anyone with developer tools, and a timestamp taken from a visitor's device is
   whatever that device claims. Both `quoteTotal()` and the clock reading must come from
   base44's backend functions.
2. **Export or back up before you paste.** If your builder regenerates a page, it can
   overwrite hand-added markup. Paste Part A first, then the Part B snippets, then run the
   Part C checklist — and re-run it after any later rebuild of the site.
