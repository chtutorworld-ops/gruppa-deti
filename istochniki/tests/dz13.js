// «Проверяющий» для ДЗ 13: ученик 12 лет проходит все 9 заданий подряд, нарочно ошибается, на телефоне — касаниями.
// Звук сверяется со списками: записи учителя — tests/voice12.json, синтезатор — tools/audio-list.txt.
// node dz13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/dz-13/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t13dz';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[['phone',390,844,true],['small',360,640,true],['desk',1440,900,false],['desk2',1280,800,false]].filter(v=>!ONLY||v[0]===ONLY);
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const unf=f=>f.replace('.mp3','').split('-').map(h=>String.fromCodePoint(parseInt(h,16))).join('');
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const VIDX=JSON.parse(fs.readFileSync(__dirname+'/voice12.json','utf8'));
const WAV=fs.readFileSync(__dirname+'/tone.wav');
const RU2Z={'ты':'你','я':'我','хорошо':'好','звать':'叫','мама':'妈','папа':'爸','он':'他','она':'她','много (людей)':'们','вопросительная частица':'吗','являться · да':'是','не':'不'};

async function main(){const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let allBad=0;
 for(const [v,w,h,mobile] of VIEWS){
  const log={bad:[],err:[],ok:new Set(),voice:new Set(),saves:[],lastVoice:null,jump:[]};
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await ctx.route(/\/audio\//,r=>{const f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);
   if(f==='voice/index.json')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(VIDX)});
   if(f.startsWith('voice/')){const id=f.slice(6).replace('.wav','');log.lastVoice=id;if(VIDX[id]){log.voice.add(id);return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}log.bad.push('нет записи учителя: '+id);return r.fulfill({status:404,body:''});}
   if(f.startsWith('dict/')){log.bad.push('голос диктанта в ДЗ 13 не нужен: '+f);return r.fulfill({status:404,body:''});}
   if(LIST.has(f)){log.ok.add(unf(f));return r.fulfill({status:200,contentType:'audio/wav',body:WAV});}
   log.bad.push('звука нет в списке: '+unf(f));return r.fulfill({status:404,body:''});});
  await ctx.route(/workers\.dev\/api/,r=>{const u=r.request().url();if(/\/save/.test(u)){try{log.saves.push(JSON.parse(r.request().postData()));}catch(e){}}
   return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await ctx.route(/\/kartochki\//,r=>r.fulfill({status:200,contentType:'text/html',body:'<html><body>Карточки</body></html>'}));
  await ctx.addInitScript(AUDIO_SPY);
  const p=await ctx.newPage();p.on('pageerror',e=>log.err.push('pageerror: '+e.message));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::|NotSupportedError|NotAllowedError|play\(\)/.test(m.text()))log.err.push('console: '+m.text());});
  const cdp=mobile?await ctx.newCDPSession(p):null;
  const shot=async n=>{if(process.env.TRACE)console.log('  · '+n);try{await p.screenshot({path:`${OUT}/${v}-${n}.png`});}catch(e){log.bad.push('страница закрылась на снимке '+n);}};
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
   // ---- 1. Поймай иероглиф
   await tapS('.tile[data-n="1"]');await p.waitForSelector('.lvdemo');await shot('1-rule');await fits('1 правила');await tapS('#mn');
   for(let r=0;r<12;r++){await p.waitForSelector('.lvq b');await sleep(300);if(r===0){await fits('1 игра');await shot('1-game');}
    const q=await p.$eval('.lvq b',e=>e.textContent.trim());
    const c=q.startsWith('«')?RU2Z[q.replace(/^«|»$/g,'')]:null;const tgtPy=c?null:q;
    const want=c||await p.evaluate(py=>{const H=HZ.find(h=>toned(h[1],h[2])===py);return H&&H[0];},tgtPy);
    if(r===0){for(let t=0;t<40;t++){const ok=await p.evaluate(()=>{const W=document.querySelector('.lvw').getBoundingClientRect();return [...document.querySelectorAll('.lvw .lv-card')].some(c=>{const r=c.getBoundingClientRect();return r.left>W.left+20&&r.right<W.right-20;});});if(ok)break;await sleep(100);}
     const bb=await p.evaluate(w=>{const W=document.querySelector('.lvw').getBoundingClientRect();const c=[...document.querySelectorAll('.lvw .lv-card')].find(c=>{const r=c.getBoundingClientRect();return c.dataset.z!==w&&r.left>W.left+20&&r.right<W.right-20;});const r=c.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},want);
     if(mobile)await p.touchscreen.tap(bb[0],bb[1]);else await p.mouse.click(bb[0],bb[1]);await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('1: промах без подсказки');await shot('1-miss');}
    let hit=false;
    for(let t=0;t<220&&!hit;t++){const bb=await p.evaluate(w=>{const W=document.querySelector('.lvw').getBoundingClientRect();const c=[...document.querySelectorAll('.lvw .lv-card')].find(c=>{const r=c.getBoundingClientRect();return c.dataset.z===w&&r.left>W.left+30&&r.right<W.right-30;});if(!c)return null;const r=c.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},want);
     if(bb){if(mobile)await p.touchscreen.tap(bb[0],bb[1]);else await p.mouse.click(bb[0],bb[1]);await sleep(150);hit=!!await p.$('.lv-card.lv-ok');}else await sleep(80);}
    if(!hit)throw new Error('1: не поймал '+want+' ('+q+')');
    await sleep(1300);}
   await done(1);
   const kc=await p.$eval('.fin-box a.kca',a=>a.getAttribute('href')).catch(()=>null);if(!kc||!/kartochki\/\?name=.*#3$/.test(kc))log.bad.push('1: нет ссылки на «Тренировку» 8 фаз: '+kc);
   if(v==='phone'){const [np]=await Promise.all([ctx.waitForEvent('page'),tapS('.fin-box a.kca')]);await np.waitForLoadState();if(!/kartochki/.test(np.url()))log.bad.push('1: ссылка открыла '+np.url());await np.close();}
   await next();
   // ---- 2. Носовой или нет
   await p.waitForSelector('.srule');await shot('2-rule');await fits('2 правило');await tapS('#mn');
   for(let k=0;k<16;k++){await p.waitForSelector('.nk');await sleep(500);await fits('2.'+(k+1));const id=log.lastVoice;if(!/^[a-z]+[1-4]$/.test(id||''))throw new Error('2: не услышал запись');
    const ng=/ng[1-4]$/.test(id);if(k===0){await shot('2-q');await tapS(`.nk[data-v="${ng?0:1}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('2: ошибка без подсказки');await shot('2-hint');}
    const y0=await ys();await tapS(`.nk[data-v="${ng?1:0}"]`);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('2: '+id+' не принят');if(await ys()<y0-5)log.jump.push('2: прыжок');await en();log.lastVoice=null;await tapS('#mn');}
   await done(2);await next();
   // ---- 3. Какая финаль
   await p.waitForSelector('.srule');await shot('3-rule');await tapS('#mn');
   for(let k=0;k<12;k++){await p.waitForSelector('.f6');await sleep(500);await fits('3.'+(k+1));const id=log.lastVoice;if(!/^[a-z]+[1-4]$/.test(id||''))throw new Error('3: не услышал запись');
    const fin=['ing','ang','eng','in','an','en'].find(f=>id.replace(/[1-4]$/,'').endsWith(f));
    if(k<2){const wrong=k===0?(fin.endsWith('g')?fin.slice(0,-1):fin+'g'):(fin[0]==='i'?'an':'in');await tapS(`.f6 [data-f="${wrong}"]`);await sleep(200);const t=await p.$eval('#fb',e=>e.textContent);
     if(!/hint/.test(await p.$eval('#fb',e=>e.className)))log.bad.push('3: ошибка без подсказки');if(k===0&&!/Гласная верная/.test(t))log.bad.push('3: нет подсказки про нос: '+t);if(k===1&&!/гласную/.test(t))log.bad.push('3: нет подсказки про гласную: '+t);await shot('3-hint'+k);}
    await tapS(`.f6 [data-f="${fin}"]`);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('3: '+id+' не принят');await en();log.lastVoice=null;await tapS('#mn');}
   await done(3);await next();
   // ---- 4. Лесенка 8 фаз 什么 名字
   await p.waitForSelector('.lad3');await shot('4-start');await fits('4 начало');await tapS('#mn');
   const RU={'什么':'что? какой?','名字':'имя'},ACC={'什么':'что','名字':'имя'},PYL={'什么':['shenme',[2,0]],'名字':['mingzi',[2,0]]};
   let q2=0,miss2=0;const seen=new Set();
   while(q2<60){await sleep(250);
    if(await p.$('.fin-box'))break;
    const c=await p.evaluate(()=>{const e=document.querySelector('.ldr.cur .zh');if(e)return e.textContent;const L=S.l4;const pk=document.querySelector('.lq small').textContent.match(/Ступенька (\d)/)[1];return null;}).catch(()=>null)||await p.evaluate(()=>window.__lw);if(!c)throw new Error('4: нет текущего слова');
    const ph=+(await p.$eval('.lq small',e=>e.textContent.match(/Ступенька (\d)/)[1]));q2++;
    const bad=!seen.has('x'+ph)&&miss2<4;
    if(!seen.has('s'+ph)){seen.add('s'+ph);await shot('4-ph'+ph);await fits('4 ступенька '+ph);}
    const y0=await ys();
    if([1,4,5,7].includes(ph)){const keys=await p.$$('.keys .key');let pick=null,wrong=null;
     for(const k of keys){const t=(await k.textContent()).trim();const right=[1,5].includes(ph)?t===RU[c]:t===c;if(right)pick=k;else wrong=wrong||k;}
     if(!pick)throw new Error('4: нет верного варианта на ступеньке '+ph);
     await tap(bad?wrong:pick);}
    else if(ph===2||ph===6){await p.fill('#an',bad?'кошка':ACC[c]);await tapS('#mn');}
    else if(ph===3){const [tx,tn]=PYL[c];await typeLetters(bad?'shenma':tx);
     const rows=await p.$$('.ptk');for(let s=0;s<2;s++){const t=bad&&s===1?1:tn[s];await tap(await rows[s].$(`.pt[data-t="${t}"]`));}await tapS('#mn');}
    else if(ph===8){if(bad){await tapS('#dk');await sleep(3800);await draw(c[1]);}
     else{await draw(c[0]);await sleep(900);await p.waitForSelector('#hw');await draw(c[1]);}}
    if(bad){seen.add('x'+ph);miss2++;}
    await en('#mn',25000);
    const okNow=await p.$('#fb.ok');if(bad&&okNow)log.bad.push('4: нарочная ошибка засчитана (ступенька '+ph+')');if(!bad&&!okNow)log.bad.push('4: верный ответ не засчитан (ступенька '+ph+', '+c+'): '+await p.$eval('#fb',e=>e.textContent));
    if(await ys()<y0-5)log.jump.push('4: страница прыгнула наверх');
    await tapS('#mn');}
   if(q2>=60)throw new Error('4: лесенка не закончилась');
   if(!seen.has('s8'))log.bad.push('4: до ступеньки 8 не дошли');
   await done(4);await next();
   // ---- 5. Пишем по памяти 什 么 名 字
   for(let g=0;g<30;g++){await p.waitForSelector('#hw');await sleep(400);if(await p.$('.fin-box'))break;
    const st=await p.$eval('#cnt',e=>e.textContent);const c=await p.evaluate(()=>{const s=S.w5;if(!s)return null;const L=PR.map(x=>x[0]);const a=L.find(x=>s.a[x]==null);return a||(s.q&&s.q[0]&&s.q[0].c);});
    if(!c)break;if(g<2||/5\.2/.test(st)&&!/5\.2/.test(log._s5||'')){await shot('5-'+g);await fits('5 '+st);}log._s5=st;
    if(g===1){await wrongStroke();if(!/hint/.test(await p.$eval('#fb',e=>e.className)))log.bad.push('5: неверная черта без подсказки');}
    const y0=await ys();
    if(/5\.2/.test(st)&&!log._hn){log._hn=1;await tapS('#hn');await sleep(300);}
    await draw(c);await sleep(1300);if(await ys()<y0-5)log.jump.push('5: страница прыгнула');
    if(await p.$('.fin-box'))break;}
   await done(5);await next();
   // ---- 6. Вопрос и ответ
   const QAx=await p.evaluate(()=>QA);
   for(let k=0;k<QAx.length;k++){await p.waitForSelector('.qak');await sleep(200);const it=QAx[k];const right=it.rev?it.q:it.a;
    const keys=await p.$$('.qak .key');let pick=null,wrong=null;for(const kk of keys){const t=(await kk.textContent()).trim();if(t===right)pick=kk;else wrong=wrong||kk;}
    if(k===0){await shot('6-q');await fits('6');}
    if(k%3===0){await tap(wrong);await sleep(200);const t=await p.$eval('#fb',e=>e.className+' '+e.textContent);if(!/hint/.test(t)||/Подумай ещё/.test(t))log.bad.push('6: ошибка без объяснения: '+t);if(k===0)await shot('6-hint');}
    await tap(pick);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('6: верный ответ не принят');if(k===5)await shot('6-rev');await en();await tapS('#mn');}
   await done(6);await next();
   // ---- 7. Найди ошибку
   const ERx=await p.evaluate(()=>ERR);
   for(let k=0;k<ERx.length;k++){await p.waitForSelector('#sql .sqt');await sleep(200);const bad=ERx[k][2];
    if(k===0){await shot('7-q');await fits('7');}
    if(k%2===0){await tapS(`#sql .sqt[data-i="${bad===0?1:0}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('7: не та плитка без подсказки');if(k===0)await shot('7-hint');}
    await tapS(`#sql .sqt[data-i="${bad}"]`);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('7: ошибка не найдена '+k);if(k===0)await shot('7-ok');await en();await tapS('#mn');}
   await done(7);await next();
   // ---- 8. Маджонг ключей
   await p.waitForSelector('.mjdemo');await fits('8 правила');await shot('8-rule');await tapS('#mn');
   const fr=async()=>(await p.evaluate(()=>__mj())).filter(x=>x.free);
   const tile=async i=>(await p.$$('#mjb .mt'))[i];
   for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('8 раунд '+(r+1));await shot('8-board-'+r);
    if(r===0){const bl=await p.$('#mjb .mt.blk');if(bl){await tap(bl);await sleep(150);const t=await p.$eval('#mjm',e=>e.textContent);if(!/зажата/.test(t))log.bad.push('8: нажатие на зажатую без объяснения');}
     const f=await fr();const a=f[0],bb=f.find(x=>x.r!==a.r);
     if(bb){await tap(await tile(a.id));await tap(await tile(bb.id));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('8: неверная пара без объяснения');await tap(await tile(bb.id));await sleep(100);}
     await tapS('#bh');await sleep(200);if(!await p.$('.mt.hint'))log.bad.push('8: подсказка не подсветила');}
    for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
     for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
     if(!pr){await tapS('#bm');await sleep(300);continue;}
     await tap(await tile(pr[0].id));await tap(await tile(pr[1].id));await sleep(350);}
    if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await shot('8-round');await tapS('#mn');}}
   await done(8);await next();
   // ---- 9. Мемори
   await p.waitForSelector('#mg');await sleep(300);await shot('9-start');await fits('9 мемори');
   const MEMx=await p.evaluate(()=>MEM);const by={};MEMx.forEach(([a,ru],i)=>{by[a]=i;by[ru]=i;});
   const cards=await p.$$eval('.mc .mcf',e=>e.map(x=>x.textContent));
   let b0=cards.findIndex((t,j)=>j>0&&by[t]!==by[cards[0]]);
   await tapS(`.mc[data-j="0"]`);await tapS(`.mc[data-j="${b0}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('9: не та пара без подсказки');await sleep(1100);
   const used=new Set();
   for(let j=0;j<cards.length;j++){if(used.has(j))continue;const k=cards.findIndex((t,q)=>q!==j&&!used.has(q)&&by[t]===by[cards[j]]);used.add(j);used.add(k);
    const y0=await ys();await tapS(`.mc[data-j="${j}"]`);await tapS(`.mc[data-j="${k}"]`);await sleep(320);if(await ys()<y0-5)log.jump.push('9: страница прыгнула');}
   await done(9);await next();await shot('10-itogi');
   const t=await p.textContent('body');if(!/Все 9 заданий сделаны/.test(t))log.bad.push('итоги: не все задания отмечены');
   await tapS('#go');await sleep(300);const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==9)log.bad.push('список: готово '+dn+' из 9');
   if(!await p.$('a.kcl'))log.bad.push('список: нет ссылки на «Тренировку» под заданием 1');await shot('11-list-done');
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=9;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='dz13'))log.bad.push('сохраняется не в dz13');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: синтез ${log.ok.size} (${[...log.ok].join(' ')}), записей учителя ${log.voice.size}, сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
