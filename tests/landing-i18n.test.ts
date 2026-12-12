import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Window } from 'happy-dom';
import { buildLandingPages, PAGES, outputFile, pageUrl, languageButtonHref, rewriteRelativeUrl, placeholder, validateContent, validateOutputs, validateStructure } from '../scripts/build-landing.mjs';
import { EVENT_NAMES, PAGE_IDS } from '../src/toolkit/site/constants.ts';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const built=buildLandingPages();

test('all discovered pages and the 404 are current and deterministic',()=>{
  assert.equal(Object.keys(built.outputs).length,PAGES.length*2+1);
  for(const [file,html] of Object.entries(built.outputs))assert.equal(fs.readFileSync(path.join(root,file),'utf8'),html,file+' is stale');
  assert.deepEqual(buildLandingPages().outputs,built.outputs);
  const again=buildLandingPages({sources:{'sample-data/index.html':built.outputs['sample-data/index.html']!}});
  assert.equal(again.outputs['en/sample-data/index.html'],built.outputs['en/sample-data/index.html']);
});

test('static language, metadata, one h1, noindex, navigation and shared kit on every page',async()=>{
  for(const page of PAGES)for(const lang of ['ja','en'] as const){
    const w=new Window();try{
      const d=w.document;d.write(built.outputs[outputFile(page,lang)]!);
      assert.equal(d.documentElement.lang,lang);
      assert.equal(d.querySelectorAll('h1').length,1);
      let previousHeading=0;
      for(const heading of d.querySelectorAll('h1,h2,h3,h4,h5,h6')){
        const level=Number(heading.tagName.slice(1));
        assert.ok(level<=previousHeading+1,`${page.id}/${lang}: heading level skipped before ${heading.textContent}`);
        previousHeading=level;
      }
      assert.equal(d.querySelector('meta[name="robots"]')?.getAttribute('content'),'noindex');
      assert.equal(d.querySelector('link[rel="canonical"]')?.getAttribute('href'),pageUrl(page,lang));
      assert.equal(d.querySelector('meta[property="og:url"]')?.getAttribute('content'),pageUrl(page,lang));
      assert.ok(d.title.length>10);
      for(const target of ['ja','en'] as const)assert.equal(d.querySelector(`[data-lang="${target}"]`)?.getAttribute('href'),languageButtonHref(page,lang,target));
      assert.equal(d.querySelectorAll('.skip-link').length,1);
      assert.ok(d.querySelector('script[data-site="sdk"]')?.getAttribute('data-page')===page.id);
      assert.equal(d.querySelectorAll('script[src*="dist/browser/orphe-core-insole-site.min.js"][data-feedback-button="hidden"]').length,1);
      assert.equal(d.querySelectorAll('script[src*="site.js"]').length,1);
      assert.equal(d.querySelectorAll('.nav-doors [data-door]').length,3);
      assert.ok(d.querySelector('[data-feedback]'));
      if(page.id!=='sample-data'){
        const json=JSON.parse(d.querySelector('script[type="application/ld+json"]')!.textContent);
        assert.equal(json.softwareVersion,pkg.version);assert.equal(json.inLanguage,lang);
        for(const s of d.querySelectorAll('pre code')){
          for(const m of s.textContent.matchAll(/ORPHE-CORE-INSOLE\.js@v([\d.]+)\//g))assert.equal(m[1],pkg.version);
        }
      }
      for(const img of d.querySelectorAll('img'))assert.ok(img.hasAttribute('alt'));
      for(const a of d.querySelectorAll('a[href^="https://"],a[data-door]'))assert.ok(a.hasAttribute('data-event'));
    }finally{await w.happyDOM.close();}
  }
});

test('site-root content paths localize pages and keep assets shared at every depth',()=>{
  const start=PAGES.find(p=>p.id==='start')!;
  assert.equal(rewriteRelativeUrl('develop/#quick-start',start,'en'),'../develop/#quick-start');
  assert.equal(rewriteRelativeUrl('assets/site.css',start,'en'),'../../assets/site.css');
  assert.equal(rewriteRelativeUrl('sample-data/',start,'ja'),'../sample-data/');
  assert.equal(rewriteRelativeUrl('api_doc/',start,'en'),'../../api_doc/');
  assert.equal(rewriteRelativeUrl('https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/api_doc/classes/OrpheCoreInsole.html#on',start,'en'),'../../api_doc/classes/OrpheCoreInsole.html#on');
  assert.equal(rewriteRelativeUrl('#connect',start,'en'),'#connect');
  assert.equal(languageButtonHref(start,'en','ja'),'../../start/');
  assert.equal(rewriteRelativeUrl('/ORPHE-CORE-INSOLE.js-EXAMPLE/play/',start,'en'),'/ORPHE-CORE-INSOLE.js-EXAMPLE/play/');
});

test('missing content produces an honest bilingual placeholder without crashing',()=>{
  const p=PAGES.find(p=>p.id==='start')!;
  const output=buildLandingPages({pages:{start:placeholder(p)},validate:false}).outputs;
  assert.match(output['start/index.html']!,/このガイドは準備中です/);
  assert.match(output['en/start/index.html']!,/This guide is being prepared/);
});

test('generator rejects invalid content rather than silently dropping it',()=>{
  const p=placeholder(PAGES.find(p=>p.id==='start')!);
  const escaped=buildLandingPages({validate:false,pages:{start:{...p,hero:{...p.hero,lead:{ja:'< 2 & > 1',en:'< 2 & > 1'}}}}}).outputs;
  assert.match(escaped['start/index.html']!,/&lt; 2 &amp; &gt; 1/);
  assert.throws(()=>validateContent({...p,title:{ja:'のみ'}}),/translation/);
  assert.throws(()=>validateContent({...p,sections:[{id:'choose',title:{ja:'x',en:'x'},blocks:[{type:'invented'}]}]}),/Unknown block/);
  assert.throws(()=>validateContent({...p,sections:[...p.sections,...p.sections]}),/Duplicate/);
  assert.throws(()=>buildLandingPages({pages:{start:{...p,hero:{...p.hero,lead:{ja:'<img src="x">',en:'x'}}}}}),/Disallowed inline/);
  assert.throws(()=>buildLandingPages({pages:{start:{...p,hero:{...p.hero,actions:[{label:{ja:'x',en:'x'},href:'javascript:alert(1)'}]}}}}),/Unsafe URL/);
});

test('link validator catches local files, cross-page anchors and duplicate IDs',()=>{
  const change=(html:string)=>({...built.outputs,'index.html':built.outputs['index.html']!.replace('</main>',html+'</main>')});
  assert.throws(()=>validateOutputs(change('<a href="missing.html">bad</a>'),root),/missing href target/);
  assert.throws(()=>validateOutputs(change('<a href="start/#missing">bad</a>'),root),/broken anchor/);
  assert.throws(()=>validateOutputs(change('<a href="#missing">bad</a>'),root),/broken anchor/);
  assert.throws(()=>validateOutputs(change('<div id="main"></div>'),root),/duplicate id/);
  assert.throws(()=>validateOutputs(change('<a href="https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/start/#missing">bad absolute</a>'),root),/broken anchor/);
  assert.throws(()=>validateOutputs(change('<a href="api_doc/classes/OrpheCoreInsole.html#invented">bad API</a>'),root),/undeclared API anchor/);
});

test('source-only sample preview is honest; release assets restore both language URLs',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sdk-ready-test-'));
  try{
    for(const file of ['package.json','scripts/site/examples.json','sample-data/trials.json','sample-data/index.html']){
      fs.mkdirSync(path.dirname(path.join(dir,file)),{recursive:true});fs.copyFileSync(path.join(root,file),path.join(dir,file));
    }
    const pending=buildLandingPages({root:dir,validate:false}).outputs;
    assert.match(pending['sample-data/index.html']!,/data-sample-assets="pending"/);
    assert.match(pending['en/sample-data/index.html']!,/Video, waveform, and comparison data are not included/);
    const manifest=JSON.parse(fs.readFileSync(path.join(root,'sample-data/trials.json'),'utf8'));
    for(const trial of manifest.trials)for(const name of ['poster.jpg','video.mp4','data.json']){
      const file=path.join(dir,'sample-data/files',trial.id,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,'test fixture');
    }
    const ready=buildLandingPages({root:dir,validate:false}).outputs;
    assert.match(ready['sample-data/index.html']!,/data-sample-assets="ready"/);
    assert.match(ready['sample-data/index.html']!,/src="files\/01_normal_walking\/poster.jpg"/);
    assert.match(ready['en/sample-data/index.html']!,/src="\.\.\/\.\.\/sample-data\/files\/01_normal_walking\/poster.jpg"/);
    assert.ok(!ready['en/sample-data/index.html']!.includes('class="sample-preview-note"'));
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});


test('short nav labels are bounded and rendered, with legacy title fallback',()=>{
  const p=placeholder(PAGES.find(p=>p.id==='start')!);p.toc=true;
  p.sections[0].nav={ja:'入口',en:'Choose'};
  const render=()=>buildLandingPages({pages:{start:p},validate:false}).outputs['start/index.html']!;
  assert.match(render(),/data-event="toc">入口<\/a>/);
  p.sections[0].nav={ja:'長'.repeat(11),en:'Choose'};assert.throws(()=>validateContent(p),/Nav label/);
  p.sections[0].nav={ja:'入口',en:'x'.repeat(25)};assert.throws(()=>validateContent(p),/Nav label/);
  delete p.sections[0].nav;assert.match(render(),/data-event="toc">目的から選びます<\/a>/);
});

test('structural source checks catch parser-repaired nesting and orphan pages',()=>{
  for(const html of Object.values(built.outputs))assert.doesNotThrow(()=>validateStructure(html));
  assert.throws(()=>validateStructure('<p><div>bad</div></p>'),/block inside paragraph/);
  assert.throws(()=>validateStructure('<a href="#"><a href="#">bad</a></a>'),/nested interactive/);
  assert.throws(()=>validateStructure('<table><td>bad</td></table>'),/cell outside row/);
  assert.throws(()=>validateOutputs({...built.outputs,'orphan.html':'<!doctype html><html><head><meta name="robots" content="noindex"></head><body><h1>Orphan</h1></body></html>'},root),/no incoming link/);
});

test('404 project URLs are absolute and the hero has a prioritized static frame',async()=>{
  const w=new Window();try{
    w.document.write(built.outputs['404.html']!);
    for(const a of w.document.querySelectorAll('[href],[src]')){
      const url=a.getAttribute('href')||a.getAttribute('src')!;
      assert.match(url,/^(https?:|#|\/ORPHE-CORE-INSOLE\.js)/);
    }
    assert.equal(w.document.querySelectorAll('.doors [data-door]').length,3);
    const home=built.outputs['index.html']!;
    assert.match(home,/<img src="assets\/images\/site\/home\/udon.png" width="1365" height="768" fetchpriority="high" loading="eager"/);
    assert.equal((home.match(/data-slide="/g)||[]).length,3);
    // The hero shows real example screens only: no illustrative waveform panel.
    assert.doesNotMatch(home,/signal-panel/);
  }finally{await w.happyDOM.close();}
});
test('every click label and page id on the site is in the site module vocabulary',()=>{
  // A label outside the list is still counted, but only as "custom": the click could no longer be told apart.
  for(const [file,html] of Object.entries(built.outputs)){
    for(const [,label] of html.matchAll(/ data-event="([^"]*)"/g))assert.ok(EVENT_NAMES.includes(label!),`${file}: data-event="${label}" is not in EVENT_NAMES`);
    const id=/data-site="sdk" data-page="([^"]*)"/.exec(html)?.[1];
    assert.ok(id&&PAGE_IDS.includes('sdk-'+id),`${file}: page id "${id}" is not in PAGE_IDS`);
  }
  const js=fs.readFileSync(path.join(root,'assets/js/site.js'),'utf8');
  for(const [,label] of js.matchAll(/track\('([a-z0-9-]+)'/g))assert.ok(EVENT_NAMES.includes(label!),`site.js: ${label}`);
});
