# Mechanic-Flow — single paste block for Base44

Paste the block below into the Base44 builder in one go. It is self-contained: every exact
string, colour, number and rule the build needs is inside it. Keep the existing logo,
colours and photos — this is a feature pass, not a redesign.

---

```
Update the existing Mechanic-Flow site (mechanic-flow.com). Keep the current layout, wrench
logo, colour scheme and all existing photos exactly as they are — this is a feature pass,
not a redesign. Apply all 11 changes below. Do not add any third-party builder branding,
"made with" badge or vendor name anywhere in the UI, page source or legal copy.

BRAND TOKENS — define as CSS variables on :root and use everywhere:
--accent #f4603a, --accent-strong #f34612, --teal #3ebdcc, --amber #fabd2e,
--surface #161413, --surface-1 #1e1b18, --surface-2 #211e1a, --line #3b3835,
--text #f8f6f1, --muted #b7b0a4.
Headings and wordmark: Space Grotesk. Body: Inter. Numbers, prices, ETAs and timestamps:
IBM Plex Mono.

1. COPYRIGHT NOTICE — on every page, inside a real <footer> element, render this verbatim
   as four lines in --muted at 12-13px:
   © 2026 Mechanic-Flow. All Rights Reserved.
   Mechanic-Flow and its original branding, website content, graphics, and proprietary
   software are protected by applicable intellectual property laws.
   Unauthorized copying, reproduction, distribution, or commercial use of protected
   materials is prohibited.
   Mechanic-Flow is a proprietary automotive service marketplace.

2. MANDATORY 10% CASH FEE — when the customer chooses to pay cash, they must pay a 10%
   handling fee by credit or debit card BEFORE a technician is dispatched or shown as
   "on the way". Rules: fee = round(subtotal * 0.10) to the nearest cent; card payments
   pay no fee. Calculate the fee and the total in a backend function, never in browser
   JavaScript, and ignore any total sent by the browser. Show the breakdown on quote and
   checkout: subtotal, 10% cash handling fee, total charged to card now, cash due to the
   technician on site. Block the dispatch/route state until that card payment is captured
   and return a clear reason when it is not. State in the terms that the fee is mandatory
   for cash jobs and non-refundable once the technician is en route.

3. ACCURATE CHAT TIMESTAMPS — never use the visitor's device clock for chat times. Read the
   server clock once from a backend function that returns epoch milliseconds, compute an
   offset, and render every message time from that corrected clock in the job's city
   timezone. Device clocks are frequently wrong; the chat must stay accurate.

4. LIVE CITY MAPS — one map per covered city: Austin, Dallas, Houston, San Antonio,
   Phoenix. Show real streets and highways with dots moving along those corridors, not
   floating randomly. Colour-code each profession and show a legend:
   Mobile mechanic #f4603a, Tow operator #4d9bff, Tire tech #38d39f, Locksmith #a78bfa.
   Each dot carries heading, live speed and road name. Positions update every second and
   come from ONE server-side simulation so every viewer sees the same map. Show a per-city
   live count by profession. Respect prefers-reduced-motion.

5. CUSTOMER BIDDING — make bidding the headline feature: posting a job is free and needs
   no card and no account; technicians bid for free with price, ETA and rating; the
   customer compares bids and accepts one; only then is payment taken. Copy must reassure
   customers that no money moves until they accept a bid.

6. DISAPPEARING BANNER RAILS — directly under the hero line "Your mechanic comes to you",
   add two slim advertising rails scrolling in opposite directions (one downward, one
   upward) that retire themselves after a few seconds. They advertise customer bidding and
   the other features and reassure visitors that help is on the way before anyone spends
   money or signs up. Include a dismiss control, pause on hover, and honour
   prefers-reduced-motion.

7. CAREERS AT SCALE — the careers page shows two roles with hundreds of openings, not two.
   Tow Operator: 421 openings, $28-46/hr, across Austin 96, Dallas 104, Houston 88,
   San Antonio 61, Phoenix 72. Mobile Mechanic: 424 openings, $34-62/hr, across
   Austin 112, Dallas 98, Houston 90, San Antonio 58, Phoenix 66. Total 845 openings.
   Each role needs blurb, employment types, requirements, benefits and a free application
   path, plus a per-city breakdown table.

8. TERMS & AGREEMENTS DIALOG — one dialog opened from a "Terms & Agreements" button in the
   footer, containing Mechanic-Flow's own terms: bidding, the mandatory 10% cash handling
   fee, cancellation, technician conduct, data use, and the four copyright lines above.
   Remove every leftover third-party builder line from this dialog.

9. LANGUAGE SELECTOR — a picker in the header offering English, Español, Français and
   العربية. Switching translates all page copy, banners, terms dialog and buttons, sets
   dir="rtl" for Arabic, persists the choice, and applies on every page.

10. INSTALLABLE APP + PRIVACY — ship a web manifest (name Mechanic-Flow, theme #f4603a,
    background #161413, standalone display, 192/512/maskable icons), a service worker
    caching the app shell for offline use, and a privacy policy page linked from every
    footer that discloses the cash handling fee and the location data used for tracking.

11. STORE TARGET — every canonical URL, manifest link, store listing and legal page must
    point at https://mechanic-flow.com. No preview or builder hostnames anywhere in served
    pages, scripts or the store pack.

ACCEPTANCE: no vendor branding anywhere; the copyright appears in the footer of every
page; a cash job cannot dispatch before the 10% card payment is captured; chat times match
the server clock; every city map animates colour-coded dots along roads; both careers show
hundreds of openings; all four languages work end to end; every URL points at
https://mechanic-flow.com.
```
