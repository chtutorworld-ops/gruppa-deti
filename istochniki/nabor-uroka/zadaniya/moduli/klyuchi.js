/* ===== МОДУЛЬ klyuchi · «Повторяем ключи» (3 ступеньки на ключ) =====
 Что: сначала карточки всех ключей (название + наши иероглифы, где ключ выделен фиолетовым). Потом у каждого ключа 3 ступеньки:
   ключ → выбери название; название → выбери ключ; ключ → в каком нашем иероглифе он живёт? Ошибка — спросим ещё раз. Прогресс в кабинет («идёт, %»).
 Данные (dannye.js):
   KEYS=[['女','женщина',[['妈',[0,1,2]],['好',[0,1,2]]]], …]   — [ключ, название, [[наш иероглиф, номера черт ключа в нём]]]
   Номера черт — по hanzi-writer-data. Чужие варианты — из HZ.
 TASKS: {id:'klyuchi', t, s, emo, rule?}.  Пример: урок 12 № 1. Звука нет. */
MOD.klyuchi=()=>klyuchi();
const KPH=[null,'Ключ → выбери название','Название → выбери ключ','Ключ → в каком нашем иероглифе он живёт?'];
// иероглиф из черт Hanzi Writer, черты ключа — фиолетовым
const hzKey=(c,st,sz)=>{const D=HZDATA[c];if(!D)return `<span class="zh" style="font-size:${sz*.8}px">${c}</span>`;
 return `<svg class="hzk" width="${sz}" height="${sz}" viewBox="0 0 1024 1024" role="img" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${st.includes(i)?'#8E5BE8':'#C9CEDD'}"/>`).join('')}</g></svg>`;};
const kHosts=K=>K[2].map(h=>h[0]);
const kK=()=>'k'+NUM.klyuchi;
const kS=()=>{const Q=kK();S[Q]=S[Q]||{ph:{},log:[],n:0,ok:0};KEYS.forEach(K=>{if(!S[Q].ph[K[0]])S[Q].ph[K[0]]=1;});return S[Q];};
const kDone=()=>KEYS.every(K=>kS().ph[K[0]]>=4);
const kPct=()=>Math.round(KEYS.reduce((a,K)=>a+Math.min(kS().ph[K[0]],4)-1,0)*100/(KEYS.length*3));
const kBar=cur=>`<div class="kbar">${KEYS.map(K=>{const p=Math.min(kS().ph[K[0]],4);return `<div class="kb${K[0]===cur?' cur':''}${p>3?' ok':''}"><span class="zh">${K[0]}</span><i>${[1,2,3].map(i=>`<b class="${i<p?'ok':''}"></b>`).join('')}</i></div>`;}).join('')}</div>`;
const kCard=K=>`<div class="kyc"><span class="zh kz">${K[0]}</span><b>${esc(K[1])}</b><div class="kh">${K[2].map(([c,st])=>hzKey(c,st,50)).join('')}</div></div>`;
function klyuchi(){const n=NUM.klyuchi;const L=kS();
 if(kDone())return kEnd();
 shell(n,{step:kPct()+'%',sub:TT(n).rule||`Посмотри на ${KEYS.length} <b>ключей</b>: название и где ключ живёт в наших иероглифах (фиолетовым). Потом у каждого ключа 3 ступеньки.`,
  scene:`<div class="kgrid">${KEYS.map(kCard).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Я посмотрел(а), начать'}</button>`});
 $('#mn').onclick=()=>kRound();}
