
/* ================= список, старт, итоги ================= */
const MAIN=[...Array(NALL).keys()].map(i=>i+1).filter(i=>!TASKS[i].opt),OPT=[...Array(NALL).keys()].map(i=>i+1).filter(i=>TASKS[i].opt);
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>ДЗ ${DZ.n} · ${esc(DZ.nazv)}</h2>
  <p class="lead">${esc(DZ.lead)}</p>
  <input class="inp" id="nm" autocomplete="given-name" placeholder="Имя и буква фамилии" value="${esc(S.name||'')}">
  <button class="main" id="go">Начать →</button></div></div>`;
 const go=()=>{const v=$('#nm').value.trim();if(!v){$('#nm').focus();toast('Напиши своё имя');return;}
  if(v!==S.name){S.name=v;S.sid=S.sid||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));}keep();flush();list();};
 $('#go').onclick=go;$('#nm').onkeydown=e=>{if(e.key==='Enter')go();};}
const tileHTML=(n,first)=>{const T=TASKS[n],dn=!!S.done[n],now=!dn&&n===first;
 return `<button class="ti n tile${dn?' done':now?' hot':' todo'}${T.opt?' opt':''}" data-n="${n}"><span class="no">${n}</span><span class="tt"><b>${EMO[n]} ${esc(T.t)}</b><small>${esc(T.s)}</small></span>${dn?'<span class="st">✓ готово</span>':''}</button>`;};
function list(){clearTimers();stopGame();try{curA&&curA.pause()}catch(e){}if(!S.name)return start();S.cur=0;keep();
 const first=MAIN.find(i=>!S.done[i]);
 $('#app').innerHTML=`<div class="scr list fade">${topHTML()}${pbarHTML()}<div class="pan n">
  <h2>Задания по порядку</h2><p class="lead">Делай задания <b>по номерам: 1, 2, 3…</b> Сделанные отмечаются ✓, шкала наверху показывает, сколько готово.${isTest()?'<br><b>Режим учителя: всё открыто, ничего не сохраняется.</b>':''}</p>
  <div class="olist">${MAIN.filter(n=>!TASKS[n].b).map(n=>tileHTML(n,first)).join('')}</div>
  ${[...new Set(MAIN.map(n=>TASKS[n].b).filter(Boolean))].map(b=>`<h2 class="opth bl18">${esc(b)}</h2>${BLOK_LEAD[b]?`<p class="lead">${esc(BLOK_LEAD[b])}</p>`:''}<div class="olist">${MAIN.filter(n=>TASKS[n].b===b).map(n=>tileHTML(n,first)).join('')}</div>`).join('')}
  ${OPT.length?`<h2 class="opth">По желанию</h2><p class="lead">${typeof OPT_LEAD!=='undefined'?OPT_LEAD:'Эти игры — дополнительно, если хочется ещё потренироваться.'}</p>
  <div class="olist">${OPT.map(n=>tileHTML(n,first)).join('')}</div>`:''}
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=MAIN.filter(i=>S.done[i]),X=MAIN.filter(i=>!S.done[i]),OD=OPT.filter(i=>S.done[i]);send('itogi',{done:D.length,of:NT,left:X,opt:OD});
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}${y&&r&&r.of>1?`<small>верно: ${r.score} из ${r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  ${X.length?`<div class="left"><h3>Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  ${OPT.length?`<h3>По желанию</h3><div class="rl">${OPT.map(i=>`<div class="ri ${S.done[i]?'y':'o'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}</span>${S.done[i]?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Играть →</button>`}</div>`).join('')}</div>`:''}
  <div class="foot"><button class="main" id="go">К списку заданий</button></div></div></div>`;
 $$('.go').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());$('#go').onclick=list;topOn();}

/* клавиатура на компьютере: цифры выбирают ответ, Enter — главная кнопка */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
 if(/^[1-9]$/.test(e.key)){const k=$$('.keys .key:not(.pt):not(.tkey), #kk [data-v]')[+e.key-1];if(k&&!k.disabled){k.click();e.preventDefault();}}
 else if(e.key==='Enter'){const m=$('#mn')||$('#nx')||$('#go');if(m&&!m.disabled){m.click();e.preventDefault();}}});

/*__BOOT__*/
try{const q=new URLSearchParams(location.search).get('name');if(q){if(q!==S.name){S.name=q;S.sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}keep();}}catch(e){}
flush();
const h=location.hash.match(/^#t?(\d+)$/);
if(S.name&&h&&TASKS[+h[1]])TASKS[+h[1]].run();else list();
