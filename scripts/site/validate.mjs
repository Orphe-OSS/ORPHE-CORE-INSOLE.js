import fs from 'node:fs';
import path from 'node:path';
import { safeUrl, translation, SITE_URL } from './render.mjs';
const types = new Set(['details','prose','steps','cards','code','table','faq','callout','figure','checklist','tabs','cta','doors','video','custom','feature']);
const textKeys = new Set(['summary','title','description','lead','label','body','note','alt','caption','q','a','html','hint','badge']);
export function validateContent(page) {
  if (!page || !page.id || typeof page.path !== 'string' || !page.hero || !Array.isArray(page.sections)) throw new Error('Invalid page shape');
  const ids = new Set(['main','hero-title','site-status']);
  function visit(value,key='') {
    if (Array.isArray(value)) { value.forEach(v=>visit(v,key)); return; }
    if (!value || typeof value !== 'object') {
      if (key==='id') { if (!/^[a-zA-Z][\w-]*$/.test(value) || ids.has(value)) throw new Error('Duplicate or invalid id: '+value); ids.add(value); }
      if (key==='href' || key==='src' || key==='poster') safeUrl(value);
      return;
    }
    if (textKeys.has(key) || 'ja' in value || 'en' in value) { translation(value,'ja'); return; }
    if ('type' in value && !types.has(value.type)) throw new Error('Unknown block type: '+value.type);
    if (value.type==='custom' && page.id!=='home' && !(page.id==='start' && value.id==='start-sensor-check')) throw new Error('Custom blocks are home-only');
    if (value.type==='details' && (!value.summary || !Array.isArray(value.blocks))) throw new Error('Invalid details block');
    if (value.variant && !['light','photo'].includes(value.variant)) throw new Error('Unknown figure variant');
    if (value.type==='feature' && (!value.image?.src || !value.title || !value.body)) throw new Error('Invalid feature block');
    if (value.type==='cards' && ![2,3,4].includes(value.columns)) throw new Error('Invalid card columns');
    if (value.type==='code' && !['html','js','sh','json'].includes(value.lang)) throw new Error('Invalid code language');
    if (value.type==='table') {
      value.head.forEach(x=>translation(x,'ja'));
      value.rows.forEach(row=>{if(row.length!==value.head.length) throw new Error('Table column mismatch');row.forEach(x=>{if(typeof x!=='string')translation(x,'ja');});});
    }
    for (const [k,v] of Object.entries(value)) {
      if (v === undefined) continue;
      // custom renderer IDs identify a function rather than an HTML element.
      if ((k==='id' && value.type==='custom') || k==='head' || k==='rows') continue;
      if (textKeys.has(k)) translation(v,'ja');
      else visit(v,k);
    }
  }
  visit(page);
  for (const section of page.sections) {
    if (!section.id || !section.title || !Array.isArray(section.blocks)) throw new Error('Invalid section');
    if (section.nav) {
      translation(section.nav,'ja');
      if ([...section.nav.ja].length > 10 || [...section.nav.en].length > 24 || /[<>]/.test(section.nav.ja + section.nav.en)) throw new Error('Nav label must be plain text, ja <= 10 / en <= 24: '+section.id);
    }
  }
}
// Check source nesting before an HTML parser silently repairs it.
export function validateStructure(html, file='HTML') {
  const voids=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  const block=new Set(['div','section','article','aside','nav','header','footer','main','p','ul','ol','table','figure','h1','h2','h3','pre','details']);
  const stack=[];
  for(const match of markup(html).replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').matchAll(/<(\/?)([a-z][\w:-]*)\b[^>]*>/gi)) {
    const closing=match[1],tag=match[2].toLowerCase(),source=match[0];
    if(closing){
      if(voids.has(tag))throw new Error(`${file}: closing void element ${tag}`);
      if(stack.pop()!==tag)throw new Error(`${file}: invalid nesting at ${source}`);
      continue;
    }
    if(stack.includes('p') && block.has(tag))throw new Error(`${file}: block inside paragraph`);
    if((tag==='a'&&stack.includes('a')) || (['a','button','input','select'].includes(tag)&&stack.includes('button')))throw new Error(`${file}: nested interactive element ${tag}`);
    if((tag==='td'||tag==='th') && stack.at(-1)!=='tr')throw new Error(`${file}: cell outside row`);
    if(!voids.has(tag) && !/\/\s*>$/.test(source))stack.push(tag);
  }
  if(stack.length)throw new Error(`${file}: unclosed ${stack.at(-1)}`);
}
function markup(html) { return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<!--[^]*?-->/g,''); }
export function validateOutputs(outputs, root) {
  const ids = new Map();
  const incoming = new Set(['index.html','en/index.html','404.html']);
  const documentIds = (file,html) => {
    const found=new Set();
    for(const [,id] of markup(html).matchAll(/\sid="([^"]+)"/g)) { if(found.has(id))throw new Error(`${file}: duplicate id ${id}`);found.add(id); }
    return found;
  };
  for (const [file, html] of Object.entries(outputs)) {
    validateStructure(html,file);
    ids.set(file,documentIds(file,html));
    if ((markup(html).match(/<h1\b/g)||[]).length!==1) throw new Error(file+': expected one h1');
    if (!html.includes('<meta name="robots" content="noindex">')) throw new Error(file+': missing noindex');
    for(const tag of markup(html).matchAll(/<img\b[^>]*>/g)) if(!/\salt="[^"]*"/.test(tag[0]))throw new Error(file+': image alt missing');
  }
  // Only these declared pipeline products may be absent in a source checkout.
  const trials=JSON.parse(fs.readFileSync(path.join(root,'sample-data/trials.json'),'utf8')).trials;
  const apiLinks=new Set(JSON.parse(fs.readFileSync(new URL('./api-links.json',import.meta.url),'utf8')).targets.map(target=>'api_doc/'+target));
  const apiFiles=new Set([...apiLinks].map(target=>target.split('#')[0]));
  // dist/browser is built by the Pages and release workflows, not committed.
  const pipelineFiles=new Set(['api_doc/index.html','dist/browser/orphe-core-insole-site.min.js','dist/browser/orphe-core-insole.js',...apiFiles,...trials.flatMap(t=>['poster.jpg','video.mp4','data.json'].map(n=>`sample-data/files/${t.id}/${n}`))]);
  for (const [file, html] of Object.entries(outputs)) {
    for(const [,attr,raw] of markup(html).matchAll(/\s(href|src|poster)="([^"]*)"/g)) {
      const url=raw.replaceAll('&amp;','&');safeUrl(url);
      const ownAbsolute=url.startsWith(SITE_URL);
      if (/^(https?:|\/)/.test(url) && !ownAbsolute) continue;
      const resolved=new URL(ownAbsolute?url.slice(SITE_URL.length):url,'https://local.invalid/'+(ownAbsolute?'':file));
      let target=decodeURIComponent(resolved.pathname.slice(1));
      if (!target || target.endsWith('/')) target+='index.html';
      if (!target || target.startsWith('../')) throw new Error(file+': invalid link '+url);
      if (!(target in outputs) && !fs.existsSync(path.join(root,target)) && !pipelineFiles.has(target)) throw new Error(`${file}: missing ${attr} target ${url} (${target})`);

      if(apiFiles.has(target) && resolved.hash && !fs.existsSync(path.join(root,target)) && !apiLinks.has(target+resolved.hash))throw new Error(`${file}: undeclared API anchor ${url}`);
      if (resolved.hash && /\.html$/.test(target) && (!pipelineFiles.has(target) || (apiFiles.has(target) && fs.existsSync(path.join(root,target))))) {
        if(!ids.has(target))ids.set(target,documentIds(target,fs.readFileSync(path.join(root,target),'utf8')));
        if (!ids.get(target).has(decodeURIComponent(resolved.hash.slice(1)))) throw new Error(`${file}: broken anchor ${url}`);
      }
    }
  }
  for(const [file,html] of Object.entries(outputs)) {
    for(const [tag,href] of markup(html).matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>/g)) {
      if(/data-lang=/.test(tag) || /^(https?:|\/)/.test(href))continue;
      const url=new URL(href,'https://local.invalid/'+file);
      let target=decodeURIComponent(url.pathname.slice(1));
      if(!target||target.endsWith('/'))target+='index.html';
      if(target!==file && target in outputs)incoming.add(target);
    }
  }
  for(const file of Object.keys(outputs)) if(!incoming.has(file)) throw new Error(`${file}: page has no incoming link`);
}
