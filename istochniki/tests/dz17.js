// «Проверяющий» для ДЗ 17: все 11 заданий + мемори по желанию, нарочно с ошибками.
// Ученик 12 лет: нарочно ошибается (не та черта, «не помню — покажи», не та пара), на телефоне — касаниями.
// node u13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/dz-17/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/d17';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[['phone',390,844,true],['small',360,640,true],['desk',1440,900,false],['desk2',1280,800,false]].filter(v=>!ONLY||v[0]===ONLY);
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const unf=f=>{const g=f.startsWith('girl/');f=f.replace('girl/','').replace('.mp3','');return (g?'👧':'')+f.split('-').map(h=>String.fromCodePoint(parseInt(h,16))).join('');};
const GIRLS=new Set(fs.readFileSync(SAIT+'/tools/audio-girl.txt','utf8').split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('#')).map(x=>'girl/'+fname(x.replace(/[^\u3400-\u9fff]/g,''))));
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const WAV=fs.readFileSync(__dirname+'/tone.wav');
const SR_MOCK=`window.__SAY=[['我叫'],['我叫安娜'],['你妈妈叫什么'],['你马马叫什么名字'],['我妈妈叫'],['我妈妈叫丽娜'],[],['你八八叫什么名字','你爸爸叫什么名字'],['我拔拔叫伊万'],['是他是你马马'],['不是他是你爸爸']];
window.webkitSpeechRecognition=class{start(){setTimeout(()=>{const a=window.__SAY.shift()||[];if(!a.length){this.onerror&&this.onerror({error:'no-speech'});this.onend&&this.onend();return;}
const r=a.map(t=>({transcript:t,confidence:.9}));r.isFinal=true;this.onresult&&this.onresult({results:[r],resultIndex:0});this.onend&&this.onend();},150);}stop(){}abort(){}};window.SpeechRecognition=undefined;`;
async function main(){const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let allBad=0;
 for(const [v,w,h,mobile] of VIEWS){
  const log={bad:[],err:[],ok:new Set(),saves:[],jump:[]};
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await ctx.route(/\/audio\//,r=>{let f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);const dic=f.startsWith('dict/');if(dic)f=f.slice(5);
   if(LIST.has(f)||GIRLS.has(f)){log.ok.add((dic?'д:':'')+unf(f));if(dic)log.last=unf(f);if(f.startsWith('girl/'))log.girl=unf(f).slice(2);return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
   log.bad.push('звука нет в списке: '+unf(f));return r.fulfill({status:404,body:''});});
  await ctx.route(/workers\.dev\/api/,r=>{const u=r.request().url();if(/\/save/.test(u)){try{log.saves.push(JSON.parse(r.request().postData()));}catch(e){}}
   return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await ctx.addInitScript(AUDIO_SPY);
  await ctx.addInitScript(SR_MOCK);
  const p=await ctx.newPage();p.on('pageerror',e=>log.err.push('pageerror: '+e.message));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::|NotSupportedError|NotAllowedError|play\(\)/.test(m.text()))log.err.push('console: '+m.text());});
  const cdp=mobile?await ctx.newCDPSession(p):null;
  const shot=async n=>{try{await p.screenshot({path:`${OUT}/${v}-${n}.png`});}catch(e){log.bad.push('страница закрылась на снимке '+n);}};
  const tap=async(el)=>{await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();if(!bb)throw new Error('нет коробки');if(mobile)await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);else await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);};
  const tapS=async sel=>{const el=await p.$(sel);if(!el)throw new Error('нет '+sel);await tap(el);};
  const en=async(sel='#mn',ms=20000)=>p.waitForFunction(s=>{const e=document.querySelector(s);return e&&!e.disabled;},sel,{timeout:ms});
  const fits=async tag=>{const o=await p.evaluate(()=>{const m=document.querySelector('#mn')||document.querySelector('#mic');const mb=m?m.getBoundingClientRect():null;const hw=document.querySelector('#hw,#mg');const hb=hw?hw.getBoundingClientRect():null;
    return {hx:document.documentElement.scrollWidth-innerWidth,mb:mb?mb.bottom-innerHeight:null,hb:hb?hb.bottom-innerHeight:null};});
   if(o.hx>2)log.bad.push(tag+': горизонтальная прокрутка '+o.hx+'px');
   if(o.mb!=null&&o.mb>2&&v!=='small')log.bad.push(tag+': главная кнопка ниже экрана на '+Math.round(o.mb)+'px');
   if(o.hb!=null&&o.hb>2&&v!=='small')log.bad.push(tag+': поле ниже экрана на '+Math.round(o.hb)+'px');};
  const ys=async()=>p.evaluate(()=>scrollY);
  const strokeLine=async pts=>{if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pts[0][0],y:pts[0][1]}]});
    for(const q of pts.slice(1)){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:q[0],y:q[1]}]});await sleep(12);}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else{await p.mouse.move(...pts[0]);await p.mouse.down();for(const q of pts.slice(1))await p.mouse.move(...q,{steps:3});await p.mouse.up();}await sleep(130);};
  const draw=async ch=>{const info=await p.evaluate(ch=>{const el=document.querySelector('#hw');const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,med:HZDATA[ch].medians};},ch);
   const sz=info.w,pad=sz*.08,sc=(sz-2*pad)/1024;
   for(const m of info.med){const pts=[];for(let i=0;i<m.length;i++){const a=m[i],bq=m[i+1];pts.push([info.x+pad+a[0]*sc,info.y+pad+(900-a[1])*sc]);if(bq)for(let t=1;t<4;t++)pts.push([info.x+pad+(a[0]+(bq[0]-a[0])*t/4)*sc,info.y+pad+(900-(a[1]+(bq[1]-a[1])*t/4))*sc]);}await strokeLine(pts);}};
  const wrongStroke=async()=>{const r=await p.evaluate(()=>{const b=document.querySelector('#hw').getBoundingClientRect();return [b.left,b.top,b.width];});
   await strokeLine([[r[0]+r[2]*.92,r[1]+r[2]*.08],[r[0]+r[2]*.6,r[1]+r[2]*.4],[r[0]+r[2]*.3,r[1]+r[2]*.7],[r[0]+r[2]*.08,r[1]+r[2]*.92]]);await sleep(200);};
  const done=async n=>{await p.waitForFunction(n=>{const h=document.querySelector('.fin-box h2');return h&&h.textContent.includes('Задание '+n+' сделано');},n,{timeout:30000});await shot(n+'-fin');};
  const next=async()=>{await tapS('#nx');await sleep(500);};
  const typeLetters=async txt=>{for(const ch of txt){const k=await p.$(`.pk[data-k="${ch}"]`);if(!k)throw new Error('нет клавиши '+ch);await tap(k);}};
  const typePy=async(txt,tone)=>{await typeLetters(txt);if(Array.isArray(tone)){const rows=await p.$$('.ptk');for(let q=0;q<tone.length;q++)await tap(await rows[q].$(`.pt[data-t="${tone[q]}"]`));}else await tapS(`.ptk .pt[data-t="${tone}"]`);};
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');await fits('список');
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==16)log.bad.push('в списке '+tiles+' плиток, ждали 11 + 5');
   // ---- 1. Диктант: слог и тон
   await tapS('.tile[data-n="1"]');await sleep(400);await shot('1-start');await fits('1 начало');
   if(await p.$('#mn:not([disabled])')&&!await p.$('#pp .pk')){await tapS('#mn');await sleep(400);}
   const DKN=await p.evaluate(()=>DK.length);
   for(let q=0;q<DKN;q++){await p.waitForSelector('#pp .pk');await sleep(450);if(q===0){await shot('1-q');await fits('1 вопрос');}
    const y0=await ys();const c=log.last;const py=await p.evaluate(c=>(DK.find(x=>x[1]===c)||[''])[0],c);if(!py){log.bad.push('1: не звучал слог диктанта ('+c+')');}
    const pl=py.normalize('NFD').replace(/[\u0300-\u036f]/g,'');const tn={'\u0304':1,'\u0301':2,'\u030c':3,'\u0300':4}[(py.normalize('NFD').match(/[\u0304\u0301\u030c\u0300]/)||[])[0]];
    if(q===0){await typePy('ba',1);await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('1: ошибка без подсказки');
     if(await p.$eval('#pyv',e=>e.textContent))log.bad.push('1: после ошибки поле не очистилось');await shot('1-hint');
     await typePy('ba',1);await tapS('#mn');await sleep(250);if(!/Запомни/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('1: после 2 ошибок не показан ответ');await shot('1-show');}
    else if(q===1){await typePy(pl,tn%4+1);await tapS('#mn');await sleep(200);if(!/Тон/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('1: подсказка не про тон');
     await typePy(pl,tn);await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('1: верный слог не принят '+py);}
    else{await typePy(pl,tn);await tapS('#mn');await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('1: верный слог не принят '+py+': '+await p.$eval('#fb',e=>e.textContent));}
    if(await ys()<y0-5)log.jump.push('1: прыжок');await en();await tapS('#mn');await sleep(250);}
   await done(1);await next();
   // ---- 2. Тон за 3 секунды: 1 ошибка, 1 «не успел», остальные верно; вернувшиеся карточки тоже
   await p.waitForSelector('#mn');await shot('2-rule');await fits('2 правило');await tapS('#mn');
   {const RKx=await p.evaluate(()=>RK);const T=Object.fromEntries(RKx.map(x=>[x[0],x[2]]));let q=0,last='';
    while(q<40){await sleep(150);if(await p.$('.fin-box'))break;
     const st=await p.evaluate(()=>{const b=document.querySelector('.t3k .key');return {z:(document.querySelector('#tz')||{}).textContent,on:b&&!b.disabled,cnt:(document.querySelector('.cnt,.step')||{}).textContent};});
     if(!st.on){continue;}const key=st.z+'|'+q;if(key===last){continue;}
     if(q===0){await shot('2-card');await fits('2 карточка');}
     const y0=await ys();
     if(q===1){await sleep(3400);if(!/Не успел/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('2: «не успел» не показан');}
     else{const t=q===0?T[st.z]%4+1:T[st.z];await tapS(`.t3k .key[data-t="${t}"]`);await sleep(150);
      if(q===0&&!await p.$('#fb.hint'))log.bad.push('2: ошибка без подсказки');if(q!==0&&!await p.$('#fb.ok'))log.bad.push('2: верный тон не принят '+st.z);}
     if(await ys()<y0-5)log.jump.push('2: прыжок');
     await p.waitForFunction(()=>{const b=document.querySelector('.t3k .key');return !b||!b.disabled;},null,{timeout:5000}).catch(()=>{});q++;}
    if(q>=40)log.bad.push('2: не закончилось');}
   await done(2);await next();
   // ---- 3. Мелодия фразы
   await p.waitForSelector('#mn');await shot('3-rule');await fits('3 правило');if(!await p.$('.mlhi'))log.bad.push('3: в правиле нет выделенного «как говорим»');await tapS('#mn');
   for(let r=0;r<6;r++){await p.waitForSelector('#mo .mlb');await sleep(200);if(r===0){await shot('3-q');await fits('3 вопрос');}
    const y0=await ys();
    const idx=await p.evaluate(()=>{const want=[...document.querySelectorAll('.mlmel .mlc')].map(c=>+c.className.match(/t(\d)/)[1]).join();
     const bs=[...document.querySelectorAll('#mo .mlb')];return bs.map(b=>mlTones(b.textContent.trim()).join()===want);});
    if(idx.filter(Boolean).length!==1)log.bad.push('3: подходящих фраз '+idx.filter(Boolean).length);
    if(r<2){const w=idx.findIndex(x=>!x);await tapS(`#mo .mlb[data-i="${w}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('3: ошибка без подсказки');if(r===0)await shot('3-hint');}
    await tapS(`#mo .mlb[data-i="${idx.findIndex(x=>x)}"]`);await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('3: верная не принята');if(r===0)await shot('3-ok');
    if(await ys()<y0-5)log.jump.push('3: прыжок');await fits('3 ответ');await en();await tapS('#mn');}
   await done(3);await next();
   // ---- 4. Тоны в диалоге: одна ошибка нарочно
   for(let part=0;part<2;part++){await p.waitForSelector('.tdlg .tsy');await sleep(250);await shot('4-part'+part);await fits('4 часть '+(part+1));
    const ids=await p.$$eval('button.tsy',e=>e.map(b=>+b.dataset.i));const T=await p.evaluate(()=>TSYL.map(x=>x.t));
    const y0=await ys();
    for(let j=0;j<ids.length;j++){const t=(part===0&&j===0)?(T[ids[j]]+1)%5:T[ids[j]];await tapS(`.tpad .tkey[data-t="${t}"]`);}
    if(await ys()<y0-5)log.jump.push('4: прыжок');await en();await tapS('#mn');await sleep(300);}
   {await p.waitForSelector('.tres');const t=await p.$eval('.tres',e=>e.textContent);const TQ=await p.evaluate(()=>TQ);if(!t.includes('Верно '+(TQ-1)+' из '+TQ))log.bad.push('4: итог проверки «'+t+'»');
    if(!await p.$('.twl'))log.bad.push('4: нет «Запомни, как правильно»');await shot('4-check');await tapS('#mn');}
   await done(4);await next();
   // ---- 5. Пропись 有 没 和 подряд
   for(const [i,ch] of [[0,'有'],[1,'没'],[2,'和']]){
    await p.waitForSelector('.pr16');await sleep(300);await shot('5-keys'+i);await fits('5 ключи '+ch);
    if(await p.$('#hw'))log.bad.push('5: поле письма раньше ключей');
    {const t=await p.$eval('.pr16',e=>e.textContent);if(i===0&&/рука/.test(t))log.bad.push('5: в 有 упоминается рука');}
    for(const b of await p.$$('.pr16 .lsn'))await tap(b);
    await tapS('#mn');await sleep(500);
    for(let s=0;s<4;s++){await p.waitForSelector('#hw');await sleep(400);if(i===0||s===3)await shot('5-'+i+'-s'+s);await fits('5 '+ch+' шаг '+(s+1));
     await p.evaluate(()=>document.querySelector('#hw').scrollIntoView({block:'center'}));await sleep(250);const y0=await ys();
     if(s===0){await en();await tapS('#mn');await sleep(300);continue;}
     if(s===3&&i===1){await tapS('#dk');await en('#mn',30000);}
     else{if(s===3&&i===0){await wrongStroke();if(!await p.$('#fb.hint'))log.bad.push('5: неверная черта без подсказки');}
      await draw(ch);await en('#mn',30000);}
     if(await ys()<y0-5)log.jump.push('5: прыжок');await tapS('#mn');await sleep(300);}}
   await done(5);{const t=await p.$eval('.fin-box',e=>e.textContent);if(!/没/.test(t)||!/листочке/.test(t))log.bad.push('5: в итоге нет 没 «на листочке»');}await next();
   // ---- 6. Котёл ключей
   await p.waitForSelector('.kstage');await sleep(800);await shot('6-start');await fits('6 котёл');
   if(mobile){await tapS('.kbig');await sleep(600);const fs=await p.evaluate(()=>{const k=document.querySelector('.kst');const r=k.getBoundingClientRect();return [r.width,r.height,innerWidth,innerHeight];});if(fs[0]<fs[2]-2||fs[1]<fs[3]-2)log.bad.push('6: игра не на весь экран '+fs.join('×'));await shot('6-full');}
   {const b=await p.$('.kstage button:has-text("Начать")');if(b)await b.click();else log.bad.push('6: нет кнопки «Начать» в котле');}await sleep(1500);
   {const plan={0:['女','口'],1:['亻','女'],2:['氵'],3:['口'],4:['女'],5:['女']};const usedK={};let wrongK=false;
    for(let k=0;k<160;k++){if(await p.$('.fin-box h2'))break;
     const bt=await p.$('.kstage .al-res.show .al-go, .kstage .al-over:not(.hide) .al-next');if(bt){await bt.click().catch(()=>{});await sleep(1300);continue;}
     const st=await p.evaluate(()=>document.querySelector('.kstage')._dbg.state()).catch(()=>null);if(!st){await sleep(500);continue;}if(st.busy){await sleep(400);continue;}
     if(!wrongK){wrongK=true;await p.evaluate(()=>document.querySelector('.kstage')._dbg.brew('氵'));await sleep(1500);await shot('6-miss');continue;}
     const ks=plan[st.si]||[];const n=usedK[st.si]||0;if(n<ks.length){usedK[st.si]=n+1;await p.evaluate(k=>document.querySelector('.kstage')._dbg.brew(k),ks[n]);if(n===0)await shot('6-brew'+st.si);}await sleep(1200);}}
   await done(6);if(await p.$('.kst'))log.bad.push('6: игра не закрылась после конца');await next();
   // ---- 7. Тетрадь 小美
   const tapPart=async s=>{const pt=await p.evaluate(s=>{const g=document.querySelector(`.ttg.big .ttpart[data-s="${s}"]`);g.scrollIntoView({block:'center'});const r=g.getBoundingClientRect();let best=null;
     for(let a=1;a<12;a++)for(let b=1;b<12;b++){const x=r.left+r.width*a/12,y=r.top+r.height*b/12;const e=document.elementFromPoint(x,y);if(e&&e.closest('.ttpart')===g){if(e.tagName==='path')return [x,y];best=best||[x,y];}}return best;},s);
    if(!pt)throw new Error('7: не попасть в часть '+s);if(mobile)await p.touchscreen.tap(pt[0],pt[1]);else await p.mouse.click(pt[0],pt[1]);await sleep(250);};
   {const TTPx=await p.evaluate(()=>TTP.map(x=>[[...x[0]],x[1]]));const TTEx=await p.evaluate(()=>TTE);
    for(let pg=0;pg<TTPx.length;pg++){const [chars,errs]=TTPx[pg];await p.waitForSelector('.ttpage .ttc');await sleep(250);await shot('7-page'+pg);await fits('7 страница '+(pg+1));
     if(pg===0){const ok=chars.findIndex((c,i)=>/[\u3400-\u9fff]/.test(c)&&!errs.includes(i));await tapS(`.ttc[data-i="${ok}"]`);await sleep(200);
      if(!/правильно/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('7: верный знак — нет подсказки');}
     for(let e=0;e<errs.length;e++){const i=errs[e],c=chars[i],bad=TTEx[c][2];const y0=await ys();
      await tapS(`.ttc[data-i="${i}"]`);await p.waitForSelector('.ttg.big');await sleep(200);{const y1=await ys();if(y1<y0-30)log.jump.push('7: прыжок при увеличении '+y0+'→'+y1+' '+c);}if(pg===0&&e===0){await shot('7-zoom');await fits('7 крупно');}
      if(e===0){await tapPart(1-bad);if(!await p.$('#fb.hint'))log.bad.push('7: верная часть — нет подсказки ('+c+')');}
      await tapPart(bad);const y2=await ys();await p.waitForSelector('.ttpage.ok');await sleep(150);if(!/Молодец/.test(await p.$eval('.ttpage.ok',x=>x.textContent)))log.bad.push('7: нет «Молодец»');
      if(!await p.$('.ttfix .ttpart.red'))log.bad.push('7: часть не красная');if(!await p.$('.ttfix .ttright'))log.bad.push('7: нет верного знака');
      if(pg===0&&e===0)await shot('7-found');await fits('7 нашёл');{const y1=await ys();if(y1<y2-30)log.jump.push('7: прыжок после «нашёл» '+y2+'→'+y1+' '+c);}
      await tapS('#mn');await sleep(300);}}}
   await done(7);await next();
   // ---- 8. Заселяем дом
   {const DMRx=await p.evaluate(()=>DMR);
    for(let r=0;r<DMRx.length;r++){await p.waitForSelector('.dmp .dmc');await sleep(600);if(r===0){await shot('8-q');await fits('8 вопрос');}
     const live=DMRx[r][4];const y0=await ys();
     if(r===0){await tapS('#sh');await sleep(150);if(!/小明/.test(await p.$eval('#tx',e=>e.textContent)))log.bad.push('8: «Показать текст» не показал фразу');
      const wrong=['哥哥','姐姐','弟弟','妹妹'].find(w=>!live.includes(w));await tapS(`.dmc[data-w="${wrong}"]`);await tapS(`.dmc[data-w="${live[0]}"]`);await tapS('#mn');await sleep(200);
      if(!await p.$('#fb.hint'))log.bad.push('8: лишний житель без подсказки');await shot('8-hint');await tapS(`.dmc[data-w="${wrong}"]`);}
     if(r===1){await tapS('#mn').catch(()=>{});}
     for(const w of live){if(!await p.$(`.dmc.on[data-w="${w}"]`))await tapS(`.dmc[data-w="${w}"]`);}
     await tapS('#mn');await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('8: верный дом не принят '+DMRx[r][1]);if(r===0)await shot('8-ok');
     if(await ys()<y0-5)log.jump.push('8: прыжок');await fits('8 ответ');await tapS('#mn');}}
   await done(8);await next();
   // ---- 9. Собери фразу
   {const SQx=await p.evaluate(()=>SQ);
    for(let k=0;k<SQx.length;k++){await p.waitForSelector('#sqb .sqt');await sleep(200);const ru=(await p.$eval('.sqq',e=>e.textContent)).replace(/[«»]/g,'');const it=SQx.find(x=>x[0]===ru);
     if(!it)throw new Error('9: не найдена фраза '+ru);if(k===0){await shot('9-q');await fits('9');}
     const put=async t=>{const els=await p.$$('#sqb .sqt[data-i]');for(const e of els){if((await e.$eval('.zh',x=>x.textContent))===t){await tap(e);return;}}throw new Error('9: нет плитки '+t);};
     if(k<2){for(const t of it[1].slice(0,-1).concat(it[2]))await put(t);await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('9: ошибка без подсказки');await shot('9-hint'+k);
      while(await p.$('#sql .sqt'))await tapS('#sql .sqt');}
     const y0=await ys();for(const t of it[1])await put(t);await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('9: не принято '+ru);
     if(await ys()<y0-5)log.jump.push('9: прыжок');await tapS('#mn');}}
   await done(9);await next();
   // ---- 10. Переведи и напиши пальцем: подсказки на первой фразе, ошибка черты
   {const TRx=await p.evaluate(()=>TR);
    for(let f=0;f<TRx.length;f++){const H=[...TRx[f].zh].filter(c=>/[\u3400-\u9fff]/.test(c));
     for(let c=0;c<H.length;c++){await p.waitForSelector('#hw');await sleep(450);if(f===0&&c===0){await shot('10-q');await fits('10 знак');}
      await p.evaluate(()=>document.querySelector('#hw').scrollIntoView({block:'center'}));await sleep(200);const y0=await ys();
      if(f===0&&c===0){await tapS('#h0');await sleep(150);await tapS('#h1');await sleep(300);await tapS('#h1');await sleep(300);await shot('10-hints');}
      if(f===0&&c===1){await wrongStroke();if(!await p.$('#fb.hint'))log.bad.push('10: неверная черта без подсказки');}
      await draw(H[c]);await sleep(1500);if(await ys()<y0-5)log.jump.push('10: прыжок');}
     await p.waitForSelector('.trq.done');await sleep(300);if(f===0){await shot('10-sent');await fits('10 фраза');}
     for(const b of await p.$$('.trq.done .lsn'))await tap(b);await tapS('#mn');await sleep(300);}}
   await done(10);log.girl='';await next();
   // ---- 11. Альбом 小美
   {const ALRx=await p.evaluate(()=>ALR);
    for(let r=0;r<ALRx.length;r++){await p.waitForSelector('#kk .alp');await sleep(900);if(r===0){await shot('11-q');await fits('11 вопрос');}
     await p.waitForFunction(()=>true);const it=ALRx.find(x=>x[0].replace(/[^\u3400-\u9fff]/g,'')===log.girl);if(!it){log.bad.push('11: голос 小美 не звучал ('+log.girl+')');break;}
     if(/[\u3400-\u9fff]/.test((await p.$eval('#tx',e=>e.textContent)).replace('小美','')))log.bad.push('11: текст виден до ответа');
     const y0=await ys();
     if(r<2){const g=['爸爸','妈妈','哥哥','姐姐','弟弟','妹妹'].find(x=>x!==it[3]);await tapS(`.alp[data-v="${g}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('11: ошибка без подсказки');if(r===0)await shot('11-hint');}
     await tapS(`.alp[data-v="${it[3]}"]`);await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('11: верное фото не принято');if(r===0)await shot('11-ok');
     if(await ys()<y0-5)log.jump.push('11: прыжок');await fits('11 ответ');log.girl='';await tapS('#mn');}}
   await done(11);await next();await shot('12-after11');if(!/Все 11 заданий сделаны/.test(await p.textContent('body')))log.bad.push('итоги: не все 11 отмечены');
   // ---- 12–14. Повторение: три лесенки (по желанию)
   const openOpt=async n=>{await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(400);if(n===12){await shot('12-list');const t=await p.textContent('body');if(!/Повторение изученного/.test(t))log.bad.push('список: нет подписи «Повторение изученного… по желанию»');}await tapS(`.tile[data-n="${n}"]`);await sleep(400);};
   for(const [n,k] of [[12,'old'],[13,'rec'],[14,'new']]){
    await openOpt(n);await p.waitForSelector('.lad3');await shot(n+'-start');await fits(n+' лесенка');
    {const t=await p.$eval('#sub',e=>e.textContent);if(!/Повторение/.test(t))log.bad.push(n+': подзаголовок без «Повторение»: '+t);}
    await tapS('#mn');
    const LWx=await p.evaluate(k=>window.LWB[k].w,k);const W=Object.fromEntries(LWx.map(w=>[w.c,w]));let q2=0,miss2=0;const seen=new Set();
    while(q2<120){await sleep(220);if(await p.$('.fin-box'))break;
     const c=await p.evaluate(()=>window.__lw);const w=W[c];if(!w)throw new Error(n+': слово не из своего блока '+c);const ph=+(await p.$eval('.lq small',e=>e.textContent.match(/Ступенька (\d)/)[1]));q2++;
     const bad=!seen.has('x'+ph)&&miss2<2&&n===12;if(!seen.has('s'+ph)){seen.add('s'+ph);if(n===12)await shot(n+'-ph'+ph);await fits(n+' ступенька '+ph);}
     if([1,4,5,7].includes(ph)){const keys=await p.$$('.keys .key');const texts=[];let pick=null,wrong=null;for(const kk of keys){const t=(await kk.textContent()).trim();texts.push(t);const right=[1,5].includes(ph)?t===w.ru:t===c;if(right)pick=kk;else wrong=wrong||kk;}
      if(new Set(texts).size!==texts.length)log.bad.push(n+': одинаковые варианты '+texts.join('/'));
      if([4,7].includes(ph)&&texts.some(t=>t!==c&&W[t]&&W[t].py===w.py))log.bad.push(n+': два варианта с одним пиньинем '+texts.join('/'));
      if([1,5].includes(ph)){const all=await p.evaluate(()=>Object.values(window.LWB).flatMap(b=>b.w));if(texts.some(t=>t!==w.ru&&all.some(x=>x.ru===t&&x.py===w.py)))log.bad.push(n+': перевод-ловушка с тем же звуком '+texts.join('/'));}
      await tap(bad?wrong:pick);}
     else if(ph===2||ph===6){await p.fill('#an',bad?'кошка':w.acc[0].replace('старш','старший').replace('младш','младший').replace('сестр','сестра'));await tapS('#mn');}
     else if(ph===3){await typePy(bad?'xx':w.syl.join(''),w.tn);await tapS('#mn');}
     else if(ph===8){for(let i=0;i<c.length;i++){await p.waitForSelector('#hw');await sleep(300);await draw(c[i]);await sleep(900);}}
     if(bad){seen.add('x'+ph);miss2++;}
     await en('#mn',25000);const okNow=await p.$('#fb.ok');if(bad&&okNow)log.bad.push(n+': ошибка засчитана ('+ph+')');if(!bad&&!okNow)log.bad.push(n+': верный не засчитан ('+ph+', '+c+'): '+await p.$eval('#fb',e=>e.textContent));
     await tapS('#mn');}
    if(q2>=120)throw new Error(n+': лесенка не закончилась');
    await done(n);}
   // ---- 15. Мемори
   await openOpt(15);await p.waitForSelector('#mg .mc');await sleep(300);await shot('15-start');await fits('15 мемори');
   {const cards=await p.$$eval('#mg .mc',e=>e.map(b=>b.querySelector('.mcf').textContent));const M=await p.evaluate(()=>MEM);const pairOf={};M.forEach(([a,ru],i)=>{pairOf[a]=i;pairOf[ru]=i;});
    const by={};cards.forEach((t,j)=>{(by[pairOf[t]]=by[pairOf[t]]||[]).push(j);});
    await tapS('.mc[data-j="'+by[0][0]+'"]');await tapS('.mc[data-j="'+by[1][0]+'"]');await sleep(300);if(!await p.$('#fb.hint'))log.bad.push('15: не пара без подсказки');await sleep(1100);
    for(const k of Object.keys(by)){await tapS('.mc[data-j="'+by[k][0]+'"]');await tapS('.mc[data-j="'+by[k][1]+'"]');await sleep(350);}}
   await done(15);
   // ---- 16. Маджонг ключей
   await openOpt(16);await p.waitForSelector('.mjdemo');await fits('16 правила');await shot('16-rule');await tapS('#mn');
   {const fr=async()=>(await p.evaluate(()=>__mj())).filter(x=>x.free);const tile=async i=>(await p.$$('#mjb .mt'))[i];
    for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('16 раунд '+(r+1));await shot('16-board-'+r);
     if(r===0){const f=await fr();const a=f[0],bb=f.find(x=>x.r!==a.r);if(bb){await tap(await tile(a.id));await tap(await tile(bb.id));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('16: неверная пара без объяснения');await tap(await tile(bb.id));await sleep(100);}}
     for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
      for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
      if(!pr){await tapS('#bm');await sleep(300);continue;}await tap(await tile(pr[0].id));await tap(await tile(pr[1].id));await sleep(350);}
     if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await tapS('#mn');}}}
   await done(16);await shot('16-fin');
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(400);await shot('end-list');

  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=16;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='dz17'))log.bad.push('сохраняется не в dz17');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков ${log.ok.size} (${[...log.ok].join(' ')}), сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
