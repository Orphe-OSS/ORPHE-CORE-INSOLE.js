/// <reference lib="dom" />
/** Toolkit の UI 生成に使う共通ヘルパ */
import { site } from './site/index.ts';
import { toolkitSiteCall } from './device-guard.ts';

/** 要素を作って親要素へ追加する */
export function buildElement(
  tagName: string,
  innerHTML: string,
  className: string,
  style: string,
  parent: Element,
): HTMLElement {
  const element = document.createElement(tagName);
  element.innerHTML = innerHTML;
  element.className = className;
  if (style !== '') {
    element.setAttribute('style', style);
  }
  parent.appendChild(element);
  return element;
}

/** id で要素を取る（見つからなければ null） */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}


/** Append synchronously so the host row never gains UI after its first paint. */
export function appendToolkitFeedback(parent: HTMLElement): void {
  toolkitSiteCall(() => {
    const feedback = site.feedback as typeof site.feedback & {
      readonly buttonVisible?: boolean;
      registerButton?: (button: HTMLButtonElement) => void;
    };
    if (!site.enabled || !feedback.buttonVisible) return;
    // Two sensor slots still belong to one page: keep a single feedback entry.
    if (document.querySelector('.orphe-toolkit-feedback')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'orphe-toolkit-feedback';
    button.setAttribute('aria-label', site.lang === 'en' ? 'Feedback' : '不具合・要望');
    button.title = button.getAttribute('aria-label')!;
    button.setAttribute('aria-haspopup', 'dialog');
    button.style.cssText = 'flex:0 0 44px;align-self:center;width:44px;min-width:44px;height:44px;min-height:44px;padding:10px;margin:0 0 0 4px;border:1px solid rgba(255,255,255,.3);border-radius:6px;background:#0a0f1f;color:#f4f7ff;cursor:pointer;line-height:1;';
    button.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h7"/></svg>';
    button.addEventListener('click', () => toolkitSiteCall(() => site.feedback.open()));
    button.addEventListener('focus', () => { button.style.outline = '3px solid #22e3ff'; button.style.outlineOffset = '2px'; });
    button.addEventListener('blur', () => { button.style.removeProperty('outline'); button.style.removeProperty('outline-offset'); });
    // A long firmware badge must not push the added touch target off a narrow screen.
    parent.style.flexWrap = 'wrap';
    const status = parent.querySelector<HTMLElement>('[id^="ui"]');
    if (status) status.style.maxWidth = '100%';
    const firmware = parent.querySelector<HTMLElement>('[id^="fw_badge"]');
    if (firmware) {
      firmware.style.whiteSpace = 'normal';
      firmware.style.overflowWrap = 'anywhere';
    }
    parent.appendChild(button);
    feedback.registerButton?.(button);
  });
}
