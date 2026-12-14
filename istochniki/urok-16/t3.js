const VOICE_IDX=AUDIO+'voice/index.json';

/* ================= 9. Разбей ракеты нужного тона (игра про запас; как в ДЗ 15, + 有 没 和) ================= */
// [иероглиф, пиньинь, тон, перевод]. 不 не берём: в 不是 он меняет тон. Нулевые (们 吗 么) не берём.
const RK=[['妈','mā',1,'мама'],['他','tā',1,'он'],['她','tā',1,'она'],['哥','gē',1,'старший брат (哥哥)'],
 ['什','shén',2,'что (什么)'],['名','míng',2,'имя (名字)'],['谁','shéi',2,'кто?'],['没','méi',2,'нет, не имеет (没有)'],['和','hé',2,'и'],
 ['你','nǐ',3,'ты'],['我','wǒ',3,'я'],['好','hǎo',3,'хорошо'],['小','xiǎo',3,'маленький (小美)'],['美','měi',3,'красивый (小美)'],['姐','jiě',3,'старшая сестра (姐姐)'],['有','yǒu',3,'есть, иметь'],
 ['叫','jiào',4,'звать'],['爸','bà',4,'папа'],['是','shì',4,'являться'],['字','zì',4,'иероглиф (名字)'],['弟','dì',4,'младший брат (弟弟)'],['妹','mèi',4,'младшая сестра (妹妹)']];
const RK_ROUNDS=[4,1,3,2];// порядок раундов: какой тон разбиваем
const RK_NEED=5;// сколько ракет нужного тона разбить в раунде
const RKWORD={'没':'没有','什':'什么','名':'名字','字':'名字','哥':'哥哥','姐':'姐姐','弟':'弟弟','妹':'妹妹','美':'小美'};
const rocketSVG=(col,i)=>`<svg class="rks" viewBox="0 0 60 128" aria-hidden="true"><defs><linearGradient id="rkb${i}" x1="0" x2="1"><stop offset="0" stop-color="#C9CFE8"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#AEB6D6"/></linearGradient></defs>
 <path d="M30 4C44 18 48 40 48 62v30H12V62C12 40 16 18 30 4z" fill="url(#rkb${i})"/><path d="M30 4C38 12 42 22 44 30H16c2-8 6-18 14-26z" fill="${col}"/>
 <path d="M12 74L2 96v8l10-6zM48 74l10 22v8l-10-6z" fill="${col}"/><rect x="20" y="92" width="20" height="8" rx="2" fill="#6F78A0"/>
 <path class="rkf" d="M21 100q9 28 9 28t9-28z" fill="#FFB46B"/><path class="rkf2" d="M26 100q4 15 4 15t4-15z" fill="#FFF1C9"/></svg>`;
let RKSTOP=null;
function rockets(){const n=9;let r=0;const res={rounds:[],errs:0,missed:0};
 const rule=()=>{shell(n,{step:'',sub:'Наверху написано, ракеты какого тона разбить. Нажимай <b>только</b> на ракеты этого тона! Ошибёшься — подскажу тон. <b>Ракеты стали быстрее!</b>',
   scene:`<div class="rkrule">${[1,2,3,4].map(t=>`<div class="rkr"><span class="tsvw">${TSVG(t)}</span><b>${t} тон</b><span class="zh">${RK.filter(x=>x[2]===t).map(x=>x[0]).join(' ')}</span></div>`).join('')}</div>
    <div class="tk">4 раунда: в каждом разбей ${RK_NEED} ракет нужного тона.</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть</button>`});$('#mn').onclick=round;};
 const round=()=>{if(r>=RK_ROUNDS.length)return end();const tone=RK_ROUNDS[r];let hit=0,errs=0,missed=0,paused=false,alive=true,last=0,spawnT=0,id=0;const wrong=[];
  shell(n,{step:'раунд '+(r+1)+' / '+RK_ROUNDS.length,sub:'',
   scene:`<div class="lvarena rkarena" id="rka">${LVSKY}<div class="lvq rkq"><small>Разбей ракеты</small><b><span class="tsvw">${TSVG(tone)}</span> ${tone} тона</b><em><b id="rkh">0</b> / ${RK_NEED}</em></div><div class="rkfield" id="rkf"></div></div>`,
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
    if(o.t===tone){o.alive=false;hit++;el.classList.add('boom');playWord(RKWORD[o.c]||o.c);$('#rkh').textContent=hit;
     fb(`<span class="zh">${o.c}</span> ${pyHTML(o.py)} — ${tone} тон`,'ok');later(()=>el.parentNode&&el.parentNode.removeChild(el),520);
     if(hit>=RK_NEED){alive=false;$$('.rk').forEach(b=>b.classList.add('gone'));res.rounds.push({tone,errs,missed,wrong});res.errs+=errs;res.missed+=missed;r++;
      later(()=>{shell(n,{step:'раунд '+r+' / '+RK_ROUNDS.length,sub:'',scene:`<div class="fin-box fade"><div class="bigc">${IC.ok}</div><h2>Все ракеты ${tone} тона разбиты!</h2><p>${errs?`Ошибок: ${errs}.`:'Без ошибок!'}</p></div>`,
        pult:`<button class="main" id="mn">${r<RK_ROUNDS.length?'Следующий раунд: '+RK_ROUNDS[r]+' тон':'Готово'}</button>`});$('#mn').onclick=round;},900);}}
    else{errs++;if(!wrong.includes(o.c))wrong.push(o.c);el.classList.remove('no');void el.offsetWidth;el.classList.add('no');
     fb(`<span class="zh">${o.c}</span> ${pyHTML(o.py)} — это <b>${o.t} тон</b>. Ищи ${tone} тон!`,'hint');}};};
  const step=ts=>{if(!alive||!field.isConnected)return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;
   if(!paused){spawnT-=dt;if(spawnT<=0){spawn();spawnT=.48-Math.min(r,3)*.03;}
    for(const o of R){if(!o.alive)continue;o.y-=o.v*dt;o.el.style.transform=`translateY(${o.y}px)`;
     if(o.y<-o.el.offsetHeight){o.alive=false;o.el.parentNode&&o.el.parentNode.removeChild(o.el);if(o.t===tone){missed++;$('#rkm').textContent='Улетело ракет '+tone+' тона: '+missed;}}}}
   requestAnimationFrame(step);};
  requestAnimationFrame(step);
  $('#pz').onclick=()=>{paused=!paused;arena.classList.toggle('lv-paused',paused);$('#pz').innerHTML=paused?IC.play+' Продолжить':IC.pause+' Пауза';};
  RKSTOP=()=>{alive=false;};};
 const end=()=>{const wrong=[...new Set(res.rounds.flatMap(x=>x.wrong))];
  finish(n,{score:Math.max(0,RK_ROUNDS.length*RK_NEED-res.errs),of:RK_ROUNDS.length*RK_NEED,errs:res.errs,missed:res.missed,rounds:res.rounds,miss:wrong},
   `<p>Все 4 раунда пройдены! Ошибок: ${res.errs}.</p><div class="chips">${[1,2,3,4].map(t=>`<span><b>${t} тон:</b> <span class="zh">${RK.filter(x=>x[2]===t).map(x=>x[0]).join(' ')}</span></span>`).join('')}</div>${wrong.length?`<p>Можно повторить тоны этих знаков: <span class="zh">${wrong.join(' ')}</span></p>`:''}`);};
 rule();}
