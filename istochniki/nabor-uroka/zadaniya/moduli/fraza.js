/* ===== МОДУЛЬ fraza · «Собери фразу» (плитки, есть лишние) =====
 Что: дан перевод, внизу плитки-слова (иероглифы + пиньинь), есть лишние. Нажимай по порядку, «Проверить». Верно — звучит фраза. Неверно — подсказка по делу.
 Данные (dannye.js):
   SQPY={'他':'tā','什么':'shénme', …}                — пиньинь каждой плитки
   SQ=[['Кто он?',['他','是','谁'],['吗'],'？'], …]    — [перевод, верный порядок плиток, лишние плитки, знак в конце]
   SQHINT=(got,right,ru)=>…                           — (необязательно) свои подсказки: вернуть html или null (тогда общая: лишняя плитка / не хватает / порядок)
   SQ_MAIN='Главное: …'                               — (необязательно) правило в итоге задания
   SQ_ZVUK=false                                      — (необязательно) фразу не озвучивать (нет записей, как в уроке 13)
 TASKS: {id:'fraza', t, s, emo, rule?}.  Пример: урок 14 № 7, урок 13 № 2 (собери вопрос).
 Звук: вся фраза (без знаков препинания) — должна быть в audio-list.txt, иначе SQ_ZVUK=false. */
MOD.fraza=()=>sq();
function sq(){const n=NUM.fraza;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=SQ.length)return finish(n,{score,of:SQ.length,miss,ans},`<p>С первой попытки: ${score} из ${SQ.length}.</p>${typeof SQ_MAIN!=='undefined'&&SQ_MAIN?`<p>${SQ_MAIN}</p>`:''}${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [ru,right,traps,pn]=SQ[k];const bank=shuffle(right.concat(traps)).map((t,i)=>({t,i}));let line=[],tries=0,solved=false;
  shell(n,{step:(k+1)+' / '+SQ.length,sub:TT(n).rule||'Собери фразу по-китайски: нажимай плитки по порядку. Лишнюю плитку не бери!',
   scene:`<div class="sqq">«${esc(ru)}»</div><div class="sql" id="sql"></div><div class="sqb" id="sqb"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const tile=(x,cls)=>`<button class="sqt${cls?' '+cls:''}" data-i="${x.i}"><b class="zh">${esc(x.t)}</b><small>${esc(SQPY[x.t])}</small></button>`;
  const draw=()=>{$('#sql').innerHTML=line.length?line.map(x=>tile(x,'in')).join(''):'<span class="sqe">нажми на плитки внизу</span>';
   $('#sqb').innerHTML=bank.map(x=>line.includes(x)?`<span class="sqt gap"></span>`:tile(x)).join('');
   $$('#sqb .sqt[data-i]').forEach(b=>b.onclick=()=>{if(solved)return;line.push(bank[+b.dataset.i]);fb('','');draw();});
   $$('#sql .sqt').forEach(b=>b.onclick=()=>{if(solved)return;line=line.filter(x=>x.i!==+b.dataset.i);fb('','');draw();});
   const mn=$('#mn');if(!solved){mn.disabled=line.length<2;mn.textContent='Проверить';}};
  $('#mn').onclick=()=>{const mn=$('#mn');if(solved){k++;one();return;}
   const got=line.map(x=>x.t);const ok=got.join('|')===right.join('|');const full=right.join('')+pn;
   if(ok){solved=true;if(!tries)score++;ans.push([ru,got.join(''),!tries]);
    $('#sql').classList.add('ok');fb(`Верно: <span class="zh">${esc(full)}</span> <i>${esc(right.map(t=>SQPY[t]).join(' '))}</i>`,'ok');if(typeof SQ_ZVUK==='undefined'||SQ_ZVUK)playPhrase(full);mn.disabled=false;mn.textContent=k+1<SQ.length?'Дальше':'Готово';return;}
   tries++;if(tries===1){miss.push(full);ans.push([ru,got.join(''),false]);}
   let h=typeof SQHINT==='function'?SQHINT(got,right,ru):null;
   if(!h){const extra=got.find(t=>!right.includes(t));
    if(extra)h=`<span class="zh">${esc(extra)}</span> тут лишний. Прочитай ещё раз: «${esc(ru)}»`;
    else if(got.length<right.length)h='Не хватает плитки — прочитай фразу ещё раз';
    else h=`Порядок слов не тот. Прочитай ещё раз: «${esc(ru)}»`;}
   shake($('#sql'));fb(h,'hint');};
  draw();};
 one();}
/*__UCHITEL__*/
UCH.fraza={
 how:p=>`с первой попытки ${p.score} из ${p.of}`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: с первой попытки ${p.score}/${p.of}</h4><div class="bl">${(p.ans||[]).map(r=>`<div class="${r[2]?'':'no'}">${r[2]?'✓':'✗'} «${esc(r[0])}»: <span class="zh">${esc(r[1])}</span></div>`).join('')}</div>`,
 zvuk:n=>({kh:typeof SQ_ZVUK!=='undefined'&&!SQ_ZVUK?'звука нет, фразы только читают':'после верной фразы звучит вся фраза',kn:SQ.map(q=>`«${esc(q[0])}» <span class="zh">${q[1].join('')+q[3]}</span> (лишнее: <span class="zh">${q[2].join(' ')}</span>)`).join(' · ')})};
