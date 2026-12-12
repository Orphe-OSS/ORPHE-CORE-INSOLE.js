import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {Window} from 'happy-dom';
import * as SDK from '../src/index.ts';
import {MockBluetooth,MemoryStorage,waitFor} from './helpers/mock-bluetooth.ts';
import {mockCoreDevice} from './helpers/core-device.ts';
import {mockInsoleDevice} from './helpers/insole-device.ts';
import {buildLandingPages} from '../scripts/build-landing.mjs';
const js=fs.readFileSync(new URL('../assets/js/site.js',import.meta.url),'utf8');
const outputs=buildLandingPages().outputs;
function setup(file='start/index.html',blocked=false){
  const w=new Window({url:'https://example.test/'+file+'#connect'});
  w.document.write(outputs[file]!);
  const events:any[]=[];const copied:string[]=[];const values=new Map<string,string>();
  const context={document:w.document,window:w,location:w.location,navigator:{clipboard:{writeText:async(text:string)=>{copied.push(text);}}},localStorage:{getItem(k:string){if(blocked)throw Error('Denied');return values.get(k)||null;},setItem(k:string,v:string){if(blocked)throw Error('Denied');values.set(k,v);}},IntersectionObserver:w.IntersectionObserver,URL,URLSearchParams,setTimeout:()=>0,decodeURIComponent};
  (w as any).OrpheSite={track:(...args:any[])=>events.push(args),placeholder:true};
  return{w,context,events,copied,values,run:()=>vm.runInNewContext(js,context)};
}

