/* ===== МОДУЛЬ tonslog · «Какой тон?» (разминка на слух) =====
 Что: звучит слог (голос диктанта, протяжно), на экране слог без значка тона. Ребёнок выбирает тон: 1, 2, 3 или 4.
 Ошибка — клавиша мягко качается, подсказка, как звучит выбранный тон; со 2-й попытки слог засчитывается как ошибка.
 Данные (dannye.js):
   TSL=[['shān','山'],['pí','皮'], …]   — [слог с тоном, иероглиф: по нему ищется звук в audio/dict/] (иероглиф ребёнку не показываем)
 TASKS: {id:'tonslog', t, s, emo, rule?}.  Пример: урок 17 № 1.
 Звук: все иероглифы TSL — в audio/dict/ (tools/audio-tones.json + audio-list.txt сайта). */
MOD.tonslog=()=>tonSlog();
const TSL_HOW={1:'ровно и высоко',2:'вверх, как вопрос',3:'вниз и снова вверх — ямкой',4:'резко вниз'};
function tonSlog(){const n=NUM.tonslog;
 const items=shuffle(TSL).map(([py,c])=>({py,c,t:toneOf(py),id:py,miss:py}));
 quiz(n,items,{cols:4,audio:(it,el)=>playDict(it.c,el),
  scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="syl" id="sy"><span class="py">${esc(plain(it.py))}</span></div><div class="tk">${TT(n).rule||'Какой тон? Слушай и нажми цифру'}</div>`,
  keys:()=>[1,2,3,4].map(t=>({v:t,cls:'tsk',html:`${TSVG(t)}<b>${t}</b>`})),
  isRight:(it,x)=>x.v===it.t,
  okText:it=>{const sy=$('#sy');if(sy)sy.innerHTML=pyHTML(it.py);return `Да, ${pyHTML(it.py)} — ${it.t} тон: ${TSL_HOW[it.t]}`;},
  hint:(it,x)=>`${x.v} тон звучит ${TSL_HOW[x.v]}. Послушай ещё раз`,
  save:(score,of,miss,ans)=>finish(n,{score,of,miss,ans},sumMiss(score,of,miss.map(pyHTML)))});}
/*__UCHITEL__*/
const tslT=s=>{const m='āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ';for(const c of s){const i=m.indexOf(c);if(i>=0)return i%4+1;}return 0;};
UCH.tonslog={
 how:p=>`тон угадан с первого раза: ${p.score} из ${p.of}`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: с первого раза ${p.score}/${p.of}</h4><div class="bl">${(p.ans||[]).map(r=>`<div class="${r[2]?'':'no'}">${r[2]?'✓':'✗'} <span class="py">${esc(r[0])}</span>${r[2]?'':' — со 2-й попытки'}</div>`).join('')}</div>`,
 zvuk:n=>({kh:'голос диктанта, по одному слогу; порядок у каждого свой',kn:TSL.map(x=>`${esc(x[0])} (${tslT(x[0])})`).join(' · ')})};
