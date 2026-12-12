/**
 * orphe-core-insole.js → orphe-core-insole-toolkit.js の順に <script> と同じ形で読み込み、
 * グローバルだけで Toolkit を組み立てられること。圧縮版（.min.js）も同じ確認をする。
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { installDom } from '../helpers/dom.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));

before(() => {
  execFileSync('npm', ['run', '--silent', 'build:browser'], { cwd: root, stdio: 'pipe' });
});

for (const suffix of ['.js', '.min.js']) {
  test(`2 本のバンドル（*${suffix}）を順に読み込むと、グローバルから SDK と Toolkit を使える`, () => {
    installDom();
    document.body.innerHTML = '<div id="core"></div><div id="insole"></div>';

    for (const file of [`orphe-core-insole${suffix}`, `orphe-core-insole-toolkit${suffix}`]) {
      vm.runInThisContext(readFileSync(`${root}dist/browser/${file}`, 'utf8'), { filename: file });
    }

    const g = globalThis as Record<string, any>;
    assert.equal(typeof g.OrpheCoreInsoleJS.OrpheCoreInsole, 'function');
    assert.equal(g.Orphe, g.OrpheCoreInsoleJS.Orphe);
    for (const [name, value] of Object.entries(g.OrpheCoreInsoleJS)) {
      if (typeof value === 'function') assert.equal(value.name, name, 'クラス名・関数名が圧縮で変わらない');
    }
    assert.equal(typeof g.OrpheInsoleUtils.computeCoP, 'function');
    const { OrpheCoreInsole } = g.OrpheCoreInsoleJS;
    assert.ok(g.cores[0] instanceof OrpheCoreInsole, 'Toolkit は orphe-core-insole.js の OrpheCoreInsole を使う');
    assert.equal(g.cores[0].profile.kind, 'core');
    assert.equal(g.bles, g.cores);
    assert.ok(g.insoles[0] instanceof OrpheCoreInsole);
    assert.equal(g.insoles[0].profile.kind, 'insole');
    assert.equal(typeof g.OrpheCoreInsole, 'undefined', '新 API はトップレベルのグローバルに置かない');
    assert.equal(typeof g.OrpheCoreInsoleJS.createInsoleSimulator, 'function');

    g.buildCoreToolkit(document.getElementById('core'), 'CORE', 0);
    g.buildInsoleToolkit(document.getElementById('insole'), 'INSOLE', 1, { onError() {} });
    assert.ok(document.getElementById('switch_ble0'));
    assert.ok(document.getElementById('settings_modal1'));
    assert.ok(g.getInsoleToolkitSession(1) instanceof g.InsoleToolkitSession);
    assert.equal(typeof g.changeNotify, 'function', '設定モーダルの onchange から呼ばれる関数');
    assert.equal(typeof g.insoleToolkitMeasurementToCSV, 'function');

    assert.equal(g.orpheCore, null);
    const companion = g.buildCoreCompanionToolkit(document.getElementById('core'), 'COMPANION');
    assert.ok(companion instanceof OrpheCoreInsole);
    assert.equal(g.orpheCore, companion);
  });
}

// The standalone bundle is independent, and both loading orders preserve one instance.
import { Window } from 'happy-dom';
import type { OrpheSiteInternalApi, SiteWindow } from '../../src/toolkit/site/types.ts';
for (const suffix of ['.js', '.min.js']) {
  for (const order of ['site-first', 'toolkit-first']) {
    test(`site bundle ${suffix}, ${order}: one instance, one page view, same globals`, () => {
      const w = new Window({ url: 'https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js-EXAMPLE/play/?sitekit-debug=1' }) as unknown as SiteWindow;
      const calls: string[] = []; w.fetch = ((url: string) => { calls.push(String(url)); return Promise.resolve({}); }) as unknown as typeof fetch; w.console.info = () => {};
      const context = vm.createContext(w);
      const run = (name: string) => vm.runInContext(readFileSync(`${root}dist/browser/orphe-core-insole${name}${suffix}`, 'utf8'), context);
      if (order === 'site-first') run('-site'); else { run(''); run('-toolkit'); }
      const first = w.OrpheSite as OrpheSiteInternalApi;
      assert.equal(typeof first.result, 'function'); assert.equal(first.enabled, true);
      if (order === 'site-first') { run(''); run('-toolkit'); } else run('-site');
      assert.equal(w.OrpheSite, first); assert.equal(w.configureOrpheSite, first.configure); assert.equal(calls.length, 1);
      first.result({ game: 'GAME-PINGPONG', outcome: 'finish', metrics: { score: 12 } });
      assert.equal(first.history('GAME-PINGPONG').length, 1);
      w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
      assert.equal(w.document.querySelectorAll('#orphe-site-kit').length, 1);
      first.configure({ enabled: false });
    });
  }
  for (const href of ['https://example.com/', 'http://localhost/', 'file:///tmp/index.html']) {
    test(`standalone ${suffix} truly inert on ${href}, with script attributes`, () => {
      const w = new Window({ url: href }) as unknown as SiteWindow;
      const tag = w.document.createElement('script'); tag.setAttribute('data-page', 'private-id'); tag.setAttribute('data-site', 'sdk'); tag.setAttribute('data-feedback-button', 'hidden');
      Object.defineProperty(w.document, 'currentScript', { value: tag });
      const attempts: string[] = [], fail = (name: string) => () => { attempts.push(name); throw Error(name); };
      Object.defineProperty(w, 'localStorage', { get: fail('storage') }); w.fetch = fail('fetch'); w.navigator.sendBeacon = fail('beacon');
      w.Image = fail('Image') as unknown as typeof Image; w.addEventListener = fail('listener'); w.document.addEventListener = fail('listener');
      w.document.createElement = fail('element'); w.document.documentElement.appendChild = fail('insert');
      const code = readFileSync(`${root}dist/browser/orphe-core-insole-site${suffix}`, 'utf8');
      vm.runInContext(code, vm.createContext(w));
      const api = w.OrpheSite as OrpheSiteInternalApi;
      assert.equal(api.enabled, false); assert.equal(typeof w.configureOrpheSite, 'function'); api.feedback.open(); api.result({ game: 'x', outcome: 'finish' }); api.optOut(true);
      assert.deepEqual(attempts, []);
      assert.ok(!code.includes('requestDevice')); assert.ok(!code.includes('navigator.bluetooth'));
    });
  }
}
