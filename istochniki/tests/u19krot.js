// Урок 19 · проверяющий для крота (№ 1): правило со звуком → игра на ВЕСЬ экран (слой = окно, поле на всю ширину) → 12 слогов до конца,
// нарочно ошибаемся, касаниями на телефоне; слог на экране НЕ написан; пауза; «‹ Все задания» из игры; итог и следующее задание.
// node u19krot.js http://localhost:8765/urok-19/zadaniya/   (SAIT — путь к gruppa-deti-sait)
const {chromium,devices}=require('playwright');const fs=require('fs');
const SAIT=process.env.SAIT||'/home/claude/gruppa-deti-sait';
const BASE=process.argv[2]||'http://localhost:8765/urok-19/zadaniya/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fname=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-')+'.mp3';
const LIST=new Set(fs.readFileSync(SAIT+'/tools/audio-list.txt','utf8').split('\n').map(x=>x.trim()).filter(Boolean).map(fname));
const TONES=JSON.parse(fs.readFileSync(SAIT+'/tools/audio-tones.json','utf8'));
const CASES=[['phone',{...devices['iPhone 13']}],['phone-small',{viewport:{width:360,height:640},isMobile:true,hasTouch:true}],['phone-land',{...devices['iPhone 13 landscape']}],
 ['tablet',{viewport:{width:820,height:1180},isMobile:true,hasTouch:true}],['pc',{viewport:{width:1280,height:720}}],['pc-big',{viewport:{width:1440,height:900}}]];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const bad=[];
 for(const [v,o] of CASES){const ctx=await b.newContext(o);const touch=!!o.hasTouch;let last=null;
  await ctx.route(/\/audio\//,r=>{const f=decodeURIComponent(r.request().url().split('/audio/').pop().split('?')[0]);
   const dict=f.startsWith('dict/');const base=f.replace(/^dict\//,'');const key=base.replace('.mp3','');
   const ok=LIST.has(base)&&(!dict||!!TONES[key]);if(!ok)bad.push(v+': звука нет: '+f);
   return r.fulfill({status:ok?200:404,contentType:'audio/wav',body:ok?fs.readFileSync(__dirname+'/tone.wav'):''});});
  await ctx.route(/workers\.dev\/api/,r=>r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'}));
  const p=await ctx.newPage();p.on('pageerror',e=>bad.push(v+': ошибка: '+e.message));
  // какой слог звучит сейчас: последний вызов playDict (предзагрузка через new Audio сюда не попадает)
  const tapEl=async el=>{const bb=await el.boundingBox();if(!bb)return false;const x=bb.x+bb.width/2,y=bb.y+bb.height*.45;if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);return true;};
  await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(600);
  {const t=await p.$('.tile[data-n="1"]');await t.scrollIntoViewIfNeeded();await tapEl(t);}await sleep(700);
  const keys=await p.$$('[data-snd]');if(keys.length!==9)bad.push(`${v}: в правиле ${keys.length} звуков вместо 9`);
  for(const k of keys){await k.scrollIntoViewIfNeeded();await tapEl(k);await sleep(120);}
  const mn=await p.$('#mn');if(await mn.isDisabled())bad.push(v+': «Играть» не открылась после всех звуков');
  const hx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(hx>2)bad.push(v+': правило: прокрутка вбок '+hx);
  await p.screenshot({path:`/tmp/claude-0/kr-${v}-rule.png`});
  await mn.scrollIntoViewIfNeeded();await tapEl(mn);await sleep(900);
  const g=await p.evaluate(()=>{const ov=document.querySelector('.krt-ov'),f=document.querySelector('.krt-field');if(!ov)return null;const r=ov.getBoundingClientRect(),q=f.getBoundingClientRect();
   const hs=[...document.querySelectorAll('.krt-hole')].map(h=>h.getBoundingClientRect());
   return {vw:innerWidth,vh:innerHeight,ov:[r.x,r.y,r.width,r.height],f:[q.x,q.y,q.width,q.height],holes:hs.length,
    out:hs.filter(h=>h.left<q.left-2||h.right>q.right+2).length,minW:Math.min(...hs.map(h=>h.width))};});
  if(!g){bad.push(v+': игра не открылась');await ctx.close();continue;}
  if(Math.abs(g.ov[2]-g.vw)>1||Math.abs(g.ov[3]-g.vh)>1||g.ov[0]!==0||g.ov[1]!==0)bad.push(`${v}: игра НЕ на весь экран: ${g.ov} при окне ${g.vw}×${g.vh}`);
  if(g.vh<=520&&g.vw>g.vh){if(Math.abs(g.f[3]-g.vh)>2||g.f[2]<g.vw*.6)bad.push(`${v}: телефон боком: поле ${g.f[2]}×${g.f[3]} при окне ${g.vw}×${g.vh}`);}
  else{if(Math.abs(g.f[2]-g.vw)>1)bad.push(`${v}: поле не во всю ширину: ${g.f[2]} из ${g.vw}`);
   if(g.f[3]<g.vh*.5)bad.push(`${v}: поле ниже половины экрана: ${g.f[3]} из ${g.vh}`);}
  if(g.minW<100)bad.push(`${v}: норки мелкие: ${Math.round(g.minW)} px`);
  if(g.holes!==6||g.out)bad.push(`${v}: норок ${g.holes}, вылезают за поле ${g.out}`);
  console.log(v,'окно',g.vw+'×'+g.vh,'поле',g.f.map(Math.round).join(','),'норка',Math.round(g.minW),'px');
  let rounds=0,errs=0,paused=false;
  for(let guard=0;guard<90&&rounds<12;guard++){await sleep(600);
   if(!await p.$('.krt-ov'))break;
   const st=await p.evaluate(()=>({up:[...document.querySelectorAll('.krt-mole.up')].map(m=>m.dataset.p),ask:document.querySelector('.krt-ask').textContent,want:(document.querySelector('.krt-field')||{}).dataset.r}));
   if(!st.want||st.up.length<2)continue;const want=st.want;
   if(st.ask.includes(want))bad.push(v+': слог написан на экране!');
   if(!st.up.includes(want))continue;
   if(rounds===2&&!paused){paused=true;await p.click('#krtPz');await sleep(500);const n=await p.$$eval('.krt-mole.up',e=>e.length);if(n)bad.push(v+': на паузе кроты не спрятались');
    await p.screenshot({path:`/tmp/claude-0/kr-${v}-pause.png`});await p.click('#krtPz');await sleep(900);continue;}
   if(rounds%4===1){await sleep(450);const wrong=st.up.find(x=>x!==want);const el=await p.$(`.krt-mole.up[data-p="${wrong}"]`);if(el){await tapEl(el);errs++;await sleep(450);
     const fb=await p.$eval('#krtFb',e=>e.className);if(!/hint/.test(fb))bad.push(v+': после ошибки нет подсказки');}}
   const el=await p.$(`.krt-mole.up[data-p="${want}"]`);if(!el)continue;
   if(rounds===0)await p.screenshot({path:`/tmp/claude-0/kr-${v}-play.png`});
   const before=await p.$eval('#krtCnt',e=>e.textContent);await tapEl(el);await sleep(250);
   if(rounds===0)await p.screenshot({path:`/tmp/claude-0/kr-${v}-hit.png`});
   let after=before;for(let w=0;w<12&&after===before;w++){await sleep(200);after=await p.evaluate(()=>{const c=document.querySelector('#krtCnt');return c?c.textContent:'end';});}
   if(after!==before)rounds++;else console.log(v,'удар не засчитан',want,st.up.join(','));}
  await sleep(800);
  const fin=await p.evaluate(()=>({ov:!!document.querySelector('.krt-ov'),fin:!!document.querySelector('.fin-box'),txt:(document.querySelector('.fin-box')||{}).textContent||'',nx:(document.querySelector('#nx')||{}).textContent||'',lock:document.documentElement.classList.contains('krt-lock')}));
  if(rounds<12||fin.ov||!fin.fin)bad.push(`${v}: игра не закончилась (слогов ${rounds})`);
  if(fin.lock)bad.push(v+': после игры страница осталась заблокированной');
  if(!/Задание 2/.test(fin.nx))bad.push(v+': после крота нет кнопки «Задание 2»: '+fin.nx);
  console.log(v,'слогов',rounds,'ошибок нарочно',errs,'|',fin.txt.replace(/\s+/g,' ').slice(0,90));
  await p.screenshot({path:`/tmp/claude-0/kr-${v}-fin.png`});
  if(v==='phone'||v==='pc'){await tapEl(await p.$('#ls'));await sleep(500);
   {const t=await p.$('.tile[data-n="1"]');await t.scrollIntoViewIfNeeded();await tapEl(t);}await sleep(600);for(const k of await p.$$('[data-snd]')){await k.scrollIntoViewIfNeeded();await tapEl(k);}{const m=await p.$('#mn');await m.scrollIntoViewIfNeeded();await tapEl(m);}await sleep(800);
   await tapEl(await p.$('#krtBack'));await sleep(500);const ok=await p.evaluate(()=>!document.querySelector('.krt-ov')&&!!document.querySelector('.tile')&&!document.documentElement.classList.contains('krt-lock'));
   if(!ok)bad.push(v+': «‹ Все задания» из игры не вернула к списку');}
  await ctx.close();}
 await b.close();console.log(bad.length?'ПРОБЛЕМЫ:\n'+bad.join('\n'):'✓ крот чисто');process.exit(bad.length?1:0);})();
