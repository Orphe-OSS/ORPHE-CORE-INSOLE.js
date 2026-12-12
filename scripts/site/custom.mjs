import { escapeText, linkAttrs, rewriteRelativeUrl } from './render.mjs';
import { startSensorCheck } from './start-check.mjs';
const word = (c,ja,en) => c.lang==='ja'?ja:en;
export function customRenderers(catalog, manifest) {
  return {
    'start-sensor-check': startSensorCheck,
    'sample-download': c => `<div class="actions"><a class="button ghost" ${linkAttrs(`https://github.com/${manifest.release.repository}/releases/download/${manifest.release.tag}/${manifest.release.allArchive}`,c,'sample-download')}>${word(c,'一括ダウンロード','Download all')}<span class="meta">ZIP · ${(manifest.release.allArchiveBytes/1e6).toFixed(1)} MB</span></a></div>`,
    'hero-visual': c => {
      const entries=['udon','game-super-hurdle','game-super-pingpong'].map(id=>catalog.entries.find(e=>e.id===id));
      return `<div class="hero-visual" data-carousel role="region" aria-label="${word(c,'実際のサンプル画面','Real example screenshots')}"><div class="window-bar"><span class="window-dots" aria-hidden="true">● ● ●</span><span>BUILT WITH ORPHE</span><span data-carousel-count>01 / 03</span></div><div class="hero-slides">${entries.map((e,i)=>`<a ${linkAttrs('/ORPHE-CORE-INSOLE.js-EXAMPLE/'+e.path,c,'hero-demo')} class="hero-screen" data-slide="${i}"${i?' hidden':''}><img ${i?'data-src':'src'}="${rewriteRelativeUrl(e.thumbnail,c.page,c.lang)}" width="${i?960:1365}" height="${i?540:768}" ${i?'loading="lazy"':'fetchpriority="high" loading="eager"'} decoding="async" alt="${escapeText(e.title)} ${word(c,'の実際の画面','actual example screen')}"><span class="screen-link">${escapeText(e.title)} ↗</span></a>`).join('')}</div><div class="hero-controls" aria-hidden="true"><div class="hero-selectors">${entries.map((e,i)=>`<button type="button" data-carousel-to="${i}" aria-pressed="${i===0}" aria-label="${escapeText(e.title)} ${word(c,'の画面を表示','screenshot')}">${String(i+1).padStart(2,'0')}</button>`).join('')}</div><button type="button" data-carousel-pause aria-pressed="false">${word(c,'一時停止','Pause')}</button></div><p class="visual-caption">${word(c,'実際のサンプル画面です。画像から各ページを開けます。','Real example screenshots. Select an image to open its page.')}</p></div>`;
    },
    'example-strip': c=>{
      const tiles=[['game-super-jump','PLAY',word(c,'その場で助走して、跳ぶ。','Run on the spot, then jump.')],['balance-sway','VISUALIZE',word(c,'重心の揺れを、その場で見る。','Watch your balance sway as it happens.')],['gait-report','RESEARCH',word(c,'20歩で、歩き方をレポートに。','Twenty steps become a gait report.')]];
      return `<div class="example-strip">${tiles.map(([id,eyebrow,copy])=>{const e=catalog.entries.find(x=>x.id===id);return `<a class="example-tile" ${linkAttrs('/ORPHE-CORE-INSOLE.js-EXAMPLE/'+e.path,c,'example-open')}><img src="${rewriteRelativeUrl(e.thumbnail,c.page,c.lang)}" width="1365" height="768" loading="lazy" decoding="async" alt="${escapeText(e.title)} ${word(c,'の画面','screen')}"><div><span class="eyebrow">${eyebrow}</span><h3>${escapeText(e.title)} <span aria-hidden="true">↗</span></h3><p>${copy}</p></div></a>`;}).join('')}</div><p class="note">${word(c,'画面は各サンプルのデモ再生・キーボード操作で撮影したものです。','Screens captured with each example’s demo playback or keyboard controls.')}</p>`;
    },
  };
}
