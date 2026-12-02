import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFile(join(ROOT, rel), 'utf8');

test('the privacy policy page is publishable and discloses the cash fee', async () => {
  const html = await read('public/privacy.html');

  assert.match(html, /<title>Privacy policy — Mechanic-Flow<\/title>/);
  assert.match(html, /privacy@mechanic-flow\.example/);
  // Stores require the policy to describe the real payment and location behaviour.
  assert.match(html, /mandatory 10% cash handling fee/i);
  assert.match(html, /location/i);
  assert.match(html, /© 2026 Mechanic-Flow\. All Rights Reserved\./);
  // No third-party builder branding anywhere in the policy.
  assert.doesNotMatch(html, /base44/i);
});

test('the installable manifest declares Android and iOS icon sizes', async () => {
  const manifest = JSON.parse(await read('public/manifest.webmanifest'));

  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.short_name, 'Mechanic-Flow');
  assert.ok(manifest.start_url.startsWith('/'));

  const sizes = manifest.icons.map((icon) => icon.sizes);
  assert.ok(sizes.includes('192x192'), 'needs a 192px icon for Android');
  assert.ok(sizes.includes('512x512'), 'needs a 512px icon for the store listing');
  assert.ok(
    manifest.icons.some((icon) => icon.purpose === 'maskable'),
    'needs a maskable icon so Android does not crop the logo',
  );
  assert.equal(manifest.icons.find((icon) => icon.purpose === 'maskable').type, 'image/png');
});

test('the service worker ships a cache version and the app shell', async () => {
  const sw = await read('public/sw.js');

  assert.match(sw, /const VERSION = 'mf-v1'/);
  assert.match(sw, /addEventListener\('install'/);
  assert.match(sw, /'\/app\.html'/);
  assert.match(sw, /'\/manifest\.webmanifest'/);
});

test('every page links the manifest and the privacy policy', async () => {
  const pages = ['public/index.html', 'public/app.html', 'public/careers.html', 'public/cities.html'];
  for (const page of pages) {
    const html = await read(page);
    assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/, `${page} needs the manifest link`);
    assert.match(html, /\/js\/pwa\.js/, `${page} needs the install glue`);
  }

  const home = await read('public/index.html');
  assert.match(home, /href="\/privacy\.html"/);
  const app = await read('public/app.html');
  assert.match(app, /href="\/privacy\.html"/);
});

test('the store submission pack carries both listings and the wrapper config', async () => {
  const overview = await read('store/README.md');
  assert.match(overview, /Google Play/);
  assert.match(overview, /App Store/);

  const play = await read('store/google-play/listing.md');
  assert.match(play, /Mobile mechanics and tow operators bid on your job/);
  assert.match(play, /Data safety/);

  const twa = JSON.parse(await read('store/google-play/twa-manifest.json'));
  assert.equal(twa.packageId, 'com.mechanicflow.app');
  assert.equal(twa.display, 'standalone');

  const links = JSON.parse(await read('store/google-play/assetlinks.json.template'));
  assert.equal(links.assetlinks[0].target.package_name, 'com.mechanicflow.app');

  const apple = await read('store/apple/app-store-listing.md');
  assert.match(apple, /com\.mechanicflow\.app/);
  assert.match(apple, /App privacy/i);
});

test('the store pack targets the production domain, not a preview host', async () => {
  const twa = JSON.parse(await read('store/google-play/twa-manifest.json'));

  assert.equal(twa.host, 'mechanic-flow.com');
  assert.equal(twa.webManifestUrl, 'https://mechanic-flow.com/manifest.webmanifest');
  assert.equal(twa.fullScopeUrl, 'https://mechanic-flow.com/');
  assert.equal(twa.iconUrl, 'https://mechanic-flow.com/icons/icon-512.png');
  assert.equal(twa.maskableIconUrl, 'https://mechanic-flow.com/icons/icon-maskable-512.png');

  // The wrapper must wear the merged brand, not the superseded palette.
  assert.equal(twa.themeColor, '#f4603a');
  assert.equal(twa.backgroundColor, '#161413');

  for (const file of [
    'store/README.md',
    'store/google-play/listing.md',
    'store/google-play/twa-manifest.json',
    'store/apple/app-store-listing.md',
  ]) {
    const text = await read(file);
    assert.doesNotMatch(text, /onappjet/i, `${file} still points at a preview host`);
    assert.match(text, /mechanic-flow\.com/, `${file} needs the production domain`);
  }
});

test('no served page or script is hard-wired to a preview hostname', async () => {
  const served = [
    'public/index.html',
    'public/app.html',
    'public/careers.html',
    'public/cities.html',
    'public/privacy.html',
    'public/manifest.webmanifest',
    'public/sw.js',
    'public/js/pwa.js',
    'public/js/api.js',
  ];

  for (const file of served) {
    const text = await read(file);
    assert.doesNotMatch(text, /onappjet/i, `${file} hard-codes the preview host`);
    assert.doesNotMatch(text, /https?:\/\/localhost/i, `${file} hard-codes localhost`);
  }
});
