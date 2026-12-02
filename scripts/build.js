#!/usr/bin/env node
/**
 * Build step: copies the static client into dist/ and records a build manifest.
 * The server serves dist/ when it exists and falls back to public/ otherwise.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const source = path.join(root, 'public');
const target = path.join(root, 'dist');

if (!fs.existsSync(path.join(source, 'index.html'))) {
  throw new Error('public/index.html is missing — cannot build');
}

fs.rmSync(target, { recursive: true, force: true });
fs.cpSync(source, target, { recursive: true });

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
fs.writeFileSync(
  path.join(target, 'build-info.json'),
  `${JSON.stringify(
    {
      name: pkg.name,
      version: pkg.version,
      builtAt: new Date().toISOString(),
      node: process.version,
    },
    null,
    2,
  )}\n`,
);

console.log(`Built ${pkg.name}@${pkg.version} into dist/`);
