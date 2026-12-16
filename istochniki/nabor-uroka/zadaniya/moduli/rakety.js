/* ===== МОДУЛЬ rakety · «Разбей ракеты нужного тона» (игра из урока 16 / ДЗ 15) =====
 Что: правило (все знаки по тонам) → 4 раунда: ракеты с иероглифами летят вверх, наверху написано, какой тон разбить. Нажимать только ракеты этого тона.
   Ошибка — подсказка, какой тон у знака. В раунде разбить RK_NEED ракет. Пойманный знак звучит. Пауза.
 Данные (dannye.js):
   RK=[['妈','mā',1,'мама'], …]   — [иероглиф, пиньинь с тоном, тон 1–4, перевод]; нулевые и 不 не брать
   RK_ROUNDS=[4,1,3,2]           — порядок раундов (какой тон разбиваем); RK_NEED=5 — сколько ракет в раунде
   RKWORD={'哥':'哥哥', …}        — (необязательно) какое слово звучит после попадания
 TASKS: {id:'rakety', t, s, emo, rule?}.  Пример: урок 17 № 7, урок 16 № 9.  Звук: знаки или слова RKWORD — в audio-list.txt. */
MOD.rakety=()=>rockets();
const rocketSVG=(col,i)=>`<svg class="rks" viewBox="0 0 60 128" aria-hidden="true"><defs><linearGradient id="rkb${i}" x1="0" x2="1"><stop offset="0" stop-color="#C9CFE8"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#AEB6D6"/></linearGradient></defs>
 <path d="M30 4C44 18 48 40 48 62v30H12V62C12 40 16 18 30 4z" fill="url(#rkb${i})"/><path d="M30 4C38 12 42 22 44 30H16c2-8 6-18 14-26z" fill="${col}"/>
 <path d="M12 74L2 96v8l10-6zM48 74l10 22v8l-10-6z" fill="${col}"/><rect x="20" y="92" width="20" height="8" rx="2" fill="#6F78A0"/>
 <path class="rkf" d="M21 100q9 28 9 28t9-28z" fill="#FFB46B"/><path class="rkf2" d="M26 100q4 15 4 15t4-15z" fill="#FFF1C9"/></svg>`;
