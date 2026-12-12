#!/usr/bin/env node
// Content is authored in site-content/*.mjs; generated HTML is served directly by Pages.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildLandingPages as buildSample } from './site/sample-page.mjs';
import { PAGES, outputFile, renderPage, render404, header, footer, scripts, linkAttrs } from './site/render.mjs';
import { customRenderers } from './site/custom.mjs';
import { validateContent, validateOutputs } from './site/validate.mjs';
export { SITE_URL, LANGUAGES, PAGES, outputFile, pageUrl, languageButtonHref, rewriteRelativeUrl, generatedNotice } from './site/render.mjs';
export { validateContent, validateOutputs, validateStructure } from './site/validate.mjs';
export const SOURCE_FILE='site-content/home.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const t=(ja,en)=>({ja,en});
export function placeholder(page) {
  return {id:page.id,path:page.path,title:t('準備中 | ORPHE-CORE-INSOLE.js','Coming soon | ORPHE-CORE-INSOLE.js'),description:t('このガイドは準備中です。ほかの入口からお進みください。','This guide is being prepared. Choose another door below.'),hero:{eyebrow:'GUIDE IN PROGRESS',title:t('このガイドは準備中です。','This guide is being prepared.'),lead:t('内容を確認しながら、使い方をまとめています。','We are checking the instructions for this guide.'),actions:[]},sections:[{id:'choose',title:t('目的から選びます','Choose your next step'),blocks:[{type:'doors'}]}]};
}
const contents={};
for(const p of PAGES.filter(p=>p.content)) contents[p.id]=fs.existsSync(path.join(ROOT,p.content))?(await import(pathToFileURL(path.join(ROOT,p.content)))).default:placeholder(p);
export function buildLandingPages(options={}) {
  const root=options.root||ROOT;
  const version=options.version||JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version;
  const outputs={};
  const catalog=JSON.parse(fs.readFileSync(path.join(root,'scripts/site/examples.json'),'utf8'));
  const custom=customRenderers(catalog,JSON.parse(fs.readFileSync(path.join(root,'sample-data/trials.json'),'utf8')));
  for(const page of PAGES.filter(p=>p.content)) {
    const content=options.pages?.[page.id]||contents[page.id];validateContent(content);
    if(content.id!==page.id || content.path!==page.path) throw new Error('Page id/path mismatch: '+page.content);
    for(const lang of ['ja','en']) outputs[outputFile(page,lang)]=renderPage(content,page,lang,version,custom);
  }
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'sample-data/trials.json'),'utf8'));
  const sampleReady=manifest.trials.every(trial=>['data.json','poster.jpg','video.mp4'].every(name=>fs.existsSync(path.join(root,`sample-data/files/${trial.id}/${name}`))));
  const sampleSource=(options.sources?.['sample-data/index.html'] || fs.readFileSync(path.join(root,'sample-data/index.html'),'utf8')).replace(/ data-recording-src="/g,' src="');
  const sample=buildSample({root,sources:{...options.sources,'sample-data/index.html':sampleSource},version});
  const samplePage=PAGES.find(p=>p.id==='sample-data');
  for(const lang of ['ja','en']) {
    const file=outputFile(samplePage,lang),ctx={page:samplePage,lang,version};
    let html=sample.outputs[file];
    // The data viewer remains its own source; it shares the site shell without changing its logic.
    html=html.replace(/<a[^>]*class="skip-link"[^>]*>[\s\S]*?<\/a>/g,'').replace(/<header class="site-header">[\s\S]*?<\/header>/,header(ctx)).replace(/<footer[^>]*>[\s\S]*?<\/footer>/,footer(ctx));
    html=html.replace(/<body[^>]*>/,`<body data-page="sample-data" data-sample-assets="${sampleReady?'ready':'pending'}">`).replace(/<main(?: id="main")?>/,'<main id="main">');
    html=html.replace(/<script src="[^"]*(?:assets\/js\/site(?:-kit)?|dist\/browser\/orphe-core-insole-site\.min)\.js"[^>]*><\/script>\s*/g,'').replace('</body>',scripts(ctx)+'\n</body>');
    // Event labels are fixed, never constructed from a user's input or URL query.
    html=html.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/gi).map(part=>part.startsWith('<script')?part:part.replace(/<a\b[^>]*>/g,tag=>tag.includes('data-event=')?tag:tag.replace('<a ','<a data-event="sample-link" '))).join('');
    html=html.replace(/<div class="sample-preview-note"[^>]*>[\s\S]*?<\/div>/g,'');
    if(!sampleReady) {
      html=html.replace(/<img\b[^>]*>/g,tag=>tag.replace(/ src="([^"]*files\/[^"]+)"/, ' data-recording-src="$1"'));
      const notice=lang==='ja'?'このプレビューには動画・波形・比較表のデータが含まれていません。試技の説明とダウンロードリンクは利用できます。公開時にデータを読み込むと、動画・波形・比較表を表示します。':'Video, waveform, and comparison data are not included in this preview. Trial descriptions and download links are available. The viewer and comparison table become available when the published data files are present.';
      const provenance=`<a ${linkAttrs('sample-data/README.dataset.md',ctx,'sample-source')}>${lang==='ja'?'データの出典・収録方法':'Dataset source and recording method'}</a>`;
      html=html.replace('<main id="main">',`<main id="main"><div class="sample-preview-note" role="status">${notice} ${provenance}</div>`);
    }
    outputs[file]=html;
  }
  outputs['404.html']=render404(version);
  if(options.validate!==false)validateOutputs(outputs,root);
  return {outputs,version,missing:sample.missing,pageTranslations:sample.pageTranslations};
}
function main() {
  const check=process.argv.includes('--check');
  const {outputs}=buildLandingPages();let changed=0;
  for(const [file,html] of Object.entries(outputs)) {
    const target=path.join(ROOT,file);if(fs.existsSync(target)&&fs.readFileSync(target,'utf8')===html)continue;
    changed++;
    if(check)console.error(`[build-landing] stale: ${file}. Run npm run build:site.`);
    else {fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html);console.log(`[build-landing] wrote ${file}`);}
  }
  if(check&&changed)process.exitCode=1;
  if(!changed)console.log('[build-landing] up to date');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) main();
