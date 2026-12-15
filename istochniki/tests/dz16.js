// «Проверяющий» для ДЗ 16: № 1 лесенка, № 2 диктант слог+тон, № 3 объяснение 有 没 和 + проверь себя, № 4 котёл, № 5–7 пропись, № 8 собери фразу, № 9 карточки, № 10 маджонг.
// Ученик 12 лет: нарочно ошибается (не та черта, «не помню — покажи», не та пара), на телефоне — касаниями.
// node u13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/dz-16/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/d16';fs.mkdirSync(OUT,{recursive:true});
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
  const typePy=async(txt,tone)=>{await typeLetters(txt);if(Array.isArray(tone)){const rows=await p.$$('.ptk');for(let q=0;q<tone.length;q++)await tap(await rows[q].$(`.pt[data-t="${tone[q]}"]`));}else await tapS(`.ptk .pt[data-t="${tone}"]`);};
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');await fits('список');
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==10)log.bad.push('в списке '+tiles+' заданий, а не 10');
   // ---- 1. Лесенка
   await tapS('.tile[data-n="1"]');await p.waitForSelector('.lad3');await shot('1-start');await fits('1');await tapS('#mn');
   const LWx=await p.evaluate(()=>LW);const W=Object.fromEntries(LWx.map(w=>[w.c,w]));let q2=0,miss2=0;const seen=new Set();
   while(q2<80){await sleep(250);if(await p.$('.fin-box'))break;
    const c=await p.evaluate(()=>window.__lw);const w=W[c];const ph=+(await p.$eval('.lq small',e=>e.textContent.match(/Ступенька (\d)/)[1]));q2++;
    const bad=!seen.has('x'+ph)&&miss2<3;if(!seen.has('s'+ph)){seen.add('s'+ph);await shot('1-ph'+ph);await fits('1 ступенька '+ph);}
    if([1,4,5,7].includes(ph)){const keys=await p.$$('.keys .key');let pick=null,wrong=null;for(const k of keys){const t=(await k.textContent()).trim();const right=[1,5].includes(ph)?t===w.ru:t===c;if(right)pick=k;else wrong=wrong||k;}await tap(bad?wrong:pick);}
    else if(ph===2||ph===6){await p.fill('#an',bad?'кошка':w.acc[0].replace('старш','старший').replace('младш','младший').replace('сестр','сестра'));await tapS('#mn');}
    else if(ph===3){await typePy(bad?'xx':w.syl.join(''),w.tn);await tapS('#mn');}
    else if(ph===8){for(let i=0;i<c.length;i++){await p.waitForSelector('#hw');await sleep(300);await draw(c[i]);await sleep(900);}}
    if(bad){seen.add('x'+ph);miss2++;}
    await en('#mn',25000);const okNow=await p.$('#fb.ok');if(bad&&okNow)log.bad.push('1: ошибка засчитана ('+ph+')');if(!bad&&!okNow)log.bad.push('1: верный не засчитан ('+ph+', '+c+'): '+await p.$eval('#fb',e=>e.textContent));
    await tapS('#mn');}
   if(q2>=80)throw new Error('1: лесенка не закончилась');
   await done(1);await next();
   // ---- 2. Диктант: слог и тон (12): 1-й — ошибка в начале слога, потом 2-я ошибка → показ; 2-й — тон не тот → подсказка; остальные верно
   for(let q=0;q<12;q++){await p.waitForSelector('#pp .pk');await sleep(450);if(q===0){await shot('2-q');await fits('2 вопрос');}
    const y0=await ys();const c=log.last;const py=await p.evaluate(c=>(DK.find(x=>x[1]===c)||[''])[0],c);if(!py){log.bad.push('2: не звучал слог диктанта ('+c+')');}
    const pl=py.normalize('NFD').replace(/[\u0300-\u036f]/g,'');const tn={'\u0304':1,'\u0301':2,'\u030c':3,'\u0300':4}[(py.normalize('NFD').match(/[\u0304\u0301\u030c\u0300]/)||[])[0]];
    if(q===0){await typePy('xa',1);await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('2: ошибка без подсказки');
     if(await p.$eval('#pyv',e=>e.textContent))log.bad.push('2: после ошибки поле не очистилось');await shot('2-hint');
     await typePy('xa',1);await tapS('#mn');await sleep(250);if(!/Запомни/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('2: после 2 ошибок не показан ответ');await shot('2-show');}
    else if(q===1){await typePy(pl,tn%4+1);await tapS('#mn');await sleep(200);if(!/Тон/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('2: подсказка не про тон');
     await typePy(pl,tn);await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('2: верный слог не принят '+py);}
    else{await typePy(pl,tn);await tapS('#mn');await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('2: верный слог не принят '+py+': '+await p.$eval('#fb',e=>e.textContent));}
    if(await ys()<y0-5)log.jump.push('2: прыжок');await en();await tapS('#mn');await sleep(250);}
   await done(2);await next();
   // ---- 3. Новые иероглифы: 3 слайда (звук знака и фразы), потом «проверь себя»
   for(let i=0;i<3;i++){await p.waitForSelector('.pr16');await sleep(300);await shot('3-slide'+i);await fits('3 слайд '+(i+1));
    const t=await p.$eval('.pr16',e=>e.textContent);if(i===0&&/рука/.test(t))log.bad.push('3: в 有 упоминается рука');if(i===1&&!/оружие/.test(t))log.bad.push('3: в 没 нет 殳 «оружие»');
    for(const b of await p.$$('.pr16 .lsn')){const n0=log.ok.size;await tap(b);await sleep(250);}
    await tapS('#mn');await sleep(300);}
   for(let q=0;q<7;q++){await p.waitForSelector('.keys .key');await sleep(250);if(q===0){await shot('3-q');await fits('3 вопрос');}
    const y0=await ys();const n=await p.$$eval('.keys .key',e=>e.length);
    for(let k=0;k<n;k++){await tapS(`.keys .key[data-i="${k}"]`);await sleep(200);if(await p.$('#fb.ok'))break;if(!await p.$('#fb.hint'))log.bad.push('3: ошибка без подсказки');}
    if(!await p.$('#fb.ok')){log.bad.push('3: ответ не принят');break;}
    if(await ys()<y0-5)log.jump.push('3: прыжок');await en();await tapS('#mn');await sleep(250);}
   await done(3);await next();
   // ---- 5. Котёл ключей
   await p.waitForSelector('.kstage');await sleep(800);await shot('4-start');await fits('4 котёл');
   if(mobile){await tapS('.kbig');await sleep(600);const fs=await p.evaluate(()=>{const k=document.querySelector('.kst');const r=k.getBoundingClientRect();return [r.width,r.height,innerWidth,innerHeight];});if(fs[0]<fs[2]-2||fs[1]<fs[3]-2)log.bad.push('4: игра не на весь экран '+fs.join('×'));await shot('4-full');}
   {const b=await p.$('.kstage button:has-text("Начать")');if(b)await b.click();else log.bad.push('4: нет кнопки «Начать» в котле');}await sleep(1500);
   const plan={0:['又'],1:['氵'],2:['口'],3:['讠'],4:['女'],5:['女']};const usedK={};let wrongK=false;
   for(let k=0;k<120;k++){if(await p.$('.fin-box h2'))break;
    const bt=await p.$('.kstage .al-res.show .al-go, .kstage .al-over:not(.hide) .al-next');if(bt){await bt.click().catch(()=>{});await sleep(1300);continue;}
    const st=await p.evaluate(()=>document.querySelector('.kstage')._dbg.state()).catch(()=>null);if(!st){await sleep(500);continue;}if(st.busy){await sleep(400);continue;}
    if(!wrongK){wrongK=true;await p.evaluate(()=>document.querySelector('.kstage')._dbg.brew('亻'));await sleep(1500);await shot('4-miss');continue;}
    const ks=plan[st.si]||[];const n=usedK[st.si]||0;if(n<ks.length){usedK[st.si]=n+1;await p.evaluate(k=>document.querySelector('.kstage')._dbg.brew(k),ks[n]);await shot('4-brew'+st.si+n);}await sleep(1200);}
   await done(4);if(await p.$('.kst'))log.bad.push('4: игра не закрылась после конца');await next();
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
   await done(8);await next();
   // ---- 1. комплект карточек
   await p.waitForSelector('.kt14k');await sleep(300);await shot('9-start');await fits('9 комплект');
   const KN=await p.evaluate(()=>KIT.length);if(KN!==6)log.bad.push('9: комплектов '+KN);
   {const pyOf=async i=>p.evaluate(i=>toned(KIT[i][1],KIT[i][2]),i);let wrongP=-1;const p0=await pyOf(0);for(let i=1;i<KN;i++){if(await pyOf(i)!==p0){wrongP=i;break;}}
    await tapS('.kt14k[data-k="h"][data-i="0"]');await tapS(`.kt14k[data-k="p"][data-i="${wrongP}"]`);await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('9: не тот комплект без подсказки');await shot('9-wrong');await sleep(800);}
   for(let i=0;i<KN;i++){const y0=await ys();for(const k of ['h','p','r'])await tapS(`.kt14k[data-k="${k}"][data-i="${i}"]`);await sleep(200);
    if(i<KN-1&&!await p.$('#fb.ok'))log.bad.push('9: комплект не принят '+i);if(await ys()<y0-5)log.jump.push('9: прыжок');}
   await done(9);await next();
   // ---- 13. Маджонг (по желанию)
   await p.waitForSelector('.mjdemo');await fits('10 правила');await shot('10-rule');await tapS('#mn');
   const fr=async()=>(await p.evaluate(()=>__mj())).filter(x=>x.free);const tile=async i=>(await p.$$('#mjb .mt'))[i];
   for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('10 раунд '+(r+1));await shot('10-board-'+r);
    if(r===0){const f=await fr();const a=f[0],bb=f.find(x=>x.r!==a.r);if(bb){await tap(await tile(a.id));await tap(await tile(bb.id));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('10: неверная пара без объяснения');await tap(await tile(bb.id));await sleep(100);}}
    for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
     for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
     if(!pr){await tapS('#bm');await sleep(300);continue;}await tap(await tile(pr[0].id));await tap(await tile(pr[1].id));await sleep(350);}
    if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await tapS('#mn');}}
   await done(10);await next();await shot('end-itogi');
   {const t=await p.textContent('body');if(!/Все 10 заданий сделаны/.test(t))log.bad.push('итоги: не все 10 отмечены');}
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=10;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='dz16'))log.bad.push('сохраняется не в dz16');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков ${log.ok.size} (${[...log.ok].join(' ')}), сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
