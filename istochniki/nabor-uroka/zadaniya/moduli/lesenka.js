/* ===== МОДУЛЬ lesenka · «Лесенка: 8 ступенек» (как «Тренировка: 8 фаз») =====
 Что: каждое слово идёт по ступенькам 1→8: пиньинь→выбери перевод, пиньинь→напиши перевод, перевод→напечатай пиньинь и тон (своя клавиатура),
   пиньинь→выбери иероглиф, слушай→выбери перевод, слушай→напиши перевод, перевод→выбери иероглиф, перевод→напиши иероглиф по памяти (7–8 открываются, когда все прошли 1–6).
   Верно — ступенька вверх, ошибка — спросим ещё раз в следующем круге. Прогресс сохраняется, в кабинет уходит «идёт, %».
 Данные (dannye.js):
   LW=[{c:'是',py:'shì',ru:'являться · да',q:'являться',acc:['явл','быть','есть','это','да','is'],look:['不','我','好']}, …]
      — знак, пиньинь с тоном, перевод, что спрашиваем по-русски, начала верных русских ответов, похожие знаки (ловушки)
   Варианты «чужих» ответов берутся из HZ (наши иероглифы).
 TASKS: {id:'lesenka', t, s, emo, rule?}.  Пример: урок 12 № 3.  Звук: каждый знак LW — в audio-list.txt. */
MOD.lesenka=()=>lad();
const LWC=Object.fromEntries(LW.map(w=>[w.c,w]));
const LPH=[null,'Пиньинь → выбери перевод','Пиньинь → напиши перевод','Перевод → напиши пиньинь и тон','Пиньинь → выбери иероглиф',
 'Слушай → выбери перевод','Слушай → напиши перевод','Перевод → выбери иероглиф','Перевод → напиши иероглиф по памяти'];
const normW=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я\s-]/g,' ').split(/[\s-]+/).filter(Boolean);
const accW=(w,v)=>{const ws=normW(v);return w.acc.some(a=>ws.some(x=>a.length<=2?x===a:x.startsWith(a)));};
const lK=()=>'l'+NUM.lesenka;
const lS=()=>{const K=lK();S[K]=S[K]||{ph:{},log:[],n:0,ok:0};LW.forEach(w=>{if(!S[K].ph[w.c])S[K].ph[w.c]=1;});return S[K];};
const lOpen7=()=>LW.every(w=>lS().ph[w.c]>=7);
const lDone=()=>LW.every(w=>lS().ph[w.c]>=9);
const lPct=()=>Math.round(LW.reduce((a,w)=>a+Math.min(lS().ph[w.c],9)-1,0)*100/(LW.length*8));
function ladHTML(cur){const L=lS();
 return `<div class="lad3" aria-label="Лесенка">${LW.map(w=>{const p=Math.min(L.ph[w.c],9);
  return `<div class="ldr${w.c===cur?' cur':''}"><span class="zh">${w.c}</span><div class="ldst">${[1,2,3,4,5,6,7,8].map(i=>`<i class="${i<p?'ok':i===p?'now':''}${i===7?' gap':''}"></i>`).join('')}</div><em>${p>8?'✓':p+'/8'}</em></div>`;}).join('')}</div>`;}