function kRound(){const L=kS();const Q=shuffle(KEYS.filter(K=>L.ph[K[0]]<=3));
 if(!Q.length)return kEnd();let k=0;
 const next=()=>{if(kDone())return kEnd();if(k>=Q.length)return kRound();const K=Q[k++];kAsk(K,L.ph[K[0]],ok=>{L.n++;if(ok){L.ok++;L.ph[K[0]]++;}
  L.log.push([K[0],L.ph[K[0]]-(ok?1:0),ok?1:0]);keep();send('t'+NUM.klyuchi+'p',{pct:kPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
function kAsk(K,p,done){const n=NUM.klyuchi;let answered=false;
 const head=(main,sub)=>`${kBar(K[0])}<div class="lq"><small>Ступенька ${p} из 3 · ${esc(KPH[p])}</small>${main}<span>${sub}</span></div>`;
 const show=`<div class="khost">${K[2].map(([c,st])=>`<div>${hzKey(c,st,60)}<small>${esc(HZM[c][3])}</small></div>`).join('')}</div>`;
 const verdict=ok=>{answered=true;
  fb(`${ok?'Верно!':'Запомни:'} <span class="zh">${K[0]}</span> «${esc(K[1])}» — в ${K[2].map(h=>`<span class="zh">${h[0]}</span>`).join(' ')}`,ok?'ok':'hint');
  const sc=$('.lq>span');if(sc)sc.outerHTML=show;
  const mn=$('#mn');mn.disabled=false;mn.innerHTML='Дальше';mn.onclick=()=>done(ok);};
 const choose=(opts,isRight,zh,html)=>{const a=shuffle(opts);
  shell(n,{step:kPct()+'%',sub:'',scene:html,pult:`<div class="fb" id="fb"></div><div class="keys k2">${a.map((o,i)=>`<button class="key${zh?' zhk':''}" data-i="${i}">${zh?`<span class="zh">${o}</span>`:esc(o)}</button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
  $$('.keys .key').forEach(b=>b.onclick=()=>{if(answered)return;const ok=isRight(a[+b.dataset.i]);b.classList.add(ok?'ok':'hint');
   if(!ok)$$('.keys .key').forEach(x=>{if(isRight(a[+x.dataset.i]))x.classList.add('ok');});$$('.keys .key').forEach(x=>x.disabled=true);verdict(ok);});};
 const others=shuffle(KEYS.filter(x=>x!==K)).slice(0,3);
 if(p===1)choose([K[1],...others.map(x=>x[1])],v=>v===K[1],false,head(`<b class="zh kbig">${K[0]}</b>`,'Как называется этот ключ?'));
 else if(p===2)choose([K[0],...others.map(x=>x[0])],v=>v===K[0],true,head(`<b class="lru">«${esc(K[1])}»</b>`,'Найди этот ключ'));
 else{const hosts=kHosts(K),right=shuffle(hosts)[0];const wrong=shuffle(HZ.map(h=>h[0]).filter(c=>!hosts.includes(c))).slice(0,3);
  choose([right,...wrong],v=>hosts.includes(v),true,head(`<b class="zh kbig">${K[0]}</b>`,`«${esc(K[1])}» — в каком из наших иероглифов он живёт?`));}}
function kEnd(){const n=NUM.klyuchi,L=kS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log},`<p>Все ${KEYS.length} ключей прошли 3 ступеньки! Ответов: ${L.n}, верно: ${L.ok}.</p>${miss.length?`<p>На этих ключах были ошибки, посмотри на них ещё раз:</p><div class="kgrid sm">${KEYS.filter(K=>miss.includes(K[0])).map(kCard).join('')}</div>`:''}<button class="quiet" id="kagain">Пройти ключи ещё раз</button>`);
 const a=$('#kagain');if(a)a.onclick=()=>{S[kK()]=null;keep();klyuchi();};}
/*__UCHITEL__*/
UCH.klyuchi={
 how:p=>`все ключи прошли 3 ступеньки; ответов ${p.of}, верно ${p.score}`,
 cell:p=>{const k=p.of?p.score/p.of:0;return `<td class="${k>=.8?'g':k>=.6?'m':'b'}">✓<small>верно ${p.score}/${p.of}</small></td>`;},
 prog:p=>`<td class="m">идёт<small>${p.pct}%</small></td>`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: ответов ${p.of}, верно ${p.score}</h4>${(p.miss||[]).length?`<div class="bl"><div class="no">ошибки на ключах: <span class="zh">${esc(p.miss.join(' '))}</span></div></div>`:''}`,
 zvuk:n=>({kh:'звука нет',kn:KEYS.map(K=>`<span class="zh">${K[0]}</span> «${esc(K[1])}» — в <span class="zh">${K[2].map(h=>h[0]).join(' ')}</span>`).join(' · ')})};
