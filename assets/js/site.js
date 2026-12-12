(function () {
  'use strict';
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ja';
  const text = (ja, en) => lang === 'ja' ? ja : en;
  const status = document.getElementById('site-status');
  const announce = value => { if (status) status.textContent = value; };
  const track = (name, props) => { try { if (window.OrpheSite) window.OrpheSite.track(name, props); } catch (_) { /* Optional telemetry cannot interrupt navigation. */ } };
  const storage = { get(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }, set(key,value) { try { localStorage.setItem(key,value); } catch (_) { /* Private browsing may deny storage. */ } } };
  // A saved preference never redirects a language-specific URL. Only explicit ?lang links do.
  const requested = new URL(location.href).searchParams.get('lang');
  if (requested === 'ja' || requested === 'en') {
    const link = document.querySelector(`[data-lang="${requested}"]`);
    if (link) { const target = new URL(link.href); const params = new URLSearchParams(location.search); params.delete('lang'); target.search=params.toString(); target.hash=location.hash; if(target.href!==location.href){location.replace(target.href);return;} }
  }
  document.querySelectorAll('[data-lang]').forEach(link => {
    const update = () => { const next=new URL(link.getAttribute('href'),location.href); const params=new URLSearchParams(location.search); params.delete('lang'); next.search=params.toString(); next.hash=location.hash; link.href=next.href; };
    update(); window.addEventListener('hashchange',update);
    link.addEventListener('click',()=>storage.set('orphe-site-lang',link.dataset.lang));
  });
  document.addEventListener('click', event => {
    const target=event.target.closest('[data-event]'); if (!target) return;
    // Off the official site the built-in features are off: keep the plain GitHub link working.
    if (target.hasAttribute('data-feedback') && window.OrpheSite && window.OrpheSite.enabled) {
      try { window.OrpheSite.feedback.open({kind:'bug'}); event.preventDefault(); } catch (_) { /* The normal GitHub link is still available. */ }
    }
    // The shared kit owns door and outbound events; local UI must not send them twice.
    const url=target.href ? new URL(target.href,location.href) : null;
    if(target.dataset.door || (url && url.origin!==location.origin)) return;
    track(target.dataset.event, {page:document.body.dataset.page || 'sample-data'});
  });
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click',async () => {
    const code=document.getElementById(button.dataset.copy); if(!code)return;
    track('code-copy',{page:document.body.dataset.page});
    try { await navigator.clipboard.writeText(code.textContent); button.textContent=text('コピーしました','Copied'); announce(button.textContent);setTimeout(()=>button.textContent=text('コピー','Copy'),1800); }
    catch (_) { const range=document.createRange();range.selectNodeContents(code);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);code.closest('pre').focus();announce(text('コードを選びました。端末のコピー操作を使ってください。','Code selected. Use your device’s copy command.')); }
  }));
  document.querySelectorAll('[data-check]').forEach(input => {
    const key='orphe-check:'+input.dataset.check;
    input.checked=storage.get(key)==='1';
    input.addEventListener('change',()=>{storage.set(key,input.checked?'1':'0');track('checklist',{item:input.dataset.check,checked:input.checked});});
  });
  document.querySelectorAll('[data-tabs]').forEach(group => {
    const list=group.querySelector('.tab-list'); const tabs=[...list.querySelectorAll('[data-tab]')];
    const panels=tabs.map(tab=>document.getElementById(tab.dataset.tab));
    list.setAttribute('role','tablist');
    function activate(index, focus) {
      tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});
      if(focus)tabs[index].focus();
    }
    tabs.forEach((tab,i)=>{
      tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panels[i].id);panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',tab.id);panels[i].querySelector('.tab-fallback-heading').hidden=true;
      tab.addEventListener('click',event=>{event.preventDefault();activate(i,false);track('tab',{tab:tab.dataset.tab});});
      tab.addEventListener('keydown',event=>{
        let next=i;
        if(event.key==='ArrowRight')next=(i+1)%tabs.length;else if(event.key==='ArrowLeft')next=(i-1+tabs.length)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else if(event.key===' ')next=i;else return;
        event.preventDefault();activate(next,true);track('tab',{tab:tabs[next].dataset.tab});
      });
    });
    function revealHash() { let id; try { id=decodeURIComponent(location.hash.slice(1)); } catch (_) { return; } const target=document.getElementById(id);const index=panels.findIndex(panel=>panel===target||panel.contains(target)); if(index>=0)activate(index,false); }
    activate(0,false);revealHash();window.addEventListener('hashchange',revealHash);
  });
  // Native details stay readable without JS; deep links reveal any enclosing reference blocks.
  function revealDetails() {
    let id; try { id=decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    let node=document.getElementById(id);
    while(node){if(node.tagName==='DETAILS')node.open=true;node=node.parentElement;}
  }
  revealDetails();window.addEventListener('hashchange',revealDetails);
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');if(!a)return;
    const url=new URL(a.href,location.href);
    if(url.pathname!==location.pathname || !url.hash)return;
    let node;try{node=document.getElementById(decodeURIComponent(url.hash.slice(1)));}catch(_){return;}
    while(node){if(node.tagName==='DETAILS')node.open=true;node=node.parentElement;}
  });
  const printDetails=[];
  window.addEventListener('beforeprint',()=>document.querySelectorAll('details:not([open])').forEach(d=>{printDetails.push(d);d.open=true;}));
  window.addEventListener('afterprint',()=>{printDetails.splice(0).forEach(d=>d.open=false);});
  const header=document.querySelector('.site-header');
  if(header && 'ResizeObserver' in window)new window.ResizeObserver(()=>document.documentElement.style.setProperty('--header-h',header.getBoundingClientRect().height+'px')).observe(header);
  document.querySelectorAll('.tools-menu').forEach(menu=>menu.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}}));
  const carousel=document.querySelector('[data-carousel]');
  if(carousel){
    const slides=[...carousel.querySelectorAll('[data-slide]')],buttons=[...carousel.querySelectorAll('[data-carousel-to]')];
    const pause=carousel.querySelector('[data-carousel-pause]');
    const reduce=window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : {matches:true};
    let index=0,timer=null,paused=reduce.matches;
    const stop=()=>{if(timer!==null)window.clearTimeout(timer);timer=null;};
    const show=next=>{
      index=next;
      slides.forEach((slide,i)=>{slide.hidden=i!==index;if(i===index){const img=slide.querySelector('img');if(img.dataset.src){img.src=img.dataset.src;delete img.dataset.src;}}});
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      carousel.querySelector('[data-carousel-count]').textContent=String(index+1).padStart(2,'0')+' / 03';
    };
    const schedule=()=>{stop();if(!paused&&!document.hidden&&!reduce.matches)timer=window.setTimeout(()=>{show((index+1)%slides.length);schedule();},6000);};
    const setPause=value=>{paused=value||reduce.matches;pause.disabled=reduce.matches;pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?text('自動切替','Auto rotate'):text('一時停止','Pause');schedule();};
    buttons.forEach((button,i)=>button.addEventListener('click',()=>{setPause(true);show(i);}));
    pause.addEventListener('click',()=>setPause(!paused));
    carousel.addEventListener('focusin',event=>{if(event.target!==pause)setPause(true);});
    carousel.addEventListener('pointerenter',stop);carousel.addEventListener('pointerleave',schedule);
    document.addEventListener('visibilitychange',schedule);
    if(reduce.addEventListener)reduce.addEventListener('change',()=>setPause(reduce.matches||paused));
    carousel.querySelector('.hero-controls').removeAttribute('aria-hidden');setPause(paused);
  }
  const tocLinks=[...document.querySelectorAll('.toc a')];
  if ('IntersectionObserver' in window && tocLinks.length) {
    const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)tocLinks.forEach(a=>{if(a.hash==='#'+entry.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});});},{rootMargin:'-10% 0px -65% 0px'});
    tocLinks.forEach(a=>{const section=document.getElementById(a.hash.slice(1));if(section)observer.observe(section);});
  }
  const sensorCheck=document.querySelector('[data-sensor-check]');
  if(sensorCheck){
    const connect=sensorCheck.querySelector('[data-sensor-connect]');
    const disconnect=sensorCheck.querySelector('[data-sensor-disconnect]');
    const choice=sensorCheck.querySelector('#check-device');
    const message=sensorCheck.querySelector('[data-sensor-status]');
    const shape=sensorCheck.querySelector('[data-sensor-shape]');
    const angle=sensorCheck.querySelector('[data-sensor-angle]');
    const reduced=window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : {matches:true};
    let client=null,attempt=0,waiting=null,lastPaint=0,lastAngle=0,received=false,beginning=false;
    const setMessage=value=>{if(message.textContent!==value)message.textContent=value;};
    const clearWaiting=()=>{if(waiting!==null)window.clearTimeout(waiting);waiting=null;};
    const clearReadings=()=>{
      ['x','y','z'].forEach(axis=>sensorCheck.querySelector('[data-sensor-'+axis+']').textContent='—');
      shape.removeAttribute('transform');
      angle.textContent=text('傾きの値は未受信です。','Waiting for tilt readings.');
      received=false;lastPaint=0;lastAngle=0;clearWaiting();
    };
    const idle=()=>{connect.disabled=false;disconnect.disabled=true;choice.disabled=false;beginning=false;};
    const stopped=value=>{clearReadings();idle();setMessage(value);};
    const failed=error=>text(
      error?.name==='NotFoundError'?'選択をキャンセルしました。接続するボタンから、もう一度選べます。':'接続できませんでした。センサーの電源と、ほかのアプリとの接続を確認して、もう一度お試しください。',
      error?.name==='NotFoundError'?'Selection cancelled. Press Connect to choose again.':'Could not connect. Check sensor power and connections to other apps, then try again.'
    );
    if(!navigator.bluetooth){
      setMessage(text('このブラウザでは接続できません。パソコン・AndroidはChrome / Edge、iPhone・iPadはBluefyでこのページを開いてください。','This browser cannot connect. Open this page in Chrome / Edge on desktop or Android, or Bluefy on iPhone / iPad.'));
    }else if(!window.OrpheCoreInsoleJS){
      setMessage(text('接続に必要なプログラムを読み込めませんでした。ページを再読み込みするか、下のSensor Dashboardをお試しください。','The connection program could not load. Reload the page or try Sensor Dashboard below.'));
    }else{
      connect.disabled=false;
      setMessage(text('センサーを選び、接続するボタンを押します。','Choose your sensor, then press Connect.'));
    }
    connect.addEventListener('click',async()=>{
      if(connect.disabled||beginning)return;
      const sdk=window.OrpheCoreInsoleJS;if(!sdk)return;
      const token=++attempt;clearReadings();beginning=true;connect.disabled=true;choice.disabled=true;disconnect.disabled=true;
      setMessage(text('ブラウザの選択画面でセンサーを選びます。接続を準備しています。','Choose your sensor in the browser dialog. Preparing the connection.'));
      try{
        client=new sdk.OrpheCoreInsole({profile:choice.value==='insole'?sdk.insoleProfile():sdk.coreProfile({namePrefix:'CR-'})});
        client.onEvent('onDisconnect',()=>{if(token!==attempt)return;++attempt;stopped(text('切断しました。もう一度接続できます。','Disconnected. You can connect again.'));});
        client.onEvent('onError',error=>{if(token!==attempt||beginning)return;const current=client;++attempt;stopped(failed(error));try{current.stop();}catch(_){/* Local UI remains usable if transport cleanup fails. */}});
        client.on('converted_acc',value=>{
          if(token!==attempt||!['x','y','z'].every(axis=>Number.isFinite(value?.[axis])))return;
          if(!received){received=true;clearWaiting();setMessage(text('動きが届いています。センサーをゆっくり傾けてみてください。','Receiving motion. Gently tilt the sensor.'));}
          const now=Date.now();if(now-lastPaint<100)return;lastPaint=now;
          ['x','y','z'].forEach(axis=>sensorCheck.querySelector('[data-sensor-'+axis+']').textContent=value[axis].toFixed(2));
        });
        client.on('euler',value=>{
          if(token!==attempt||!Number.isFinite(value?.roll)||!Number.isFinite(value?.pitch))return;
          const now=Date.now();if(now-lastAngle<100)return;lastAngle=now;
          const roll=value.roll*180/Math.PI,pitch=value.pitch*180/Math.PI;
          if(!reduced.matches)shape.setAttribute('transform',`rotate(${Math.max(-45,Math.min(45,roll))} 130 70)`);
          angle.textContent=text('傾き','Tilt')+`: X ${roll.toFixed(0)}° / Y ${pitch.toFixed(0)}°`;
        });
        // No await precedes begin: the browser chooser keeps the trusted click gesture.
        await client.begin('SENSOR_VALUES');
        if(token!==attempt)return;
        beginning=false;disconnect.disabled=false;
        if(!received){
          setMessage(text('接続しました。最初の動きのデータを待っています。','Connected. Waiting for the first motion reading.'));
          waiting=window.setTimeout(()=>{if(token===attempt&&!received)setMessage(text('まだ動きのデータが届いていません。一度切断して接続し直すか、Sensor Dashboardで確認してください。','No motion readings yet. Disconnect and reconnect, or check with Sensor Dashboard.'));},10000);
        }
      }catch(error){
        if(token!==attempt)return;
        const current=client;++attempt;stopped(failed(error));
        try{current?.stop();}catch(_){/* A failed chooser may have no live transport. */}
      }
    });
    disconnect.addEventListener('click',()=>{
      const current=client;++attempt;stopped(text('切断しました。もう一度接続できます。','Disconnected. You can connect again.'));
      try{current?.stop();}catch(_){/* The visible state is already cleared. */}
    });
    window.addEventListener('pagehide',()=>{++attempt;clearReadings();try{client?.stop();}catch(_){/* Best-effort cleanup when leaving the guide. */}});
    if(reduced.addEventListener)reduced.addEventListener('change',()=>{if(reduced.matches)shape.removeAttribute('transform');});
  }

  const note=document.querySelector('[data-browser-note]');
  if(note&&!navigator.bluetooth){note.hidden=false;if(document.body.dataset.page==='start'){const actions=document.querySelector('.hero-copy .actions');if(actions)actions.before(note);}note.textContent=text('このブラウザではセンサーに接続できません。ページはそのまま読めます。接続にはパソコン・AndroidのChrome / Edge、iOSのBluefyを使います。','This browser cannot connect to a sensor. You can still read these pages. To connect, use Chrome / Edge on desktop or Android, or Bluefy on iOS.');}
})();
