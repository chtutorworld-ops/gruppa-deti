// «Проверяющий» для ДЗ 15: ученик 12 лет проходит все 6 заданий и 3 по желанию, нарочно ошибается, на телефоне — касаниями.
// Звук сверяется со списками: записи учителя — tests/voice12.json, синтезатор — tools/audio-list.txt.
// node dz13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/dz-15/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t15dz';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[['phone',390,844,true],['small',360,640,true],['desk',1440,900,false],['desk2',1280,800,false]].filter(v=>!ONLY||v[0]===ONLY);
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const unf=f=>f.replace('.mp3','').split('-').map(h=>String.fromCodePoint(parseInt(h,16))).join('');
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const VIDX=JSON.parse(fs.readFileSync(__dirname+'/voice12.json','utf8'));
const WAV=fs.readFileSync(__dirname+'/tone.wav');
const GIRLS=new Set(fs.readFileSync(SAIT+'/tools/audio-girl.txt','utf8').split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('#')).map(x=>'girl/'+fname(x.replace(/[^\u3400-\u9fff]/g,''))));
const SR_MOCK=`window.__SAY=[['你好你叫什么'],['你好你叫什么名字'],['他是谁'],['他角什么名字'],[],['她是谁'],['她叫什么名字'],['他是水'],['他叫什么名字'],['她是谁'],['她叫什么名字']];
window.webkitSpeechRecognition=class{start(){setTimeout(()=>{const a=window.__SAY.shift()||[];if(!a.length){this.onerror&&this.onerror({error:'no-speech'});this.onend&&this.onend();return;}
const r=a.map(t=>({transcript:t,confidence:.9}));r.isFinal=true;this.onresult&&this.onresult({results:[r],resultIndex:0});this.onend&&this.onend();},150);}stop(){}abort(){}};window.SpeechRecognition=undefined;`;

