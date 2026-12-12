/** The landing generator, sample-data handoff, and published local links. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { Window } from 'happy-dom';
import { buildLandingPages, content, SITE, VARIANTS } from '../scripts/landing/build.mjs';
import { buildLandingPages as buildSamples, rewriteRelativeUrl, PAGES } from '../scripts/build-landing.mjs';
import { OrpheCoreInsole } from '../src/index.ts';
import { coreProfile } from '../src/profiles/core.ts';
import { insoleProfile } from '../src/profiles/insole.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const version = (JSON.parse(read('package.json')) as { version: string }).version;

function translationPairs(value: unknown, location = 'content'): number {
  if (!value || typeof value !== 'object') return 0;
  const object = value as Record<string, unknown>;
  if ('ja' in object || 'en' in object) {
    for (const lang of ['ja', 'en']) assert.ok(typeof object[lang] === 'string' && (object[lang] as string).trim(), `${location}.${lang} is empty`);
    return 1;
  }
  return Object.entries(object).reduce((count, [key, child]) => count + translationPairs(child, `${location}.${key}`), 0);
}

test('every t() pair has Japanese and English, and all five generated pages are current', () => {
  assert.ok(translationPairs(content) > 150);
  for (const [file, html] of Object.entries({ ...buildLandingPages(), ...buildSamples().outputs })) {
    assert.equal(read(file), html, `${file}: run npm run build:site`);
  }
  execFileSync('npm', ['run', 'check:site'], { cwd: ROOT, stdio: 'pipe' });
});

test('three LP variants publish metadata, noindex, valid local links and only the standalone site bundle', async () => {
  for (const variant of VARIANTS) {
    const window = new Window();
    try {
      const doc = window.document;
      const html = buildLandingPages()[variant.file]!;
      doc.documentElement.innerHTML = html;
      assert.equal(doc.documentElement.lang, variant.lang);
      assert.equal(doc.documentElement.getAttribute('data-preferred-language') || '', variant.forced);
      assert.equal(doc.querySelector('meta[name="robots"]')?.getAttribute('content'), 'noindex');
      assert.equal(doc.querySelector('link[rel="canonical"]')?.getAttribute('href'), variant.url);
      for (const lang of ['ja', 'en', 'x-default']) {
        assert.equal(doc.querySelector(`link[hreflang="${lang}"]`)?.getAttribute('href'), SITE + (lang === 'x-default' ? '' : lang + '/'));
      }
      const metadata = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent) as Record<string, unknown>;
      assert.equal(metadata.softwareVersion, version);
      assert.equal(metadata.codeRepository, 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js');
      assert.equal(metadata.inLanguage, variant.lang);
      assert.equal(doc.querySelectorAll('script[src*="orphe-core-insole-site.min.js"][data-page="sdk-home"]').length, 1);
      assert.doesNotMatch(html, /data-goatcounter|site-kit\.js|site-analytics\.js|editor\.p5js\.org|\bundefined\b/);
      assert.equal(doc.querySelectorAll('.lp-toplinks > a').length, 6);
      assert.equal(doc.querySelectorAll('.lp-stats > div').length, 5);
      assert.equal(doc.querySelectorAll('.lp-points > div').length, 4);
      assert.ok(doc.querySelector('#insole-specs'));
      assert.ok(doc.querySelector('#insole-examples'));
      const ids = [...doc.querySelectorAll('[id]')].map(el => el.id);
      assert.equal(ids.length, new Set(ids).size, 'IDs must be unique');
      for (const node of doc.querySelectorAll('[src], [href], [srcset]')) {
        for (const attr of ['src', 'href', 'srcset']) {
          const url = node.getAttribute(attr);
          if (!url || /^(?:https?:|data:|mailto:|\/\/)/.test(url)) continue;
          assert.doesNotMatch(url, /(?:^|\/)(?:start|develop|workshop|research)\//);
          const [pathname, hash] = url.split('#');
          if (!pathname) {
            assert.ok(doc.getElementById(hash!), `${variant.file}: missing anchor ${url}`);
            continue;
          }
          const clean = pathname.replace(/\?.*$/, '');
          const resolved = path.resolve(ROOT, path.dirname(variant.file), decodeURI(clean));
          const relative = path.relative(ROOT, resolved).replaceAll(path.sep, '/');
          assert.ok(!relative.startsWith('../'), `${variant.file}: escaping local link ${url}`);
          if (relative.startsWith('api_doc/') || relative === 'api_doc' || relative === 'dist/browser/orphe-core-insole-site.min.js') continue;
          assert.ok(fs.existsSync(resolved), `${variant.file}: missing ${url}`);
          if (clean.endsWith('/')) assert.ok(fs.existsSync(path.join(resolved, 'index.html')), `${url}: no index`);
        }
      }
    } finally {
      await window.happyDOM.close();
    }
  }
});

test('sample-data translations still generate idempotently and their home anchors survive', () => {
  const built = buildSamples();
  assert.deepEqual(Object.keys(built.outputs).sort(), ['en/sample-data/index.html', 'sample-data/index.html']);
  assert.deepEqual(built.missing, { ja: [], en: [] });
  const again = buildSamples({ source: built.outputs['sample-data/index.html']! });
  assert.deepEqual(again.outputs, built.outputs);
  assert.equal(rewriteRelativeUrl('../#about', PAGES[0]!, 'en'), '../#about');
  assert.equal(rewriteRelativeUrl('../assets/site.css', PAGES[0]!, 'en'), '../../assets/site.css');
  for (const file of Object.keys(built.outputs)) {
    const landing = read(file.startsWith('en/') ? 'en/index.html' : 'index.html');
    for (const [, id] of read(file).matchAll(/href="\.\.\/#([^"]+)"/g)) {
      assert.ok(landing.includes(`id="${id}"`), `${file}: missing home #${id}`);
    }
  }
});

test('the API panel names public methods and commands present on their profiles', () => {
  const core = new OrpheCoreInsole({ profile: coreProfile(), id: 0 });
  const insole = new OrpheCoreInsole({ profile: insoleProfile(), id: 1 });
  for (const method of ['on', 'onEvent', 'begin', 'stop'] as const) assert.equal(typeof core[method], 'function');
  assert.equal(core.profile.kind, 'core');
  assert.equal(insole.profile.kind, 'insole');
  assert.equal(typeof core.commands.setLED, 'function');
  assert.equal(typeof insole.commands.setDataStreamingMode, 'function');
  assert.equal(typeof core.commands.readDeviceInformation, 'function');
  assert.equal(typeof insole.commands.readDeviceInformation, 'function');
  const source = read('src/device/orphe-core-insole.ts');
  assert.match(source, /profile\?:/);
  assert.match(source, /id\?: number/);
  const html = read('index.html');
  for (const method of ['OrpheCoreInsole', '.begin(', '.on(', '.onEvent(', '.stop()', '.commands.setLED(', '.commands.setDataStreamingMode(', '.commands.readDeviceInformation()']) {
    assert.ok(html.includes(method), `panel missing ${method}`);
  }
});
