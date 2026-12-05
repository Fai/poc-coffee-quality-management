#!/usr/bin/env node
// Checks that the Thai and English locale files carry the same keys.
// Fails on: a key present in only one language, an empty string, or
// {{placeholders}} that differ between the two languages.
// Run: npm run check:i18n
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const localesDir = join(dirname(fileURLToPath(import.meta.url)), '../src/i18n/locales');
const load = (lang) => JSON.parse(readFileSync(join(localesDir, `${lang}.json`), 'utf8'));

function flatten(node, prefix = '', out = new Map()) {
  for (const [key, value] of Object.entries(node)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object') flatten(value, path, out);
    else out.set(path, value);
  }
  return out;
}

const placeholders = (text) => [...String(text).matchAll(/{{\s*([^}\s,]+)[^}]*}}/g)].map((m) => m[1]).sort().join(',');

const th = flatten(load('th'));
const en = flatten(load('en'));
const problems = [];

for (const key of en.keys()) if (!th.has(key)) problems.push(`missing in th.json: ${key}`);
for (const key of th.keys()) if (!en.has(key)) problems.push(`missing in en.json: ${key}`);
for (const [lang, map] of [['th', th], ['en', en]]) {
  for (const [key, value] of map) {
    if (typeof value !== 'string' || value.trim() === '') problems.push(`empty or non-text value in ${lang}.json: ${key}`);
  }
}
for (const [key, value] of en) {
  if (th.has(key) && placeholders(value) !== placeholders(th.get(key))) {
    problems.push(`placeholders differ: ${key} (en: ${placeholders(value) || 'none'}, th: ${placeholders(th.get(key)) || 'none'})`);
  }
}

if (problems.length > 0) {
  console.error(`i18n check failed (${problems.length}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`i18n check passed: ${en.size} keys in both th.json and en.json`);
