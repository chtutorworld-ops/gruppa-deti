// «Проверяющий» для ДЗ 14: ученик 12 лет проходит все 10 заданий и 3 по желанию, нарочно ошибается, на телефоне — касаниями.
// Звук сверяется со списками: записи учителя — tests/voice12.json, синтезатор — tools/audio-list.txt.
// node dz13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/dz-14/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t14dz';fs.mkdirSync(OUT,{recursive:true});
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
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==13)log.bad.push('в списке '+tiles+' заданий, а не 13');
   const typePy=async(txt,tones)=>{await typeLetters(txt);const rows=await p.$$('.ptk');for(let s=0;s<tones.length;s++)await tap(await rows[s].$(`.pt[data-t="${tones[s]}"]`));};
   // ---- 1. n или ng
   await tapS('.tile[data-n="1"]');await p.waitForSelector('.srule');await shot('1-rule');await fits('1 правило');await tapS('#mn');
   for(let k=0;k<8;k++){await p.waitForSelector('.ng1 .key');await sleep(500);const id=log.lastVoice;if(!/^[a-z]+[1-4]$/.test(id||''))throw new Error('1: не услышал запись');
    const base=id.replace(/[1-4]$/,''),g=/ng$/.test(base);const fin=['ing','ang','eng','ong','in','an','en'].find(f=>base.endsWith(f));
    if(k===0){await fits('1.1');await shot('1-q');await tapS(`.ng1 [data-v="${g?'n':'ng'}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('1: ошибка без подсказки');}
    const y0=await ys();await tapS(`.ng1 [data-v="${g?'ng':'n'}"]`);await p.waitForSelector('.ng2 .key');await sleep(200);if(k===0){await shot('1-step2');await fits('1 шаг 2');}
    if(k===1){const w=(g?['ing','ang','eng']:['in','an','en']).find(f=>f!==fin);await tapS(`.ng2 [data-f="${w}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('1: шаг 2 ошибка без подсказки');}
    await tapS(`.ng2 [data-f="${fin}"]`);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('1: '+id+' не принят');if(await ys()<y0-5)log.jump.push('1: прыжок');log.lastVoice=null;await tapS('#mn');}
   await done(1);await next();
   // ---- 2. Подпиши пиньинь
   for(let k=0;k<20;k++){await sleep(300);if(await p.$('.fin-box'))break;await p.waitForSelector('.sgw.cur .zh');
    const z=await p.$eval('.sgw.cur .zh',e=>e.textContent);const w=await p.evaluate(z=>{const w=SG_TEXT.find(x=>Array.isArray(x)&&x[0]===z);return sgSyl(w);},z);
    const txt=w.map(s=>s.b).join(''),tn=w.map(s=>s.t);
    if(k===0){await shot('2-q');await fits('2');}
    if(k===1||k===3){await typePy(txt,tn.map(t=>t===4?1:4));await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('2: ошибка без подсказки');
     if(k===3){await tapS('#mn');await sleep(200);if(!/Запомни/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('2: после 2 ошибок не показан ответ');await shot('2-show');const y0=await ys();await tapS('#mn');if(await ys()<y0-5)log.jump.push('2: прыжок');continue;}
     for(let i=0;i<txt.length;i++)await tapS('.pk[data-k="⌫"]');}
    await typePy(txt,tn);const y0=await ys();await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('2: '+z+' не принят: '+await p.$eval('#fb',e=>e.textContent));
    if(await ys()<y0-5)log.jump.push('2: прыжок');await tapS('#mn');}
   await done(2);await next();
   // ---- 3. Ракеты
   await p.waitForSelector('.rkrule');await shot('3-rule');await fits('3 правило');await tapS('#mn');
   const RKT=await p.evaluate(()=>Object.fromEntries(RK.map(x=>[x[0],x[2]])));
   for(let r=0;r<4;r++){await p.waitForSelector('#rkf');await sleep(1500);if(r===0){await shot('3-game');await fits('3 игра');
     const fs=await p.evaluate(()=>{const a=document.querySelector('#rka').getBoundingClientRect();return [a.height,getComputedStyle(document.querySelector('#rka')).backgroundImage.slice(0,30)];});if(fs[0]<360)log.bad.push('3: поле ракет маленькое '+fs[0]);if(!/gradient/.test(fs[1]))log.bad.push('3: нет космического фона');}
    const tone=+(await p.$eval('.rkq b',e=>e.textContent.match(/(\d) тона/)[1]));let wrongDone=r>0;
    for(let t=0;t<600;t++){if(await p.$('.fin-box'))break;
     const tg=await p.evaluate(([T,tone,wr])=>{const FF=document.querySelector('#rkf');if(!FF)return null;const F=FF.getBoundingClientRect();for(const el of document.querySelectorAll('#rkf .rk:not(.boom):not(.gone)')){const c=el.querySelector('.zh').textContent;const b=el.getBoundingClientRect();
       if(b.top>F.top+10&&b.bottom<F.bottom-10&&((T[c]===tone)!==wr))return [b.left+b.width/2,b.top+b.height/2];}return null;},[RKT,tone,!wrongDone]);
     if(tg){if(mobile)await p.touchscreen.tap(tg[0],tg[1]);else await p.mouse.click(tg[0],tg[1]);await sleep(60);
      if(!wrongDone){wrongDone=true;await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('3: неверная ракета без подсказки');await shot('3-hint');}}
     else await sleep(80);}
    await p.waitForSelector('.fin-box',{timeout:5000});await sleep(200);await shot('3-round');await tapS('#mn');}
   await done(3);await next();
   // ---- 4. Новые слова
   for(let i=0;i<5;i++){await p.waitForSelector('.ln');await sleep(400);await shot('4-'+i+'-razbor');await fits('4.'+(i+1)+' разбор');
    const c=await p.evaluate(()=>LN[S.l4n.i].c);const w4=c==='谁'?'谁':c+c;log.ok.delete(w4);await tapS('.ln .lsn');await sleep(300);if(!log.ok.has(w4))log.bad.push('4: кнопка «прослушать» не дала звук '+w4);await tapS('#ex');await sleep(200);await tapS('#mn');
    await p.waitForSelector('#hw');await sleep(300);await shot('4-'+i+'-look');await fits('4 смотри');await tapS('#mn');
    await p.waitForSelector('#hw');await sleep(400);if(i===0){await wrongStroke();if(!await p.$('#fb.hint'))log.bad.push('4: неверная черта без подсказки');}
    await draw(c);await en('#mn');const y0=await ys();await tapS('#mn');
    await p.waitForSelector('#hw');await sleep(400);if(i===1){await tapS('#dk');await sleep(5000);}else await draw(c);await en('#mn');{const y1=await ys();if(y1<y0-60)log.jump.push('4: прыжок на '+(y0-y1)+'px');}await tapS('#mn');}
   await done(4);await next();
   // ---- 5. Котёл ключей
   await p.waitForSelector('.kstage');await sleep(800);await shot('5-start');await fits('5 котёл');
   if(mobile){await tapS('.kbig');await sleep(600);const fs=await p.evaluate(()=>{const k=document.querySelector('.kst');const r=k.getBoundingClientRect();return [r.width,r.height,innerWidth,innerHeight];});if(fs[0]<fs[2]-2||fs[1]<fs[3]-2)log.bad.push('5: игра не на весь экран '+fs.join('×'));await shot('5-full');}
   {const b=await p.$('.kstage button:has-text("Начать")');if(b)await b.click();else log.bad.push('5: нет кнопки «Начать» в котле');}await sleep(1500);
   const plan={0:['讠'],1:['女'],2:['女'],3:['口','女'],4:['父']};const usedK={};let wrongK=false;
   for(let k=0;k<120;k++){if(await p.$('.fin-box h2'))break;
    const bt=await p.$('.kstage .al-res.show .al-go, .kstage .al-over:not(.hide) .al-next');if(bt){await bt.click().catch(()=>{});await sleep(1300);continue;}
    const st=await p.evaluate(()=>document.querySelector('.kstage')._dbg.state()).catch(()=>null);if(!st){await sleep(500);continue;}if(st.busy){await sleep(400);continue;}
    if(!wrongK){wrongK=true;await p.evaluate(()=>document.querySelector('.kstage')._dbg.brew('父'));await sleep(1500);await shot('5-miss');continue;}
    const ks=plan[st.si]||[];const n=usedK[st.si]||0;if(n<ks.length){usedK[st.si]=n+1;await p.evaluate(k=>document.querySelector('.kstage')._dbg.brew(k),ks[n]);await shot('5-brew'+st.si+n);}await sleep(1200);}
   await done(5);if(await p.$('.kst'))log.bad.push('5: игра не закрылась после конца');await next();
   // ---- 6. Комплект карточек
   await p.waitForSelector('.kt14k');await shot('6-start');await fits('6');
   await tapS('.kt14k[data-k="h"][data-i="0"]');await tapS('.kt14k[data-k="r"][data-i="1"]');await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('6: ошибка без подсказки');await sleep(800);
   for(let i=0;i<7;i++){for(const k of ['h','p','r']){const y0=await ys();await tapS(`.kt14k[data-k="${k}"][data-i="${i}"]`);if(await ys()<y0-5)log.jump.push('6: прыжок');}await sleep(150);}
   await done(6);await next();
   // ---- 7. Альбом 小美
   const FP=await p.evaluate(()=>Object.fromEntries(Object.entries(FAMP).map(([k,v])=>[v,k])));
   for(let k=0;k<9;k++){await sleep(300);if(await p.$('.fin-box'))break;
    if(await p.$('.alpol img')){const src=await p.$eval('.alpol img',e=>e.getAttribute('src'));const w=FP[src];if(k===0){await shot('7-1');await fits('7.1');await tapS(`#kk .alb:not([data-v="${w}"])`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('7: ошибка без подсказки');}
     await tapS(`#kk .alb[data-v="${w}"]`);}
    else{const t=await p.$eval('.alf .zh',e=>e.textContent);const w=t.replace(/^.是我|。$/g,'');if(k===6){await shot('7-2');await fits('7.2');}await tapS(`#kk .alp[data-v="${w}"]`);}
    await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('7: верный ответ не принят');await en();await tapS('#mn');}
   await done(7);await next();
   // ---- 8. Собери предложение
   const SQx=await p.evaluate(()=>SQ);
   for(let k=0;k<SQx.length;k++){await p.waitForSelector('#sqb .sqt');await sleep(200);const ru=(await p.$eval('.sqq',e=>e.textContent)).replace(/[«»]/g,'');const it=SQx.find(x=>x[0]===ru);
    if(k===0){await shot('8-q');await fits('8');}
    const put=async t=>{const els=await p.$$('#sqb .sqt[data-i]');for(const e of els){if((await e.$eval('.zh',x=>x.textContent))===t){await tap(e);return;}}throw new Error('8: нет плитки '+t);};
    if(k===0){for(const t of it[1].slice(0,-1).concat(it[2]))await put(t);await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('8: ошибка без подсказки');await shot('8-hint');
     while(await p.$('#sql .sqt'))await tapS('#sql .sqt');}
    for(const t of it[1])await put(t);await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('8: не принято '+ru);await tapS('#mn');}
   await done(8);await next();
   // ---- 9. Мой семейный альбом
   await p.waitForSelector('.afk');await shot('9-1');await fits('9.1');
   for(const k of ['mama','baba','jiejie','didi'])await tapS(`.afk[data-k="${k}"]`);await tapS('.afk[data-k="didi"]');await tapS('.afk[data-k="meimei"]');await tapS('.afk[data-k="mao"]');await tapS('#mn');
   await p.waitForSelector('.anm');await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('9: без имён пропустило дальше');
   const NAMES={baba:'Сергей',mama:'Анна',jiejie:'Мария',meimei:'Алиса',mao:'Мурка'};for(const [k,v] of Object.entries(NAMES)){await p.fill(`.anm .inp[data-k="${k}"]`,v);}
   await sleep(300);const hz=await p.$$eval('.anm em .zh',e=>e.map(x=>x.textContent));if(hz.length!==5||hz.some(x=>!x))log.bad.push('9: имена не превратились: '+hz.join(','));await shot('9-2');await fits('9.2');await tapS('#mn');
   await p.waitForSelector('.aphs');await (await p.$('.aphs input[data-k="mama"]')).setInputFiles(__dirname+'/foto.jpg');await p.waitForSelector('.apf img',{timeout:8000});
   await (await p.$('.aphs input[data-k="baba"]')).setInputFiles(__dirname+'/foto.jpg');await sleep(1200);await shot('9-3');await fits('9.3');
   if(await p.$$eval('.apf img',e=>e.length)!==2)log.bad.push('9: не 2 фото');await tapS('#mn');
   await p.waitForSelector('.acvs');await tapS('.acvb[data-v="wall"]');await tapS('.abgb[data-b="kosm"]');await tapS('.acb[data-c="green"]');
   await (await p.$('.acvp input')).setInputFiles(__dirname+'/foto.jpg');await p.waitForSelector('.acvp.on img',{timeout:8000});await sleep(300);await shot('9-4');await fits('9.4');
   const bgOk=await p.$eval('#apv .alb2',e=>/u-kosm\.webp/.test(e.getAttribute('style')));if(!bgOk)log.bad.push('9: фон не применился');
   await tapS('#mn');
   await p.waitForSelector('.afcs');await tapS('.afb[data-f="arch"]');await tapS('.afcb[data-fc="red"]');for(const s of ['heart','moon','note','bow'])await tapS(`.asb[data-s="${s}"]`);await tapS('.asb[data-s="crown"]');
   await sleep(200);if(!/до 6/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('9: 7-й стикер без подсказки');await shot('9-5');await fits('9.5');await tapS('#mn');
   await p.waitForSelector('.bk');await sleep(300);await shot('9-6');const y0=await ys();
   const pages=await p.$$eval('.bk .bpc',e=>e.length);if(pages!==5)log.bad.push('9: в книжечке '+pages+' страниц, а не 5');
   const nl=await p.$$eval('.bk .blf',e=>e.length);for(let i=0;i<nl;i++){await tapS('.bkb[data-d="1"]');await sleep(900);}
   if(await p.$eval('.bkb[data-d="1"]',e=>!e.disabled))log.bad.push('9: книжечка не дошла до конца');await shot('9-6-end');
   if(Math.abs((await ys())-y0)>60)log.bad.push('9: страница прыгнула при листании');
   const broken=await p.evaluate(async()=>{const u=[...document.querySelectorAll('.bk [style*="u-"]')].map(e=>(e.getAttribute('style').match(/u-[a-z0-9]+(-m)?\.webp/)||[])[0]).filter(Boolean);
    const r=[];for(const f of new Set(u)){const x=await fetch('img/'+f);if(!x.ok)r.push(f);}return r;});if(broken.length)log.bad.push('9: нет картинок '+broken.join(','));
   await tapS('#mn');await done(9);
   const ph=log.ups.filter(u=>/^ph_/.test(u));if(ph.length!==3||ph.some(u=>!/image\/jpeg/.test(u)))log.bad.push('9: фото отправлены не так: '+ph.join(' | '));
   const s9=log.saves.find(s=>s.part==='t9');if(!s9||!s9.data||!s9.data.names||!s9.data.names.mama||s9.data.photos.length!==3||!s9.data.pets.includes('mao'))log.bad.push('9: в результате нет имён/фото/питомца');else if(JSON.stringify(s9).length>60000)log.bad.push('9: результат больше 60 КБ');
   await next();
   // ---- 10. Запись рассказа
   await p.waitForSelector('.mono');await shot('10-start');await fits('10');const ln=await p.$$eval('.mnl',e=>e.length);if(ln!==6)log.bad.push('10: строк '+ln+' а не 6');
   const txt=await p.$eval('.mono',e=>e.textContent);if(!/她叫安娜|妈妈，她叫/.test(txt))log.bad.push('10: в рассказе нет имени мамы: '+txt.slice(0,120));
   await tapS('#mic');await sleep(2600);await tapS('#mic');await p.waitForSelector('#snd');await shot('10-rec');await tapS('#snd');await done(10);
   if(!log.ups.some(u=>/^mono /.test(u)))log.bad.push('10: запись не отправлена');
   await next();await shot('itogi-main');
   {const t=await p.textContent('body');if(!/Все 10 заданий сделаны/.test(t))log.bad.push('итоги: не все 10 отмечены');}
   // ---- 11. Мемори (по желанию)
   await tapS('.go[data-n="11"]');await p.waitForSelector('#mg');await sleep(300);await shot('11-start');await fits('11 мемори');
   const MEMx=await p.evaluate(()=>MEM);const by={};MEMx.forEach(([a,ru],i)=>{by[a]=i;by[ru]=i;});
   const cards=await p.$$eval('.mc .mcf',e=>e.map(x=>x.textContent));const b0=cards.findIndex((t,j)=>j>0&&by[t]!==by[cards[0]]);
   await tapS(`.mc[data-j="0"]`);await tapS(`.mc[data-j="${b0}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('11: не та пара без подсказки');await sleep(1100);
   {const used=new Set();for(let j=0;j<cards.length;j++){if(used.has(j))continue;const k=cards.findIndex((t,q)=>q!==j&&!used.has(q)&&by[t]===by[cards[j]]);used.add(j);used.add(k);
    const y0=await ys();await tapS(`.mc[data-j="${j}"]`);await tapS(`.mc[data-j="${k}"]`);await sleep(320);if(await ys()<y0-5)log.jump.push('11: прыжок');}}
   await done(11);await next();
   if(!await p.$('.list'))log.bad.push('после доп. задания 11 не вернулись к списку');
   // ---- 12. Лесенка (по желанию)
   await tapS('.tile[data-n="12"]');await p.waitForSelector('.lad3');await shot('12-start');await fits('12');await tapS('#mn');
   const LWx=await p.evaluate(()=>LW);const W=Object.fromEntries(LWx.map(w=>[w.c,w]));let q2=0,miss2=0;const seen=new Set();
   while(q2<80){await sleep(250);if(await p.$('.fin-box'))break;
    const c=await p.evaluate(()=>window.__lw);const w=W[c];const ph=+(await p.$eval('.lq small',e=>e.textContent.match(/Ступенька (\d)/)[1]));q2++;
    const bad=!seen.has('x'+ph)&&miss2<3;if(!seen.has('s'+ph)){seen.add('s'+ph);await shot('12-ph'+ph);await fits('12 ступенька '+ph);}
    if([1,4,5,7].includes(ph)){const keys=await p.$$('.keys .key');let pick=null,wrong=null;for(const k of keys){const t=(await k.textContent()).trim();const right=[1,5].includes(ph)?t===w.ru:t===c;if(right)pick=k;else wrong=wrong||k;}await tap(bad?wrong:pick);}
    else if(ph===2||ph===6){await p.fill('#an',bad?'кошка':w.acc[0].replace('старш','старший').replace('младш','младший').replace('сестр','сестра'));await tapS('#mn');}
    else if(ph===3){await typePy(bad?'xx':w.syl.join(''),w.tn);await tapS('#mn');}
    else if(ph===8){for(let i=0;i<c.length;i++){await p.waitForSelector('#hw');await sleep(300);await draw(c[i]);await sleep(900);}}
    if(bad){seen.add('x'+ph);miss2++;}
    await en('#mn',25000);const okNow=await p.$('#fb.ok');if(bad&&okNow)log.bad.push('12: ошибка засчитана ('+ph+')');if(!bad&&!okNow)log.bad.push('12: верный не засчитан ('+ph+', '+c+'): '+await p.$eval('#fb',e=>e.textContent));
    await tapS('#mn');}
   if(q2>=80)throw new Error('12: лесенка не закончилась');
   await done(12);await next();
   // ---- 13. Маджонг (по желанию)
   await tapS('.tile[data-n="13"]');await p.waitForSelector('.mjdemo');await fits('13 правила');await shot('13-rule');await tapS('#mn');
   const fr=async()=>(await p.evaluate(()=>__mj())).filter(x=>x.free);const tile=async i=>(await p.$$('#mjb .mt'))[i];
   for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('13 раунд '+(r+1));await shot('13-board-'+r);
    if(r===0){const f=await fr();const a=f[0],bb=f.find(x=>x.r!==a.r);if(bb){await tap(await tile(a.id));await tap(await tile(bb.id));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('13: неверная пара без объяснения');await tap(await tile(bb.id));await sleep(100);}}
    for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
     for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
     if(!pr){await tapS('#bm');await sleep(300);continue;}await tap(await tile(pr[0].id));await tap(await tile(pr[1].id));await sleep(350);}
    if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await tapS('#mn');}}
   await done(13);await next();await shot('end-list');
   const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==13)log.bad.push('список: готово '+dn+' из 13');
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=13;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='dz14'))log.bad.push('сохраняется не в dz14');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: синтез ${log.ok.size} (${[...log.ok].join(' ')}), записей учителя ${log.voice.size}, сохранений ${log.saves.length}, загрузок ${log.ups.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
