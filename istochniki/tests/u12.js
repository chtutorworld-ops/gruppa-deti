// «Проверяющий» для заданий урока 12: ученик 12 лет проходит все 4 задания, нарочно ошибается, на телефоне — касаниями.
// Звук сверяется со списками: записи учителя — tests/voice10.json, синтезатор — tools/audio-list.txt.
// node dz11.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/urok-12/zadaniya/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t12';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[['phone',390,844,true],['small',360,640,true],['desk',1440,900,false],['desk2',1280,800,false]].filter(v=>!ONLY||v[0]===ONLY);
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const unf=f=>f.replace('.mp3','').split('-').map(h=>String.fromCodePoint(parseInt(h,16))).join('');
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const VIDX=JSON.parse(fs.readFileSync(__dirname+'/voice10.json','utf8'));
// записи in / ing (Дарья записывает к уроку 12): NOVOICE=1 — проверить, что без них диктант не ломается
if(!process.env.NOVOICE)'bin1 bing1 pin1 ping1 min2 ming2 lin2 ling2 nin2 ning2 pin2 ping2 lin3 ling3 min3 ming3 bin4 bing4 lin4 ling4 ting1 ding4'.split(' ').forEach(i=>VIDX[i]=1);
const WAV=fs.readFileSync(__dirname+'/tone.wav');
const RU2Z={'ты':'你','я':'我','хорошо':'好','звать':'叫','мама':'妈','папа':'爸','он':'他','она':'她','много (людей)':'们','вопросительная частица':'吗','являться · да':'是','не':'不'};
const PY={'你':['ni',3],'我':['wo',3],'好':['hao',3],'叫':['jiao',4],'妈':['ma',1],'爸':['ba',4],'他':['ta',1],'她':['ta',1],'们':['men',0],'吗':['ma',0],'是':['shi',4],'不':['bu',4]};
const PHR={'不是':[['bu',2],['shi',4]],'你们好':[['ni',3],['men',0],['hao',3]],'她是我妈妈':[['ta',1],['shi',4],['wo',3],['ma',1],['ma',0]]};
const BLD={'妈':['女','马'],'吗':['口','马'],'他':['亻','也'],'她':['女','也'],'们':['亻','门'],'你':['亻','尔'],'好':['女','子'],'叫':['口','丩'],'爸':['父','巴']};
const ERR={'她是我爸爸。':['c',0],'她是你妈妈。':['g',5],'他不是我爸爸。':['c',1],'吗你是我妈妈？':['c',0],'她是我妈妈。':['g',1],'她是妈妈。':['g',2],'他是我爸爸妈妈。':['g',1],'他是你妈妈吗？':['c',0]};
const PYM={'mā':'妈','ma':'吗','tā':null};

