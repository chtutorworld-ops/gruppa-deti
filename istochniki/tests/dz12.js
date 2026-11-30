// «Проверяющий» для ДЗ 12: ученик 12 лет проходит все 9 заданий подряд, нарочно ошибается, на телефоне — касаниями.
// Звук сверяется со списками: записи учителя — tests/voice12.json, синтезатор — tools/audio-list.txt.
// node dz11.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/dz-12/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t12dz';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[['phone',390,844,true],['small',360,640,true],['desk',1440,900,false],['desk2',1280,800,false]].filter(v=>!ONLY||v[0]===ONLY);
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const unf=f=>f.replace('.mp3','').split('-').map(h=>String.fromCodePoint(parseInt(h,16))).join('');
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const VIDX=JSON.parse(fs.readFileSync(__dirname+'/voice12.json','utf8'));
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
   if(f.startsWith('dict/')){log.bad.push('голос диктанта в ДЗ 12 не нужен: '+f);return r.fulfill({status:404,body:''});}
   log.bad.push('синтезатор в ДЗ 12 не нужен: '+unf(f));return r.fulfill({status:404,body:''});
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
  const next=async n=>{await tapS('#nx');await sleep(500);};
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');
   const W=await p.evaluate(()=>Object.fromEntries(WORDS.map(w=>[w[0],w])));
   // ---- 1. карточки
   await tapS('.tile[data-n="1"]');await p.waitForSelector('.kc1');await fits('1');await shot('1-start');
   if(!await p.$eval('#mn',e=>e.disabled))log.bad.push('1: «дальше» открыто без карточек');
   const href=await p.$eval('#go',e=>e.href);if(!/\/kartochki\/\?name=.+#3$/.test(href))log.bad.push('1: ссылка на карточки '+href);
   await p.evaluate(()=>{localStorage.setItem('zh-kc12-done',JSON.stringify({3:'100%'}));dispatchEvent(new Event('focus'));});await sleep(200);
   await en();await tapS('#mn');await done(1);await next();
   // ---- 2. ключ прорастает
   for(let g=0;g<200;g++){if(await p.$('.fin-box'))break;await p.waitForSelector('#mn');await sleep(150);
    if(await p.$('.gk')){if(g===0){await fits('2 ключ');await shot('2-key');}await tapS('#mn');continue;}
    if(await p.$('.gw')){await en('#mn',8000);if(g<3){await fits('2 слово');await shot('2-word-'+g);}const y0=await ys();await tapS('#mn');await sleep(100);if(await ys()<y0-5)log.jump.push('2: прыжок наверх');continue;}
    if(await p.$('.gq')){const c=await p.$eval('.gq svg',e=>e.getAttribute('aria-label'));const ru=W[c][2];await fits('2 вопрос');
     const btns=await p.$$('.gqk');let right=null,wrong=null;for(const b of btns){const t=await b.textContent();if(t===ru)right=b;else wrong=wrong||b;}
     if(!right)throw new Error('2: нет ответа '+ru);if(g<12&&wrong){await tap(wrong);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('2: ошибка без подсказки');await shot('2-hint');}
     await tap(right);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('2: верный ответ не принят');await en();await tapS('#mn');continue;}
    await sleep(200);}
   await done(2);await next();
   // ---- 3. подбери ключ и напиши
   for(let k=0;k<10;k++){await p.waitForSelector('.fk');await sleep(200);await fits('3.'+(k+1));const c=await p.$eval('#fz svg',e=>e.getAttribute('aria-label'));const K=W[c][3];
    if(k===0){await shot('3-start');await tapS(`.fk:not([data-k="${K}"])`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('3: неверный ключ без подсказки');}
    await tapS(`.fk[data-k="${K}"]`);await p.waitForSelector('#hw svg',{timeout:8000});await sleep(300);await fits('3.'+(k+1)+' пишет');
    if(k===0){await shot('3-write');await wrongStroke();if(!await p.$('#fb.hint'))log.bad.push('3: неверная черта без подсказки');}
    if(k===1){await tapS('#hn');await p.waitForSelector('#hw svg');await sleep(300);await shot('3-hint');}
    const y0=await ys();await draw(K);await sleep(900);if(Math.abs(await ys()-y0)>5)log.jump.push('3: страница сдвинулась после ключа '+y0+'→'+(await ys()));
    if(!await p.$('#fz .kk'))log.bad.push('3: иероглиф не собран');if(k===0)await shot('3-done');await en();await tapS('#mn');}
   await done(3);await next();
   // ---- 4. пары n / ng
   for(let g=0;g<3;g++){await p.waitForSelector('.nr');await fits('4 правило '+g);if(g===0)await shot('4-rule');await tapS('#mn');
    for(let i=0;i<4;i++){await p.waitForSelector('.npk');await fits('4 пара');if(g===0&&i===0)await shot('4-pair');
     if(!await p.$eval('#mn',e=>e.disabled))log.bad.push('4: дальше без прослушивания');
     for(const b of await p.$$('.npk')){await tap(b);await sleep(250);}await en();await tapS('#mn');}}
   await done(4);await next();
   // ---- 5. носовой или нет
   await p.waitForSelector('.nr');await fits('5 правило');await tapS('#mn');
   for(let k=0;k<16;k++){await p.waitForSelector('.nk');await sleep(500);await fits('5.'+(k+1));const id=log.lastVoice;if(!/^[a-z]+[1-4]$/.test(id||''))throw new Error('5: не услышал запись');
    const ng=/ng[1-4]$/.test(id);if(k===0){await shot('5-q');await tapS(`.nk[data-v="${ng?0:1}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('5: ошибка без подсказки');await shot('5-hint');}
    await tapS(`.nk[data-v="${ng?1:0}"]`);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('5: '+id+' не принят');await en();log.lastVoice=null;await tapS('#mn');}
   await done(5);await next();
   // ---- 6. пиньинь на слух
   await p.waitForSelector('.pyd',{timeout:8000});
   for(let k=0;k<10;k++){await sleep(450);await fits('6.'+(k+1));const id=log.lastVoice;const m=/^([a-z]+)([1-4])$/.exec(id||'');if(!m)throw new Error('6: не услышал запись учителя');
    if(k===0){await typePy('xx',1);const y0=await ys();await tapS('#mn');await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('6: ошибка без подсказки');if(await ys()<y0-5)log.jump.push('6: прыжок');await shot('6-hint');
     for(let i=0;i<2;i++)await tap(await p.$('.pk[data-k="⌫"]'));}
    await typePy(m[1],+m[2]);await tapS('#mn');await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('6: '+id+' не принят');await en();await tapS('#mn');await sleep(100);}
   await done(6);await next();
   // ---- 7. маджонг
   await p.waitForSelector('.mjdemo');await fits('7 правила');await shot('7-rule');await tapS('#mn');
   const RAD=await p.evaluate(()=>{const o={};for(const [r,l] of Object.entries(MJ_RADS))l.forEach(c=>o[c]=r);return o;});
   const fr=async()=>p.$$eval('#mjb .mt',e=>e.map((x,i)=>({c:x.getAttribute('aria-label'),i,free:x.classList.contains('free')&&!x.classList.contains('gone')})).filter(x=>x.free));
   const tile=async i=>(await p.$$('#mjb .mt'))[i];
   for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('7 раунд '+(r+1));await shot('7-board-'+r);
    if(r===0){const bl=await p.$('#mjb .mt.blk');if(bl){await tap(bl);await sleep(150);const t=await p.$eval('#mjm',e=>e.textContent);if(!/зажата/.test(t))log.bad.push('7: нажатие на зажатую без объяснения');}
     const f=await fr();const a=f[0],b=f.find(x=>RAD[x.c]!==RAD[a.c]);
     if(b){await tap(await tile(a.i));await tap(await tile(b.i));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('7: неверная пара без объяснения');await shot('7-wrong');await tap(await tile(b.i));await sleep(100);}
     await tapS('#bh');await sleep(200);if(!await p.$('.mt.hint'))log.bad.push('7: подсказка не подсветила');}
    for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
     for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(RAD[f[i].c]===RAD[f[j].c]){pr=[f[i],f[j]];break;}
     if(!pr){await tapS('#bm');await sleep(300);continue;}
     await tap(await tile(pr[0].i));await tap(await tile(pr[1].i));await sleep(350);if(g===0&&r===0)await shot('7-match');}
    if(await p.$('#mjb .mt:not(.gone)'))console.log('MJ',v,JSON.stringify(await p.evaluate(()=>__mj())),await p.$eval('#mjm',e=>e.textContent));if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await shot('7-round');await tapS('#mn');}}
   await done(7);await tapS('#nx');await sleep(500);await shot('8-itogi');
   const t=await p.textContent('body');if(!/Все 7 заданий сделаны/.test(t))log.bad.push('итоги: не все задания отмечены');
   await tapS('#go');await sleep(300);const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==7)log.bad.push('список: готово '+dn+' из 7');
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=7;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков синтезатора ${log.ok.size}, записей учителя ${log.voice.size}, сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
