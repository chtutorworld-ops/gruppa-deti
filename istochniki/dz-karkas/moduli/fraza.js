/* ================= 8. Собери фразу с 有 没有 和 (плитки, есть лишняя; фразы не как в классе) ================= */
const SQPY={'他':'tā','她':'tā','我':'wǒ','你':'nǐ','是':'shì','谁':'shéi','吗':'ma','不':'bù','有':'yǒu','没有':'méiyǒu','和':'hé','哥哥':'gēge','姐姐':'jiějie','弟弟':'dìdi','妹妹':'mèimei','小美':'Xiǎo Měi'};
// ДЗ 16: те же правила, что в классной работе, но другие фразы (Дарья 15.12)
const SQ=[['У меня есть младшая сестра.',['我','有','妹妹'],['是'],'。'],['У него нет старшей сестры.',['他','没有','姐姐'],['不'],'。'],
 ['У тебя есть младший брат?',['你','有','弟弟','吗'],['谁'],'？'],['У Сяо Мэй есть старший брат и старшая сестра.',['小美','有','哥哥','和','姐姐'],['是'],'。'],
 ['У меня нет младшего брата.',['我','没有','弟弟'],['不'],'。'],['У неё есть старший брат?',['她','有','哥哥','吗'],['没有'],'？'],
 ['У него есть младший брат и младшая сестра.',['他','有','弟弟','和','妹妹'],['是'],'。'],['У тебя есть старшая сестра?',['你','有','姐姐','吗'],['是'],'？']];
const SIBS=['哥哥','姐姐','弟弟','妹妹'];
const FAMRU={'哥哥':'старший брат','姐姐':'старшая сестра','弟弟':'младший брат','妹妹':'младшая сестра'};
function sq(){const n=8;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=SQ.length)return finish(n,{score,of:SQ.length,miss,ans},`<p>С первой попытки: ${score} из ${SQ.length}.</p><p>Главное: «нет» с <span class="zh">有</span> — только <span class="zh">没有</span>, а «и» между словами — <span class="zh">和</span>.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [ru,right,traps,pn]=SQ[k];const bank=shuffle(right.concat(traps)).map((t,i)=>({t,i}));let line=[],tries=0,solved=false;
  shell(n,{step:(k+1)+' / '+SQ.length,sub:'Собери фразу по-китайски: нажимай плитки по порядку. Одна плитка лишняя — её не бери!',
   scene:`<div class="sqq">«${esc(ru)}»</div><div class="sql" id="sql"></div><div class="sqb" id="sqb"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const tile=(x,cls)=>`<button class="sqt${cls?' '+cls:''}" data-i="${x.i}"><b class="zh">${esc(x.t)}</b><small>${esc(SQPY[x.t])}</small></button>`;
  const draw=()=>{$('#sql').innerHTML=line.length?line.map(x=>tile(x,'in')).join(''):'<span class="sqe">нажми на плитки внизу</span>';
   $('#sqb').innerHTML=bank.map(x=>line.includes(x)?`<span class="sqt gap" aria-hidden="true"><b class="zh">${esc(x.t)}</b><small>${esc(SQPY[x.t])}</small></span>`:tile(x)).join('');
   $$('#sqb .sqt[data-i]').forEach(b=>b.onclick=()=>{if(solved)return;line.push(bank[+b.dataset.i]);fb('','');draw();});
   $$('#sql .sqt').forEach(b=>b.onclick=()=>{if(solved)return;line=line.filter(x=>x.i!==+b.dataset.i);fb('','');draw();});
   const mn=$('#mn');if(!solved){mn.disabled=line.length<2;mn.textContent='Проверить';}};
  $('#mn').onclick=()=>{const mn=$('#mn');if(solved){k++;one();return;}
   const got=line.map(x=>x.t);const ok=got.join('|')===right.join('|');const full=right.join('')+pn;
   if(ok){solved=true;if(!tries)score++;ans.push([ru,got.join(''),!tries]);
    $('#sql').classList.add('ok');fb(`Верно: <span class="zh">${esc(full)}</span> <i>${esc(right.map(t=>SQPY[t]).join(' '))}</i>`,'ok');playPhrase(full);mn.disabled=false;mn.textContent=k+1<SQ.length?'Дальше':'Готово';return;}
   tries++;if(tries===1){miss.push(full);ans.push([ru,got.join(''),false]);}
   const sib=right.find(t=>SIBS.includes(t)),gsib=got.find(t=>SIBS.includes(t));let h;
   if(got.includes('不'))h='С <span class="zh">有</span> «не» — только <span class="zh">没</span>: <span class="zh">没有</span>, а не «不有».';
   else if(got.includes('是'))h='«Есть, имеется» — это <span class="zh">有</span>. А <span class="zh">是</span> — «является».';
   else if(got.includes('谁'))h='<span class="zh">谁</span> — «кто?». А тут вопрос «есть ли?» — его задаёт <span class="zh">吗</span> в конце.';
   else if(got.includes('没有')&&!right.includes('没有'))h='Тут «есть», а не «нет»: нужен <span class="zh">有</span>.';
   else if(sib&&gsib&&gsib!==sib||got.filter(t=>SIBS.includes(t)).join()!==right.filter(t=>SIBS.includes(t)).join())h='Не тот брат или сестра — прочитай ещё раз: «'+esc(ru)+'»';
   else if(got.length<right.length)h='Не хватает плитки — прочитай фразу ещё раз';
   else if(right.includes('和'))h='Порядок: кто → <span class="zh">有</span> → кто-то <span class="zh">和</span> кто-то';
   else if(right.includes('吗'))h='Порядок: кто → <span class="zh">有</span> → кто → <span class="zh">吗</span> в конце';
   else h='Порядок: кто → <span class="zh">有</span> / <span class="zh">没有</span> → кто';
   shake($('#sql'));fb(h,'hint');};
  draw();};
 one();}

