// Builds the page as a self-contained folder for the public examples site
// (https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE, folder motion-basics/).
//
//   node example/motion-basics/tools/build-public.mjs <path to …-EXAMPLE/motion-basics>
//
// What it writes there: index.html and assets/ (the old assets/ is removed first; anything else in the
// folder, such as its README.md, is left alone).
//
// How the public copy differs from the page served by `npm run example`:
//   - the SDK is bundled into the script instead of being imported from ../../src, so the page does not
//     depend on which SDK version the examples site loads from the CDN;
//   - the script is named *.min.js, which is how the examples site tells a built bundle from hand-written code;
//   - the "← examples" link gives way to the site's own "back to the list" button (assets/js/home-button.js),
//     and the site's analytics script is loaded.

import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const [, , targetArg] = process.argv;
if (!targetArg) {
  console.error('usage: node build-public.mjs <output folder>');
  process.exit(1);
}
const target = resolve(targetArg);
const root = fileURLToPath(new URL('..', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'motion-basics-'));

await build({
  configFile: false,
  root,
  base: './',
  logLevel: 'warn',
  build: {
    outDir: scratch,
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/motion-basics-[hash].min.js',
        chunkFileNames: 'assets/[name]-[hash].min.js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});

const swap = (text, from, to) => {
  if (text.split(from).length !== 2) throw new Error(`expected exactly one "${from}" in index.html`);
  return text.replace(from, to);
};
let html = readFileSync(join(scratch, 'index.html'), 'utf8');
html = swap(html, '<a class="back" href="../index.html" data-t="nav.back"></a>', '<span data-home-slot></span>');
html = swap(
  html,
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '  <meta name="description" content="ORPHE CORE を手で動かしながら、加速度と角速度をたしかめる入門ページ。実機がなくても仮想の CORE で動きます。">\n' +
    '  <meta name="robots" content="noindex">',
);
html = swap(
  html,
  '</body>',
  '  <script src="../assets/js/site-analytics.js"></script>\n  <script src="../assets/js/home-button.js"></script>\n</body>',
);
writeFileSync(join(scratch, 'index.html'), html);

mkdirSync(target, { recursive: true });
if (existsSync(join(target, 'assets'))) rmSync(join(target, 'assets'), { recursive: true });
cpSync(join(scratch, 'assets'), join(target, 'assets'), { recursive: true });
cpSync(join(scratch, 'index.html'), join(target, 'index.html'));
rmSync(scratch, { recursive: true });
console.log(`built into ${target}`);