async function main(){const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});let allBad=0;
 for(const [v,w,h,mobile] of VIEWS){
  const log={bad:[],err:[],ok:new Set(),voice:new Set(),saves:[],ups:[],lastVoice:null,jump:[]};
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await ctx.route(/\/audio\//,r=>{if(!r.request().url().startsWith(new URL('../audio/',BASE).href)&&!log.badPath){log.badPath=1;log.bad.push('НЕВЕРНЫЙ ПУТЬ К ЗВУКУ: '+r.request().url());}const f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);
   if(f==='voice/index.json')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(VIDX)});
   if(f.startsWith('voice/')){const id=f.slice(6).replace('.wav','');log.lastVoice=id;if(VIDX[id]){log.voice.add(id);return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}log.bad.push('нет записи учителя: '+id);return r.fulfill({status:404,body:''});}
   if(f.startsWith('dict/')){const g=f.slice(5);if(LIST.has(g)){log.ok.add('д:'+unf(g));log.dict=(log.dict||0)+1;return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}log.bad.push('нет голоса диктанта: '+unf(g));return r.fulfill({status:404,body:''});}
   if(GIRLS.has(f)){log.ok.add('小美:'+unf(f.slice(5)));return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
   if(LIST.has(f)){log.ok.add(unf(f));return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
   log.bad.push('звука нет в списке: '+unf(f));return r.fulfill({status:404,body:''});});
  await ctx.route(/workers\.dev\/api/,r=>{const u=r.request().url();if(/\/save/.test(u)){try{log.saves.push(JSON.parse(r.request().postData()));}catch(e){}}if(/\/audio\?/.test(u))log.ups.push(u.split('item=')[1]+' '+(r.request().headers()['content-type']||''));
   return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await ctx.route(/\/kartochki\//,r=>r.fulfill({status:200,contentType:'text/html',body:'<html><body>Карточки</body></html>'}));
  await ctx.addInitScript(AUDIO_SPY);await ctx.addInitScript(SR_MOCK);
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
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==9)log.bad.push('в списке '+tiles+' заданий, а не 9');
   const typePy=async(txt,tones)=>{await typeLetters(txt);const rows=await p.$$('.ptk');for(let s=0;s<tones.length;s++)await tap(await rows[s].$(`.pt[data-t="${tones[s]}"]`));};
   await tapS('#go');await sleep(400);
   // ---- 1. d или j: правило → d/j (8) → ji/jie/jiao (8)
   await p.waitForSelector('[data-snd]');await sleep(300);await shot('1-rule');await fits('1 правило');
   for(const b of await p.$$('[data-snd]')){await tap(b);await sleep(120);}
   await en();await tapS('#mn');await sleep(400);
   for(let part=0;part<2;part++)for(let q=0;q<8;q++){await p.waitForSelector('.keys .key');await sleep(250);if(q===0){await shot('1-part'+(part+1));await fits('1 часть '+(part+1));}
    const y0=await ys();const n=await p.$$eval('.keys .key',e=>e.length);if(n!==(part?3:2))log.bad.push('1: клавиш '+n);
    for(let k=0;k<n;k++){await tapS(`.keys .key[data-i="${k}"]`);await sleep(200);if(await p.$('#fb.ok'))break;if(!await p.$('#fb.hint'))log.bad.push('1: ошибка без подсказки');}
    if(!await p.$('#fb.ok')){log.bad.push('1: ответ не принят');break;}
    if(await ys()<y0-5)log.jump.push('1: прыжок');await en();await tapS('#mn');await sleep(250);}
   await done(1);if(!log.dict)log.bad.push('1: голос диктанта не звучал');await next();
   // ---- 2. Ракеты (быстрые)
   await p.waitForSelector('.rkrule');await shot('2-rule');await fits('2 правило');await tapS('#mn');
   const RKT=await p.evaluate(()=>Object.fromEntries(RK.map(x=>[x[0],x[2]])));
   for(let r=0;r<4;r++){await p.waitForSelector('#rkf');await sleep(1200);if(r===0){await shot('2-game');await fits('2 игра');
     const fs=await p.evaluate(()=>{const a=document.querySelector('#rka').getBoundingClientRect();return [a.height];});if(fs[0]<360)log.bad.push('2: поле ракет маленькое '+fs[0]);
     const sp=await p.evaluate(()=>{const el=document.querySelector('#rkf .rk');return el?null:null;});}
    const tone=+(await p.$eval('.rkq b',e=>e.textContent.match(/(\d) тона/)[1]));let wrongDone=r>0;
    for(let t=0;t<600;t++){if(await p.$('.fin-box'))break;
     const tg=await p.evaluate(([T,tone,wr])=>{const FF=document.querySelector('#rkf');if(!FF)return null;const F=FF.getBoundingClientRect();for(const el of document.querySelectorAll('#rkf .rk:not(.boom):not(.gone)')){const c=el.querySelector('.zh').textContent;const b=el.getBoundingClientRect();
       if(b.top>F.top+10&&b.bottom<F.bottom-10&&((T[c]===tone)!==wr))return [b.left+b.width/2,b.top+b.height/2];}return null;},[RKT,tone,!wrongDone]);
     if(tg){if(mobile)await p.touchscreen.tap(tg[0],tg[1]);else await p.mouse.click(tg[0],tg[1]);await sleep(40);
      if(!wrongDone){wrongDone=true;await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('2: неверная ракета без подсказки');await shot('2-hint');}}
     else await sleep(50);}
    await p.waitForSelector('.fin-box',{timeout:5000});await sleep(200);if(r===0)await shot('2-round');await tapS('#mn');}
   await done(2);await next();
   // ---- 3. Тон за 3 секунды: 1-я ошибка, 2-я «не успел», дальше верно; ошибки возвращаются в конце
   await p.waitForSelector('.t3rule');await shot('3-rule');await fits('3 правило');await tapS('#mn');
   const RT=await p.evaluate(()=>Object.fromEntries(RK.map(x=>[x[0],x[2]])));let ncard=0;const seen3=[];
   for(let i=0;i<40;i++){await p.waitForSelector('.t3card, .fin-box');if(await p.$(".fin-box"))break;ncard++;
    const z=await p.$eval('.t3card .zh',e=>e.textContent);seen3.push(z);if(i===0){await shot('3-card');await fits('3 карточка');}
    const y0=await ys();
    if(i===0){const wt=RT[z]===1?2:1;await tapS(`.t3k .key[data-t="${wt}"]`);await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('3: ошибка без подсказки');await shot('3-wrong');}
    else if(i===1){await sleep(3400);if(!/Не успел/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('3: нет «Не успел»');await shot('3-late');}
    else{await tapS(`.t3k .key[data-t="${RT[z]}"]`);await sleep(120);if(!await p.$('#fb.ok'))log.bad.push('3: верный тон не принят '+z);}
    if(await ys()<y0-5)log.jump.push('3: прыжок');
    await p.waitForFunction(n=>{const c=document.querySelector('#cnt');return !c||!c.textContent.startsWith(n+' /');},ncard,{timeout:5000}).catch(()=>{});await sleep(100);}
   if(ncard!==22)log.bad.push("3: карточек "+ncard+' (нужно 20 + 2 повтора)');
   await done(3);await next();
   // ---- 4. Подпиши пиньинь и тоны
   for(let k=0;k<20;k++){await sleep(300);if(await p.$('.fin-box'))break;await p.waitForSelector('.sgw.cur .zh');
    const z=await p.$eval('.sgw.cur .zh',e=>e.textContent);const w=await p.evaluate(z=>{const w=SG_TEXT.find(x=>Array.isArray(x)&&x[0]===z);return sgSyl(w);},z);
    const txt=w.map(s=>s.b).join(''),tn=w.map(s=>s.t);
    if(k===0){await shot('4-q');await fits('4');}
    if(k===1||k===3){await typePy(txt,tn.map(t=>t===4?1:4));await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('4: ошибка без подсказки');
     if(k===3){if(await p.$eval('#pyv',e=>e.textContent))log.bad.push('4: после ошибки поле не очистилось');await typePy(txt,tn.map(t=>t===4?1:4));await tapS('#mn');await sleep(200);if(!/Запомни/.test(await p.$eval('#fb',e=>e.textContent)))log.bad.push('4: после 2 ошибок не показан ответ');await shot('4-show');const y0=await ys();await tapS('#mn');if(await ys()<y0-5)log.jump.push('4: прыжок');continue;}
     for(let i=0;i<txt.length;i++)await tapS('.pk[data-k="⌫"]');}
    await typePy(txt,tn);const y0=await ys();await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('4: '+z+' не принят: '+await p.$eval('#fb',e=>e.textContent));
    if(await ys()<y0-5)log.jump.push('4: прыжок');await tapS('#mn');}
   await done(4);{const t=await p.textContent('.fin-box');if(!/Dàlóng/.test(t)||/大龙/.test(t))log.bad.push('4: имена не пиньинем');}await next();
   // ---- 5. Кто это? Спроси голосом (распознавание подменено, с ошибками)
   await sleep(500);await shot('5-start');await fits('5');
   {const t=await p.$eval('.tsay',e=>e.textContent);if(/你叫什么名字/.test(t))log.bad.push('5: вопрос виден до подсказки');
    await tapS('#ah');await sleep(150);if(!/你叫什么名字/.test(await p.$eval('.tsay',e=>e.textContent)))log.bad.push('5: подсказка не показала иероглифы');
    await tapS('#ah');await sleep(150);if(!/míngzi/.test(await p.$eval('.tsay',e=>e.textContent)))log.bad.push('5: подсказка не показала пиньинь');await shot('5-hint');}
   const fbs=[];let it=0;
   while(it++<160){
    const st=await p.evaluate(()=>{if(document.querySelector('.fin-box'))return {fin:1};const m=document.querySelector('#mic'),n=document.querySelector('#mn');
     return {mic:m?m.textContent:null,micd:m?m.disabled:null,mn:n&&!n.disabled?n.textContent:null};});
    if(st.fin)break;
    if(st.mic!=null&&!st.micd){const y0=await ys();const before=st.mic;await tapS('#mic');
     if(/скажи|Скажи/.test(before)){await p.waitForFunction(()=>{const m=document.querySelector('#mic');return !m||!m.disabled;},null,{timeout:8000});await sleep(150);
      const f=await p.$eval('#fb',e=>e.className+'|'+e.textContent).catch(()=>'');fbs.push(f);if(fbs.length<=4)await shot('5-'+fbs.length);await fits('5 вопрос');}
     if(await ys()<y0-5)log.jump.push('5: страница прыгнула');continue;}
    if(st.mn){await tapS('#mn');await sleep(200);continue;}
    await sleep(300);}
   const nh=fbs.filter(f=>/hint/.test(f)).length,nt=fbs.filter(f=>/tone/.test(f)).length,nok=fbs.filter(f=>/fb ok/.test(f)).length;
   if(nh<2)log.bad.push('5: подсказок после ошибок '+nh+': '+fbs.join(' / '));
   if(nt<2)log.bad.push('5: подсказок по тону '+nt+': '+fbs.filter(f=>/tone/.test(f)).join(' / '));
   if(nt+nok!==9)log.bad.push('5: принято вопросов '+(nt+nok)+' из 9');
   if(!fbs.some(f=>/не поняла слово 名字/.test(f)))log.bad.push('5: нет подсказки про пропущенное 名字');
   {const tl=await p.evaluate(()=>[...document.querySelectorAll('.tlk .tb.ai')].map(e=>e.textContent).join(' ')).catch(()=>'');}
   await done(5);await next();
   // ---- 6. Переведи и напиши: 1-й знак — 3 неверные черты, подсказки; пиньинь фразы; остальное пишем верно
   let nch=0;
   for(let g=0;g<60;g++){await sleep(250);if(await p.$('.fin-box'))break;
    if(await p.$('.trq.done')){if(g<3){await shot('6-sent');await fits('6 фраза');}await tapS('#mn');continue;}
    await p.waitForSelector('#hw');const ch=await p.evaluate(()=>{const T=TR[S.tr6.i];return trHz(T.zh)[S.tr6.c];});
    if(nch===0){await shot('6-start');await fits('6');for(let i=0;i<3;i++)await wrongStroke();if(!await p.$('#fb.hint'))log.bad.push('6: неверная черта без подсказки');
     await tapS('#h0');await sleep(150);if(!await p.$('.trq .py'))log.bad.push('6: пиньинь фразы не показан');
     await tapS('#h1');await sleep(300);if(!/tā/.test(await p.$eval('#trh',e=>e.textContent)))log.bad.push('6: подсказка к знаку пустая');await shot('6-hint1');
     await tapS('#h1');await sleep(300);await shot('6-hint2');}
    await p.evaluate(()=>document.querySelector('#hw').scrollIntoView({block:'center'}));await sleep(200);const y0=await ys();await draw(ch);nch++;await sleep(300);
    if(!await p.$('#fb.ok')&&!await p.$('#fb.hint'))log.bad.push('6: знак '+ch+' не принят');
    await p.waitForFunction(()=>!document.querySelector('.trc.cur')||document.querySelector('.trc.cur.ok')===null,null,{timeout:4000}).catch(()=>{});await sleep(1300);
    if(await ys()<y0-5)log.jump.push('6: прыжок');}
   if(nch!==32)log.bad.push('6: написано знаков '+nch+' из 32');
   await done(6);await next();await shot('itogi-main');
   {const t=await p.textContent('body');if(!/Все 6 заданий сделаны/.test(t))log.bad.push('итоги: не все 6 отмечены');}
   // ---- 11. Мемори (по желанию)
   await tapS('.go[data-n="8"]');await p.waitForSelector('#mg');await sleep(300);await shot('8-start');await fits('8 мемори');
   const MEMx=await p.evaluate(()=>MEM);const by={};MEMx.forEach(([a,ru],i)=>{by[a]=i;by[ru]=i;});
   const cards=await p.$$eval('.mc .mcf',e=>e.map(x=>x.textContent));const b0=cards.findIndex((t,j)=>j>0&&by[t]!==by[cards[0]]);
   await tapS(`.mc[data-j="0"]`);await tapS(`.mc[data-j="${b0}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('8: не та пара без подсказки');await sleep(1100);
   {const used=new Set();for(let j=0;j<cards.length;j++){if(used.has(j))continue;const k=cards.findIndex((t,q)=>q!==j&&!used.has(q)&&by[t]===by[cards[j]]);used.add(j);used.add(k);
    const y0=await ys();await tapS(`.mc[data-j="${j}"]`);await tapS(`.mc[data-j="${k}"]`);await sleep(320);if(await ys()<y0-5)log.jump.push('8: прыжок');}}
   await done(8);await next();
   if(!await p.$('.list'))log.bad.push('после доп. задания 8 не вернулись к списку');
   // ---- 12. Лесенка (по желанию)
   await tapS('.tile[data-n="7"]');await p.waitForSelector('.lad3');await shot('7-start');await fits('7');await tapS('#mn');
   const LWx=await p.evaluate(()=>LW);const W=Object.fromEntries(LWx.map(w=>[w.c,w]));let q2=0,miss2=0;const seen=new Set();
   while(q2<80){await sleep(250);if(await p.$('.fin-box'))break;
    const c=await p.evaluate(()=>window.__lw);const w=W[c];const ph=+(await p.$eval('.lq small',e=>e.textContent.match(/Ступенька (\d)/)[1]));q2++;
    const bad=!seen.has('x'+ph)&&miss2<3;if(!seen.has('s'+ph)){seen.add('s'+ph);await shot('7-ph'+ph);await fits('7 ступенька '+ph);}
    if([1,4,5,7].includes(ph)){const keys=await p.$$('.keys .key');let pick=null,wrong=null;for(const k of keys){const t=(await k.textContent()).trim();const right=[1,5].includes(ph)?t===w.ru:t===c;if(right)pick=k;else wrong=wrong||k;}await tap(bad?wrong:pick);}
    else if(ph===2||ph===6){await p.fill('#an',bad?'кошка':w.acc[0].replace('старш','старший').replace('младш','младший').replace('сестр','сестра'));await tapS('#mn');}
    else if(ph===3){await typePy(bad?'xx':w.syl.join(''),w.tn);await tapS('#mn');}
    else if(ph===8){for(let i=0;i<c.length;i++){await p.waitForSelector('#hw');await sleep(300);await draw(c[i]);await sleep(900);}}
    if(bad){seen.add('x'+ph);miss2++;}
    await en('#mn',25000);const okNow=await p.$('#fb.ok');if(bad&&okNow)log.bad.push('7: ошибка засчитана ('+ph+')');if(!bad&&!okNow)log.bad.push('7: верный не засчитан ('+ph+', '+c+'): '+await p.$eval('#fb',e=>e.textContent));
    await tapS('#mn');}
   if(q2>=80)throw new Error('7: лесенка не закончилась');
   await done(7);await next();
   // ---- 13. Маджонг (по желанию)
   await tapS('.tile[data-n="9"]');await p.waitForSelector('.mjdemo');await fits('9 правила');await shot('9-rule');await tapS('#mn');
   const fr=async()=>(await p.evaluate(()=>__mj())).filter(x=>x.free);const tile=async i=>(await p.$$('#mjb .mt'))[i];
   for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('9 раунд '+(r+1));await shot('9-board-'+r);
    if(r===0){const f=await fr();const a=f[0],bb=f.find(x=>x.r!==a.r);if(bb){await tap(await tile(a.id));await tap(await tile(bb.id));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('9: неверная пара без объяснения');await tap(await tile(bb.id));await sleep(100);}}
    for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
     for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
     if(!pr){await tapS('#bm');await sleep(300);continue;}await tap(await tile(pr[0].id));await tap(await tile(pr[1].id));await sleep(350);}
    if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await tapS('#mn');}}
   await done(9);await next();await shot('end-list');
   const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==9)log.bad.push('список: готово '+dn+' из 9');
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=9;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='dz15'))log.bad.push('сохраняется не в dz15');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: синтез ${log.ok.size} (${[...log.ok].join(' ')}), записей учителя ${log.voice.size}, сохранений ${log.saves.length}, загрузок ${log.ups.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
