// Set a new ?v= cache-busting version on shared scripts in every root HTML page.
//   node scripts/bump-asset-version.mjs 20261201-twa consent twa-guard supabase-config

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const [version, ...names] = process.argv.slice(2);
if (!/^[\w-]+$/.test(version || '') || !names.length) {
  console.error('usage: node scripts/bump-asset-version.mjs <version> <script-name>...');
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pattern = new RegExp(`(${names.map((n) => n.replace(/[^\w-]/g, '')).join('|')})\\.js\\?v=[\\w-]+`, 'g');
let files = 0;
let refs = 0;
for (const f of readdirSync(root).filter((x) => x.endsWith('.html'))) {
  const file = path.join(root, f);
  const src = readFileSync(file, 'utf8');
  const out = src.replace(pattern, (_, name) => { refs++; return `${name}.js?v=${version}`; });
  if (out !== src) { writeFileSync(file, out); files++; }
}
console.log(`files ${files}, references ${refs}`);
