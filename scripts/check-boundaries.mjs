#!/usr/bin/env node
/**
 * Architecture fitness function: fails (exit 1) when an import breaks the layering rules.
 *
 *  core      -> may import: core
 *  shared    -> may import: core, shared
 *  features/A-> may import: core, shared, app/hooks, itself, and OTHER features only via their public index
 *  app       -> may import anything, but features only through index / pages entry points
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SRC = new URL('../src', import.meta.url).pathname;
const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(f) && files.push(p);
  }
})(SRC);

const violations = [];
const importRe = /(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;

for (const file of files) {
  const rel = relative(SRC, file).split(sep);
  const layer = rel[0];
  const feature = layer === 'features' ? rel[1] : null;
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(importRe)) {
    const spec = m[1] ?? m[2];
    const bad = (why) => violations.push(`${rel.join('/')}: "${spec}" – ${why}`);

    if (spec.startsWith('.')) {
      if (feature) {
        const depth = spec.split('/').filter((s) => s === '..').length;
        const fromDepth = rel.length - 2 - 1; // folders below feature root
        if (depth > fromDepth) bad('relative import escapes the feature folder');
      }
      continue;
    }
    if (!spec.startsWith('@/')) continue;
    const [target, targetFeature, targetEntry] = spec.slice(2).split('/');

    if (layer === 'core' && target !== 'core') bad('core may only import core');
    if (layer === 'shared' && !['core', 'shared'].includes(target)) bad('shared may only import core/shared');
    if (layer === 'features') {
      if (target === 'app' && !['hooks'].includes(targetFeature)) bad('features may use only app/hooks from app');
      if (target === 'features' && targetFeature !== feature && targetEntry !== undefined) bad(`deep import into feature "${targetFeature}" – use its index`);
    }
    if (layer === 'app' && target === 'features' && targetEntry !== undefined && targetEntry !== 'pages') bad('app must use a feature public API (index or pages)');
  }
}

if (violations.length) {
  console.error('Architecture violations:\n - ' + violations.join('\n - '));
  process.exit(1);
}
console.log(`Architecture check passed (${files.length} files, 0 violations).`);
