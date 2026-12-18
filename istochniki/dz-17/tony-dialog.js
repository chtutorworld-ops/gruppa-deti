/* ================= Расставь тоны в диалоге (модуль tony-dialog, перенесён из набора урока: урок 12 № 4, 14 № 3, 15 № 3) =================
   Диалог пиньинем без тонов, по частям. Нажми слог → нажми тон (1–4, 0 = нулевой). В конце проверка: ошибки зачёркнуты,
   рядом верно, «запомни, как правильно». Звука нет.
   Данные: TD=[[кто говорит, перевод, [[слоги без тонов через пробел, [тоны], перевод, 1 = имя (тоны уже стоят)]]], …]; TPART — реплики по экранам.
   ДЗ 17: диалог урока 16, который проговорили шэдоуингом на уроке 17 (тоны как в словаре: 3 + 3 пишем оба). */
const TD=[
 ['Сяо Мин','У тебя есть старшая сестра?',[['ni',[3],'ты'],['you',[3],'есть, иметь'],['jie jie',[3,0],'старшая сестра'],['ma',[0],'вопрос «да или нет?»']]],
 ['Сяо Мэй','У меня нет старшей сестры. У меня есть старший брат и младший брат.',[['wo',[3],'я'],['mei you',[2,3],'нет, не иметь'],['jie jie',[3,0],'старшая сестра'],['wo',[3],'я'],['you',[3],'есть, иметь'],['ge ge',[1,0],'старший брат'],['he',[2],'и'],['di di',[4,0],'младший брат']]],
 ['Сяо Мэй','А у тебя есть старший брат?',[['ni',[3],'ты'],['you',[3],'есть, иметь'],['ge ge',[1,0],'старший брат'],['ma',[0],'вопрос «да или нет?»']]],
 ['Сяо Мин','У меня нет старшего брата. У меня есть старшая сестра и младшая сестра.',[['wo',[3],'я'],['mei you',[2,3],'нет, не иметь'],['ge ge',[1,0],'старший брат'],['wo',[3],'я'],['you',[3],'есть, иметь'],['jie jie',[3,0],'старшая сестра'],['he',[2],'и'],['mei mei',[4,0],'младшая сестра']]]];
