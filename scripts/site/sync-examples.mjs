// Build-time source import. Only existing ORPHE assets are copied, without resizing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// Path to a checkout of Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE (default: a sibling folder of this repository).
const reference = process.argv[2] || path.resolve(root, '../ORPHE-CORE-INSOLE.js-EXAMPLE');
const catalog = JSON.parse(fs.readFileSync(path.join(reference, 'catalog.json'), 'utf8'));
// The first three fill the home hero carousel; the last three fill the example strip below it.
const selected = ['udon', 'game-super-hurdle', 'game-super-pingpong', 'game-super-jump', 'balance-sway', 'gait-report'];
const entries = selected.map(id => {
  const e = catalog.entries.find(e => e.id === id);
  if (!e || e.status !== 'public' || !e.thumbnail?.startsWith('_thumbnails/')) throw new Error('Invalid catalog selection: ' + id);
  // Curated JPEGs (resized hero shots, or crops of real screenshots taken with demo playback) are authored once;
  // the normal site build needs no image tools.
  const resized = {'game-super-hurdle':'hero-hurdle.jpg','game-super-pingpong':'hero-pingpong.jpg','game-super-jump':'strip-jump.jpg','balance-sway':'strip-balance.jpg','gait-report':'strip-gait-report.jpg'}[id];
  const preferred=resized && fs.existsSync(path.join(root,'assets/images/site/home',resized));
  const thumbnail = 'assets/images/site/home/' + (preferred ? resized : path.basename(e.thumbnail));
  if(!preferred)fs.copyFileSync(path.join(reference, e.thumbnail), path.join(root, thumbnail));
  return { id: e.id, title: e.title, path: e.path, thumbnail, device: e.device, sourceThumbnail: e.thumbnail };
});
fs.writeFileSync(path.join(root, 'scripts/site/examples.json'), JSON.stringify({ source: 'Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE/catalog.json', schema_version: catalog.schema_version, entries }, null, 2) + '\n');