let RKSTOP=null;
function rockets(){const n=NUM.rakety;let r=0;const res={rounds:[],errs:0,missed:0};
 const rule=()=>{shell(n,{step:'',sub:'Наверху написано, ракеты какого тона разбить. Нажимай <b>только</b> на ракеты этого тона! Ошибёшься — подскажу тон. <b>Ракеты стали быстрее!</b>',
   scene:`<div class="rkrule">${[1,2,3,4].map(t=>`<div class="rkr"><span class="tsvw">${TSVG(t)}</span><b>${t} тон</b><span class="zh">${RK.filter(x=>x[2]===t).map(x=>x[0]).join(' ')}</span></div>`).join('')}</div>
    <div class="tk">4 раунда: в каждом разбей ${RK_NEED} ракет нужного тона.</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть</button>`});$('#mn').onclick=round;};
 const round=()=>{if(r>=RK_ROUNDS.length)return end();const tone=RK_ROUNDS[r];let hit=0,errs=0,missed=0,paused=false,alive=true,last=0,spawnT=0,id=0;const wrong=[];
  shell(n,{step:'раунд '+(r+1)+' / '+RK_ROUNDS.length,sub:'',
   scene:`<div class="lvarena rkarena" id="rka">${typeof LVSKY!=='undefined'?LVSKY:''}<div class="lvq rkq"><small>Разбей ракеты</small><b><span class="tsvw">${TSVG(tone)}</span> ${tone} тона</b><em><b id="rkh">0</b> / ${RK_NEED}</em></div><div class="rkfield" id="rkf"></div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="lvbar"><span id="rkm">&nbsp;</span><button class="quiet" id="pz">${IC.pause} Пауза</button></div>`});
  const field=$('#rkf'),arena=$('#rka');const R=[];
  const H=()=>field.clientHeight||400,W=()=>field.clientWidth||340;
  // в воздухе почти всегда есть ракета нужного тона; остальные — другие тоны
  const pickC=()=>{const want=R.filter(x=>x.alive&&x.t===tone).length===0||Math.random()<.4;const pool=RK.filter(x=>want?x[2]===tone:x[2]!==tone);return pool[Math.random()*pool.length|0];};
  const spawn=()=>{const c=pickC();const w=Math.round(Math.min(84,Math.max(62,W()/5.2)));const lanes=Math.max(3,Math.floor((W()-16)/(w+10)));
   const busy=R.filter(x=>x.alive&&x.y>H()-w*2.4).map(x=>x.lane);const free=[...Array(lanes).keys()].filter(i=>!busy.includes(i));if(!free.length)return;
   const lane=free[Math.random()*free.length|0];const x=8+lane*((W()-16-w)/(lanes-1||1));
   const el=document.createElement('button');el.className='rk';el.style.width=w+'px';el.style.left=x+'px';el.setAttribute('aria-label','Ракета '+c[0]);
   const col=['#8E5BE8','#5B6BD8','#3D88E0','#B8345E','#664796'][id%5];
   el.innerHTML=rocketSVG(col,id)+`<span class="zh">${c[0]}</span>`;field.appendChild(el);
   const o={el,c:c[0],t:c[2],py:c[1],ru:c[3],y:H()+10,v:(H()/(2.2-Math.min(r,3)*.15))*(0.88+Math.random()*.24),alive:true,lane,id:id++};R.push(o);
   el.onpointerdown=e=>{e.preventDefault();if(!o.alive||paused||!alive)return;
    if(o.t===tone){o.alive=false;hit++;el.classList.add('boom');playWord(((typeof RKWORD!=='undefined'&&RKWORD)||{})[o.c]||o.c);$('#rkh').textContent=hit;
     fb(`<span class="zh">${o.c}</span> ${pyHTML(o.py)} — ${tone} тон`,'ok');later(()=>el.parentNode&&el.parentNode.removeChild(el),520);
     if(hit>=RK_NEED){alive=false;$$('.rk').forEach(b=>b.classList.add('gone'));res.rounds.push({tone,errs,missed,wrong});res.errs+=errs;res.missed+=missed;r++;
      later(()=>{shell(n,{step:'раунд '+r+' / '+RK_ROUNDS.length,sub:'',scene:`<div class="fin-box fade"><div class="bigc">${IC.ok}</div><h2>Все ракеты ${tone} тона разбиты!</h2><p>${errs?`Ошибок: ${errs}.`:'Без ошибок!'}</p></div>`,
        pult:`<button class="main" id="mn">${r<RK_ROUNDS.length?'Следующий раунд: '+RK_ROUNDS[r]+' тон':'Готово'}</button>`});$('#mn').onclick=round;},900);}}
    else{errs++;if(!wrong.includes(o.c))wrong.push(o.c);el.classList.remove('no');void el.offsetWidth;el.classList.add('no');
     fb(`<span class="zh">${o.c}</span> ${pyHTML(o.py)} — это <b>${o.t} тон</b>. Ищи ${tone} тон!`,'hint');}};};
  const step=ts=>{if(!alive||!field.isConnected)return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;
   if(!paused){spawnT-=dt;if(spawnT<=0){spawn();spawnT=.48-Math.min(r,3)*.03;}
    for(const o of R){if(!o.alive)continue;o.y-=o.v*dt;o.el.style.transform=`translateY(${o.y}px)`;
     if(o.y<-o.el.offsetHeight){o.alive=false;o.el.parentNode&&o.el.parentNode.removeChild(o.el);if(o.t===tone){missed++;{const m=$('#rkm');if(m)m.textContent='Улетело ракет '+tone+' тона: '+missed;}}}}}
   requestAnimationFrame(step);};
  requestAnimationFrame(step);
  $('#pz').onclick=()=>{paused=!paused;arena.classList.toggle('lv-paused',paused);$('#pz').innerHTML=paused?IC.play+' Продолжить':IC.pause+' Пауза';};
  RKSTOP=()=>{alive=false;};};
 const end=()=>{const wrong=[...new Set(res.rounds.flatMap(x=>x.wrong))];
  finish(n,{score:Math.max(0,RK_ROUNDS.length*RK_NEED-res.errs),of:RK_ROUNDS.length*RK_NEED,errs:res.errs,missed:res.missed,rounds:res.rounds,miss:wrong},
   `<p>Все 4 раунда пройдены! Ошибок: ${res.errs}.</p><div class="chips">${[1,2,3,4].map(t=>`<span><b>${t} тон:</b> <span class="zh">${RK.filter(x=>x[2]===t).map(x=>x[0]).join(' ')}</span></span>`).join('')}</div>${wrong.length?`<p>Можно повторить тоны этих знаков: <span class="zh">${wrong.join(' ')}</span></p>`:''}`);};
 rule();}
/*__UCHITEL__*/
UCH.rakety={
 how:p=>`4 раунда пройдены, ошибок ${p.errs||0}, улетело ${p.missed||0}`,
 cell:p=>{const e=p.errs||0;return `<td class="${e<=2?'g':e<=6?'m':'b'}">✓<small>ошибок ${e}</small></td>`;},
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: ошибок ${p.errs||0}, улетело ${p.missed||0}</h4>${(p.miss||[]).length?`<div class="bl"><div class="no">путал(а) тон: <span class="zh">${esc(p.miss.join(' '))}</span></div></div>`:''}`,
 zvuk:n=>({kh:'после попадания звучит знак (или слово)',kn:[1,2,3,4].map(t=>`${t} тон: `+RK.filter(x=>x[2]===t).map(x=>`<span class="zh">${esc(x[0])}</span> ${esc(x[1])}`).join(' ')).join('<br>')})};
