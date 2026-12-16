// «Проверяющий» для заданий урока 17 (набор): № 1 тон, № 2 пропись, № 3 ключ→иероглифы, № 4 бегущие карточки, № 5 перевод, № 6 досье, № 7 ракеты, № 8 маджонг. Старая шапка:: № 1 комплект, № 2 d/j, № 3 y/w (набор слога), № 4 тоны 3+1, № 5–7 пропись 有 没 和 (ключи до письма), № 8 собери фразу, по желанию № 9 ракеты, № 10 мемори.
// Ученик 12 лет: нарочно ошибается (не та черта, «не помню — покажи», не та пара), на телефоне — касаниями.
// node u13.js [base-url] [phone|small|desk|desk2]
const {chromium}=require('playwright');const fs=require('fs');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/urok-17/zadaniya/';const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/t17';fs.mkdirSync(OUT,{recursive:true});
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
  const done=async n=>{await p.waitForFunction(n=>{const h=document.querySelector('.fin-box h2');return h&&h.textContent.includes('Задание '+n+' сделано');},n,{timeout:30000});await sleep(700);await shot(n+'-fin');const sy=await p.evaluate(()=>[scrollY,document.documentElement.scrollHeight,innerHeight]);if(sy[0]>sy[1]-sy[2]+2||!(await p.$eval('.fin-box',e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;})))log.bad.push(n+': итог задания не на экране '+sy);};
  const next=async()=>{await tapS('#nx');await sleep(500);};
  const typeLetters=async txt=>{for(const ch of txt){const k=await p.$(`.pk[data-k="${ch}"]`);if(!k)throw new Error('нет клавиши '+ch);await tap(k);}};
  const typePy=async(txt,tone)=>{await typeLetters(txt);await tapS(`.ptk .pt[data-t="${tone}"]`);};

  const tapK=async(sel)=>{const el=await p.$(sel);if(!el)throw new Error('нет '+sel);await tap(el);};
  const typeLetters2=async txt=>{for(const ch of txt){await tapK(`.pk[data-k="${ch}"]`);}};
  const clearPad=async()=>{for(let i=0;i<8;i++){const t=await p.$eval('#pyv',e=>e.textContent).catch(()=>'');if(!t)break;await tapK('.pk[data-k="⌫"]');}};
  const enter=async(txt,tone)=>{await clearPad();await typeLetters2(txt);await tapK(`.ptk .pt[data-t="${tone}"]`);await tapK('#mn');await sleep(150);};
  const TN=s=>{const m='āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ';for(const c of s){const i=m.indexOf(c);if(i>=0)return i%4+1;}return 0;};
  const PL=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');await fits('список');
   const tiles=await p.$$eval('.tile',e=>e.length);if(tiles!==8)log.bad.push('в списке '+tiles+' заданий, а не 8');
   // ---- 1. какой тон
   await tapS('.tile[data-n="1"]');
   for(let k=0;k<12;k++){await p.waitForSelector('#sy');await sleep(250);if(k===0){await shot('1-q');await fits('1 тон');}
    const py=log.last?null:null;const it=await p.evaluate(()=>{const s=document.querySelector('#sy').textContent.trim();return TSL.find(x=>x[0].normalize('NFD').replace(/[̀-ͯ]/g,'')===s);});
    const cands=await p.evaluate(()=>{const s=document.querySelector('#sy').textContent.trim();return TSL.filter(x=>x[0].normalize('NFD').replace(/[̀-ͯ]/g,'')===s).map(x=>x[0]);});
    if(cands.length!==1)log.bad.push('1: слог неоднозначен '+cands);
    const t=TN(cands[0]);if(k<3){await tapK(`.key[data-i="${t%4}"]`);await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('1: ошибка без подсказки');}
    const y0=await ys();await tapK(`.key[data-i="${t-1}"]`);await sleep(150);if(!await p.$('#fb.ok'))log.bad.push('1: верный тон не принят '+cands[0]);
    if(await ys()<y0-5)log.jump.push('1: прыжок');await tapS('#mn');}
   await done(1);await next();
   // ---- 2. пропись
   await p.waitForSelector('#hw');await sleep(400);
   const PRc=await p.evaluate(()=>PR.map(x=>x[0]));
   for(let ci=0;ci<PRc.length;ci++){const c=PRc[ci];
    for(let st=0;st<4;st++){await p.waitForSelector('#hw');await sleep(350);if(ci===0||st===3){await shot(`2-${ci}-${st}`);await fits(`2 ${c} шаг ${st+1}`);}
     const y0=await ys();
     if(st===0){await en();await tapS('#mn');continue;}
     if(st===3&&ci===1){await tapS('#dk');await en('#mn',30000);}
     else{if(st===3){await wrongStroke();const fb=await p.$eval('#fb',e=>e.className).catch(()=>'');if(!/hint/.test(fb))log.bad.push('2: неверная черта без подсказки ('+c+')');}
      await draw(c);await en('#mn',30000);}
     if(await ys()<y0-5)log.jump.push('2: прыжок ('+c+')');
     await tapS('#mn');}}
   await done(2);await next();
   // ---- 3. ключ → иероглифы
   const KHx=await p.evaluate(()=>KH);
   for(let ki=0;ki<KHx.length;ki++){await p.waitForSelector('.khk');await sleep(150);const key=await p.$eval('.khk .zh',e=>e.textContent);const K=KHx.find(x=>x[0]===key);
    if(ki===0){await shot('3-q');await fits('3 ключ');}
    const cells=await p.$$eval('.khcell',e=>e.length);if(cells!==K[2].length)log.bad.push('3: клеток '+cells+' у '+key);
    const list=K[2].slice().reverse();
    for(let j=0;j<list.length;j++){const [c,py]=list[j];
     if(ki===0&&j===0){await enter(PL(py),(TN(py)%4)+1);if(!await p.$('.khcell.bad.bt'))log.bad.push('3: ошибка тона не подсвечена');await shot('3-bt');
      await enter('zzz',1);if(!await p.$('.khcell.bad.bp'))log.bad.push('3: ошибка пиньиня не подсвечена');await shot('3-bp');
      await sleep(1200);if(!await p.$('.khcell.help'))log.bad.push('3: после 2 ошибок нет подсказки');continue;}
     if(ki===0&&j===1){const y0=await ys();}
     const filled=await p.$$eval('.khcell .khz',e=>e.map(x=>x.textContent));if(filled.includes(c))continue;
     await enter(PL(py),TN(py));if(!await p.$('#fb.ok'))log.bad.push('3: не принято '+c+' '+py);}
    for(const [c,py] of list){if(await p.$('.khf'))break;const filled=await p.$$eval('.khcell .khz',e=>e.map(x=>x.textContent));if(!filled.includes(c))await enter(PL(py),TN(py));}
    await p.waitForSelector('.khf');await sleep(150);if(ki===0){await shot('3-done');await fits('3 готово');}await tapS('#mn');}
   await done(3);await next();
   // ---- 4. бегущие карточки
   await p.waitForSelector('#mn');await shot('4-rule');await tapS('#mn');
   for(let r=0;r<12;r++){await p.waitForSelector('.lvq');await sleep(300);if(r===0){await shot('4-round');await fits('4 карточки');}
    const want=await p.evaluate(()=>{const q=document.querySelector('.lvq b').textContent.replace(/[«»]/g,'');const h=HZC.find(x=>x[3]===q||toned(x[1],x[2])===q);return h&&h[0];});
    if(!want){log.bad.push('4: не понял, что искать');break;}
    if(r<2){const wr=await p.$(`.lv-card:not([data-z="${want}"])`);await p.evaluate(e=>e.click(),wr);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('4: не та карточка без подсказки');}
    await p.evaluate(w=>document.querySelector(`.lv-card[data-z="${w}"]`).click(),want);await sleep(1300);}
   await done(4);await next();
   // ---- 5. перевод
   const PVx=await p.evaluate(()=>PV);
   for(let k=0;k<PVx.length;k++){await p.waitForSelector('.pvru');const ru=await p.$eval('.pvru',e=>e.textContent);const it=PVx.find(x=>x.ru===ru);const syl=it.py.split(/[ -]/);
    if(k===0){await shot('5-q');await fits('5 перевод');}
    for(let j=0;j<syl.length;j++){const s=syl[j];
     if(k===0&&j===0){await enter(PL(s),(TN(s)%4)+1);if(!await p.$('.pvc.bad.bt'))log.bad.push('5: ошибка тона не подсвечена');await shot('5-bt');
      await clearPad();await typeLetters2('x');await tapK(`.ptk .pt[data-t="${TN(s)}"]`);await tapK('#mn');await sleep(150);if(!await p.$('.pvc.bad.bp'))log.bad.push('5: ошибка пиньиня не подсвечена');await sleep(1200);if(!await p.$('.pvc.help'))log.bad.push('5: нет подсказки');continue;}
     const y0=await ys();await enter(PL(s),TN(s));if(await p.$('.pvc.bad'))log.bad.push('5: не принят слог '+s);if(await ys()<y0-5)log.jump.push('5: прыжок');}
    await p.waitForSelector('.pvdone');await sleep(300);if(k===0){await shot('5-done');}await tapS('#mn');}
   await done(5);await next();
   // ---- 6. досье
   await p.waitForSelector('#m0');await shot('6-me');await fits('6 мои данные');
   await p.fill('#m1','Лена');await p.fill('#m2','Иван');await tapS('#mn');
   await p.waitForSelector('#d0');await shot('6-name');await fits('6 имя');await tapS('#mn');await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('6: пустое имя без подсказки');
   await p.fill('#d0','Афина');await tapS('[data-g="f"]');await tapS('[data-q]');await tapS('#mn');
   await p.waitForSelector('#c1');await tapS('#c1');await sleep(100);if(await p.$eval('#f1',e=>e.hidden))log.bad.push('6: галочка «мама» не открыла поле');
   await tapS('#c2');await shot('6-par');await fits('6 мама папа');await tapS('#mn');await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('6: пустые имена без подсказки');
   await p.fill('#d1','Мария');await p.fill('#d2','Олег');await tapS('#mn');
   await p.waitForSelector('#c3');await tapS('#mn');
   await p.waitForSelector('.dsfin');await shot('6-dos');await fits('6 досье');{const t=await p.textContent('.dsfin');if(!/她叫Афина/.test(t)||!/她没有哥哥/.test(t)||!/妈妈叫Мария/.test(t))log.bad.push('6: рассказ неверный: '+t.slice(0,200));}
   await tapS('#bb');await p.waitForSelector('#c3');await tapS('#c3');await p.fill('#d3','Пётр');await tapS('#mn');await p.waitForSelector('.dsfin');{const t=await p.textContent('.dsfin');if(!/哥哥叫Пётр/.test(t))log.bad.push('6: брат не попал в рассказ');}
   await tapS('#mn');await done(6);await next();
   // ---- 7. ракеты
   await p.waitForSelector('.rkrule');await shot('7-rule');await fits('7 правило');await tapS('#mn');
   const RKT=await p.evaluate(()=>Object.fromEntries(RK.map(x=>[x[0],x[2]])));
   for(let r=0;r<4;r++){await p.waitForSelector('#rkf');await sleep(1200);if(r===0){await shot('7-game');await fits('7 игра');}
    const tone=+(await p.$eval('.rkq b',e=>e.textContent.match(/(\d) тона/)[1]));let wrongDone=r>0;
    for(let t=0;t<600;t++){if(await p.$('.fin-box'))break;
     const tg=await p.evaluate(([T,tone,wr])=>{const FF=document.querySelector('#rkf');if(!FF)return null;const F=FF.getBoundingClientRect();for(const el of document.querySelectorAll('#rkf .rk:not(.boom):not(.gone)')){const c=el.querySelector('.zh').textContent;const b=el.getBoundingClientRect();
       if(b.top>F.top+10&&b.bottom<F.bottom-10&&((T[c]===tone)!==wr))return [b.left+b.width/2,b.top+b.height/2];}return null;},[RKT,tone,!wrongDone]);
     if(tg){if(mobile)await p.touchscreen.tap(tg[0],tg[1]);else await p.mouse.click(tg[0],tg[1]);await sleep(40);
      if(!wrongDone){wrongDone=true;await sleep(150);if(!await p.$('#fb.hint'))log.bad.push('7: неверная ракета без подсказки');}}
     else await sleep(50);}
    await p.waitForSelector('.fin-box',{timeout:5000});await sleep(200);await tapS('#mn');}
   await done(7);await next();
   // ---- 8. маджонг
   await p.waitForSelector('.mjdemo');await fits('8 правила');await shot('8-rule');await tapS('#mn');
   const fr=async()=>(await p.evaluate(()=>__mj())).filter(x=>x.free);
   const tile=async i=>(await p.$$('#mjb .mt'))[i];
   for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('8 раунд '+(r+1));await shot('8-board-'+r);
    if(r===0){const f=await fr();const a=f[0],b=f.find(x=>x.r!==a.r);
     if(b){await tap(await tile(a.id));await tap(await tile(b.id));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('8: неверная пара без объяснения');await tap(await tile(b.id));await sleep(100);}}
    for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
     for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
     if(!pr){await tapS('#bm');await sleep(300);continue;}
     await tap(await tile(pr[0].id));await tap(await tile(pr[1].id));await sleep(350);}
    if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await tapS('#mn');}}
   await done(8);await next();await shot('itogi');
   {const t=await p.textContent('body');if(!/Все 8 заданий сделаны/.test(t))log.bad.push('итоги: не все 8 отмечены');}
  }catch(e){log.bad.push('СТОП: '+e.message.split('\n')[0]);await shot('stop');}
  const parts=new Set(log.saves.map(s=>s.part));for(let i=1;i<=8;i++)if(!parts.has('t'+i))log.bad.push('не отправлен результат t'+i);
  if(log.saves.some(s=>s.hw&&s.hw!=='u17'))log.bad.push('сохраняется не в u17');
  const au=await p.evaluate(()=>window.__au||[]).catch(()=>[]);const bada=au.filter(a=>a.err);if(bada.length)log.bad.push('ошибки <audio>: '+bada.length);
  console.log(`\n== ${v} ${w}×${h}: звуков ${log.ok.size} (${[...log.ok].join(' ')}), сохранений ${log.saves.length}`);
  [...log.bad,...log.err,...log.jump].forEach(x=>console.log('  ✗ '+x));if(!log.bad.length&&!log.err.length&&!log.jump.length)console.log('  ✓ чисто');
  allBad+=log.bad.length+log.err.length+log.jump.length;await ctx.close();}
 await b.close();process.exit(allBad?1:0);}
main();