const TPART=[[0,1],[2,3]];
let tKey=null;addEventListener('keydown',e=>{if(tKey)tKey(e);},true);
const TSYL=[];TD.forEach((L,l)=>L[2].forEach((W,w)=>W[0].split(' ').forEach((b,s)=>TSYL.push({l,w,s,b,t:W[1][s],cap:!!W[3]&&s===0,fix:!!W[3]}))));
const TQ=TSYL.filter(x=>!x.fix).length;
const wPy=W=>{const sy=W[0].split(' ');const sep=/^(ni hao|bu shi)$/.test(W[0])?' ':'';return sy.map((b,i)=>`<span class="t${W[1][i]}">${esc(toned(b,W[1][i]))}</span>`).join(sep);};
const tShow=(x,t)=>{const v=t==null||t<0?x.b:toned(x.b,t);return x.cap?v[0].toUpperCase()+v.slice(1):v;};
function tones(){const n=4,K='t'+n;S[K]=S[K]||{a:{},part:0};const A=S[K];
 const draw=()=>{const part=A.part,lines=TPART[part];const idx=TSYL.map((x,i)=>i).filter(i=>lines.includes(TSYL[i].l)&&!TSYL[i].fix);const all=TSYL.map((x,i)=>i).filter(i=>lines.includes(TSYL[i].l));
  let sel=idx.find(i=>A.a[i]==null);if(sel==null)sel=idx[0];
  shell(n,{step:'часть '+(part+1)+' / '+TPART.length,sub:'Это диалог <b>пиньинем без тонов</b>. Нажми на слог, потом на его тон. Нулевой тон — кнопка «0». Имена уже с тонами.',
   scene:`<div class="tdlg">${lines.map(l=>`<div class="tdl"><div class="tdw">${esc(TD[l][0])}</div><div class="tds">${TD[l][2].map((W,w)=>`<span class="tdword">${all.filter(i=>TSYL[i].l===l&&TSYL[i].w===w).map(i=>TSYL[i].fix?`<span class="tsy fix">${esc(tShow(TSYL[i],TSYL[i].t))}</span>`:`<button class="tsy${A.a[i]!=null?' set t'+A.a[i]:''}" data-i="${i}">${esc(tShow(TSYL[i],A.a[i]))}</button>`).join('')}</span>`).join('')}</div><small>${esc(TD[l][1])}</small></div>`).join('')}</div>`,
   pult:`<div class="tpad"><div class="fb" id="fb"></div><div class="keys k5">${[1,2,3,4,0].map(t=>`<button class="key tkey" data-t="${t}">${t?TSVG(t):'<b>0</b>'}<small>${t?t+' тон':'нулевой'}</small></button>`).join('')}</div>
    <button class="main" id="mn" disabled>${part===TPART.length-1?'Проверить':'Дальше: часть '+(part+2)}</button></div>`});
  const mark=()=>{$$('.tsy').forEach(b=>b.classList.toggle('cur',+b.dataset.i===sel));const left=idx.filter(i=>A.a[i]==null).length;
   $('#mn').disabled=left>0;fb(left?`Осталось расставить: ${left}`:'Все тоны расставлены'+(part===TPART.length-1?' — нажми «Проверить»':''),'');};
  $$('.tsy').forEach(b=>b.onclick=()=>{sel=+b.dataset.i;mark();});
  const setT=t=>{if(sel==null)return;A.a[sel]=t;keep();const b=$(`.tsy[data-i="${sel}"]`);b.className='tsy set t'+t;b.textContent=tShow(TSYL[sel],t);
   const after=idx.filter(i=>i>sel&&A.a[i]==null),before=idx.filter(i=>A.a[i]==null);sel=after.length?after[0]:before.length?before[0]:sel;mark();};
  $$('.tkey').forEach(b=>b.onclick=()=>setT(+b.dataset.t));
  tKey=e=>{if(!$('.tdlg'))return;if(/^[0-4]$/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();setT(+e.key);}};
  $('#mn').onclick=()=>{if(part<TPART.length-1){A.part=part+1;keep();draw();}else check();};mark();};
 const check=()=>{const wrongW=[],seen=new Set();let ok=0;
  TSYL.forEach((x,i)=>{if(x.fix)return;if(A.a[i]===x.t)ok++;else{const W=TD[x.l][2][x.w];const key=W[0];if(!seen.has(key)){seen.add(key);wrongW.push(W);}}});
  const res={score:ok,of:TQ,miss:wrongW.map(W=>W[0].split(' ').map((b,s)=>toned(b,W[1][s])).join('')),ans:TSYL.map((x,i)=>[x,i]).filter(([x])=>!x.fix).map(([x,i])=>[tShow(x,x.t),tShow(x,A.a[i]),A.a[i]===x.t?1:0])};
  const line=l=>`<div class="tdl"><div class="tdw">${esc(TD[l][0])}</div><div class="tds">${TD[l][2].map((W,w)=>`<span class="tdword">${TSYL.map((x,i)=>[x,i]).filter(([x])=>x.l===l&&x.w===w).map(([x,i])=>x.fix?`<span class="tsy fix">${esc(tShow(x,x.t))}</span>`:A.a[i]===x.t?`<span class="tsy set t${x.t}">${esc(tShow(x,x.t))}</span>`:`<span class="tsy bad"><s>${esc(tShow(x,A.a[i]))}</s>${esc(tShow(x,x.t))}</span>`).join('')}</span>`).join('')}</div><small>${esc(TD[l][1])}</small></div>`;
  const words=wrongW.map(W=>`<div class="twr"><b>${wPy(W)}</b><small>${esc(W[2])}</small></div>`).join('');
  const notes=[];if(wrongW.some(W=>W[0]==='bu shi'))notes.push('不 перед 4-м тоном пишем и читаем <b>bú</b> (2-й тон): bú shì.');
  if(wrongW.some(W=>W[1].includes(0)))notes.push('ma (вопрос), второй слог в māma, bàba, а ещё me в shénme и zi в míngzi — <b>нулевой тон</b>, без значка.');
  notes.push('Тоны пишем как в словаре: nǐ yǒu, wǒ yǒu — 3 + 3, хотя говорим 2 + 3.');
  tKey=null;shell(n,{step:'проверка',sub:'',
   scene:`<div class="tres"><b>Верно ${ok} из ${TQ}</b>${ok===TQ?'<span>Ни одной ошибки!</span>':'<span>Ошибки — красным: зачёркнут твой тон, рядом правильный.</span>'}</div>
    <div class="tdlg">${TD.map((_,l)=>line(l)).join('')}</div>
    ${wrongW.length?`<div class="twl"><h3>Запомни, как правильно:</h3>${words}${notes.length?`<div class="tnote">${notes.join('<br>')}</div>`:''}</div>`:''}`,
   pult:`<button class="main" id="mn">Готово</button><button class="quiet" id="ag">Расставить тоны ещё раз</button>`});
  $('#mn').onclick=()=>{S[K]=null;keep();finish(n,res,`<p>Тоны верно: ${ok} из ${TQ}.</p>${res.miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${res.miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);};
  $('#ag').onclick=()=>{send(K+'try_'+Date.now().toString(36),res);S[K]={a:{},part:0};keep();draw();};
  send(K+'p',res);};
 draw();}
