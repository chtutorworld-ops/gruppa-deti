/* ================= 3. Тон за 3 секунды: карточка иероглифа → успей нажать тон (Дарья 11.12) =================
   20 карточек (все знакомые иероглифы с тоном 1–4). Верно — звук и следующая. Ошибся или не успел — показываем
   верный тон и пиньинь со звуком, карточка вернётся в конце (один раз). */
const T3_SEC=3, T3_N=20;
// ДЗ 17: все знакомые иероглифы с тоном 1–4 (без 不 — в 不是 меняет тон)
const RK=[['妈','mā',1,'мама'],['他','tā',1,'он'],['她','tā',1,'она'],['哥','gē',1,'старший брат (哥哥)'],
 ['什','shén',2,'что (什么)'],['名','míng',2,'имя (名字)'],['谁','shéi',2,'кто?'],['没','méi',2,'нет (没有)'],['和','hé',2,'и'],
 ['你','nǐ',3,'ты'],['我','wǒ',3,'я'],['好','hǎo',3,'хорошо'],['姐','jiě',3,'старшая сестра (姐姐)'],['有','yǒu',3,'есть, иметь'],
 ['叫','jiào',4,'звать'],['爸','bà',4,'папа'],['是','shì',4,'являться'],['字','zì',4,'иероглиф (名字)'],['弟','dì',4,'младший брат (弟弟)'],['妹','mèi',4,'младшая сестра (妹妹)']];
const RKWORD={'没':'没有','什':'什么','名':'名字','字':'名字','哥':'哥哥','姐':'姐姐','弟':'弟弟','妹':'妹妹'};
function tone3(){const n=3;
 const rule=()=>{shell(n,{step:'',sub:'Выскочит иероглиф — за <b>3 секунды</b> нажми его тон. Не успел или ошибся — покажу правильный тон, и этот иероглиф вернётся в конце.',
   scene:`<div class="t3rule">${[1,2,3,4].map(t=>`<div class="t3r"><span class="tsvw">${TSVG(t)}</span><b>${t} тон</b></div>`).join('')}</div>
    <div class="tk">${T3_N} карточек. Готов? Палец над кнопками!</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Старт</button>`});$('#mn').onclick=go;};
 let deck=[],k=0,score=0,late=0;const miss=[],ans=[],back=new Set();
 const go=()=>{const base=shuffle(RK);deck=base.concat(shuffle(RK).slice(0,Math.max(0,T3_N-base.length))).slice(0,T3_N).map(x=>({c:x,re:false}));
  // два одинаковых подряд не ставим
  for(let i=1;i<deck.length;i++)if(deck[i].c[0]===deck[i-1].c[0]){const j=(i+2)%deck.length;[deck[i],deck[j]]=[deck[j],deck[i]];}
  k=0;score=0;late=0;miss.length=0;ans.length=0;back.clear();frame();one();};
 const frame=()=>{shell(n,{step:'1 / '+deck.length,sub:'',
   scene:`<div class="t3card" id="tc"><span class="zh" id="tz"></span><small class="py" id="tpy">&nbsp;</small></div><div class="t3bar"><i id="tbar"></i></div>`,
   pult:`<div class="fb" id="fb"></div><div class="keys k4 t3k">${[1,2,3,4].map(t=>`<button class="key tkey" data-t="${t}" aria-label="${t}-й тон">${TSVG(t)}<small>${t} тон</small></button>`).join('')}</div>`});};
 // экран рисуем один раз, дальше меняем только карточку — страница не мигает и не прыгает
 const one=()=>{if(k>=deck.length)return end();if(!$('.t3k'))frame();const it=deck[k],c=it.c;let done=false;
  setCnt((k+1)+' / '+deck.length+(it.re?' · ещё раз':''));fb('','');
  const tc=$('#tc');tc.classList.toggle('pop',false);void tc.offsetWidth;tc.classList.add('pop');$('#tz').textContent=c[0];$('#tpy').innerHTML='&nbsp;';
  $$('.t3k .key').forEach(b=>{b.disabled=false;b.className='key tkey';});
  const bar=$('#tbar');bar.style.transition='none';bar.style.width='100%';void bar.offsetWidth;bar.style.transition=`width ${T3_SEC}s linear`;bar.style.width='0%';
  const show=(ok,why)=>{done=true;$$('.t3k .key').forEach(b=>{b.disabled=true;if(+b.dataset.t===c[2])b.classList.add(ok?'ok':'ans');});
   bar.style.width=getComputedStyle(bar).width;bar.style.transition='none';
   $('#tpy').innerHTML=pyHTML(c[1]);playWord(RKWORD[c[0]]||c[0]);
   if(ok){fb(`${pyHTML(c[1])} — ${c[2]} тон`,'ok');later(()=>{k++;one();},900);}
   else{fb(why,'hint');if(!it.re&&!back.has(c[0])){back.add(c[0]);deck.push({c,re:true});}
    later(()=>{k++;one();},1900);}};
  const tm=later(()=>{if(done)return;late++;if(!it.re){if(!miss.includes(c[0]))miss.push(c[0]);ans.push([c[0],c[2],'не успел',0]);}
   show(false,`Не успел! <span class="zh">${c[0]}</span> ${pyHTML(c[1])} — <b>${c[2]} тон</b>`);},T3_SEC*1000);
  $$('.t3k .key').forEach(b=>b.onclick=()=>{if(done)return;clearTimeout(tm);const t=+b.dataset.t;
   if(t===c[2]){if(!it.re){score++;ans.push([c[0],c[2],t,1]);}show(true);}
   else{b.classList.add('bad');if(!it.re){if(!miss.includes(c[0]))miss.push(c[0]);ans.push([c[0],c[2],t,0]);}
    show(false,`<span class="zh">${c[0]}</span> ${pyHTML(c[1])} — это <b>${c[2]} тон</b>, а не ${t}`);}});};
 const end=()=>{const of=T3_N;
  finish(n,{score,of,late,miss,ans},`<p>Верно за 3 секунды: ${score} из ${of}.${late?` Не успел(а): ${late}.`:''}</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x"><span class="zh">${m}</span> ${pyHTML(RK.find(x=>x[0]===m)[1])}</span>`).join('')}</div>`:''}`);};
 rule();}
addEventListener('keydown',e=>{if(!$('.t3k')||!/^[1-4]$/.test(e.key))return;const b=$$('.t3k .key')[+e.key-1];if(b&&!b.disabled){e.preventDefault();e.stopImmediatePropagation();b.click();}},true);