async function main(){const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});let allBad=0;
 for(const [v,w,h,mobile] of VIEWS){
  const log={bad:[],err:[],ok:new Set(),voice:new Set(),saves:[],aud:[],lastVoice:null,jump:[]};
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await ctx.route(/\/audio\//,r=>{const f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);
   if(f==='voice/index.json')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(VIDX)});
   if(f.startsWith('voice/')){const id=f.slice(6).replace('.wav','');log.lastVoice=id;if(VIDX[id]){log.voice.add(id);return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}log.bad.push('нет записи учителя: '+id);return r.fulfill({status:404,body:''});}
   if(f.startsWith('dict/')){log.bad.push('голос диктанта в ДЗ 11 не нужен: '+f);return r.fulfill({status:404,body:''});}
   if(LIST.has(f)){log.ok.add(unf(f));return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
   log.bad.push('звука нет в списке: '+unf(f));return r.fulfill({status:404,body:''});});
  await ctx.route(/workers\.dev\/api/,r=>{const u=r.request().url();if(/\/save/.test(u)){try{log.saves.push(JSON.parse(r.request().postData()));}catch(e){}}if(/\/audio/.test(u))log.aud.push(u.split('item=')[1]);
   return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await ctx.addInitScript(AUDIO_SPY);
  const p=await ctx.newPage();p.on('pageerror',e=>log.err.push('pageerror: '+e.message));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::|NotSupportedError|NotAllowedError|play\(\)/.test(m.text()))log.err.push('console: '+m.text());});
  const cdp=mobile?await ctx.newCDPSession(p):null;
  const shot=async n=>{if(process.env.TRACE)console.log('  · '+n);try{await p.screenshot({path:`${OUT}/${v}-${n}.png`});}catch(e){log.bad.push('страница закрылась на снимке '+n);}};
  const tap=async(el)=>{await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();if(!bb)throw new Error('нет коробки');if(mobile)await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);else await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);};
  const tapS=async sel=>{const el=await p.$(sel);if(!el)throw new Error('нет '+sel);await tap(el);};
  const en=async(sel='#mn',ms=15000)=>p.waitForFunction(s=>{const e=document.querySelector(s);return e&&!e.disabled;},sel,{timeout:ms});
  const fits=async tag=>{const o=await p.evaluate(()=>{const pan=document.querySelector('.pan');const r=pan?pan.getBoundingClientRect():null;const m=document.querySelector('#mn');const mb=m?m.getBoundingClientRect():null;
    return {hx:document.documentElement.scrollWidth-innerWidth,ptop:r?r.top:0,mb:mb?mb.bottom-innerHeight:null,h:innerHeight};});
   if(o.hx>2)log.bad.push(tag+': горизонтальная прокрутка '+o.hx+'px');
   if(o.ptop>40||o.ptop<-4)log.bad.push(tag+': задание не в начале экрана (верх '+Math.round(o.ptop)+'px)');
   if(o.mb!=null&&o.mb>2&&v!=='small')log.bad.push(tag+': главная кнопка ниже экрана на '+Math.round(o.mb)+'px');};
  const ys=async()=>p.evaluate(()=>scrollY);
  // письмо черт: телефон — настоящими касаниями (CDP), компьютер — мышью
  const strokeLine=async pts=>{if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pts[0][0],y:pts[0][1]}]});
    for(const q of pts.slice(1)){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:q[0],y:q[1]}]});await sleep(12);}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else{await p.mouse.move(...pts[0]);await p.mouse.down();for(const q of pts.slice(1))await p.mouse.move(...q,{steps:3});await p.mouse.up();}await sleep(130);};
  const draw=async ch=>{const info=await p.evaluate(ch=>{const el=document.querySelector('#hw');const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,med:HZDATA[ch].medians};},ch);
   const sz=info.w,pad=sz*.08,sc=(sz-2*pad)/1024;
   for(const m of info.med){const pts=[];for(let i=0;i<m.length;i++){const a=m[i],bq=m[i+1];pts.push([info.x+pad+a[0]*sc,info.y+pad+(900-a[1])*sc]);if(bq)for(let t=1;t<4;t++)pts.push([info.x+pad+(a[0]+(bq[0]-a[0])*t/4)*sc,info.y+pad+(900-(a[1]+(bq[1]-a[1])*t/4))*sc]);}await strokeLine(pts);}};
  const wrongStroke=async()=>{const r=await p.evaluate(()=>{const b=document.querySelector('#hw').getBoundingClientRect();return [b.left,b.top,b.width];});
   await strokeLine([[r[0]+r[2]*.92,r[1]+r[2]*.08],[r[0]+r[2]*.6,r[1]+r[2]*.4],[r[0]+r[2]*.3,r[1]+r[2]*.7],[r[0]+r[2]*.08,r[1]+r[2]*.92]]);await sleep(200);};
  const typePy=async(txt,tone)=>{for(const ch of txt){const k=await p.$(`.pk[data-k="${ch}"]`);await tap(k);}await tap(await p.$(`.pt[data-t="${tone}"]`));};
  const done=async n=>{await p.waitForFunction(n=>{const h=document.querySelector('.fin-box h2');return h&&h.textContent.includes('Задание '+n+' сделано');},n,{timeout:30000});await shot(n+'-fin');};
  const next=async n=>{await tapS('#nx');await sleep(500);};  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');
   // ---- 1. повторяем ключи
   await tapS('.tile[data-n="1"]');
   await p.waitForSelector('.kgrid');await shot('1-start');await fits('1 начало');
   const kn=await p.$$eval('.kgrid .kyc',e=>e.length);if(kn!==10)log.bad.push('1: на экране знакомства '+kn+' ключей, а не 10');
   await tapS('#mn');const K2=await p.evaluate(()=>KEYS.map(K=>[K[0],K[1],K[2].map(h=>h[0])]));const seenK=new Set();let qk=0,missK=0;
   while(qk<60){await sleep(220);if(await p.$('.fin-box'))break;
    const c=await p.$eval('.kb.cur .zh',e=>e.textContent).catch(()=>null);if(!c)throw new Error('1: нет текущего ключа');const K=K2.find(k=>k[0]===c);
    const ph=+(await p.$eval('.lq small',e=>e.textContent.match(/Ступенька (\d)/)[1]));qk++;
    if(!seenK.has('s'+ph)){seenK.add('s'+ph);await shot('1-ph'+ph);await fits('1 ступенька '+ph);}
    const bad=!seenK.has('x'+ph)&&missK<3;const keys=await p.$$('.keys .key');let pick=null,wrong=null;
    for(const k of keys){const t=(await k.textContent()).trim();const right=ph===1?t===K[1]:ph===2?t===K[0]:K[2].includes(t);if(right)pick=pick||k;else wrong=wrong||k;}
    if(!pick)throw new Error('1: нет верного варианта, ступенька '+ph+' '+c);
    const y0=await ys();await tap(bad?wrong:pick);if(bad){seenK.add('x'+ph);missK++;}
    await en('#mn');const okNow=await p.$('#fb.ok');if(bad&&okNow)log.bad.push('1: ошибка засчитана');if(!bad&&!okNow)log.bad.push('1: верный ответ не засчитан '+c+' '+ph);
    if(!await p.$('.khost svg'))log.bad.push('1: после ответа не показан иероглиф с ключом');
    if(bad&&!seenK.has('h'+ph)){seenK.add('h'+ph);await shot('1-err'+ph);await fits('1 ошибка '+ph);}
    if(await ys()<y0-5)log.jump.push('1: страница прыгнула наверх');await tapS('#mn');}
   if(qk>=60)throw new Error('1: ключи не закончились');
   await done(1);await next();
   // ---- 2. игра «Поймай иероглиф» (из ДЗ 11)
   await p.waitForSelector('.lvdemo');await shot('2-rule');await tapS('#mn');
   for(let r=0;r<12;r++){await p.waitForSelector('.lvq b');await sleep(300);if(r===0){await fits('2 игра');await shot('2-game');}
    const q=await p.$eval('.lvq b',e=>e.textContent.trim());
    const c=q.startsWith('«')?RU2Z[q.replace(/^«|»$/g,'')]:null;const tgtPy=c?null:q;
    const want=c||await p.evaluate(py=>{const H=HZ.find(h=>toned(h[1],h[2])===py);return H&&H[0];},tgtPy);
    if(r===0){for(let t=0;t<40;t++){const ok=await p.evaluate(()=>{const W=document.querySelector('.lvw').getBoundingClientRect();return [...document.querySelectorAll('.lvw .lv-card')].some(c=>{const r=c.getBoundingClientRect();return r.left>W.left+20&&r.right<W.right-20;});});if(ok)break;await sleep(100);}
     const bb=await p.evaluate(w=>{const W=document.querySelector('.lvw').getBoundingClientRect();const c=[...document.querySelectorAll('.lvw .lv-card')].find(c=>{const r=c.getBoundingClientRect();return c.dataset.z!==w&&r.left>W.left+20&&r.right<W.right-20;});const r=c.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},want);
     if(mobile)await p.touchscreen.tap(bb[0],bb[1]);else await p.mouse.click(bb[0],bb[1]);await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('2: промах без подсказки');await shot('2-miss');}
    let hit=false;
    for(let t=0;t<220&&!hit;t++){const bb=await p.evaluate(w=>{const W=document.querySelector('.lvw').getBoundingClientRect();const c=[...document.querySelectorAll('.lvw .lv-card')].find(c=>{const r=c.getBoundingClientRect();return c.dataset.z===w&&r.left>W.left+30&&r.right<W.right-30;});if(!c)return null;const r=c.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},want);
     if(bb){if(mobile)await p.touchscreen.tap(bb[0],bb[1]);else await p.mouse.click(bb[0],bb[1]);await sleep(150);hit=!!await p.$('.lv-card.lv-ok');}else await sleep(80);}
    if(!hit)throw new Error('2: не поймал '+want+' ('+q+')');
    await sleep(1300);}
   await done(2);await next();
   // ---- 3. лесенка 是 不 吗
   await p.waitForSelector('.lad3');await shot('3-start');await fits('3 начало');await tapS('#mn');
   const ACC={'是':'являться','不':'не','吗':'вопросительная частица'},PYL={'是':['shi',4],'不':['bu',4],'吗':['ma',0]},RU={'是':'являться · да','不':'не','吗':'вопросительная частица'};
   let q2=0,miss2=0;const seen=new Set();
   while(q2<80){await sleep(250);
    if(await p.$('.fin-box'))break;
    const c=await p.$eval('.ldr.cur .zh',e=>e.textContent).catch(()=>null);if(!c)throw new Error('3: нет текущего слова');
    const ph=+(await p.$eval('.lq small',e=>e.textContent.match(/Ступенька (\d)/)[1]));q2++;
    const bad=!seen.has('x'+ph)&&miss2<3;
    if(!seen.has('s'+ph)){seen.add('s'+ph);await shot('3-ph'+ph);await fits('3 ступенька '+ph);}
    const y0=await ys();
    if([1,4,5,7].includes(ph)){const keys=await p.$$('.keys .key');let pick=null,wrong=null;
     for(const k of keys){const t=(await k.textContent()).trim();const right=[1,5].includes(ph)?t===RU[c]:t===c;if(right)pick=k;else wrong=wrong||k;}
     if(!pick)throw new Error('3: нет верного варианта на ступеньке '+ph);
     await tap(bad?wrong:pick);}
    else if(ph===2||ph===6){await p.fill('#an',bad?'кошка':ACC[c]);await tapS('#mn');}
    else if(ph===3){await typePy(bad?'sa':PYL[c][0],bad?1:PYL[c][1]);await tapS('#mn');}
    else if(ph===8){if(bad){await tapS('#dk');}else{await draw(c);}}
    if(bad){seen.add('x'+ph);miss2++;}
    await en('#mn',25000);
    const okNow=await p.$('#fb.ok');if(bad&&okNow)log.bad.push('3: нарочная ошибка засчитана (ступенька '+ph+')');if(!bad&&!okNow)log.bad.push('3: верный ответ не засчитан (ступенька '+ph+', '+c+')');
    if(await ys()<y0-5)log.jump.push('3: страница прыгнула наверх');
    await tapS('#mn');}
   if(q2>=80)throw new Error('3: лесенка не закончилась');
   if(!seen.has('s8'))log.bad.push('3: до ступеньки 8 не дошли');
   await done(3);await next();
   // ---- 4. расставь тоны
   await p.waitForSelector('.tdlg');await shot('4-part1');await fits('4 часть 1');
   const T4=await p.evaluate(()=>TSYL.map(x=>x.t));const NF=await p.evaluate(()=>TSYL.map((x,i)=>x.fix?-1:i).filter(i=>i>=0));const BADI=[NF[1],NF[6],NF[25]];let wrongs=0;
   const fx=await p.$$eval('.tsy.fix',e=>e.length);if(!fx)log.bad.push('4: имена не показаны с готовыми тонами');
   for(let part=0;part<2;part++){
    for(let g=0;g<60;g++){const cur=await p.$('.tsy.cur:not(.set)');if(!cur)break;const i=+(await cur.getAttribute('data-i'));
     const bad=BADI.includes(i);const t=bad?(T4[i]===1?2:1):T4[i];if(bad)wrongs++;
     const y0=await ys();await tapS(`.tkey[data-t="${t}"]`);await sleep(60);if(await ys()<y0-5)log.jump.push('4: страница прыгнула');}
    const mnOk=await p.$eval('#mn',e=>!e.disabled);if(!mnOk)throw new Error('4: кнопка не открылась в части '+(part+1));
    const vis=await p.evaluate(()=>{const r=document.querySelector('.tpad').getBoundingClientRect();return r.bottom<=innerHeight+2&&r.top>=0;});if(!vis)log.bad.push('4: пульт с тонами не виден на экране');
    await shot('4-part'+(part+1)+'-full');await tapS('#mn');await sleep(400);}
   await p.waitForSelector('.tres');await shot('4-check');
   const nb=await p.$$eval('.tsy.bad',e=>e.length);if(nb!==wrongs)log.bad.push(`4: ошибок красным ${nb}, а ошибся ${wrongs}`);
   const nw=await p.$$eval('.twr',e=>e.length);if(!nw)log.bad.push('4: нет списка слов с правильными тонами');
   await p.screenshot({path:`${OUT}/${v}-4-check-full.png`,fullPage:true});
   await tapS('#mn');await done(4);await next();
   // ---- 5. диктант
   await p.waitForSelector('.dpair',{timeout:8000});await shot('5-rule');await fits('5 правило');await tapS('#mn');
   const nItems=(await p.evaluate(()=>DICT)).filter(i=>VIDX[i]).length;
   for(let k=0;k<nItems;k++){await p.waitForSelector('.pyd');await sleep(450);await fits('5.'+(k+1));const id=log.lastVoice;const m=/^([a-z]+)([1-4])$/.exec(id||'');if(!m)throw new Error('5: не услышал запись учителя');
    if(k===0){await shot('5-dict');const fin=m[1].endsWith('ing')?m[1].slice(0,-1):m[1]+'g';await typePy(fin,+m[2]);const y0=await ys();await tapS('#mn');await sleep(250);
     const h=await p.$eval('#fb',e=>e.textContent).catch(()=>'');if(!/in или ing/.test(h))log.bad.push('5: нет подсказки in/ing: '+h);if(await ys()<y0-5)log.jump.push('5: страница прыгнула');await shot('5-hint');
     for(let i=0;i<8;i++){const bs=await p.$('.pk.bs');await tap(bs);}}
    await typePy(m[1],+m[2]);await tapS('#mn');await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('5: верный ответ не принят '+id);await tapS('#mn');}
   await done(5);await tapS('#nx');await sleep(500);await shot('6-itogi');
   const t=await p.textContent('body');if(!/Все 5 заданий сделаны/.test(t))log.bad.push('итоги: не все задания отмечены');
   await tapS('#go');await sleep(300);const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==5)log.bad.push('список: готово '+dn+' из 5');

  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=5;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков синтезатора ${log.ok.size} (${[...log.ok].join('')}), записей учителя ${log.voice.size}, сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