function lad(){const n=NUM.lesenka;const L=lS();
 if(lDone())return lEnd();
 shell(n,{step:lPct()+'%',sub:TT(n).rule||`Восемь ступенек для <b>${LW.map(w=>w.c).join(' ')}</b>. Верно — слово поднимается на ступеньку. Ошибся — спросим ещё раз, пока не запомнишь.`,
  scene:`${ladHTML()}<div class="ldleg">${[1,2,3,4,5,6,7,8].map(i=>`<span><b>${i}</b> ${LPH[i]}</span>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Начать'}</button>`});
 $('#mn').onclick=()=>lRound();}
function lRound(){const n=NUM.lesenka,L=lS();
 // круг: каждое слово на своей ступеньке (7–8 — только когда все прошли 1–6)
 const Q=shuffle(LW.filter(w=>{const p=L.ph[w.c];return p<=6||(p<=8&&lOpen7());}));
 if(!Q.length)return lDone()?lEnd():lad();
 let k=0;const next=()=>{if(lDone())return lEnd();if(k>=Q.length)return lRound();const w=Q[k++];lAsk(w,L.ph[w.c],ok=>{L.n++;if(ok){L.ok++;if(L.ph[w.c]<9)L.ph[w.c]++;}
   L.log.push([w.c,L.ph[w.c]-(ok?1:0),ok?1:0]);keep();send('t'+n+'p',{pct:lPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
function lAsk(w,p,done){const n=NUM.lesenka;let answered=false;
 const head=(main,sub)=>`${ladHTML(w.c)}<div class="lq"><small>Ступенька ${p} · ${esc(LPH[p])}</small>${main}<span>${sub}</span></div>`;
 const big=(t,cls)=>`<b class="${cls}">${t}</b>`;
 const verdict=(ok,extra)=>{answered=true;
  fb(ok?`Верно! <span class="zh">${w.c}</span> ${pyHTML(w.py)} «${esc(w.ru)}»`:`Запомни: <span class="zh">${w.c}</span> ${pyHTML(w.py)} «${esc(w.ru)}»${extra||''}`,ok?'ok':'hint');
  const mn=$('#mn');mn.className='main';mn.disabled=false;mn.innerHTML='Дальше';mn.onclick=()=>done(ok);};
 const choose=(opts,right,zh,html)=>{const a=shuffle(opts);
  shell(n,{step:lPct()+'%',sub:'',scene:html,pult:`<div class="fb" id="fb"></div><div class="keys k2">${a.map((o,i)=>`<button class="key${zh?' zhk':''}" data-i="${i}">${zh?`<span class="zh">${o}</span>`:esc(o)}</button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
  $$('.keys .key').forEach(b=>b.onclick=()=>{if(answered)return;const v=a[+b.dataset.i],ok=v===right;b.classList.add(ok?'ok':'hint');
   if(!ok)$$('.keys .key').forEach(x=>{if(a[+x.dataset.i]===right)x.classList.add('ok');});$$('.keys .key').forEach(x=>x.disabled=true);verdict(ok);});};
 const typeRu=html=>{shell(n,{step:lPct()+'%',sub:'',scene:html+'<input class="inp" id="an" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Перевод по-русски">',
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Проверить</button>`});
  const inp=$('#an');const go=()=>{if(answered)return;const v=inp.value.trim();if(!v){toast('Напиши перевод');return;}inp.disabled=true;
   verdict(accW(w,v),accW(w,v)?'':` · ты написал(а): «${esc(v)}»`);};
  $('#mn').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();answered?$('#mn').click():go();}};};
 const ruOpts=()=>[w.ru,...shuffle(HZ.filter(h=>h[0]!==w.c)).slice(0,3).map(h=>h[3])];
 const zhOpts=()=>{const t=shuffle(w.look||[]).slice(0,2);return [w.c,...t,...shuffle(HZ.map(h=>h[0]).filter(c=>c!==w.c&&!t.includes(c))).slice(0,1)];};
 const snd=`<button class="snd sm" id="ps" aria-label="Послушать">${IC.snd}</button>`;
 if(p===1)choose(ruOpts(),w.ru,false,head(big(pyHTML(w.py),'lpy'),'Что это значит?'));
 else if(p===2)typeRu(head(big(pyHTML(w.py),'lpy'),'Напиши, что это значит, по-русски'));
 else if(p===3){shell(n,{step:lPct()+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),'Напечатай пиньинь и выбери тон')+'<div id="pp" class="pp"></div>',
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const P=pyPad($('#pp'),{neutral:true}),mn=$('#mn');P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  mn.onclick=()=>{if(answered)return;const g=P.get();const ok=g.txt===plain(w.py)&&g.tone===toneOf(w.py);P.lock();P.show(w.py);
   verdict(ok,ok?'':` · ты напечатал(а): ${esc(toned(g.txt,g.tone)||g.txt)}${g.tone===0?' (нулевой)':''}`);};}
 else if(p===4)choose(zhOpts(),w.c,true,head(big(pyHTML(w.py),'lpy'),'Выбери иероглиф'));
 else if(p===5||p===6){const html=head(`<div class="lzr">${snd}<b class="zh lzh">${w.c}</b></div>`,p===5?'Послушай и выбери перевод':'Послушай и напиши перевод');
  if(p===5)choose(ruOpts(),w.ru,false,html);else typeRu(html);
  const ps=$('#ps');ps.onclick=()=>playWord(w.c,ps);later(()=>playWord(w.c,ps),300);}
 else if(p===7)choose(zhOpts(),w.c,true,head(big('«'+esc(w.q)+'»','lru'),'Выбери иероглиф'));
 else{shell(n,{step:lPct()+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),'Напиши иероглиф по памяти')+`<div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="quiet" id="dk">Не помню — покажи</button><button class="main" id="mn" disabled>Дальше</button>`});
  let mist=0;const box=$('#hw');
  if(!window.HanziWriter||!HZDATA[w.c]){verdict(false);return;}
  const hw=HanziWriter.create(box,w.c,hwOpts(box.clientWidth||260));
  hw.quiz({showHintAfterMisses:1,highlightOnComplete:true,onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!answered)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||answered)return;const d=$('#dk');if(d)d.remove();later(()=>verdict(mist===0,mist?' · были ошибки в чертах, потренируем ещё':''),300);}});
  $('#dk').onclick=()=>{if(answered)return;$('#dk').remove();try{hw.cancelQuiz()}catch(e){}hw.hideCharacter();fb('Смотри, как он пишется','hint');
   hw.animateCharacter({onComplete:()=>{if(box.isConnected)verdict(false);}});};}}
function lEnd(){const n=NUM.lesenka,L=lS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 const first=L.n?Math.round(L.ok*100/L.n):100;
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log},`<p>Все слова на вершине лесенки! Ответов: ${L.n}, верно: ${L.ok} (${first}%).</p>${miss.length?`<p>Ошибался(ась) на этих словах — можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}<button class="quiet" id="lagain">Пройти лесенку ещё раз</button>`);
 const a=$('#lagain');if(a)a.onclick=()=>{S[lK()]=null;keep();lad();};}
/*__UCHITEL__*/
UCH.lesenka={
 how:p=>`все слова на вершине; ответов ${p.of}, верно ${p.score}`,
 cell:p=>{const k=p.of?p.score/p.of:0;return `<td class="${k>=.8?'g':k>=.6?'m':'b'}">✓<small>верно ${p.score}/${p.of}</small></td>`;},
 prog:p=>`<td class="m">идёт<small>${p.pct}%</small></td>`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: ответов ${p.of}, верно ${p.score}</h4>${(p.miss||[]).length?`<div class="bl"><div class="no">ошибки на: <span class="zh">${esc(p.miss.join(' '))}</span></div></div>`:''}`,
 zvuk:n=>({kh:'на ступеньках 5–6 звучит слово',kn:LW.map(w=>`<span class="zh">${w.c}</span> ${esc(w.py)} ${esc(w.ru)}`).join(' · ')})};
