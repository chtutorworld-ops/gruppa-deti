/* ===== МОДУЛЬ klyuchhz · «Ключ → наши иероглифы» =====
 Что: появляется ключ с названием и пустые клетки — столько, сколько наших иероглифов с этим ключом. Ребёнок печатает каждый иероглиф
   пиньинем (своя клавиатура) и выбирает тон, жмёт «ОК» — сразу проверка. Порядок любой. Ошибка в пиньине или в тоне подсвечивается
   в клетке (что именно не так), напечатанное остаётся — можно поправить. После 2-й ошибки в клетке — подсказка (ответ, считается ошибкой).
   Ключ готов — показываются иероглифы, ключ в них выделен цветом. Прогресс сохраняется по ключам.
 Данные (dannye.js):
   KH=[['女','женщина',[['妈','mā',[0,1,2]],['好','hǎo',[0,1,2]], …]], …]   — [ключ, название, [[иероглиф, пиньинь с тоном, номера черт ключа в иероглифе]]]
 TASKS: {id:'klyuchhz', t, s, emo, rule?}.  Пример: урок 17 № 3.  Звук: нет. */
MOD.klyuchhz=()=>klHz();
function klHz(){const n=NUM.klyuchhz,K='k'+n;if(!S[K]||S[K].v!==KH.length)S[K]={v:KH.length,i:0,log:[]};const st=S[K];
 const one=()=>{if(st.i>=KH.length)return end();
  const [key,nm,list]=KH[st.i];const fill=[];let errs=0,helps=0,tries=0;const wrong=[];
  shell(n,{step:'ключ '+(st.i+1)+' / '+KH.length,sub:TT(n).rule||'Напиши пиньинем с тоном <b>все наши иероглифы</b> с этим ключом. Порядок любой.',
   scene:`<div class="khw"><div class="khk"><b class="zh">${key}</b><small>ключ<br>«${esc(nm)}»</small></div><div class="khc" id="khc">${list.map((_,i)=>`<div class="khcell" data-i="${i}"><span class="khz"></span><span class="khp"></span></div>`).join('')}</div></div><div id="pp" class="pp"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>ОК</button>`});
  const P=pyPad($('#pp'),{neutral:true}),mn=$('#mn');let done=false;
  const cells=()=>$$('.khcell');const curCell=()=>cells()[fill.length];
  const mark=()=>{cells().forEach((c,i)=>c.classList.toggle('cur',!done&&i===fill.length));};
  P.onChange=()=>{if(!done)mn.disabled=!P.ready();const c=curCell();if(c&&c.classList.contains('bad')){c.classList.remove('bad','bp','bt');c.querySelector('.khp').innerHTML='';c.querySelector('.khz').textContent='';}};
  const put=(t,help)=>{const c=curCell();fill.push(t);c.classList.remove('bad','bp','bt');c.classList.add(help?'help':'ok');
   c.querySelector('.khz').textContent=t[0];c.querySelector('.khp').innerHTML=pyHTML(t[1]);tries=0;P.clear();mark();
   if(fill.length===list.length)complete();};
  const complete=()=>{done=true;mn.disabled=false;mn.textContent=st.i+1<KH.length?'Следующий ключ':'Готово';
   st.log.push([key,errs,helps,wrong]);keep();send('t'+n+'p',{i:st.i+1,of:KH.length,log:st.log});
   {const sc=$('#scene');sc.style.minHeight=sc.offsetHeight+'px';}
   $('#scene').innerHTML=`<div class="khw done"><div class="khk"><b class="zh">${key}</b><small>ключ<br>«${esc(nm)}»</small></div>
     <div class="khf">${list.map(t=>`<div class="khfi">${hzSvgK(t[0],t[2],64)}<span>${pyHTML(t[1])}</span></div>`).join('')}</div></div>`;
   fb(errs?`Готово! Ключ <span class="zh">${key}</span> живёт в: <span class="zh">${list.map(t=>t[0]).join(' ')}</span>`:`Без ошибок! Ключ <span class="zh">${key}</span> живёт в: <span class="zh">${list.map(t=>t[0]).join(' ')}</span>`,'ok');
   mn.onclick=()=>{st.i++;keep();one();};};
  mn.onclick=()=>{if(done||!P.ready())return;const g=P.get();const rest=list.filter(t=>!fill.includes(t));
   if(fill.some(t=>plain(t[1])===g.txt&&toneOf(t[1])===g.tone)){fb('Этот иероглиф уже в клетке. Напиши другой','hint');shake($('#pyd'));return;}
   const hit=rest.find(t=>pyCmp(t[1],g).ok);if(hit){fb(`Верно: <span class="zh">${hit[0]}</span> ${pyHTML(hit[1])}`,'ok');return put(hit,false);}
   errs++;tries++;const c=curCell();const sameP=rest.find(t=>pyCmp(t[1],g).py);
   wrong.push(toned(g.txt,g.tone));
   c.classList.remove('bp','bt');void c.offsetWidth;c.classList.add('bad',sameP?'bt':'bp');c.querySelector('.khp').innerHTML=`<span class="khx">${pyTyped(g)}</span>`;
   if(tries>=2){const t=sameP||rest[0];helps++;fb(`Подсказка: <span class="zh">${t[0]}</span> ${pyHTML(t[1])}`,'hint');later(()=>put(t,true),900);return;}
   fb(sameP?'Пиньинь верный, а <b>тон</b> — нет. Поправь тон и нажми «ОК»':`Ошибка в <b>пиньине</b>: среди наших иероглифов с ключом <span class="zh">${key}</span> такого слога нет. Поправь и нажми «ОК»`,'hint');};
  mark();};
 const end=()=>{const L=st.log;const bad=L.filter(x=>x[1]);const score=L.length-bad.length;
  finish(n,{score,of:KH.length,errs:L.reduce((a,x)=>a+x[1],0),helps:L.reduce((a,x)=>a+x[2],0),log:L,miss:bad.map(x=>x[0])},
   `<p>Ключей без единой ошибки: ${score} из ${KH.length}.</p><div class="chips">${KH.map(([k,nm,l])=>`<span><span class="zh">${k}</span> → <span class="zh">${l.map(t=>t[0]).join(' ')}</span></span>`).join('')}</div>${bad.length?`<p>Можно повторить для закрепления: <span class="zh">${bad.map(x=>x[0]).join(' ')}</span></p>`:''}`);
  S[K]=null;keep();};
 one();}
/*__UCHITEL__*/
UCH.klyuchhz={
 how:p=>`ключей без ошибок ${p.score} из ${p.of}, ошибок ${p.errs||0}, подсказок ${p.helps||0}`,
 prog:p=>`<td class="m">ключ ${p.i}/${p.of}</td>`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: без ошибок ${p.score}/${p.of}</h4><div class="bl">${(p.log||[]).map(r=>`<div class="${r[1]?'no':''}">${r[1]?'✗':'✓'} <span class="zh">${esc(r[0])}</span>${r[1]?` — ошибок ${r[1]}${r[2]?`, подсказок ${r[2]}`:''}; писал(а): ${esc((r[3]||[]).join(', '))}`:''}</div>`).join('')}</div>`,
 zvuk:n=>({kh:'звука нет',kn:'Ключи и ответы: '+KH.map(([k,nm,l])=>`<span class="zh">${esc(k)}</span> «${esc(nm)}» → ${l.map(t=>`<span class="zh">${esc(t[0])}</span> ${esc(t[1])}`).join(', ')}`).join(' · ')})};
