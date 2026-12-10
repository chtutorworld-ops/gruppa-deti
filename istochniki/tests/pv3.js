// «Проверяющий» для «Повторения 3» (Вова, чт–вс): ученик 12 лет проходит все 12 заданий по дням, нарочно ошибается, на телефоне — касаниями.
// Звук сверяется со списками: записи учителя — tests/voice12.json, синтезатор — tools/audio-list.txt.
// node dz13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/povtor-vova-3/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/tpv3';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[['phone',390,844,true],['small',360,640,true],['desk',1440,900,false],['desk2',1280,800,false]].filter(v=>!ONLY||v[0]===ONLY);
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const unf=f=>f.replace('.mp3','').split('-').map(h=>String.fromCodePoint(parseInt(h,16))).join('');
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const VIDX=JSON.parse(fs.readFileSync(__dirname+'/voice12.json','utf8'));
const WAV=fs.readFileSync(__dirname+'/tone.wav');

async function main(){const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});let allBad=0;
 for(const [v,w,h,mobile] of VIEWS){
  const log={bad:[],err:[],ok:new Set(),voice:new Set(),saves:[],ups:[],lastVoice:null,jump:[]};
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await ctx.route(/\/audio\//,r=>{if(!r.request().url().startsWith(new URL('../audio/',BASE).href)&&!log.badPath){log.badPath=1;log.bad.push('НЕВЕРНЫЙ ПУТЬ К ЗВУКУ: '+r.request().url());}const f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);
   if(f==='voice/index.json')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(VIDX)});
   if(f.startsWith('voice/')){const id=f.slice(6).replace('.wav','');log.lastVoice=id;if(VIDX[id]){log.voice.add(id);return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}log.bad.push('нет записи учителя: '+id);return r.fulfill({status:404,body:''});}
   if(f.startsWith('dict/')){log.bad.push('голос диктанта в ДЗ 13 не нужен: '+f);return r.fulfill({status:404,body:''});}
   if(LIST.has(f)){log.ok.add(unf(f));return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
   log.bad.push('звука нет в списке: '+unf(f));return r.fulfill({status:404,body:''});});
  await ctx.route(/workers\.dev\/api/,r=>{const u=r.request().url();if(/\/save/.test(u)){try{log.saves.push(JSON.parse(r.request().postData()));}catch(e){}}if(/\/audio\?/.test(u))log.ups.push(u.split('item=')[1]+' '+(r.request().headers()['content-type']||''));
   return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await ctx.route(/\/kartochki\//,r=>r.fulfill({status:200,contentType:'text/html',body:'<html><body>Карточки</body></html>'}));
  await ctx.addInitScript(AUDIO_SPY);
  const p=await ctx.newPage();p.on('pageerror',e=>log.err.push('pageerror: '+e.message));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::|NotSupportedError|NotAllowedError|play\(\)/.test(m.text()))log.err.push('console: '+m.text());});
  const cdp=mobile?await ctx.newCDPSession(p):null;
  const shot=async n=>{if(process.env.TRACE)console.log('  · '+n);try{await p.screenshot({path:`${OUT}/${v}-${n}.png`});}catch(e){log.bad.push('страница закрылась на снимке '+n);}};
  const tap=async(el)=>{await el.evaluate(e=>{const r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight-150)e.scrollIntoView({block:'center'});});await sleep(60);const bb=await el.boundingBox();if(!bb)throw new Error('нет коробки');if(mobile)await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);else await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);};
  const tapS=async sel=>{const el=await p.$(sel);if(!el)throw new Error('нет '+sel);await tap(el);};
  const en=async(sel='#mn',ms=20000)=>p.waitForFunction(s=>{const e=document.querySelector(s);return e&&!e.disabled;},sel,{timeout:ms});
  const fits=async tag=>{const o=await p.evaluate(()=>{const m=document.querySelector('#mn');const mb=m?m.getBoundingClientRect():null;const hw=document.querySelector('#hw,#mg');const hb=hw?hw.getBoundingClientRect():null;
    return {hx:document.documentElement.scrollWidth-innerWidth,mb:mb?mb.bottom-innerHeight:null,hb:hb?hb.bottom-innerHeight:null};});
   if(o.hx>2)log.bad.push(tag+': горизонтальная прокрутка '+o.hx+'px');
   if(o.mb!=null&&o.mb>2&&v!=='small')log.bad.push(tag+': главная кнопка ниже экрана на '+Math.round(o.mb)+'px');
   if(o.hb!=null&&o.hb>2&&v!=='small')log.bad.push(tag+': поле ниже экрана на '+Math.round(o.hb)+'px');};
  const ys=async()=>p.evaluate(()=>scrollY);
  const strokeLine=async pts=>{if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pts[0][0],y:pts[0][1]}]});
    for(const q of pts.slice(1)){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:q[0],y:q[1]}]});await sleep(12);}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else{await p.mouse.move(...pts[0]);await p.mouse.down();for(const q of pts.slice(1))await p.mouse.move(...q,{steps:3});await p.mouse.up();}await sleep(130);};
  const draw=async ch=>{await p.evaluate(()=>{const e=document.querySelector('#hw');e&&e.scrollIntoView({block:'center'});});await sleep(150);
   const info=await p.evaluate(ch=>{const el=document.querySelector('#hw');const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,med:HZDATA[ch].medians};},ch);
   const sz=info.w,pad=sz*.08,sc=(sz-2*pad)/1024;
   for(const m of info.med){const pts=[];for(let i=0;i<m.length;i++){const a=m[i],bq=m[i+1];pts.push([info.x+pad+a[0]*sc,info.y+pad+(900-a[1])*sc]);if(bq)for(let t=1;t<4;t++)pts.push([info.x+pad+(a[0]+(bq[0]-a[0])*t/4)*sc,info.y+pad+(900-(a[1]+(bq[1]-a[1])*t/4))*sc]);}await strokeLine(pts);}};
  const wrongStroke=async()=>{const r=await p.evaluate(()=>{const b=document.querySelector('#hw').getBoundingClientRect();return [b.left,b.top,b.width];});
   await strokeLine([[r[0]+r[2]*.92,r[1]+r[2]*.08],[r[0]+r[2]*.6,r[1]+r[2]*.4],[r[0]+r[2]*.3,r[1]+r[2]*.7],[r[0]+r[2]*.08,r[1]+r[2]*.92]]);await sleep(200);};
  const done=async n=>{await p.waitForFunction(n=>{const h=document.querySelector('.fin-box h2');return h&&h.textContent.includes('Задание '+n+' сделано');},n,{timeout:30000});await shot(n+'-fin');};
  const next=async()=>{await tapS('#nx');await sleep(500);};
  const typeLetters=async txt=>{for(const ch of txt){const k=await p.$(`.pk[data-k="${ch}"]`);await tap(k);}};
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');await fits('список');
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==12)log.bad.push('в списке '+tiles+' заданий, а не 12');
   if(!await p.$('.tile[data-n="4"][data-lock]'))log.bad.push('пятница открыта до четверга');
   const typePy=async(txt,tones)=>{await typeLetters(txt);const rows=await p.$$('.ptk');for(let s=0;s<tones.length;s++)await tap(await rows[s].$(`.pt[data-t="${tones[s]}"]`));};
   const goTask=async n=>{if(!await p.$('.tile')){await tapS('#ls');await sleep(400);}await tapS(`.tile[data-n="${n}"]`);await sleep(400);};
   // ---- лесенка
   const ladder=async n=>{await goTask(n);await shot(n+'-start');await fits(n+' старт');await tapS('#mn');let q=0,mistakes=0;const seenP=new Set();
    for(let guard=0;guard<400;guard++){await sleep(120);if(await p.$('.fin-box'))break;
     const st=await p.evaluate(()=>{const lq=document.querySelector('.lq');return lq?{p:+lq.dataset.w,w:window.__lw}:null;});if(!st)continue;
     const W=await p.evaluate(c=>LWD[c],st.w);const wrong=!seenP.has(st.p)&&mistakes<3;seenP.add(st.p);q++;
     if(!await p.$('#mn[disabled]')&&await p.$eval('#mn',e=>e.textContent.trim()==='Дальше'))continue;
     if(q<=8&&!(await p.$('.wbox')))await fits(n+' вопрос p'+st.p);
     if([1,4,5,7].includes(st.p)){const zh=[4,7].includes(st.p);const keys=await p.$$('.keys .key');let pick=null;
      for(const k of keys){const t=(await k.textContent()).trim();const right=zh?t===st.w:t===W.ru;if(wrong?!right:right){pick=k;break;}}
      if(st.p===5&&q<4){const pl=await p.evaluate(()=>(window.__au||[]).slice(-1)[0]);if(!pl)log.bad.push(n+': на ступеньке 5 нет звука');}
      await tap(pick);if(wrong)mistakes++;}
     else if(st.p===2||st.p===6){await p.fill('#an',wrong?'абв':W.ru);await tapS('#mn');if(wrong)mistakes++;}
     else if(st.p===3){if(wrong){await typePy('xx',W.tn);mistakes++;}else await typePy(W.syl.join(''),W.tn);await en();await tapS('#mn');}
     else if(st.p===8){const cs=[...st.w];for(let i=0;i<cs.length;i++){await p.waitForSelector('#hw svg');if(wrong&&i===0){await wrongStroke();mistakes++;}await draw(cs[i]);await sleep(700);}}
     await p.waitForFunction(()=>{const m=document.querySelector('#mn');return m&&!m.disabled&&m.textContent.trim()==='Дальше';},null,{timeout:15000});
     if(st.p!==8&&wrong&&!await p.$('#fb.hint'))log.bad.push(n+': ошибка p'+st.p+' без подсказки');if(!wrong&&!await p.$('#fb.ok'))log.bad.push(n+': верный ответ p'+st.p+' не принят ('+st.w+')');
     const y0=await ys();await tapS('#mn');if(q===2&&await ys()<y0-40&&mobile)log.jump.push(n+': прыжок наверх');}
    await done(n);};
   // ---- скажи сам
   const say=async n=>{await goTask(n);await shot(n+'-start');await fits(n+' старт');await tapS('#mn');let first3=true,k=0;
    for(let guard=0;guard<60;guard++){await sleep(200);if(await p.$('.fin-box'))break;
     const st=await p.evaluate(()=>{const i=[...document.querySelectorAll('.stp i')].findIndex(x=>x.classList.contains('now'));return i+1;});
     if(k<3)await shot(n+'-st'+st+'-'+k);k++;
     if(st===1){await en('#mn',12000);await fits(n+' шаг 1');await tapS('#mn');}
     else if(st===2){await fits(n+' шаг 2');await tapS('#mn');}
     else if(st===3){await fits(n+' шаг 3');await tapS('#mic');await sleep(1300);await tapS('#mic');await p.waitForSelector('#sc .key',{timeout:8000});await sleep(300);
      if(first3){await shot(n+'-reveal');}const b=await p.$$('#sc .key');await tap(b[first3?1:0]);first3=false;}
     else throw new Error(n+': непонятный шаг');}
    await done(n);};
   // ---- 1. тоны
   await goTask(1);for(let k=0;k<8;k++){await p.waitForSelector('.lzh');await sleep(300);const c=await p.$eval('.lzh',e=>e.textContent);const t=await p.evaluate(c=>TW.find(x=>x[0]===c)[2],c);
    if(k===0){await fits('1');await shot('1-q');await tapS(`.keys .key:nth-child(${t%4+1})`);await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('1: ошибка без подсказки');}
    await tapS(`.keys .key:nth-child(${t})`);await sleep(150);if(!await p.$('#fb.ok'))log.bad.push('1: верный тон не принят '+c);await tapS('#mn');}
   await done(1);
   await ladder(2);await say(3);
   await tapS('#ls');await sleep(400);if(await p.$('.tile[data-n="4"][data-lock]'))log.bad.push('пятница не открылась после четверга');await shot('0-list-2');
   await ladder(4);await ladder(5);await say(6);
   await ladder(7);
   // ---- 8. да или нет
   await goTask(8);await shot('8-rule');await fits('8 правило');await tapS('#mn');
   for(let k=0;k<4;k++){await p.waitForSelector('#yk .key');await sleep(200);const r=await p.evaluate(()=>{const src=document.querySelector('.sph img').getAttribute('src');const q=document.querySelector('.sq .zh').textContent;return YN.find(x=>FIMG[x.k]===src&&x.q===q).r;});
    const keys=await p.$$('#yk .key');if(k===0){await fits('8');await shot('8-q');for(const kk of keys){if((await kk.textContent()).trim()!==r){await tap(kk);break;}}await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('8: ошибка без подсказки');}
    for(const kk of keys){if((await kk.textContent()).trim()===r){await tap(kk);break;}}
    await p.waitForSelector('#mic',{timeout:5000});await shot('8-say-'+k);await tapS('#mic');await sleep(1200);await tapS('#mic');await p.waitForSelector('#gn');await tapS('#gn');}
   await done(8);
   // ---- 9. n или ng
   await goTask(9);await p.waitForSelector('.srule');await shot('9-rule');await tapS('#mn');
   for(let k=0;k<8;k++){await p.waitForSelector('.ng1 .key');await sleep(500);const id=log.lastVoice;if(!/^[a-z]+[1-4]$/.test(id||''))throw new Error('9: не услышал запись');
    const base=id.replace(/[1-4]$/,''),g=/ng$/.test(base);const fin=['ing','ang','eng','ong','in','an','en'].find(f=>base.endsWith(f));
    if(k===0){await fits('9');await tapS(`.ng1 [data-v="${g?'n':'ng'}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('9: ошибка без подсказки');}
    await tapS(`.ng1 [data-v="${g?'ng':'n'}"]`);await p.waitForSelector('.ng2 .key');await sleep(200);
    await tapS(`.ng2 [data-f="${fin}"]`);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('9: '+id+' не принят');log.lastVoice=null;await tapS('#mn');}
   await done(9);
   await tapS('#ls');await sleep(300);if(await p.$('.tile[data-n="10"][data-lock]'))log.bad.push('воскресенье не открылось');
   await ladder(10);await say(11);
   // ---- 12. рассказ
   await goTask(12);await shot('12-fam');await fits('12 семья');await tapS('.fam6 [data-k="妈妈"]');await tapS('.fam6 [data-k="爸爸"]');await tapS('.fam6 [data-k="妹妹"]');await tapS('#mn');
   await p.waitForSelector('[data-p]');await shot('12-listen');await fits('12 слушай');for(const b of await p.$$('[data-p]')){await tap(b);await sleep(500);}await en();await tapS('#mn');
   await p.waitForSelector('.stl');await shot('12-read');await tapS('#mn');
   await p.waitForSelector('#rb #mic');await shot('12-rec');await fits('12 запись');await tap(await p.$('.stl .sl'));await tapS('#mic');await sleep(2500);await tapS('#mic');await p.waitForSelector('#snd');await tapS('#snd');
   await done(12);await tapS('#nx');await sleep(400);await shot('99-itogi');
   if(!await p.$('.allok'))log.bad.push('в итогах не «все сделаны»');
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=12;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='pv3'))log.bad.push('сохраняется не в pv3');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: синтез ${log.ok.size} (${[...log.ok].join(' ')}), записей учителя ${log.voice.size}, сохранений ${log.saves.length}, загрузок ${log.ups.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
