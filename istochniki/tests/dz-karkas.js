// Общий «проверяющий» для ЛЮБОГО ДЗ из каркаса dz-karkas (первый круг, до глубокого теста конкретного ДЗ).
// node dz-karkas.js http://localhost:8765/dz-18/ [phone|small|desk|desk2]   (SAIT=путь к gruppa-deti-sait)
// Проверяет: список = задания из dz.json (обязательные + «по желанию»), каждое задание открывается КАСАНИЕМ,
// есть «‹ Все задания» и «Задание № N», нет pageerror, нет горизонтальной прокрутки, главная кнопка на экране,
// все звуки есть в tools/audio-*.txt (иначе у детей будет 404), путь звука ../audio/ (ошибка ДЗ 7 и ДЗ 14),
// «Мои итоги» показывают недоделанные, кабинет учителя: «↻ Обновить», клик по имени → карточка, отчёт, полный текст звука.
// Глубокий прогон (пройти каждое задание до конца, ошибаться нарочно) — отдельный тест ДЗ по образцу tests/dz16.js.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {AUDIO_SPY}=require('./u8common');
const SAIT=process.env.SAIT||'/home/user/gruppa-deti-sait';
const BASE=(process.argv[2]||'http://localhost:8765/dz-16/').replace(/\/?$/,'/');const ONLY=process.argv[3];
const OUT=process.env.OUT||'/tmp/claude-0/dzk';fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[['phone',390,844,true],['small',360,640,true],['desk',1440,900,false],['desk2',1280,800,false]].filter(v=>!ONLY||v[0]===ONLY);
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const unf=f=>f.replace('.mp3','').split('/').pop().split('-').map(h=>{try{return String.fromCodePoint(parseInt(h,16));}catch(e){return h;}}).join('');
const lst=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('#')):[];
const LIST=new Set(lst(SAIT+'/tools/audio-list.txt').map(x=>fname(x.replace(/[^\u3400-\u9fff]/g,''))));
const GIRL=new Set(lst(SAIT+'/tools/audio-girl.txt').map(x=>fname(x.replace(/[^\u3400-\u9fff]/g,''))));
const RU=new Set(lst(SAIT+'/tools/audio-ru.txt').map(x=>x.split(/\s+/)[0]+'.mp3'));
const WAV=fs.readFileSync(__dirname+'/tone.wav');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let allBad=0;
 for(const [v,w,h,mobile] of VIEWS){const bad=[];const err=[];const snd=new Set();
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile});
  await ctx.route(/\/audio\//,r=>{const u=decodeURIComponent(r.request().url());
   if(!u.startsWith(new URL('../audio/',BASE).href)&&!u.startsWith('https://chtutorworld-ops.github.io/gruppa-deti-sait/audio/'))bad.push('звук ищется не в ../audio/: '+u);
   const f=u.split('/audio/').pop().split('?')[0];
   const ok=f.startsWith('dict/')||f.startsWith('voice/')||(f.startsWith('girl/')?GIRL.has(f.slice(5)):f.startsWith('ru/')?RU.has(f.slice(3)):LIST.has(f));
   snd.add(f);if(ok)return r.fulfill({status:200,contentType:'audio/wav',body:WAV});
   if(f.startsWith('voice/index.json'))return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   bad.push('звука нет в tools/audio-*.txt (будет 404): '+f+' «'+unf(f)+'»');return r.fulfill({status:404,body:''});});
  await ctx.route(/workers\.dev\/api/,r=>r.fulfill({status:200,contentType:'application/json',body:'{"ok":true,"subs":[],"aud":{}}'}));
  await ctx.addInitScript(AUDIO_SPY);
  const p=await ctx.newPage();p.on('pageerror',e=>err.push('pageerror: '+e.message));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::|NotSupportedError|NotAllowedError|play\(\)/.test(m.text()))err.push('console: '+m.text());});
  const tap=async el=>{await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();if(mobile)await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);else await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);};
  const fits=async tag=>{const o=await p.evaluate(()=>{const m=document.querySelector('#mn,#nx,#go');const mb=m?m.getBoundingClientRect():null;return {hx:document.documentElement.scrollWidth-innerWidth,mb:mb?mb.bottom-innerHeight:null};});
   if(o.hx>2)bad.push(tag+': горизонтальная прокрутка '+o.hx+'px');if(o.mb!=null&&o.mb>2&&v!=='small'&&!/список|итоги/.test(tag))bad.push(tag+': главная кнопка ниже экрана на '+Math.round(o.mb)+'px');};
  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(600);
   const T=await p.evaluate(()=>TASKS.slice(1).map(t=>({t:t.t,opt:!!t.opt})));
   const tiles=await p.$$eval('.tile',e=>e.map(x=>+x.dataset.n));
   if(tiles.length!==T.length)bad.push(`в списке ${tiles.length} плиток, а заданий ${T.length}`);
   if(!(await p.$('.opbar')))bad.push('нет шкалы «Выполнено N из M» наверху');
   await p.screenshot({path:`${OUT}/${v}-0-list.png`});await fits('список');
   for(let n=1;n<=T.length;n++){
    await tap(await p.$(`.tile[data-n="${n}"]`));await sleep(900);
    const st=await p.evaluate(n=>({lab:(document.querySelector('.lab')||{}).textContent||'',bk:!!document.querySelector('#bk'),y:scrollY}),n);
    if(!st.lab.includes('№ '+n))bad.push(`задание ${n}: нет «Задание № ${n}» (а «${st.lab}»)`);
    if(!st.bk)bad.push(`задание ${n}: нет кнопки «‹ Все задания»`);
    await p.screenshot({path:`${OUT}/${v}-${n}.png`});await fits('задание '+n);
    const sb=await p.$('.lsn,[data-snd],#ps');if(sb){try{await tap(sb);await sleep(400);}catch(e){}}
    await tap(await p.$('#bk'));await sleep(500);
    if(!(await p.$('.scr.list')))bad.push(`задание ${n}: «Все задания» не вернуло к списку`);}
   const rs=await p.$('#rs')||await p.$('#go');await tap(rs);await sleep(500);
   const left=await p.$$eval('.left .ri',e=>e.length).catch(()=>0);const nOpt=T.filter(t=>!t.opt).length;
   if(left!==nOpt)bad.push(`итоги: «не доделано» ${left}, а обязательных ${nOpt}`);
   await p.screenshot({path:`${OUT}/${v}-itogi.png`});
   // кабинет учителя
   if(v==='desk'||v==='phone'){const up=await ctx.newPage();up.on('pageerror',e=>err.push('кабинет pageerror: '+e.message));
    const sub={sid:'s1',name:'Семён',parts:{t1:{score:3,of:4,miss:['x'],ans:[['a','b',false],['a','a',true]]}}};
    await up.route(/workers\.dev\/api\/dz\/list/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({subs:[sub,{sid:'t',name:'учитель',parts:{}}],aud:{s1:{mono:{type:'audio/webm'}}}})}));
    let calls=0;up.on('request',q=>{if(/api\/dz\/list/.test(q.url()))calls++;});
    await up.goto(BASE+'uchitel/');await sleep(800);if(calls)bad.push('кабинет грузит данные сам, без «↻ Обновить» (лимит KV)');
    const kt=await up.$$eval('#kt .kr',e=>e.length);if(kt<1)bad.push('кабинет: пусто «Всё, что звучит»');
    await up.click('#ref');await sleep(800);
    const rows=await up.$$eval('#tb tr',e=>e.length);if(rows!==2)bad.push('кабинет: в таблице не один ученик (учитель не должен попадать)');
    await up.click('td.nm[data-open]');await sleep(500);
    const op=await up.$('.dc.op .rep');if(!op)bad.push('кабинет: клик по имени не открыл карточку ребёнка');
    else{const t=await op.textContent();if(!/Выполнено: \d+%/.test(t))bad.push('кабинет: в отчёте родителям нет %');}
    await up.screenshot({path:`${OUT}/${v}-uchitel.png`,fullPage:true});await up.close();}
  }catch(e){bad.push('сломалось: '+e.message.split('\n')[0]);}
  const all=[...new Set(bad.concat(err))];allBad+=all.length;
  console.log(`== ${v} ${w}×${h}: звуков ${snd.size}`);all.forEach(x=>console.log('  ✗ '+x));if(!all.length)console.log('  ✓ чисто');await ctx.close();}
 await b.close();process.exit(allBad?1:0);})();
