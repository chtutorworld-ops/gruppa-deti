
/* ================= список, старт, итоги ================= */
const MAIN=[...Array(NALL).keys()].map(i=>i+1).filter(i=>!TASKS[i].opt),OPT=[...Array(NALL).keys()].map(i=>i+1).filter(i=>TASKS[i].opt);
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>Повторение к понедельнику</h2>
  <p class="lead">Четыре дня: четверг, пятница, суббота, воскресенье. Каждый день — 3 коротких задания (минут 15–20 на всё). Цель — в понедельник сказать о своей семье по-китайски.</p>
  <input class="inp" id="nm" autocomplete="given-name" placeholder="Имя и буква фамилии" value="${esc(S.name||'')}">
  <button class="main" id="go">Начать →</button></div></div>`;
 const go=()=>{const v=$('#nm').value.trim();if(!v){$('#nm').focus();toast('Напиши своё имя');return;}
  if(v!==S.name){S.name=v;S.sid=S.sid||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));}keep();flush();list();};
 $('#go').onclick=go;$('#nm').onkeydown=e=>{if(e.key==='Enter')go();};}
const tileHTML=(n,first)=>{const T=TASKS[n],dn=!!S.done[n],lk=!dayOpen(dayOf(n)),now=!dn&&!lk&&n===first;
 return `<button class="ti n tile${dn?' done':lk?' todo lock':now?' hot':' todo'}" data-n="${n}"${lk?' data-lock="1"':''}><span class="no">${n}</span><span class="tt"><b>${EMO[n]} ${esc(T.t)}</b><small>${esc(T.s)}</small></span>${dn?'<span class="st">✓ готово</span>':lk?'<span class="st">🔒</span>':''}</button>`;};
function list(){clearTimers();stopGame();try{curA&&curA.pause()}catch(e){}if(!S.name)return start();S.cur=0;keep();
 const first=MAIN.find(i=>!S.done[i]);
 $('#app').innerHTML=`<div class="scr list fade">${topHTML()}${pbarHTML()}<div class="pan n">
  <h2>Задания по дням</h2><p class="lead">Делай <b>по номерам</b>, один день — 3 задания. Следующий день откроется, когда сделан предыдущий.${isTest()?'<br><b>Режим учителя: всё открыто, ничего не сохраняется.</b>':''}</p>
  ${DAYS.slice(1).map((D,j)=>{const d=j+1,op=dayOpen(d),dd=dayDone(d);return `<div class="dayh${op?'':' lock'}">${D.d}<small>${esc(D.t)}</small>${dd?'<span class="dk">✓ день готов</span>':op?'':'<span class="dk" style="color:#9AA1B8">🔒 после дня «'+DAYS[d-1].d+'»</span>'}</div><div class="olist">${D.z.map(n=>tileHTML(n,first)).join('')}</div>`;}).join('')}
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>{if(b.dataset.lock){toast('Сначала сделай задания дня «'+DAYS[dayOf(+b.dataset.n)-1].d+'»');return;}TASKS[+b.dataset.n].run();});topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=MAIN.filter(i=>S.done[i]),X=MAIN.filter(i=>!S.done[i]),OD=OPT.filter(i=>S.done[i]);send('itogi',{done:D.length,of:NT,left:X,opt:OD});
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${DAYS[dayOf(i)].d}: ${EMO[i]} ${esc(TASKS[i].t)}${y&&r&&r.of>1?`<small>верно: ${r.score} из ${r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  ${X.length?`<div class="left"><h3>Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  <div class="foot"><button class="main" id="go">К списку заданий</button></div></div></div>`;
 $$('.go').forEach(b=>b.onclick=()=>dayOpen(dayOf(+b.dataset.n))?TASKS[+b.dataset.n].run():toast('Сначала сделай задания предыдущего дня'));$('#go').onclick=list;topOn();}

/* клавиатура на компьютере: цифры выбирают ответ, Enter — главная кнопка */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
 if(/^[1-9]$/.test(e.key)){const k=$$('.keys .key:not(.pt):not(.tkey), #kk [data-v]')[+e.key-1];if(k&&!k.disabled){k.click();e.preventDefault();}}
 else if(e.key==='Enter'){const m=$('#mn')||$('#nx')||$('#go');if(m&&!m.disabled){m.click();e.preventDefault();}}});

/*__BOOT__*/
try{const q=new URLSearchParams(location.search).get('name');if(q){if(q!==S.name){S.name=q;S.sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}keep();}}catch(e){}
flush();
const h=location.hash.match(/^#t?(\d+)$/);
if(S.name&&h&&TASKS[+h[1]]&&dayOpen(dayOf(+h[1])))TASKS[+h[1]].run();else list();
