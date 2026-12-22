/* ================= Карточки тонов: иероглиф + перевод + пиньинь без тона → четыре большие кнопки тонов =================
   Идея Дарьи 22.12 (ДЗ 18): «у них плохо получается подписывать тоны к пиньиню». На карточке иероглиф, перевод и пиньинь
   БЕЗ тона, внизу четыре большие кнопки с цветными значками тонов и цифрой в уголке. После ответа показываем пиньинь с тоном
   и звучит слово (диктор). Неверное слово уходит в конец и даётся ещё раз (пока не ответит верно).
   Данные: KT=[[иероглиф, пиньинь с тоном, перевод], …] — только знакомые знаки с тоном 1–4 (без 不 и нулевых). */
const KT=[['你','nǐ','ты'],['我','wǒ','я'],['好','hǎo','хорошо'],['叫','jiào','звать'],['妈','mā','мама'],['爸','bà','папа'],['他','tā','он'],
 ['是','shì','являться, это'],['谁','shéi','кто?'],['哥','gē','старший брат'],['姐','jiě','старшая сестра'],['弟','dì','младший брат'],['妹','mèi','младшая сестра'],
 ['有','yǒu','есть, иметь'],['没','méi','нет (没有)'],['和','hé','и'],['小','xiǎo','маленький'],['美','měi','красивый'],['名','míng','имя (名字)']];
const KT_NAME={1:'ровный',2:'вверх',3:'ямкой',4:'вниз'};
function ktones(){const n=2;
 let deck=shuffle(KT).map(c=>({c,re:false})),k=0,score=0;const miss=[],ans=[],first=KT.length;
 for(let i=1;i<deck.length;i++)if(toneOf(deck[i].c[1])===toneOf(deck[i-1].c[1])&&i+1<deck.length){[deck[i],deck[i+1]]=[deck[i+1],deck[i]];}
 const frame=()=>{shell(n,{step:'1 / '+first,sub:'Посмотри на иероглиф и пиньинь и нажми <b>его тон</b>. Ошибёшься — это слово вернётся в конце.',
   scene:`<div class="kt18card" id="ktc"><span class="zh" id="ktz"></span><b class="kt18ru" id="ktr"></b><span class="py kt18py" id="ktp"></span></div>`,
   pult:`<div class="fb" id="fb"></div><div class="keys k4 kt18k">${[1,2,3,4].map(t=>`<button class="key tkey kt18t t${t}" data-t="${t}" aria-label="${t}-й тон"><i class="kt18n">${t}</i>${TSVG(t)}<small>${KT_NAME[t]}</small></button>`).join('')}</div>
    <button class="main" id="mn" disabled>Дальше</button>`});};
 // экран рисуем один раз, дальше меняем только карточку — страница не прыгает
 const one=()=>{if(k>=deck.length)return end();if(!$('.kt18k'))frame();const it=deck[k],[c,py,ru]=it.c,t0=toneOf(py);let done=false;
  setCnt(it.re?'ещё раз':Math.min(k+1,first)+' / '+first);fb('','');
  const card=$('#ktc');card.classList.remove('pop','ok','bad');void card.offsetWidth;card.classList.add('pop');
  $('#ktz').textContent=c;$('#ktr').textContent=ru;$('#ktp').textContent=plain(py);$('#ktp').className='py kt18py';
  $$('.kt18k .key').forEach(b=>{b.disabled=false;b.classList.remove('ok','ans','bad');});
  const mn=$('#mn');mn.disabled=true;mn.innerHTML='Дальше';
  $$('.kt18k .key').forEach(b=>b.onclick=()=>{if(done)return;done=true;const t=+b.dataset.t,ok=t===t0;
   $$('.kt18k .key').forEach(x=>{x.disabled=true;if(+x.dataset.t===t0)x.classList.add(ok?'ok':'ans');});
   $('#ktp').textContent=py;$('#ktp').className='py kt18py t'+t0;card.classList.add(ok?'ok':'bad');playWord(c);
   if(!it.re){ans.push([c,t0,t,ok?1:0]);if(ok)score++;else miss.push(c);}
   if(ok){fb(`Верно! <span class="zh">${c}</span> ${pyHTML(py)} — ${t0} тон`,'ok');}
   else{b.classList.add('bad');fb(`<span class="zh">${c}</span> ${pyHTML(py)} — это <b>${t0} тон</b>, а не ${t}. Это слово будет ещё раз в конце`,'hint');deck.push({c:it.c,re:true});}
   mn.disabled=false;mn.innerHTML=k+1<deck.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};});};
 const end=()=>finish(n,{score,of:first,miss,ans},`<p>Верно с первого раза: ${score} из ${first}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>{const x=KT.find(q=>q[0]===m);return `<span class="x"><span class="zh">${m}</span> ${pyHTML(x[1])}</span>`;}).join('')}</div>`:''}`);
 one();}
addEventListener('keydown',e=>{if(!$('.kt18k')||!/^[1-4]$/.test(e.key))return;const b=$$('.kt18k .key')[+e.key-1];if(b&&!b.disabled){e.preventDefault();e.stopImmediatePropagation();b.click();}},true);
