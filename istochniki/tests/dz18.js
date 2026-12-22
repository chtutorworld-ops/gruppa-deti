// «Проверяющий» для ДЗ 17: все 11 заданий + мемори по желанию, нарочно с ошибками.
// Ученик 12 лет: нарочно ошибается (не та черта, «не помню — покажи», не та пара), на телефоне — касаниями.
// node u13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/dz-18/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/d18';fs.mkdirSync(OUT,{recursive:true});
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
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==9)log.bad.push('в списке '+tiles+' плиток, ждали 9');
   {const t=await p.textContent('body');if(!/Повторение/.test(t)||!/По желанию/.test(t))log.bad.push('список: нет блоков «Повторение» / «По желанию»');}
   // ---- 1. j, q или x?: правило (все 12 карточек), 12 вопросов, 2 ошибки нарочно
   await tapS('.tile[data-n="1"]');await p.waitForSelector('.jq18r');await sleep(300);await shot('1-rule');await fits('1 правило');
   if(!await p.$('#mn[disabled]'))log.bad.push('1: «Дальше» открыт до прослушивания');
   for(const b of await p.$$('.jq18k'))await tap(b);await sleep(200);await en();await tapS('#mn');
   {const POOL=await p.evaluate(()=>Object.fromEntries(Object.entries(JQX_POOL).flatMap(([i,a])=>a.map(([py,c])=>[c,i]))));
    for(let q=0;q<12;q++){await p.waitForSelector('.jq18b');await sleep(500);if(q===0){await shot('1-q');await fits('1 вопрос');}
     const y0=await ys();const c=log.last;const ini=POOL[c];if(!ini){log.bad.push('1: не звучал слог ('+c+')');break;}
     if(q<2){const w=['j','q','x'].find(x=>x!==ini);await tapS('.jq18b.'+w);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('1: ошибка без подсказки');if(q===0)await shot('1-hint');}
     await tapS('.jq18b.'+ini);await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('1: верный ответ не принят '+c);
     if(await ys()<y0-5)log.jump.push('1: прыжок');await en();await tapS('#mn');}}
   await done(1);await next();
   // ---- 2. Карточки тонов: 2 ошибки нарочно → эти слова в конце ещё раз
   {const KTx=await p.evaluate(()=>Object.fromEntries(KT.map(x=>[x[0],toneOf(x[1])])));const N=Object.keys(KTx).length;let q=0,wrong=0,re=0;
    while(q<60){await p.waitForSelector('.kt18k .key:not([disabled])',{timeout:8000});await sleep(150);
     const z=await p.$eval('#ktz',e=>e.textContent);const cnt=await p.$eval('#cnt',e=>e.textContent).catch(()=>'');if(/ещё раз/.test(cnt))re++;
     {const py=await p.$eval('#ktp',e=>e.textContent);if(/[āáǎàēéěèīíǐìōóǒòūúǔù]/.test(py))log.bad.push('2: пиньинь с тоном до ответа '+py);}
     if(q===0){await shot('2-card');await fits('2 карточка');}
     const y0=await ys();const t=KTx[z];const bad=wrong<2&&q<5&&!/ещё раз/.test(cnt);
     await tapS(`.kt18k .key[data-t="${bad?t%4+1:t}"]`);await sleep(200);
     if(bad){wrong++;if(!await p.$('#fb.hint'))log.bad.push('2: ошибка без подсказки');if(wrong===1)await shot('2-hint');}
     else if(!await p.$('#fb.ok'))log.bad.push('2: верный тон не принят '+z);
     if(q===0)await shot('2-ok');
     if(await ys()<y0-5)log.jump.push('2: прыжок');await fits('2 ответ');q++;
     const last=await p.$eval('#mn',e=>e.textContent);await tapS('#mn');await sleep(250);if(/Готово/.test(last))break;}
    if(re!==2)log.bad.push('2: ошибочные слова вернулись '+re+' раз(а), ждали 2');if(q!==N+2)log.bad.push('2: карточек '+q+', ждали '+(N+2));}
   await done(2);await next();
   // ---- 3. Тоны в диалоге: одна ошибка нарочно
   for(let part=0;part<2;part++){await p.waitForSelector('.tdlg .tsy');await sleep(250);await shot('4-part'+part);await fits('4 часть '+(part+1));
    const ids=await p.$$eval('button.tsy',e=>e.map(b=>+b.dataset.i));const T=await p.evaluate(()=>TSYL.map(x=>x.t));
    const y0=await ys();
    for(let j=0;j<ids.length;j++){const t=(part===0&&j===0)?(T[ids[j]]+1)%5:T[ids[j]];await tapS(`.tpad .tkey[data-t="${t}"]`);}
    if(await ys()<y0-5)log.jump.push('4: прыжок');await en();await tapS('#mn');await sleep(300);}
   {await p.waitForSelector('.tres');const t=await p.$eval('.tres',e=>e.textContent);const TQ=await p.evaluate(()=>TQ);if(!t.includes('Верно '+(TQ-1)+' из '+TQ))log.bad.push('4: итог проверки «'+t+'»');
    if(!await p.$('.twl'))log.bad.push('4: нет «Запомни, как правильно»');await shot('4-check');await tapS('#mn');}
   await done(3);await next();
   // ---- 9. Собери фразу
   {const SQx=await p.evaluate(()=>SQ);
    for(let k=0;k<SQx.length;k++){await p.waitForSelector('#sqb .sqt');await sleep(200);const ru=(await p.$eval('.sqq',e=>e.textContent)).replace(/[«»]/g,'');const it=SQx.find(x=>x[0]===ru);
     if(!it)throw new Error('4: не найдена фраза '+ru);if(k===0){await shot('4-q');await fits('4');}
     const put=async t=>{const els=await p.$$('#sqb .sqt[data-i]');for(const e of els){if((await e.$eval('.zh',x=>x.textContent))===t){await tap(e);return;}}throw new Error('4: нет плитки '+t);};
     if(k<2){for(const t of it[1].slice(0,-1).concat(it[2]))await put(t);await tapS('#mn');await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('4: ошибка без подсказки');await shot('4-hint'+k);
      while(await p.$('#sql .sqt'))await tapS('#sql .sqt');}
     const y0=await ys();for(const t of it[1])await put(t);await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('4: не принято '+ru);
     if(await ys()<y0-5)log.jump.push('4: прыжок');await tapS('#mn');}}
   await done(4);await next();
   // ---- 5–6 «Повторение» (обязательные), 7 — первые слова по желанию
   const openOpt=async n=>{await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(400);await tapS(`.tile[data-n="${n}"]`);await sleep(400);};
   for(const [n,k] of [[5,'rec'],[6,'new'],[7,'old']]){
    await openOpt(n);await p.waitForSelector('.lad3');await shot(n+'-start');await fits(n+' лесенка');
    {const t=await p.$eval('#sub',e=>e.textContent);if(!/Повторение/.test(t))log.bad.push(n+': подзаголовок без «Повторение»: '+t);}
    await tapS('#mn');
    const LWx=await p.evaluate(k=>window.LWB[k].w,k);const W=Object.fromEntries(LWx.map(w=>[w.c,w]));let q2=0,miss2=0;const seen=new Set();
    while(q2<120){await sleep(220);if(await p.$('.fin-box'))break;
     const c=await p.evaluate(()=>window.__lw);const w=W[c];if(!w)throw new Error(n+': слово не из своего блока '+c);const ph=+(await p.$eval('.lq small',e=>e.textContent.match(/Ступенька (\d)/)[1]));q2++;
     const bad=!seen.has('x'+ph)&&miss2<2&&n===5;if(!seen.has('s'+ph)){seen.add('s'+ph);if(n===5)await shot(n+'-ph'+ph);await fits(n+' ступенька '+ph);}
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
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(400);await tapS('#go');await sleep(300);await shot('itogi');if(!/Все 6 заданий сделаны/.test(await p.textContent('body')))log.bad.push('итоги: не все 6 отмечены');
   // ---- 8. Мемори
   await openOpt(8);await p.waitForSelector('#mg .mc');await sleep(300);await shot('8-start');await fits('8 мемори');
   {const cards=await p.$$eval('#mg .mc',e=>e.map(b=>b.querySelector('.mcf').textContent));const M=await p.evaluate(()=>MEM);const pairOf={};M.forEach(([a,ru],i)=>{pairOf[a]=i;pairOf[ru]=i;});
    const by={};cards.forEach((t,j)=>{(by[pairOf[t]]=by[pairOf[t]]||[]).push(j);});
    await tapS('.mc[data-j="'+by[0][0]+'"]');await tapS('.mc[data-j="'+by[1][0]+'"]');await sleep(300);if(!await p.$('#fb.hint'))log.bad.push('8: не пара без подсказки');await sleep(1100);
    for(const k of Object.keys(by)){await tapS('.mc[data-j="'+by[k][0]+'"]');await tapS('.mc[data-j="'+by[k][1]+'"]');await sleep(350);}}
   await done(8);
   // ---- 9. Маджонг ключей
   await openOpt(9);await p.waitForSelector('.mjdemo');await fits('9 правила');await shot('9-rule');await tapS('#mn');
   {const fr=async()=>(await p.evaluate(()=>__mj())).filter(x=>x.free);const tile=async i=>(await p.$$('#mjb .mt'))[i];
    for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('9 раунд '+(r+1));await shot('9-board-'+r);
     if(r===0){const f=await fr();const a=f[0],bb=f.find(x=>x.r!==a.r);if(bb){await tap(await tile(a.id));await tap(await tile(bb.id));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('9: неверная пара без объяснения');await tap(await tile(bb.id));await sleep(100);}}
     for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
      for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
      if(!pr){await tapS('#bm');await sleep(300);continue;}await tap(await tile(pr[0].id));await tap(await tile(pr[1].id));await sleep(350);}
     if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await tapS('#mn');}}}
   await done(9);await shot('9-fin');
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(400);await shot('end-list');

  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=9;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='dz18'))log.bad.push('сохраняется не в dz17');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков ${log.ok.size} (${[...log.ok].join(' ')}), сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
