/* ===== МОДУЛЬ perevod · «Переведи пиньинем» =====
 Что: фраза по-русски и клетки — по одной на слог (клетки одного слова стоят вместе). Ребёнок печатает слог за слогом пиньинем
   (своя клавиатура) и выбирает тон, «ОК» — сразу проверка этого слога. Ошибка в пиньине или в тоне подсвечивается в клетке,
   напечатанное остаётся — можно поправить. После 2-й ошибки — подсказка (ответ, считается ошибкой). Фраза готова — показываются иероглифы.
 Данные (dannye.js):
   PV=[{ru:'У тебя есть младший брат?', py:'nǐ yǒu dì-di ma', zh:'你有弟弟吗？'}, …]
      py — слоги через пробел, слоги одного слова через дефис; тон — как пишется в словаре (3 + 3 пишем оба 3-х), нулевой — без значка
   PV_NOTE='…'   (необязательно) — строка правила над полем
 TASKS: {id:'perevod', t, s, emo, rule?}.  Пример: урок 17 № 5.  Звук: после фразы звучит фраза целиком (zh без знаков — в audio-list.txt). */
MOD.perevod=()=>perevod();
function perevod(){const n=NUM.perevod,K='v'+n;if(!S[K]||S[K].v!==PV.length)S[K]={v:PV.length,i:0,log:[]};const st=S[K];
 const one=()=>{if(st.i>=PV.length)return end();
  const it=PV[st.i];const words=it.py.split(' ').map(w=>w.split('-'));const syl=words.flat();let k=0,errs=0,helps=0,tries=0,done=false;const wrong=[];
  let gi=0;const grid=words.map(w=>`<span class="pvw">${w.map(()=>`<span class="pvc" data-i="${gi++}"><span class="pvp"></span></span>`).join('')}</span>`).join('');
  shell(n,{step:'фраза '+(st.i+1)+' / '+PV.length,sub:TT(n).rule||(typeof PV_NOTE!=='undefined'&&PV_NOTE)||'Переведи пиньинем: печатай <b>по слогу</b>, выбери тон и нажми «ОК». Клетки одного слова стоят рядом.',
   scene:`<div class="pvq"><div class="pvru">${esc(it.ru)}</div><div class="pvg" id="pvg">${grid}</div></div><div id="pp" class="pp"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>ОК</button>`});
  const P=pyPad($('#pp'),{neutral:true}),mn=$('#mn');
  const cell=i=>document.querySelector(`.pvc[data-i="${i}"]`);
  const mark=()=>$$('.pvc').forEach((c,i)=>c.classList.toggle('cur',!done&&i===k));
  P.onChange=()=>{if(!done)mn.disabled=!P.ready();const c=cell(k);if(c&&c.classList.contains('bad')){c.classList.remove('bad','bp','bt');c.querySelector('.pvp').innerHTML='';}};
  const put=help=>{const c=cell(k);c.classList.remove('bad','bp','bt');c.classList.add(help?'help':'ok');c.querySelector('.pvp').innerHTML=pyHTML(syl[k]);k++;tries=0;P.clear();mark();if(k>=syl.length)complete();};
  const complete=()=>{done=true;mn.disabled=false;mn.textContent=st.i+1<PV.length?'Следующая фраза':'Готово';
   st.log.push([it.zh,errs,helps,wrong]);keep();send('t'+n+'p',{i:st.i+1,of:PV.length,log:st.log});
   {const pp=$('#pp');pp.style.minHeight=pp.offsetHeight+'px';}
   $('#pp').innerHTML=`<div class="pvdone"><button class="snd sm" id="ps" aria-label="Послушать">${IC.snd}</button><span class="zh">${esc(it.zh)}</span></div>`;
   const ps=$('#ps');ps.onclick=()=>playPhrase(it.zh,ps);later(()=>playPhrase(it.zh,ps),250);
   fb(errs?`Фраза готова. Ошибок: ${errs}`:'Без ошибок!','ok');mn.onclick=()=>{st.i++;keep();one();};};
  mn.onclick=()=>{if(done||!P.ready())return;const g=P.get(),w=syl[k],r=pyCmp(w,g);
   if(r.ok){fb('','');return put(false);}
   errs++;tries++;wrong.push(toned(g.txt,g.tone));const c=cell(k);c.classList.remove('bp','bt');void c.offsetWidth;c.classList.add('bad',r.py?'bt':'bp');
   c.querySelector('.pvp').innerHTML=`<span class="khx">${pyTyped(g)}</span>`;
   if(tries>=2){helps++;fb(`Подсказка: ${pyHTML(w)}`,'hint');later(()=>put(true),900);return;}
   fb(r.py?(toneOf(w)===0?'Пиньинь верный. Тут <b>нулевой тон</b> — коротко и без значка':'Пиньинь верный, а <b>тон</b> — нет. Поправь тон и нажми «ОК»'):`Ошибка в <b>пиньине</b>. ${pyWhy({txt:plain(w),tone:toneOf(w)},g)||'Поправь и нажми «ОК»'}`,'hint');};
  mark();};
 const end=()=>{const L=st.log;const bad=L.filter(x=>x[1]);const score=L.length-bad.length;
  finish(n,{score,of:PV.length,errs:L.reduce((a,x)=>a+x[1],0),helps:L.reduce((a,x)=>a+x[2],0),log:L,miss:bad.map(x=>x[0])},
   `<p>Фраз без единой ошибки: ${score} из ${PV.length}.</p><div class="chips">${PV.map(p=>`<span><span class="zh">${esc(p.zh)}</span> ${esc(p.py.replace(/-/g,''))}</span>`).join('')}</div>`);
  S[K]=null;keep();};
 one();}
/*__UCHITEL__*/
UCH.perevod={
 how:p=>`фраз без ошибок ${p.score} из ${p.of}, ошибок ${p.errs||0}, подсказок ${p.helps||0}`,
 prog:p=>`<td class="m">фраза ${p.i}/${p.of}</td>`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: без ошибок ${p.score}/${p.of}</h4><div class="bl">${(p.log||[]).map(r=>`<div class="${r[1]?'no':''}">${r[1]?'✗':'✓'} <span class="zh">${esc(r[0])}</span>${r[1]?` — ошибок ${r[1]}${r[2]?`, подсказок ${r[2]}`:''}; писал(а): ${esc((r[3]||[]).join(', '))}`:''}</div>`).join('')}</div>`,
 zvuk:n=>({kh:'после того как фраза написана, звучит вся фраза',kn:PV.map(p=>`${esc(p.ru)} → <span class="zh">${esc(p.zh)}</span> ${esc(p.py.replace(/-/g,''))}`).join('<br>')})};
