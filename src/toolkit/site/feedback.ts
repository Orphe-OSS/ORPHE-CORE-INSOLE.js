/// <reference lib="dom" />
import { DEFAULTS } from './constants.ts';
import { issueURL, language, safe, wellFormed } from './logic.ts';
import { styles } from './styles.ts';
import { translate } from './i18n.ts';
import type { MessageKey } from './i18n.ts';
import type { ResolvedConfig } from './config.ts';
import type { OrpheSiteInternalApi, SiteWindow } from './types.ts';
interface UI { host: HTMLElement; scope: ShadowRoot; root: HTMLElement; button: HTMLButtonElement; overlay: HTMLDialogElement; dialog: HTMLElement }
export interface FeedbackContext {
  w: SiteWindow; config: () => ResolvedConfig; lang: () => 'ja' | 'en'; setLanguage: (lang: 'ja' | 'en') => void;
  diagnostics: () => string; optedOut: () => boolean; send: (type: string, action: string) => unknown;
  connection: () => string; hasHeader: () => boolean; tag: HTMLScriptElement | null;
}
export function feedbackUI(ctx: FeedbackContext) {
  const { w, config, lang, setLanguage, diagnostics, optedOut, send, hasHeader, tag } = ctx;
  const d = w.document, page = () => config().page;
  const t = (key: MessageKey) => translate(lang(), key);
  let ui: UI | undefined, hidden = true, ready = false, pendingOpen: { kind?: string } | undefined;
  let previousFocus: HTMLElement | null, observer: MutationObserver | undefined;
  const cleanup: (() => void)[] = [];
  const fieldCleanup: (() => void)[] = [];
  function guard<A extends unknown[]>(fn: (...args: A) => unknown): (...args: A) => void { return safe(fn, undefined); }
  function attr(key: string): string { return tag?.getAttribute(key) || d.body?.getAttribute(key) || d.documentElement.getAttribute(key) || ''; }
  function el<K extends keyof HTMLElementTagNameMap>(name: K, cls = '', text = '', parent?: Node): HTMLElementTagNameMap[K] {
    const e = d.createElement(name); if (cls) e.className = 'orphe-sk-' + cls; if (text) e.textContent = text; parent?.appendChild(e); return e;
  }
  function on<K extends keyof WindowEventMap>(target: EventTarget, type: K, fn: (event: WindowEventMap[K]) => void, capture?: boolean): void;
  function on(target: EventTarget, type: string, fn: (event: Event) => void, capture?: boolean): void;
  function on(target: EventTarget, type: string, fn: (event: never) => void, capture = false): void {
    const listener = guard(fn) as EventListener; target.addEventListener(type, listener, capture);
    const disposers = target instanceof w.Node && ui?.dialog.contains(target) ? fieldCleanup : cleanup;
    disposers.push(() => target.removeEventListener(type, listener, capture));
  }
    function start() {
      if (ready || !config().enabled || !config().feedback) return; ready = true; buildUI(); visibility();
      on(w, 'load', visibility); on(w, 'orphe-site-visibility', visibility); on(d, 'pointerlockchange', visibility); on(d, 'fullscreenchange', visibility); on(d, 'webkitfullscreenchange', visibility); on(w, 'resize', visibility);
      if (w.visualViewport) on(w.visualViewport, 'resize', visibility);
      var observedLanguage = language(null, d.documentElement.getAttribute('data-lang'), d.documentElement.lang, null);
      if (w.MutationObserver) { observer = new w.MutationObserver(guard(function () {
        var next = language(null, d.documentElement.getAttribute('data-lang'), d.documentElement.lang, null);
        // A page's asynchronous initial render may reassign the same language; keep an explicit query choice.
        if (next !== observedLanguage) { observedLanguage = next; setLanguage(next); }
        visibility();
      })); observer.observe(d.documentElement, { attributes: true, attributeFilter: ['lang', 'data-lang'] }); }
      if (pendingOpen) { openDialog(pendingOpen); pendingOpen = undefined; }
      // A newly opened HUB frame must also remove a parent float over the game.
      guard(function () { if (w.parent !== w && (w.parent as SiteWindow).OrpheSite) w.parent.dispatchEvent(new (w.parent as SiteWindow).Event('orphe-site-visibility')); })();
      on(d, 'load', function (event) { if ((event.target as Element | null)?.tagName === 'IFRAME') visibility(); }, true);
    }
    function parentHasButton() {
      try { return w.parent !== w && (w.parent as SiteWindow).OrpheSite && !!((w.parent as SiteWindow).OrpheSite as OrpheSiteInternalApi)?.feedback; } catch (_) { return false; }
    }
    function visibility() {
      if (!ui) return;
      const feedback = config().feedback;
      if (feedback && feedback.button !== 'hidden' && !hasHeader()) { if (!ui.button.isConnected) ui.root.appendChild(ui.button); } else ui.button.remove();
      var full = d.fullscreenElement || (d as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement;
      try { if (w.parent !== w) full = full || w.parent.document.fullscreenElement || (w.parent.document as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement; } catch (_) { /* Cross-origin parents are not inspected. */ }
      // Some pages omit viewport metadata or overflow it. Correct only our UI's touch size.
      var screenWidth = w.screen && w.screen.width || w.innerWidth;
      var scale = screenWidth < 600 ? Math.max(1, w.innerWidth / screenWidth) : 1;
      ui.root.style.setProperty('--orphe-sk-scale', String(scale));
      ui.root.style.setProperty('--orphe-sk-width', (w.innerWidth / scale) + 'px');
      ui.root.style.setProperty('--orphe-sk-height', (w.innerHeight / scale) + 'px');
      ui.root.setAttribute('data-compact', w.innerWidth / scale <= 480 ? 'true' : 'false');
      ui.button.hidden = hidden || !config().enabled || !feedback || feedback.button === 'hidden' || hasHeader() || attr('data-feedback') === 'off' || !!full || !!d.pointerLockElement || !!parentHasButton() || !!d.querySelector('.modal.show,[role="dialog"][aria-modal="true"]');
      ui.root.lang = lang();
      ui.button.textContent = t('s1');
      var corner = attr('data-feedback-position') || 'bottom-right';
      if (!/^(top|bottom)-(left|right)$/.test(corner)) corner = 'bottom-right';
      // Existing home buttons can opt into another corner; avoid sharing that corner.
      if (corner === (d.body.getAttribute('data-home-button') || 'top-left')) corner = corner.replace('right', 'LEFT').replace('left', 'right').replace('LEFT', 'left');
      ui.button.setAttribute('data-corner', corner);
      avoidControls(corner);
      // Never place a hit target over a canvas or an embedded example.
      if (!ui.button.hidden) {
        var r = ui.button.getBoundingClientRect();
        ui.button.hidden = Array.prototype.some.call(d.querySelectorAll('canvas,iframe'), function (node: Element) {
          var q = node.getBoundingClientRect();
          return q.width && q.height && q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom;
        });
      }
      if ((full || d.pointerLockElement) && !ui.overlay.hidden) closeDialog();
      Array.prototype.forEach.call(d.querySelectorAll('iframe'), guard(function (frame: HTMLIFrameElement) { if ((frame.contentWindow as SiteWindow | null)?.OrpheSite) frame.contentWindow?.dispatchEvent(new w.Event('orphe-site-visibility')); }));
    }
    function avoidControls(corner: string) {
      if (!ui) return;
      var button = ui.button;
      button.style.removeProperty('top'); button.style.removeProperty('bottom');
      if (button.hidden) return;
      var obstacles: DOMRect[] = [], seen: Element[] = [];
      // Inspect only at setup, resize and visibility changes; never in a game's render loop.
      Array.prototype.slice.call(d.querySelectorAll('button,a[href],input,select,textarea,label,[role="button"]'), 0, 500).forEach(function (control: Element) {
        if (ui!.root.contains(control)) return;
        var rect = control.getBoundingClientRect(); if (!rect.width || !rect.height) return;
        var node: Element | null = control, fixed: Element | null = null;
        while (node && node !== d.body) {
          var css = w.getComputedStyle(node);
          if (css.visibility === 'hidden' || css.display === 'none' || Number(css.opacity) === 0) return;
          if (css.position === 'fixed') { fixed = node; break; }
          node = node.parentElement;
        }
        if (!fixed) { obstacles.push(rect); return; }
        if (seen.indexOf(fixed) >= 0) return;
        var bound = fixed.getBoundingClientRect();
        // A full-screen game layer is not itself an obstacle; its controls still are.
        if (bound.height > w.innerHeight * 0.4) bound = rect; else seen.push(fixed);
        obstacles.push(bound);
      });
      var scale = Number(ui.root.style.getPropertyValue('--orphe-sk-scale')) || 1, bottom = corner.indexOf('bottom') === 0;
      for (var i = 0; i < 6; i++) {
        var r = button.getBoundingClientRect(), next: number | null = null;
        obstacles.forEach(function (q) {
          if (q.width && q.height && q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom) {
            var y = bottom ? w.innerHeight - q.top + 8 * scale : q.bottom + 8 * scale;
            if (y + r.height < w.innerHeight - 8 * scale) next = next === null ? y : Math.max(next, y);
          }
        });
        if (next === null) break;
        button.style[bottom ? 'bottom' : 'top'] = next + 'px';
      }
    }
    function buildUI() {
      var host = el('div'); host.id = 'orphe-site-kit'; d.documentElement.appendChild(host);
      var scope = host.attachShadow({ mode: 'open' });
      var root = el('div', '', '', scope); root.id = 'orphe-sk-root';
      var style = el('style', '', '', scope); style.textContent = styles();
      var button = el('button', 'float'); button.hidden = true; button.type = 'button'; button.setAttribute('aria-haspopup', 'dialog');
      var overlay = el('dialog', 'overlay', '', root); overlay.hidden = true; overlay.setAttribute('aria-labelledby', 'orphe-sk-title');
      var dialog = el('section', 'dialog', '', overlay); dialog.tabIndex = -1;
      ui = { host: host, scope: scope, root: root, button: button, overlay: overlay, dialog: dialog };
      on(button, 'click', function () { openDialog({}); });
      on(overlay, 'click', function (event) { if (event.target === overlay) closeDialog(); event.stopPropagation(); });
      (['keydown', 'keyup', 'keypress'] as const).forEach(function (type) {
        // Games often listen on document/window; intercept keys only while the report is open.
        on(overlay, type, function (event) {
          if (overlay.hidden) return;
          if (type === 'keydown' && event.key === 'Escape') { event.preventDefault(); closeDialog(); }
          if (type === 'keydown' && event.key === 'Tab') {
            var focusable = dialog.querySelectorAll('button:not([disabled]),a[href],input,textarea,select'), first = focusable[0], last = focusable[focusable.length - 1];
            if (event.shiftKey && (scope.activeElement === first || !dialog.contains(scope.activeElement))) { event.preventDefault(); (last as HTMLElement | undefined)?.focus(); }
            else if (!event.shiftKey && (scope.activeElement === last || !dialog.contains(scope.activeElement))) { event.preventDefault(); (first as HTMLElement | undefined)?.focus(); }
          }
          event.stopPropagation();
        });
      });
      on(overlay, 'cancel', function (event) { event.preventDefault(); closeDialog(); });
      // Bootstrap emits these DOM events; no dependency on Bootstrap itself.
      on(d, 'shown.bs.modal', visibility); on(d, 'hidden.bs.modal', visibility);
    }
    function openDialog(options: { kind?: string }) {
      if (!config().enabled || !config().feedback || !ui || !ui.overlay.hidden || d.fullscreenElement || d.pointerLockElement || d.querySelector('.modal.show,[role="dialog"][aria-modal="true"]')) return;
      // Release handlers on replaced report fields when the dialog is reopened.
      fieldCleanup.splice(0).forEach(remove => remove());
      send('feedback', 'open'); previousFocus = (ui.scope.activeElement || d.activeElement) as HTMLElement | null;
      var dialog = ui.dialog; dialog.textContent = '';
      var head = el('div', 'head', '', dialog);
      var title = el('h2', '', t('s2'), head); title.id = 'orphe-sk-title';
      var close = el('button', '', '×', head); close.type = 'button'; close.setAttribute('aria-label', t('s3')); on(close, 'click', closeDialog);
      el('p', 'note', t('s4'), dialog);
      if (ctx.connection() === 'unsupported') el('p', 'note', t('s5'), dialog);
      function field<K extends 'textarea' | 'select'>(label: string, name: K, id: string) { var l = el('label', '', label, dialog); l.htmlFor = id; var f = el(name, '', '', dialog); f.id = id; return f; }
      var kind = field(t('s6'), 'select', 'orphe-sk-kind');
      [['bug', t('s7')], ['request', t('s8')], ['question', t('s9')]].forEach(function (pair) { var option = el('option', '', pair[1]!, kind); option.value = pair[0]!; });
      if (['bug', 'request', 'question'].indexOf(options.kind || '') >= 0) kind.value = options.kind!;
      var message = field(t('s10'), 'textarea', 'orphe-sk-message'); message.rows = 3; message.maxLength = 6000;
      var context = field(t('s11'), 'textarea', 'orphe-sk-context'); context.rows = 5; context.maxLength = 12000; context.value = diagnostics();
      var actions = el('div', 'actions', '', dialog);
      var github = el('a', 'primary', t('s12'), actions); github.target = '_blank'; github.rel = 'noopener noreferrer';
      var copy = el('button', '', t('s13'), actions); copy.type = 'button';
      var status = el('p', 'note', '', dialog); status.setAttribute('role', 'status');
      var privacy = el('a', 'privacy', t('s14'), dialog);
      const privacyURL = config().privacyUrl;
      if (privacyURL) { const link = new URL(privacyURL); link.searchParams.set('lang', lang()); privacy.href = link.href; } else privacy.remove();
      const contact = config().feedback;
      el('p', 'note', t(contact && (contact.formUrl || contact.endpoint) && !optedOut() ? 'contactAvailable' : 's15'), dialog);
      function report() { return '[' + kind.value + '] ' + page() + '\n\n' + message.value + '\n\n' + context.value; }
      function update() {
        const feedback = config().feedback;
        var result = issueURL(feedback ? feedback.repo : '', '[' + kind.value + '] ' + page(), report()); github.href = result.url; github.hidden = !result.url;
        status.textContent = result.truncated ? t('s16') : t('s17');
      }
      [kind, message, context].forEach(function (f) { on(f, 'input', update); }); update();
      on(github, 'click', function () { update(); send('feedback', 'github'); });
      function copied(ok: boolean) { if (!ui?.overlay.open || dialog !== ui.dialog || !status.isConnected) return; status.textContent = ok ? t('s18') : t('s19'); }
      function fallbackCopy(text: string) {
        if (!ui?.overlay.open || dialog !== ui.dialog || !status.isConnected) return;
        var area = dialog.querySelector<HTMLTextAreaElement>('#orphe-sk-copy');
        if (!area) { var label = el('label', '', t('s20'), dialog); label.htmlFor = 'orphe-sk-copy'; area = el('textarea', '', '', dialog); area.id = 'orphe-sk-copy'; area.rows = 5; }
        area.value = text; area.focus(); area.select();
        var ok = false; try { ok = d.execCommand('copy'); } catch (_) {} copied(ok);
      }
      on(copy, 'click', function () {
        send('feedback', 'copy'); var text = report();
        try {
          if (w.navigator.clipboard && w.navigator.clipboard.writeText) w.Promise.resolve(w.navigator.clipboard.writeText(text)).then(guard(function () { copied(true); }), guard(function () { fallbackCopy(text); }));
          else fallbackCopy(text);
        } catch (_) { fallbackCopy(text); }
      });
      const destinations = config().feedback;
      if (!optedOut() && destinations && destinations.formUrl) {
        var form = el('a', '', t('s21'), actions); form.target = '_blank'; form.rel = 'noopener noreferrer'; form.href = destinations.formUrl;
        on(form, 'click', function (event) {
          var href = destinations.formUrl.replace(/\{report\}/g, encodeURIComponent(wellFormed(report())));
          if (!config().enabled || !config().feedback || optedOut() || href.length > DEFAULTS.issueUrlLimit) { event.preventDefault(); status.textContent = t('s22'); return; }
          form.href = href; send('feedback', 'form');
        });
      }
      if (!optedOut() && destinations && destinations.endpoint) {
        var submit = el('button', '', t('s23'), actions); submit.type = 'button';
        on(submit, 'click', function () {
          if (!config().enabled || !config().feedback || optedOut()) return;
          submit.disabled = true; status.textContent = t('s24'); send('feedback', 'form');
          Promise.resolve().then(() => {
            const current = config().feedback;
            if (!config().enabled || !current || current.endpoint !== destinations.endpoint || optedOut()) throw Error('disabled');
            return w.fetch(destinations.endpoint, { method: 'POST', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ kind: kind.value, report: report() }) }); }).then(function (r) { if (!r.ok) throw new Error('send'); return r.json(); }).then(guard(function (r) {
            if (!r || r.ok !== true) { status.textContent = t('s25'); }
            else status.textContent = t('s26'); submit.disabled = false;
          }), guard(function () { status.textContent = t('s27'); submit.disabled = false; }));
        });
      }
      visibility(); ui.overlay.hidden = false; ui.overlay.showModal(); ui.button.setAttribute('aria-expanded', 'true');
      close.focus();
    }
    function closeDialog() {
      if (!ui || ui.overlay.hidden) return;
      ui.overlay.close(); ui.overlay.hidden = true; ui.button.setAttribute('aria-expanded', 'false');

      if (previousFocus && previousFocus.focus && previousFocus.isConnected) previousFocus.focus();
    }
  return {
    start: guard(start), refresh: guard(visibility),
    open: guard((options: { kind?: string } = {}) => { if (!ready) { pendingOpen = options; if (d.body) start(); } else openDialog(options); }),
    show: guard(() => { hidden = false; if (!ready && d.body) start(); visibility(); }),
    hide: guard(() => { hidden = true; visibility(); }),
    isVisible: safe(() => !!(ui && !ui.button.hidden && ui.button.isConnected && ui.button.getClientRects().length && w.getComputedStyle(ui.button).visibility !== 'hidden'), false),
    destroy: guard(() => { closeDialog(); observer?.disconnect(); cleanup.splice(0).forEach(fn => fn()); fieldCleanup.splice(0).forEach(fn => fn()); ui?.host.remove(); ui = undefined; ready = false; }),
  };
}
export type FeedbackUI = ReturnType<typeof feedbackUI>;
