import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SCANNED_DIRS = ['public', 'server', 'scripts'];

async function collectFiles(dir) {
  const entries = await readdir(join(ROOT, dir), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collectFiles(relative)));
    else if (/\.(js|html|css|json|md)$/.test(entry.name)) files.push(relative);
  }
  return files;
}

test('no third-party builder branding remains anywhere in the app', async () => {
  const files = (await Promise.all(SCANNED_DIRS.map(collectFiles))).flat();
  assert.ok(files.length > 10, 'expected the app sources to be scanned');

  const offenders = [];
  for (const file of files) {
    const source = await readFile(join(ROOT, file), 'utf8');
    if (source.toLowerCase().includes('base' + '44')) offenders.push(file);
  }

  assert.deepEqual(offenders, [], `remove the leftover builder lines from: ${offenders.join(', ')}`);
});

test('the terms dialog carries the Mechanic-Flow terms and copyright', async () => {
  const source = await readFile(join(ROOT, 'public/js/terms.js'), 'utf8');

  assert.match(source, /Terms & Agreements/);
  assert.match(source, /© 2026 Mechanic-Flow\. All Rights Reserved\./);
  assert.match(source, /proprietary automotive service marketplace/);
  assert.match(source, /mandatory 10% handling fee/i);
  assert.match(source, /Customer bidding/);
  assert.match(source, /Posting a job is free/i);
});

test('the website and app both expose the terms trigger', async () => {
  for (const page of ['public/index.html', 'public/app.html']) {
    const html = await readFile(join(ROOT, page), 'utf8');
    assert.match(html, /data-terms-open/, `${page} should open the terms dialog`);
    assert.match(html, /\/js\/terms\.js/, `${page} should load the terms dialog script`);
  }
});

test('the home page advertises bidding with disappearing banner rails', async () => {
  const html = await readFile(join(ROOT, 'public/index.html'), 'utf8');
  const banners = await readFile(join(ROOT, 'public/js/banners.js'), 'utf8');
  const styles = await readFile(join(ROOT, 'public/styles.css'), 'utf8');

  assert.match(html, /id="reassurance"/);
  assert.match(html, /id="banner-track-down"/);
  assert.match(html, /id="banner-track-up"/);
  assert.match(html, /id="reassurance-dismiss"/);
  assert.match(html, /id="bidding"/);
  assert.match(html, /id="bid-board"/);

  // Banners scroll in both directions and then disappear.
  assert.match(banners, /banner-track-down/);
  assert.match(banners, /banner-track-up/);
  assert.match(styles, /@keyframes banner-down/);
  assert.match(styles, /@keyframes banner-up/);
  assert.match(banners, /is-retiring/);
  // The rail copy lives in the dictionary now so it follows the language picker.
  const dictionary = await readFile(join(ROOT, 'public/i18n/en.js'), 'utf8');
  assert.match(dictionary, /Post your job free/i);
  assert.match(dictionary, /No card is taken until you accept a bid/i);
  assert.match(banners, /bn\.1t/);
});
