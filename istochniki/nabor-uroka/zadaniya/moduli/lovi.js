/* ===== МОДУЛЬ lovi · «Поймай иероглиф» =====
 Что: две ленты карточек едут навстречу (космос), сверху — что найти: перевод или пиньинь. Успей нажать нужную карточку. 12 раундов, каждый быстрее.
 Рядом нарочно едут похожие (ловушки). Пауза. Пойманное слово звучит.
 Данные (dannye.js):
   HZC=HZ.concat([['什','shen',2,'что (в 什么)'], …])  — все знаки игры: [знак, пиньинь без тона, тон, перевод]; HZ — наши иероглифы (есть в каждом уроке)
     (HZ.concat — единственный разрешённый вызов в данных: HZ объявлен выше в том же файле)
   LV_TRAP={'妈':['吗','她','好'], …}   — похожие, которые едут рядом (до 3)
   LVWORD={'什':'什么'}                 — (необязательно) какое слово звучит, когда поймал знак
   LV_NOTE='Осторожно: …'               — (необязательно) строка под демо; LV_ROUNDS=12; LV_PAL='o'
 TASKS: {id:'lovi', t, s, emo, rule?}.  Пример: урок 14 № 1, урок 12 № 9.  Звук: знаки или слова LVWORD — в audio-list.txt. */
MOD.lovi=()=>catchGame();
const LVPAL=(typeof LV_PAL!=='undefined'&&LV_PAL)||'o';
const lvCard=(z,i,demo)=>`<button class="lv-card" data-z="${z}" style="--lv-k:${(i%4)*-0.37}s"${demo?' tabindex="-1"':''}><i class="lb b1"></i><i class="lb b2"></i><i class="lb b3"></i><i class="lb b4"></i><i class="la"></i><i class="lg"></i><span class="zh">${z}</span></button>`;
const lvStars=(n,seed)=>{let a=seed,o=[];const rnd=()=>(a=(a*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)o.push(`${Math.round(rnd()*1400)}px ${Math.round(rnd()*1400)}px rgba(255,255,255,${(.45+rnd()*.55).toFixed(2)})`);return o.join(',');};
(()=>{const st=document.createElement('style');st.textContent=`.lvsky .s1{box-shadow:${lvStars(260,7)}}.lvsky .s2{box-shadow:${lvStars(110,99)}}.lvsky .s3{box-shadow:${lvStars(45,1234)}}`;document.head.appendChild(st);})();
const LVSKY='<div class="lvsky" aria-hidden="true"><i class="neb n1"></i><i class="neb n2"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i></div>';
function lvLane(list,{dur,rev,demo}){const q=list.length;
 return `<div class="lv-slider" style="--lv-w:var(--lv-card);--lv-q:${q};--lv-d:${dur}s"${rev?' data-rev="1"':''}><div class="lv-list">${list.map((z,i)=>`<div class="lv-item" style="--lv-p:${i+1}">${lvCard(z,i+(rev?3:0),demo)}</div>`).join('')}</div></div>`;}
const HZCM=Object.fromEntries(HZC.map(h=>[h[0],h]));
function catchGame(){const n=NUM.lovi,ROUNDS=(typeof LV_ROUNDS!=='undefined'&&LV_ROUNDS)||12;const order=shuffle(HZC.map(h=>h[0]));let r=0,score=0,errs=0;const miss=[],ans=[];let paused=false;
 const rule=()=>{shell(n,{step:'',sub:TT(n).rule||'Сверху написано, какой иероглиф найти. Карточки едут — <b>успей нажать</b> нужную! С каждым раундом быстрее.',
   scene:`<div class="lvarena" data-pal="${LVPAL}">${LVSKY}<div class="lvdemo">${lvLane(shuffle(HZC.map(h=>h[0])).slice(0,8),{dur:14,rev:false,demo:true})}</div></div><div class="tk">${(typeof LV_NOTE!=='undefined'&&LV_NOTE)||'Осторожно: рядом едут похожие иероглифы!'}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть</button>`});$('#mn').onclick=round;};
 const round=()=>{if(r>=ROUNDS)return end();const c=order[r%order.length],h=HZCM[c];const byPy=r%3===2&&h[2]>0&&HZC.filter(x=>x[1]===h[1]&&x[2]===h[2]).length===1;
  const dur=Math.max(5.6,13-r*0.65);let tries=0,solved=false;
  const traps=(LV_TRAP[c]||[]).filter(x=>HZCM[x]);const others=shuffle(HZC.map(x=>x[0]).filter(x=>x!==c&&!traps.includes(x)));
  const A=shuffle([c,...traps.slice(0,2),...others.slice(0,5)]),B=shuffle([traps[2]||others[5],traps[0],...others.slice(5,11)]).slice(0,8);
  shell(n,{step:'раунд '+(r+1)+' / '+ROUNDS,sub:'',
   scene:`<div class="lvarena" data-pal="${LVPAL}">${LVSKY}<div class="lvq"><small>Найди</small><b>${byPy?pyHTML(toned(h[1],h[2])):'«'+esc(h[3])+'»'}</b></div>
    <div class="lvw${paused?' lv-paused':''}" id="lvw">${lvLane(A,{dur,rev:false})+lvLane(B,{dur:dur*1.15,rev:true})}</div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="lvbar"><span>✓ ${score}</span><button class="quiet" id="pz">${paused?IC.play+' Продолжить':IC.pause+' Пауза'}</button></div>`});
  $('#pz').onclick=()=>{paused=!paused;$('#lvw').classList.toggle('lv-paused',paused);$('#pz').innerHTML=paused?IC.play+' Продолжить':IC.pause+' Пауза';};
  $$('.lv-card').forEach(b=>b.onclick=()=>{if(solved||paused)return;const v=b.dataset.z;
   if(v===c){solved=true;b.classList.add('lv-ok');$('#lvw').classList.add('lv-paused');if(!tries)score++;ans.push([c,tries]);playWord(((typeof LVWORD!=='undefined'&&LVWORD)||{})[c]||c);
    fb(`Поймал: <span class="zh">${c}</span> ${pyHTML(toned(h[1],h[2]))} «${esc(h[3])}»`,'ok');r++;later(round,1100);}
   else{tries++;errs++;if(tries===1)miss.push(c);b.classList.remove('lv-no');void b.offsetWidth;b.classList.add('lv-no');
    fb(`Это <span class="zh">${v}</span> «${esc(HZCM[v][3])}». Ищи ${byPy?pyHTML(toned(h[1],h[2])):'«'+esc(h[3])+'»'}`,'hint');
    if(tries>=2)$$(`.lv-card[data-z="${c}"]`).forEach(q=>q.classList.add('lv-help'));}});};
 const end=()=>{finish(n,{score,of:ROUNDS,errs,miss,ans},`<p>Поймано с первой попытки: ${score} из ${ROUNDS}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${[...new Set(miss)].map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}`);};
 LVSTOP=()=>{};rule();}
/*__UCHITEL__*/
UCH.lovi={
 how:p=>`поймано с первой попытки ${p.score} из ${p.of}`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: с первой попытки ${p.score}/${p.of}, промахов ${p.errs||0}</h4>${(p.miss||[]).length?`<div class="bl"><div class="no">промахнулся(-ась) на: <span class="zh">${esc(p.miss.join(' '))}</span></div></div>`:''}`,
 zvuk:n=>({kh:'когда знак пойман, звучит слово',kn:'Знаки: '+HZC.map(h=>`<span class="zh">${h[0]}</span> ${esc(toned(h[1],h[2]))} ${esc(h[3])}`).join(' · ')})};
