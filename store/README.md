# Mechanic-Flow — store submission pack

Everything in this folder is copy-and-paste ready for the two store consoles. The
app itself is a web app, so it is wrapped rather than rewritten: Google Play gets
a Trusted Web Activity (TWA) around the live site, and App Store Connect gets the
same site wrapped with a thin native shell.

## What is already done in this repository

| Item | Path |
| --- | --- |
| Web app manifest (name, icons, standalone display) | `public/manifest.webmanifest` |
| Service worker (offline shell, installability) | `public/sw.js` |
| Install prompt + iOS "Add to Home Screen" hint | `public/js/pwa.js` |
| App icons, 192/512/maskable/Apple touch | `public/icons/` |
| Privacy policy page required by both stores | `public/privacy.html` |
| Play listing, data safety, content rating copy | `store/google-play/listing.md` |
| TWA wrapper config | `store/google-play/twa-manifest.json` |
| Digital Asset Links template | `store/google-play/assetlinks.json.template` |
| App Store metadata, age rating, privacy answers | `store/apple/app-store-listing.md` |

## What only you can do (accounts and signing keys)

These steps need credentials that are not in this repository and cannot be
created by a coding agent:

1. **Google Play** — a Play Console account (one-off $25). Create the app, then
   build the TWA with [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap):
   `bubblewrap init --manifest https://<your-domain>/manifest.webmanifest`,
   then `bubblewrap build`. Upload the resulting `.aab` to the internal testing
   track first.
2. **Digital Asset Links** — after the first upload, copy the SHA-256 fingerprint
   Play shows under *Release → Setup → App signing* into
   `store/google-play/assetlinks.json.template`, publish it at
   `https://<your-domain>/.well-known/assetlinks.json`, then re-upload. Without
   this the TWA opens with a browser address bar.
3. **Apple App Store** — an Apple Developer Program membership ($99/year) and a
   Mac with Xcode. Wrap the site with Capacitor
   (`npx cap add ios`), set the app id, then *Product → Archive* and upload to
   App Store Connect. Apple does not accept TWA/wrapper-only apps that add no
   native value, so expect to justify the native shell in the review notes.
4. **Confirm the production domain is live** — this pack already targets
   `https://mechanic-flow.com`. Attach that domain in AppJet (see
   `docs/CUSTOM_DOMAIN.md`) and check that `https://mechanic-flow.com/`,
   `/privacy.html` and `/manifest.webmanifest` all load over HTTPS before you
   submit. A development endpoint is not accepted for store review.
5. **Screenshots** — capture on real devices: 6.7" and 6.1" iPhone, plus a 7"
   and 10" tablet if you support tablets; for Play, phone screenshots at
   1080×1920 minimum. Shoot the home page, live city maps, the bidding board and
   the tracking screen.

## Review notes to paste into both consoles

> Mechanic-Flow connects drivers with independent tow operators, mobile
> mechanics and roadside technicians. Browsing services, live city maps and
> provider bids is free and requires no account. A customer posts a job, compares
> bids (price, arrival time, rating) and only pays after accepting one. Card
> payments are charged in full; cash jobs carry a mandatory 10% handling fee that
> must be paid by credit or debit card before a technician is dispatched, and the
> remaining balance is paid in cash on completion. Payments in this build run
> against a sandbox processor, so no real card is charged during review.
