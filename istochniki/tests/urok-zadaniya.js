// Проверяющий-«быстрый» для ЛЮБЫХ заданий урока из набора: список = все задания, каждое открывается касанием, есть «‹ Все задания»,
// нет горизонтальной прокрутки, нет ошибок страницы, все звуки при входе есть в списках сайта. Глубокий тест (ребёнок проходит всё, ошибается нарочно)
// для нового урока пишется отдельно по образцу u15.js. node urok-zadaniya.js http://localhost:8765/urok-16/zadaniya/
const {chromium}=require('playwright');const fs=require('fs');
const SAIT=process.env.SAIT||'/home/claude/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/urok-99/zadaniya/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const GIRLS=new Set(fs.readFileSync(SAIT+'/tools/audio-girl.txt','utf8').split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('#')).map(x=>fname(x.replace(/[^㐀-鿿]/g,''))));
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const bad=[];
 for(const [v,w,h,mob] of [['phone',390,844,true],['desk',1440,900,false]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mob,hasTouch:mob});
  await ctx.route(/\/audio\//,r=>{const f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);
   const ok=/^voice\//.test(f)||LIST.has(f.replace(/^dict\//,''))||(f.startsWith('girl/')&&GIRLS.has(f.slice(5)));
   if(!ok)bad.push(v+': звука нет в списках сайта: '+f);return r.fulfill({status:ok?200:404,contentType:'audio/wav',body:ok?fs.readFileSync(__dirname+'/tone.wav'):''});});
  await ctx.route(/workers\.dev\/api/,r=>r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'}));
  const p=await ctx.newPage();p.on('pageerror',e=>bad.push(v+': ошибка страницы: '+e.message));
  await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(700);
  const nt=await p.evaluate(()=>TASKS.length-1),tiles=await p.$$eval('.tile',e=>e.length);
  if(nt!==tiles)bad.push(`${v}: в списке ${tiles} заданий, а в TASKS ${nt}`);
  for(let n=1;n<=nt;n++){const t=await p.$(`.tile[data-n="${n}"]`);if(!t){bad.push(v+': нет плитки '+n);continue;}
   await t.scrollIntoViewIfNeeded();const bb=await t.boundingBox();if(mob)await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);else await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);
   await sleep(1500);
   const o=await p.evaluate(n=>({task:!!document.querySelector(`.task[data-t="${n}"]`),back:!!document.querySelector('#bk'),hx:document.documentElement.scrollWidth-innerWidth,
     lab:(document.querySelector('.lab')||{}).textContent||''}),n);
   if(!o.task)bad.push(`${v}: задание ${n} не открылось`);if(!o.back)bad.push(`${v}: в задании ${n} нет «‹ Все задания»`);
   if(o.hx>2)bad.push(`${v}: задание ${n}: горизонтальная прокрутка ${o.hx}px`);
   await p.screenshot({path:`/tmp/claude-0/tz-${v}-${n}.png`});
   const bk=await p.$('#bk');if(bk){await bk.click();await sleep(400);}
   console.log(v,n,o.lab.trim(),o.task?'открылось':'НЕТ');}
  await ctx.close();}
 console.log(bad.length?bad.join('\n'):'✓ задания чисто');await b.close();process.exit(bad.length?1:0);})();
