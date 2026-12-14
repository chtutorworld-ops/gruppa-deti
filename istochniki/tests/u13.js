// «Проверяющий» для заданий урока 13: № 1 пропись 什 么 名 字 (смотри → обведи 2 раза → по памяти), № 2 мемори.
// Ученик 12 лет: нарочно ошибается (не та черта, «не помню — покажи», не та пара), на телефоне — касаниями.
// node u13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/urok-13/zadaniya/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t13';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[['phone',390,844,true],['small',360,640,true],['desk',1440,900,false],['desk2',1280,800,false]].filter(v=>!ONLY||v[0]===ONLY);
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const unf=f=>f.replace('.mp3','').split('-').map(h=>String.fromCodePoint(parseInt(h,16))).join('');
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const WAV=fs.readFileSync(__dirname+'/tone.wav');
async function main(){const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let allBad=0;
 for(const [v,w,h,mobile] of VIEWS){
  const log={bad:[],err:[],ok:new Set(),saves:[],jump:[]};
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await ctx.route(/\/audio\//,r=>{const f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);
   if(LIST.has(f)){log.ok.add(unf(f));return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
   log.bad.push('звука нет в списке: '+unf(f));return r.fulfill({status:404,body:''});});
  await ctx.route(/workers\.dev\/api/,r=>{const u=r.request().url();if(/\/save/.test(u)){try{log.saves.push(JSON.parse(r.request().postData()));}catch(e){}}
   return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await ctx.addInitScript(AUDIO_SPY);
  const p=await ctx.newPage();p.on('pageerror',e=>log.err.push('pageerror: '+e.message));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::|NotSupportedError|NotAllowedError|play\(\)/.test(m.text()))log.err.push('console: '+m.text());});
  const cdp=mobile?await ctx.newCDPSession(p):null;
  const shot=async n=>{try{await p.screenshot({path:`${OUT}/${v}-${n}.png`});}catch(e){log.bad.push('страница закрылась на снимке '+n);}};
  const tap=async(el)=>{await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();if(!bb)throw new Error('нет коробки');if(mobile)await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);else await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);};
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
  const draw=async ch=>{const info=await p.evaluate(ch=>{const el=document.querySelector('#hw');const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,med:HZDATA[ch].medians};},ch);
   const sz=info.w,pad=sz*.08,sc=(sz-2*pad)/1024;
   for(const m of info.med){const pts=[];for(let i=0;i<m.length;i++){const a=m[i],bq=m[i+1];pts.push([info.x+pad+a[0]*sc,info.y+pad+(900-a[1])*sc]);if(bq)for(let t=1;t<4;t++)pts.push([info.x+pad+(a[0]+(bq[0]-a[0])*t/4)*sc,info.y+pad+(900-(a[1]+(bq[1]-a[1])*t/4))*sc]);}await strokeLine(pts);}};
  const wrongStroke=async()=>{const r=await p.evaluate(()=>{const b=document.querySelector('#hw').getBoundingClientRect();return [b.left,b.top,b.width];});
   await strokeLine([[r[0]+r[2]*.92,r[1]+r[2]*.08],[r[0]+r[2]*.6,r[1]+r[2]*.4],[r[0]+r[2]*.3,r[1]+r[2]*.7],[r[0]+r[2]*.08,r[1]+r[2]*.92]]);await sleep(200);};
  const done=async n=>{await p.waitForFunction(n=>{const h=document.querySelector('.fin-box h2');return h&&h.textContent.includes('Задание '+n+' сделано');},n,{timeout:30000});await shot(n+'-fin');};
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==4)log.bad.push('в списке '+tiles+' заданий, а не 4');
   // ---- 1. пропись
   await tapS('.tile[data-n="1"]');await p.waitForSelector('#hw');await sleep(400);
   const PR=await p.evaluate(()=>PR.map(x=>x[0]));
   for(let ci=0;ci<PR.length;ci++){const c=PR[ci];
    for(let st=0;st<4;st++){await p.waitForSelector('#hw');await sleep(350);if(ci===0||st===3){await shot(`1-${ci}-${st}`);await fits(`1 ${c} шаг ${st+1}`);}
     const y0=await ys();
     if(st===0){await en();await tapS('#mn');continue;}
     if(st===3&&ci===1){await tapS('#dk');await en('#mn',30000);}
     else{if(st===3||ci===0&&st===1){await wrongStroke();const fb=await p.$eval('#fb',e=>e.className+' '+e.textContent).catch(()=>'');if(!/hint/.test(fb))log.bad.push('1: неверная черта без подсказки ('+c+')');}
      await draw(c);await en('#mn',30000);}
     if(await ys()<y0-5)log.jump.push('1: страница прыгнула наверх ('+c+')');
     await tapS('#mn');}}
   await done(1);await tapS('#nx');await sleep(500);
   // ---- 2. собери вопрос
   const SQx=await p.evaluate(()=>SQ);
   for(let k=0;k<SQx.length;k++){await p.waitForSelector('#sqb');await sleep(200);let [ru,who,traps]=SQx[k];const right=Array.isArray(who)?who:[who,'叫','什么','名字'];who=right[0]; // формат урока 13 и формат набора
    const pickT=async t=>{const els=await p.$$('#sqb .sqt[data-i]');for(const e of els){if((await e.$eval('.zh',x=>x.textContent))===t){await tap(e);return;}}throw new Error('2: нет плитки '+t);};
    if(k===0){await shot('2-start');await fits('2 начало');}
    if(k===2){
     for(const t of [who,'你','叫','什么','名字'])await pickT(t);const y0=await ys();await tapS('#mn');await sleep(250);
     const h=await p.$eval('#fb',e=>e.textContent);if(!/один раз/.test(h))log.bad.push('2: нет подсказки про два «кто»: '+h);if(await ys()<y0-5)log.jump.push('2: прыжок');await shot('2-trap');await fits('2 ловушка');
     const extra=(await p.$$('#sql .sqt'))[1];await tap(extra);await sleep(100);await tapS('#mn');}
    else if(k===1){for(const t of ['他','叫','什么','名字','吗'])await pickT(t);await tapS('#mn');await sleep(200);const h=await p.$eval('#fb',e=>e.textContent);if(!/吗/.test(h))log.bad.push('2: нет подсказки про 吗');
     const ex=(await p.$$('#sql .sqt'))[4];await tap(ex);await sleep(100);await tapS('#mn');}
    else{for(const t of right)await pickT(t);await tapS('#mn');}
    await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('2: верный ответ не принят: '+ru);if(k===0)await shot('2-ok');await tapS('#mn');}
   await done(2);await tapS('#nx');await sleep(500);
   // ---- 3. маджонг ключей
   await p.waitForSelector('.mjdemo');await fits('3 правила');await shot('3-rule');await tapS('#mn');
   const fr=async()=>(await p.evaluate(()=>__mj())).filter(x=>x.free);
   const tile=async i=>(await p.$$('#mjb .mt'))[i];
   for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('3 раунд '+(r+1));await shot('3-board-'+r);
    if(r===0){const bl=await p.$('#mjb .mt.blk');if(bl){await tap(bl);await sleep(150);const t=await p.$eval('#mjm',e=>e.textContent);if(!/зажата/.test(t))log.bad.push('3: нажатие на зажатую без объяснения');}
     const f=await fr();const a=f[0],b=f.find(x=>x.r!==a.r);
     if(b){await tap(await tile(a.id));await tap(await tile(b.id));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('3: неверная пара без объяснения');await shot('3-wrong');await tap(await tile(b.id));await sleep(100);}
     await tapS('#bh');await sleep(200);if(!await p.$('.mt.hint'))log.bad.push('3: подсказка не подсветила');}
    for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
     for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
     if(!pr){await tapS('#bm');await sleep(300);continue;}
     await tap(await tile(pr[0].id));await tap(await tile(pr[1].id));await sleep(350);if(g===0&&r===0)await shot('3-match');}
    if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await shot('3-round');await tapS('#mn');}}
   await done(3);await tapS('#nx');await sleep(500);
   // ---- 4. мемори
   await p.waitForSelector('#mg');await sleep(300);await shot('4-start');await fits('4 мемори');
   const MEMx=await p.evaluate(()=>MEM);const by={};MEMx.forEach(([a,ru],i)=>{by[a]=i;by[ru]=i;});
   const cards=await p.$$eval('.mc .mcf',e=>e.map(x=>x.textContent));
   // нарочно неверная пара
   let a0=0,b0=cards.findIndex((t,j)=>j>0&&by[t]!==by[cards[0]]);
   await tapS(`.mc[data-j="${a0}"]`);await tapS(`.mc[data-j="${b0}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('4: не та пара без подсказки');await shot('4-miss');await sleep(1100);
   const used=new Set();
   for(let j=0;j<cards.length;j++){if(used.has(j))continue;const k=cards.findIndex((t,q)=>q!==j&&!used.has(q)&&by[t]===by[cards[j]]);used.add(j);used.add(k);
    const y0=await ys();await tapS(`.mc[data-j="${j}"]`);await tapS(`.mc[data-j="${k}"]`);await sleep(320);if(await ys()<y0-5)log.jump.push('4: страница прыгнула');}
   await done(4);await tapS('#nx');await sleep(500);await shot('5-itogi');
   const t=await p.textContent('body');if(!/Все 4 заданий сделаны/.test(t))log.bad.push('итоги: не все задания отмечены');
   await tapS('#go');await sleep(300);const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==4)log.bad.push('список: готово '+dn+' из 4');
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=4;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='u13'))log.bad.push('сохраняется не в u13');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков ${log.ok.size} (${[...log.ok].join('')}), сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