test('tabs support arrow keys, one selected panel, and deep links',async()=>{
  const s=setup();try{s.run();const d=s.w.document;
    const tabs=[...d.querySelectorAll('#start-connect-device [role="tab"]')];
    assert.equal(tabs.length,2);assert.equal(tabs[0]!.getAttribute('aria-selected'),'true');
    tabs[0]!.dispatchEvent(new s.w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert.equal(tabs[1]!.getAttribute('aria-selected'),'true');
    assert.equal(s.events.filter(e=>e[0]==='tab').length,1);
    assert.equal(d.activeElement,tabs[1]);assert.equal(d.getElementById('start-connect-core')!.hasAttribute('hidden'),true);
    s.w.location.hash='#start-connect-core';s.w.dispatchEvent(new s.w.Event('hashchange'));
    assert.equal(d.getElementById('start-connect-core')!.hasAttribute('hidden'),false);
  }finally{await s.w.happyDOM.close();}
});

test('checklists persist per browser and throwing storage/telemetry cannot break controls',async()=>{
  for(const blocked of [false,true]){const s=setup('start/index.html',blocked);try{
    s.values.set('orphe-check:start-ready-device','1');s.run();
    const input=s.w.document.getElementById('start-ready-device') as any;
    assert.equal(input.checked,!blocked);input.checked=true;
    (s.w as any).OrpheSite.track=()=>{throw Error('Offline');};
    assert.doesNotThrow(()=>input.dispatchEvent(new s.w.Event('change',{bubbles:true})));
    if(!blocked)assert.equal(s.values.get('orphe-check:start-ready-device'),'1');
    assert.equal(s.w.document.querySelector('[data-browser-note]')!.hasAttribute('hidden'),false);
  }finally{await s.w.happyDOM.close();}}
});

test('language switches keep the current anchor; stored preference does not override the URL',async()=>{
  const s=setup('en/start/index.html');try{
    s.values.set('orphe-site-lang','ja');s.run();assert.equal(s.w.document.documentElement.lang,'en');
    const link=s.w.document.querySelector('[data-lang="ja"]') as any;
    assert.equal(new URL(link.href).hash,'#connect');assert.equal(new URL(link.href).pathname,'/start/');
    s.w.location.hash='#mount';s.w.dispatchEvent(new s.w.Event('hashchange'));assert.equal(new URL(link.href).hash,'#mount');
  }finally{await s.w.happyDOM.close();}
});

test('copy emits once while doors and outbound links are delegated to the kit',async()=>{
  const s=setup('index.html');try{s.run();
    const d=s.w.document;(d.querySelector('[data-copy="quick-start-code"]') as any).click();
    await Promise.resolve();assert.equal(s.copied[0],d.getElementById('quick-start-code')!.textContent);
    d.addEventListener('click',e=>e.preventDefault());(d.querySelector('[data-door="start"]') as any).click();
    assert.equal(s.events.filter(e=>e[0]==='door').length,0);
    assert.equal(s.events.filter(e=>e[0]==='code-copy').length,1);
    (d.querySelector('a[href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js"]') as any).click();
    assert.equal(s.events.filter(e=>e[0]==='github').length,0);
    (d.querySelector('.toc a') as any).click();assert.equal(s.events.filter(e=>e[0]==='toc').length,1);
  }finally{await s.w.happyDOM.close();}
});


test('reduced motion keeps the first screenshot static and manual choice still works',async()=>{
  const s=setup('index.html');try{
    (s.w as any).matchMedia=()=>({matches:true,addEventListener(){}});
    s.run();const d=s.w.document;
    assert.equal(d.querySelector('[data-slide="0"]')!.hasAttribute('hidden'),false);
    assert.equal(d.querySelector('[data-carousel-pause]')!.getAttribute('aria-pressed'),'true');
    (d.querySelector('[data-carousel-to="1"]') as any).click();
    assert.equal(d.querySelector('[data-slide="1"]')!.hasAttribute('hidden'),false);
    assert.match(d.querySelector('[data-slide="1"] img')!.getAttribute('src')!,/hero-hurdle.jpg/);
    assert.equal(d.querySelector('[data-slide="0"]')!.hasAttribute('hidden'),true);
  }finally{await s.w.happyDOM.close();}
});

test('deep links open reference details, and print expansion restores the previous state',async()=>{
  const s=setup('index.html');try{
    s.w.location.hash='#quick-start-code';s.run();
    assert.equal((s.w.document.getElementById('quick-start-code')!.closest('details') as any).open,true);
    const closed=s.w.document.querySelector('details:not([open])') as any;
    s.w.dispatchEvent(new s.w.Event('beforeprint'));assert.equal(closed.open,true);
    s.w.dispatchEvent(new s.w.Event('afterprint'));assert.equal(closed.open,false);
  }finally{await s.w.happyDOM.close();}
});


for(const kind of ['core','insole'])test(`Start widget receives real SDK parsed samples, clears on disconnect: ${kind}`,async()=>{
  const s=setup(),bluetooth=new MockBluetooth();const mock=kind==='core'?mockCoreDevice():mockInsoleDevice();
  const instances: SDK.OrpheCoreInsole<any,any>[]=[];
  class InjectedDevice extends SDK.OrpheCoreInsole<any,any>{constructor(options:any){super({...options,bluetooth,storage:new MemoryStorage(),wait:async()=>{}});instances.push(this);}}
  bluetooth.chooserQueue.push(mock.device);
  (s.context.navigator as any).bluetooth=bluetooth;
  (s.w as any).OrpheCoreInsoleJS={...SDK,OrpheCoreInsole:InjectedDevice};
  try{
    s.run();const d=s.w.document,button=d.querySelector('[data-sensor-connect]') as any;
    const status=()=>d.querySelector('[data-sensor-status]')!.textContent!;
    (d.querySelector('#check-device') as any).value=kind;
    button.click();button.click();
    await waitFor(()=>status().includes('最初の動き'),'waiting state');
    assert.equal(instances.length,1);assert.equal(bluetooth.requestDeviceCalls.length,1);
    assert.equal(d.querySelector('[data-sensor-x]')!.textContent,'—');
    assert.equal(instances[0]!.profile.kind,kind);
    if(kind==='core')assert.ok(bluetooth.requestDeviceCalls[0]!.filters?.some(f=>(f as any).namePrefix==='CR-'));
    const packet=new DataView(new ArrayBuffer(kind==='core'?92:104));packet.setUint8(0,kind==='core'?50:56);
    for(let i=0;i<(kind==='core'?4:2);i++){const offset=kind==='core'?22+21*i:22+32*i;packet.setInt16(offset,16384);packet.setInt16(offset+2,-8192);packet.setInt16(offset+4,2048);}
    mock.sensor.emit(packet);
    assert.match(status(),/動きが届いています/);assert.notEqual(d.querySelector('[data-sensor-x]')!.textContent,'—');
    assert.ok(!s.events.some(e=>JSON.stringify(e).includes('converted_acc')));
    mock.device.gatt.disconnect();
    assert.match(status(),/切断/);assert.equal(d.querySelector('[data-sensor-x]')!.textContent,'—');assert.equal(button.disabled,false);
  }finally{instances.forEach(ble=>ble.stop());await s.w.happyDOM.close();}
});

test('Start chooser cancellation permits retry and never displays fake readings',async()=>{
  const s=setup(),bluetooth=new MockBluetooth();
  class InjectedDevice extends SDK.OrpheCoreInsole<any,any>{constructor(options:any){super({...options,bluetooth,storage:new MemoryStorage(),wait:async()=>{}});}}
  (s.context.navigator as any).bluetooth=bluetooth;(s.w as any).OrpheCoreInsoleJS={...SDK,OrpheCoreInsole:InjectedDevice};
  try{s.run();const d=s.w.document,button=d.querySelector('[data-sensor-connect]') as any;button.click();
    await waitFor(()=>d.querySelector('[data-sensor-status]')!.textContent!.includes('キャンセル'),'cancelled state');
    assert.equal(button.disabled,false);assert.equal(d.querySelector('[data-sensor-x]')!.textContent,'—');
  }finally{await s.w.happyDOM.close();}
});

test('Start unsupported browser and failed SDK load give specific next actions',async()=>{
  for(const supported of [false,true]){const s=setup();try{
    if(supported)(s.context.navigator as any).bluetooth={};s.run();
    const d=s.w.document;assert.equal((d.querySelector('[data-sensor-connect]') as any).disabled,true);
    assert.match(d.querySelector('[data-sensor-status]')!.textContent!,supported?/読み込めませんでした/:/Bluefy/);
  }finally{await s.w.happyDOM.close();}}
});
