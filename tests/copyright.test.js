import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const NOTICE_LINES = [
  '© 2026 Mechanic-Flow. All Rights Reserved.',
  'Mechanic-Flow and its original branding, website content, graphics, and proprietary software are protected by applicable intellectual property laws.',
  'Unauthorized copying, reproduction, distribution, or commercial use of protected materials is prohibited.',
  'Mechanic-Flow is a proprietary automotive service marketplace.',
];

for (const page of ['public/index.html', 'public/app.html']) {
  test(`${page} carries the full copyright notice`, () => {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    for (const line of NOTICE_LINES) {
      assert.ok(html.includes(line), `missing notice line in ${page}: ${line}`);
    }
  });

  test(`${page} places the notice inside a footer landmark`, () => {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    const footer = html.slice(html.indexOf('<footer'));
    assert.ok(footer.length > 0, `${page} has no footer element`);
    for (const line of NOTICE_LINES) {
      assert.ok(footer.includes(line), `notice line is outside the footer in ${page}: ${line}`);
    }
  });
}
