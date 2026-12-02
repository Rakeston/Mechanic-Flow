# Running mechanic-flow.com on AppJet

The application already carries the Base44 brand: the orange wrench logo, the
`#f4603a` / `#3ebdcc` / `#fabd2e` palette on warm-black surfaces, Space Grotesk
and Inter type, and the five photos from mechanic-flow.com. Nothing about the
branding changes when the domain moves; only the hostname does.

## Why an upgrade is required first

Custom domains are a paid hosting feature. On the Free plan the app is reachable
only at its AppJet URL. Attaching `mechanic-flow.com` needs **Starter
($5/month)** or **Pro**, chosen in **Settings → Billing**.

## Cutover steps

1. **Upgrade** — Settings → Billing → Starter or Pro. The entitlement applies to
   the repository, not to a single build, so no redeploy is needed.
2. **Add the domain** — Settings → Domains, add `mechanic-flow.com` and
   `www.mechanic-flow.com`. AppJet then shows the exact DNS records for this
   deployment. Use the values AppJet displays rather than any record copied from
   elsewhere.
3. **Back up the current site** — the existing base44 site stays untouched until
   DNS changes. Export or copy its pages and images before switching, because
   once the apex record points at AppJet the old host stops receiving traffic for
   the domain.
4. **Change DNS at the registrar** — replace the records that currently point at
   base44 with the records AppJet shows. Keep the records in place; propagation
   is usually minutes and can take up to a few hours.
5. **Verify** — HTTPS certificate issuance starts automatically once DNS
   resolves. Confirm:
   - `https://mechanic-flow.com/` loads the home page with the logo and photo strip
   - `https://www.mechanic-flow.com/` resolves to the same app
   - `https://mechanic-flow.com/app` loads the customer app
   - `https://mechanic-flow.com/privacy.html` loads the policy
   - `https://mechanic-flow.com/manifest.webmanifest` returns JSON
   - `https://mechanic-flow.com/api/time` returns a server clock reading
6. **Reinstall the installed app** — a home-screen install created from the
   previous hostname keeps that hostname. Remove and reinstall from
   `https://mechanic-flow.com` so the PWA, its cache and its icon bind to the new
   origin.

## What must not change

- The apex domain and `www` must not point at two different deployments; pick one
  as canonical and let the other redirect.
- Do not delete the `dist/` build or the `public/brand/` photos during cutover;
  they are what the served pages reference.
- Keep the cash-fee, bidding, tracking, language and copyright behaviour intact.
  They are covered by `npm test` and do not depend on the hostname.

## Store submission

`store/google-play/twa-manifest.json` and both listing files already target
`https://mechanic-flow.com`. Google Play verifies the TWA against the domain's
`/.well-known/assetlinks.json`, so publish that file (from
`store/google-play/assetlinks.json.template`) on the live domain after the first
upload. Before submitting, replace the `@mechanic-flow.example` contact addresses
in `public/privacy.html` and the store listings with a monitored mailbox on the
real domain.
