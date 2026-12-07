// «Проверяющий» для заданий урока 14: № 1 пропись 什 么 名 字 (смотри → обведи 2 раза → по памяти), № 2 мемори.
// Ученик 12 лет: нарочно ошибается (не та черта, «не помню — покажи», не та пара), на телефоне — касаниями.
// node u13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/urok-14/zadaniya/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t14';fs.mkdirSync(OUT,{recursive:true});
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
  await ctx.route(/\/audio\//,r=>{const f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);
   if(LIST.has(f)||GIRLS.has(f)){log.ok.add(unf(f));return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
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
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==8)log.bad.push('в списке '+tiles+' заданий, а не 8');
   // ---- 1. поймай иероглиф
   await tapS('.tile[data-n="1"]');await sleep(500);
   await p.waitForSelector('#mn');await shot('2c-rule');await tapS('#mn');
   for(let r=0;r<12;r++){await p.waitForSelector('.lvq');await sleep(300);if(r===0){await shot('2c-round');await fits('1 поймай');}
    const want=await p.evaluate(()=>{const q=document.querySelector('.lvq b').textContent.replace(/[«»]/g,'');const h=HZC.find(x=>x[3]===q||toned(x[1],x[2])===q);return h&&h[0];});
    if(!want){log.bad.push('1: не понял, что искать');break;}
    if(r<2){const wr=await p.$(`.lv-card:not([data-z="${want}"])`);await p.evaluate(e=>e.click(),wr);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('1: не та карточка без подсказки');}
    await p.evaluate(w=>document.querySelector(`.lv-card[data-z="${w}"]`).click(),want);await sleep(1300);}
   await done(1);await tapS('#nx');await sleep(500);
   // ---- 2. собери комплект карточек
   await p.waitForSelector('.kt14k');await sleep(300);await shot('2k-start');await fits('2 комплект');
   const KN=await p.evaluate(()=>KIT.length);
   {const pyOf=async i=>p.evaluate(i=>toned(KIT[i][1],KIT[i][2]),i);let wrongP=-1;const p0=await pyOf(0);for(let i=1;i<KN;i++){if(await pyOf(i)!==p0){wrongP=i;break;}}
    await tapS('.kt14k[data-k="h"][data-i="0"]');await tapS(`.kt14k[data-k="p"][data-i="${wrongP}"]`);await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('2: не тот комплект без подсказки');await shot('2k-wrong');await sleep(800);}
   for(let i=0;i<KN;i++){const y0=await ys();for(const k of ['h','p','r'])await tapS(`.kt14k[data-k="${k}"][data-i="${i}"]`);await sleep(200);
    if(i<KN-1&&!await p.$('#fb.ok'))log.bad.push('2: комплект не принят '+i);if(await ys()<y0-5)log.jump.push('2: прыжок');}
   await done(2);await tapS('#nx');await sleep(500);
   // ---- 3. расставь тоны
   for(let part=0;part<2;part++){await p.waitForSelector('.tdlg');await sleep(300);if(part===0){await shot('3t-start');await fits('3 тоны');}
    const idx=await p.$$eval('.tsy[data-i]',e=>e.map(x=>+x.dataset.i));
    for(let q=0;q<idx.length;q++){const i=idx[q];const t=await p.evaluate(i=>TSYL[i].t,i);const put=(q===1)?((t+1)%5):t;
     await tapS(`.tsy[data-i="${i}"]`);await tapS(`.tkey[data-t="${put}"]`);}
    await en();await tapS('#mn');await sleep(300);}
   await p.waitForSelector('.tres');await shot('3t-check');const tt=await p.textContent('.tres');if(/Ни одной ошибки/.test(tt))log.bad.push('3: нарочные ошибки не замечены');
   if(!await p.$('.tsy.bad'))log.bad.push('3: ошибки не показаны красным');
   await tapS('#mn');await done(3);await tapS('#nx');await sleep(500);
   // ---- 4. разговор с 小美 (распознавание речи подменено: дети «говорят» заготовленными строками, с ошибками)
   await sleep(500);await shot('4t-start');
   const fbs=[];let it=0;
   while(it++<120){
    const st=await p.evaluate(()=>{if(document.querySelector('.fin-box'))return {fin:1};const m=document.querySelector('#mic'),n=document.querySelector('#mn');
     return {mic:m?m.textContent:null,micd:m?m.disabled:null,mn:n&&!n.disabled?n.textContent:null,fb:(document.querySelector('#fb')||{}).className||''};});
    if(st.fin)break;
    if(st.mic!=null&&!st.micd){const y0=await ys();const before=st.mic;await tapS('#mic');
     if(/скажи|Скажи/.test(before)){await p.waitForFunction(()=>{const m=document.querySelector('#mic');return !m||!m.disabled;},null,{timeout:8000});await sleep(150);
      const f=await p.$eval('#fb',e=>e.className+'|'+e.textContent).catch(()=>'');fbs.push(f);if(fbs.length<=4)await shot('4t-'+fbs.length);await fits('4 разговор');}
     if(await ys()<y0-5)log.jump.push('4: страница прыгнула');continue;}
    if(st.mn){await tapS('#mn');await sleep(200);continue;}
    await sleep(300);}
   const nh=fbs.filter(f=>/hint/.test(f)).length,nt=fbs.filter(f=>/tone/.test(f)).length,nok=fbs.filter(f=>/fb ok/.test(f)).length;
   if(nh<4)log.bad.push('4: подсказок после ошибок '+nh+' (нужно 4): '+fbs.join(' / '));
   if(nt<3)log.bad.push('4: подсказок по тону '+nt+' (нужно 3): '+fbs.filter(f=>/tone/.test(f)).join(' / '));
   if(nt+nok!==7)log.bad.push('4: принято фраз '+(nt+nok)+' из 7');
   if(!fbs.some(f=>/слог mā прозвучал как 3-й тон/.test(f)))log.bad.push('4: нет подсказки «mā как 3-й тон»');
   if(!fbs.some(f=>/не поняла слово 名字/.test(f)))log.bad.push('4: нет подсказки про пропущенное 名字');
   await done(4);await tapS('#nx');await sleep(500);
   // ---- 5. пропись
   await p.waitForSelector('#hw');await sleep(400);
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
   await done(5);await tapS('#nx');await sleep(500);
   // ---- 6. семейный альбом
   const FW=await p.evaluate(()=>FAMW);
   for(let k=0;k<6;k++){await p.waitForSelector('#kk .alb');await sleep(250);if(k===0){await shot('2-a');await fits('2.1');}
    const img=await p.$eval('.alpol img',e=>e.getAttribute('src'));const w=await p.evaluate(s=>Object.keys(FAMP).find(x=>FAMP[x]===s),img);
    if(k<2){const wrong=Object.keys(FW).find(x=>x!==w);await tap(await p.$(`#kk .alb[data-v="${wrong}"]`));await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('2: неверный ответ без подсказки');if(k===0)await shot('2-a-wrong');}
    const y0=await ys();await tap(await p.$(`#kk .alb[data-v="${w}"]`));await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('2: верный не принят');if(await ys()<y0-5)log.jump.push('2: прыжок');await en();await tapS('#mn');}
   for(let k=0;k<6;k++){await p.waitForSelector('#kk .alp');await sleep(250);if(k===0){await shot('2-b');await fits('2.2');}
    const zh=await p.$eval('.alf .zh',e=>e.textContent);const w=Object.keys(FW).find(x=>zh.includes(x));
    if(k===0){const wrong=Object.keys(FW).find(x=>x!==w);await tap(await p.$(`#kk .alp[data-v="${wrong}"]`));await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('2.2: неверный без подсказки');await shot('2-b-wrong');}
    await tap(await p.$(`#kk .alp[data-v="${w}"]`));await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('2.2: верный не принят');await en();await tapS('#mn');}
   await done(6);await tapS('#nx');await sleep(500);
   // ---- 7. собери фразу
   const SQx=await p.evaluate(()=>SQ);
   for(let k=0;k<SQx.length;k++){await p.waitForSelector('#sqb');await sleep(200);const [ru,right,traps]=SQx[k];
    const pickT=async t=>{const els=await p.$$('#sqb .sqt[data-i]');for(const e of els){if((await e.$eval('.zh',x=>x.textContent))===t){await tap(e);return;}}throw new Error('3: нет плитки '+t);};
    if(k===0){await shot('3-start');await fits('3 начало');}
    if(k<3){const y0=await ys();for(const t of right.slice(0,-1).concat(traps))await pickT(t);await tapS('#mn');await sleep(250);
     const h=await p.$eval('#fb',e=>e.className+' '+e.textContent);if(!/hint/.test(h)||h.length<15)log.bad.push('3: нет подсказки: '+h);if(await ys()<y0-5)log.jump.push('3: прыжок');if(k===0)await shot('3-trap');
     const ex=(await p.$$('#sql .sqt')).slice(-1)[0];await tap(ex);await sleep(100);await pickT(right.slice(-1)[0]);await tapS('#mn');}
    else{for(const t of right)await pickT(t);await tapS('#mn');}
    await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('3: верный ответ не принят: '+ru);if(k===0)await shot('3-ok');await tapS('#mn');}
   await done(7);await tapS('#nx');await sleep(500);
   // ---- 8. мемори
   await p.waitForSelector('#mg');await sleep(300);await shot('4-start');await fits('4 мемори');
   const MEMx=await p.evaluate(()=>MEM);const by={};MEMx.forEach(([a,ru],i)=>{by[a]=i;by[ru]=i;});
   const cards=await p.$$eval('.mc .mcf',e=>e.map(x=>x.textContent));
   // нарочно неверная пара
   let a0=0,b0=cards.findIndex((t,j)=>j>0&&by[t]!==by[cards[0]]);
   await tapS(`.mc[data-j="${a0}"]`);await tapS(`.mc[data-j="${b0}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('4: не та пара без подсказки');await shot('4-miss');await sleep(1100);
   const used=new Set();
   for(let j=0;j<cards.length;j++){if(used.has(j))continue;const k=cards.findIndex((t,q)=>q!==j&&!used.has(q)&&by[t]===by[cards[j]]);used.add(j);used.add(k);
    const y0=await ys();await tapS(`.mc[data-j="${j}"]`);await tapS(`.mc[data-j="${k}"]`);await sleep(320);if(await ys()<y0-5)log.jump.push('4: страница прыгнула');}
   await done(8);await tapS('#nx');await sleep(500);await shot('9-itogi');
   const t=await p.textContent('body');if(!/Все 8 заданий сделаны/.test(t))log.bad.push('итоги: не все задания отмечены');
   await tapS('#go');await sleep(300);const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==8)log.bad.push('список: готово '+dn+' из 8');
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=8;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='u14'))log.bad.push('сохраняется не в u14');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков ${log.ok.size} (${[...log.ok].join('')}), сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
