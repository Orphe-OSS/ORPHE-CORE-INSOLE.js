/** Browser behavior without network access, including unavailable Bluetooth/storage. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { Window } from 'happy-dom';
import { buildLandingPages } from '../scripts/landing/build.mjs';

const script = fs.readFileSync(new URL('../assets/landing.js', import.meta.url), 'utf8');

for (const file of ['index.html', 'ja/index.html', 'en/index.html']) {
  test(`${file}: language, accessible names, unsupported Bluetooth and restricted storage`, async () => {
    const window = new Window();
    try {
      const document = window.document;
      document.documentElement.innerHTML = buildLandingPages()[file]!;
      const initial = file.startsWith('en/') ? 'en' : 'ja';
      const calls: unknown[] = [];
      const context = vm.createContext({
        document, window, navigator: {}, ResizeObserver: window.ResizeObserver,
        localStorage: { setItem() { throw new Error('storage unavailable'); } },
        getComputedStyle: window.getComputedStyle.bind(window),
        setTimeout: () => 0, Blob, URL,
      });
      Object.defineProperty(window, 'OrpheSite', { value: { feedback: { show: () => calls.push('show') } } });
      vm.runInContext(script, context);
      assert.equal(document.documentElement.lang, initial);
      assert.equal(document.querySelector('[data-bluetooth-help]')!.hasAttribute('hidden'), false);
      assert.ok(document.querySelector('[data-bluetooth-help]')!.textContent.includes('Safari'));
      assert.deepEqual(calls, ['show']);
      const button = document.querySelector('[data-lang-toggle]')!;
      button.dispatchEvent(new window.Event('click'));
      const next = initial === 'ja' ? 'en' : 'ja';
      assert.equal(document.documentElement.lang, next);
      assert.equal(button.getAttribute('aria-label'), next === 'ja' ? '言語を切り替える' : 'Switch language');
      const sample = document.querySelector('.lp-toplinks a[data-en-href]')!;
      assert.equal(sample.getAttribute('href'), sample.getAttribute(`data-${next}-href`));
      for (const pre of document.querySelectorAll('pre.lp-code')) assert.equal(pre.getAttribute('tabindex'), '0');
    } finally {
      await window.happyDOM.close();
    }
  });
}
