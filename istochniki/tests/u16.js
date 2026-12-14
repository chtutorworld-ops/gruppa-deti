// «Проверяющий» для заданий урока 16: № 1 комплект, № 2 d/j, № 3 y/w (набор слога), № 4 тоны 3+1, № 5–7 пропись 有 没 和 (ключи до письма), № 8 собери фразу, по желанию № 9 ракеты, № 10 мемори.
// Ученик 12 лет: нарочно ошибается (не та черта, «не помню — покажи», не та пара), на телефоне — касаниями.
// node u13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/urok-16/zadaniya/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t16';fs.mkdirSync(OUT,{recursive:true});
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
   if(LIST.has(f)||GIRLS.has(f)){log.ok.add((dic?'д:':'')+unf(f));if(dic)log.last=unf(f);return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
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
  const typePy=async(txt,tone)=>{await typeLetters(txt);await tapS(`.ptk .pt[data-t="${tone}"]`);};
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');await fits('список');
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==10)log.bad.push('в списке '+tiles+' заданий, а не 10');
   await tapS('.tile[data-n="1"]');await sleep(500);
   // ---- 1. комплект карточек
   await p.waitForSelector('.kt14k');await sleep(300);await shot('1-start');await fits('1 комплект');
   const KN=await p.evaluate(()=>KIT.length);if(KN!==6)log.bad.push('1: комплектов '+KN);
   {const pyOf=async i=>p.evaluate(i=>toned(KIT[i][1],KIT[i][2]),i);let wrongP=-1;const p0=await pyOf(0);for(let i=1;i<KN;i++){if(await pyOf(i)!==p0){wrongP=i;break;}}
    await tapS('.kt14k[data-k="h"][data-i="0"]');await tapS(`.kt14k[data-k="p"][data-i="${wrongP}"]`);await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('1: не тот комплект без подсказки');await shot('1-wrong');await sleep(800);}
   for(let i=0;i<KN;i++){const y0=await ys();for(const k of ['h','p','r'])await tapS(`.kt14k[data-k="${k}"][data-i="${i}"]`);await sleep(200);
    if(i<KN-1&&!await p.$('#fb.ok'))log.bad.push('1: комплект не принят '+i);if(await ys()<y0-5)log.jump.push('1: прыжок');}
   await done(1);await next();
   // ---- 2. d или j
   await p.waitForSelector('[data-snd]');await sleep(300);await shot('2-rule');await fits('2 правило');
   for(const b of await p.$$('[data-snd]')){await tap(b);await sleep(120);}
   await en();await tapS('#mn');await sleep(400);
   for(let q=0;q<10;q++){await p.waitForSelector('.keys .key');await sleep(250);if(q===0){await shot('2-q');await fits('2 вопрос');}
    const y0=await ys();const n=await p.$$eval('.keys .key',e=>e.length);if(n!==2)log.bad.push('2: клавиш '+n);
    for(let k=0;k<n;k++){await tapS(`.keys .key[data-i="${k}"]`);await sleep(200);if(await p.$('#fb.ok'))break;if(!await p.$('#fb.hint'))log.bad.push('2: ошибка без подсказки');}
    if(!await p.$('#fb.ok')){log.bad.push('2: ответ не принят');break;}
    if(await ys()<y0-5)log.jump.push('2: прыжок');await en();await tapS('#mn');await sleep(250);}
   await done(2);await next();
   // ---- 3. y и w: правило (8 слогов), диктант 8: 1-й — ошибка в начале слога, потом поле пустое, верно; 2-й — 2 ошибки → показ
   await p.waitForSelector('[data-snd]');await sleep(300);await shot('3-rule');await fits('3 правило');
   {const t=await p.evaluate(()=>document.body.innerText);{const m=t.match(/\b(yi|wu|yu)\b|если слог начинается/i);if(m)log.bad.push('3: в правиле есть орфография: '+m[0]);}}
   for(const b of await p.$$('[data-snd]')){await tap(b);await sleep(120);}
   await en();await tapS('#mn');await sleep(400);
   const dict0=log.ok.size;
   for(let q=0;q<8;q++){await p.waitForSelector('#pp .pk');await sleep(300);if(q===0){await shot('3-q');await fits('3 вопрос');}
    const want=await p.evaluate(()=>{const x=document.querySelector('.step,.cnt,#cnt');return null;});
    const it=await p.evaluate(()=>window.__yw||null);
    const y0=await ys();
    // узнаём правильный ответ после показа: сначала нарочно ошибаемся
    if(q===0){await typePy('xa',1);await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('3: ошибка без подсказки');
     if(!/Начало слога/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('3: подсказка не про начало слога: '+await p.$eval('#fb',e=>e.textContent));
     if(await p.$eval('#pyv',e=>e.textContent))log.bad.push('3: после ошибки поле не очистилось');await shot('3-hint');}
    const right=async()=>{const py=await p.evaluate(c=>YW.find(x=>x[1]===c)[0],log.last);const pl=py.normalize('NFD').replace(/[\u0300-\u036f]/g,'');const tn=py.normalize('NFD').match(/[\u0304\u0301\u030c\u0300]/)[0];
     await typePy(pl,{'\u0304':1,'\u0301':2,'\u030c':3,'\u0300':4}[tn]);await tapS('#mn');await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('3: верный слог не принят '+py+': '+await p.$eval('#fb',e=>e.textContent));};
    if(q===0){await typePy('xa',1);await tapS('#mn');await sleep(250);if(!/Запомни/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('3: после 2 ошибок не показан ответ');await shot('3-show');}
    else if(q===1){await typePy('wo',1);await tapS('#mn');await sleep(250);if(await p.$('#fb.ok')){}else{await right();}}
    else await right();
    if(await ys()<y0-5)log.jump.push('3: прыжок');await en();await tapS('#mn');await sleep(250);}
   await done(3);await next();
   // ---- 4. тоны 3 + 1: правило (6 слов), 10 вопросов, первый — ошибка
   await p.waitForSelector('[data-snd]');await sleep(300);await shot('4-rule');await fits('4 правило');
   for(const b of await p.$$('[data-snd]')){await tap(b);await sleep(120);}
   await en();await tapS('#mn');await sleep(400);
   for(let q=0;q<10;q++){await p.waitForSelector('.keys .key');await sleep(250);if(q===0){await shot('4-q');await fits('4 вопрос');}
    const y0=await ys();const n=await p.$$eval('.keys .key',e=>e.length);if(n!==4)log.bad.push('4: клавиш '+n);
    for(let k=0;k<n;k++){await tapS(`.keys .key[data-i="${k}"]`);await sleep(200);if(await p.$('#fb.ok'))break;if(!await p.$('#fb.hint'))log.bad.push('4: ошибка без подсказки');}
    if(!await p.$('#fb.ok')){log.bad.push('4: ответ не принят');break;}
    if(await ys()<y0-5)log.jump.push('4: прыжок');await en();await tapS('#mn');await sleep(250);}
   await done(4);await next();
   // ---- 5–7. пропись: сначала экран ключей, потом смотри → обведи → обведи → по памяти
   for(const [n,ch] of [[5,'有'],[6,'没'],[7,'和']]){
    await p.waitForSelector('.pr16');await sleep(300);await shot(n+'-keys');await fits(n+' ключи');
    {const t=await p.$eval('.pr16',e=>e.textContent);if(!await p.$('.pr16 svg, .pr16h .zh'))log.bad.push(n+': на экране ключей нет знака');if(await p.$('#hw'))log.bad.push(n+': поле письма раньше ключей');
     const parts=await p.$$eval('.pr16p .zh',e=>e.length);if(parts<2)log.bad.push(n+': частей знака '+parts);
     if(n===7&&!/только существительные/.test(t))log.bad.push('7: нет правила «только существительные»');}
    await tapS('#mn');await sleep(500);
    for(let s=0;s<4;s++){await p.waitForSelector('#hw');await sleep(400);await shot(n+'-s'+s);await fits(n+' шаг '+(s+1));
     if(!await p.$('.pr16mini')&&s<3)log.bad.push(n+': на шаге '+(s+1)+' не видно ключей');
     await p.evaluate(()=>document.querySelector('#hw').scrollIntoView({block:'center'}));await sleep(250);
     const y0=await ys();
     if(s===0){await en();await tapS('#mn');await sleep(300);continue;}
     if(s===3&&n===6){await tapS('#dk');await en('#mn',30000);}
     else{if(s===3&&n===5){await wrongStroke();if(!await p.$('#fb.hint'))log.bad.push(n+': неверная черта без подсказки');}
      await draw(ch);await en('#mn',30000);}
     if(await ys()<y0-5)log.jump.push(n+': прыжок');await tapS('#mn');await sleep(300);}
    await done(n);await next();}
   // ---- 8. собери фразу
   const SQx=await p.evaluate(()=>SQ);
   for(let k=0;k<SQx.length;k++){await p.waitForSelector('#sqb .sqt');await sleep(200);const ru=(await p.$eval('.sqq',e=>e.textContent)).replace(/[«»]/g,'');const it=SQx.find(x=>x[0]===ru);
    if(k===0){await shot('8-q');await fits('8');}
    const put=async t=>{const els=await p.$$('#sqb .sqt[data-i]');for(const e of els){if((await e.$eval('.zh',x=>x.textContent))===t){await tap(e);return;}}throw new Error('8: нет плитки '+t);};
    if(k<2){for(const t of it[1].slice(0,-1).concat(it[2]))await put(t);await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('8: ошибка без подсказки');await shot('8-hint'+k);
     while(await p.$('#sql .sqt'))await tapS('#sql .sqt');}
    const y0=await ys();for(const t of it[1])await put(t);await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('8: не принято '+ru);
    if(await ys()<y0-5)log.jump.push('8: прыжок');await tapS('#mn');}
   await done(8);await next();await shot('itogi');
   {const t=await p.textContent('body');if(!/Все 8 заданий сделаны/.test(t))log.bad.push('итоги: не все 8 отмечены');}
   // ---- 9. ракеты (по желанию)
   await tapS('.go[data-n="9"],.tile[data-n="9"]');
   await p.waitForSelector('.rkrule');await shot('9-rule');await fits('9 правило');await tapS('#mn');
   const RKT=await p.evaluate(()=>Object.fromEntries(RK.map(x=>[x[0],x[2]])));
   for(let r=0;r<4;r++){await p.waitForSelector('#rkf');await sleep(1200);if(r===0){await shot('9-game');await fits('9 игра');}
    const tone=+(await p.$eval('.rkq b',e=>e.textContent.match(/(\d) тона/)[1]));let wrongDone=r>0;
    for(let t=0;t<600;t++){if(await p.$('.fin-box'))break;
     const tg=await p.evaluate(([T,tone,wr])=>{const FF=document.querySelector('#rkf');if(!FF)return null;const F=FF.getBoundingClientRect();for(const el of document.querySelectorAll('#rkf .rk:not(.boom):not(.gone)')){const c=el.querySelector('.zh').textContent;const b=el.getBoundingClientRect();
       if(b.top>F.top+10&&b.bottom<F.bottom-10&&((T[c]===tone)!==wr))return [b.left+b.width/2,b.top+b.height/2];}return null;},[RKT,tone,!wrongDone]);
     if(tg){if(mobile)await p.touchscreen.tap(tg[0],tg[1]);else await p.mouse.click(tg[0],tg[1]);await sleep(40);
      if(!wrongDone){wrongDone=true;await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('9: неверная ракета без подсказки');}}
     else await sleep(50);}
    await p.waitForSelector('.fin-box',{timeout:5000});await sleep(200);await tapS('#mn');}
   await done(9);await next();
   // ---- 10. мемори (по желанию)
   await tapS('.go[data-n="10"],.tile[data-n="10"]');await p.waitForSelector('#mg');await sleep(300);await shot('10-start');await fits('10 мемори');
   const MEMx=await p.evaluate(()=>MEM);const by={};MEMx.forEach(([a,ru],i)=>{by[a]=i;by[ru]=i;});
   const cards=await p.$$eval('.mc .mcf',e=>e.map(x=>x.textContent));const b0=cards.findIndex((t,j)=>j>0&&by[t]!==by[cards[0]]);
   await tapS(`.mc[data-j="0"]`);await tapS(`.mc[data-j="${b0}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('10: не та пара без подсказки');await sleep(1100);
   {const used=new Set();for(let j=0;j<cards.length;j++){if(used.has(j))continue;const k=cards.findIndex((t,q)=>q!==j&&!used.has(q)&&by[t]===by[cards[j]]);used.add(j);used.add(k);
    const y0=await ys();await tapS(`.mc[data-j="${j}"]`);await tapS(`.mc[data-j="${k}"]`);await sleep(320);if(await ys()<y0-5)log.jump.push('10: прыжок');}}
   await done(10);await next();await shot('end');
   const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==10)log.bad.push('список: готово '+dn+' из 10');
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=10;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='u16'))log.bad.push('сохраняется не в u16');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков ${log.ok.size} (${[...log.ok].join(' ')}), сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
