/* ================= 4. Тоны 3 + 1: правило со звуком → слушай слово и выбери сочетание тонов ================= */
// [слово, пиньинь, перевод, сочетание]. 3 + 1 — новое; остальные — знакомые слова для сравнения.
const T31=[['手机','shǒujī','телефон','3 + 1'],['老师','lǎoshī','учитель','3 + 1'],['好吃','hǎochī','вкусно','3 + 1'],['北京','Běijīng','Пекин','3 + 1'],['首都','shǒudū','столица','3 + 1'],['很高','hěn gāo','очень высокий','3 + 1'],
 ['我叫','wǒ jiào','меня зовут','3 + 4'],['姐姐','jiějie','старшая сестра','3 + 0'],['不是','bú shì','нет, не является','2 + 4'],['哥哥','gēge','старший брат','1 + 0']];
const T31K=['3 + 1','3 + 4','3 + 0','2 + 4','1 + 0','1 + 3'];
function t31(){const n=4;S.p4=S.p4||0;
 const step1=()=>ruleStep(n,{sub:'3-й тон перед 1-м — <b>неполный</b>: голос уходит вниз и <b>не поднимается</b>, сразу ровный высокий 1-й. Нажми на каждое слово и послушай.',
   html:`<div class="t31r"><div class="t31c"><b>3</b><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 14Q18 36 30 34"/></svg><small>вниз — и всё</small></div><i>+</i><div class="t31c"><b>1</b><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 8H54"/></svg><small>ровно высоко</small></div></div>
    <div class="t31w">${T31.slice(0,6).map(([z,p,r])=>`<button class="key t31k" data-snd="${z}"><span class="zh">${z}</span>${pyHTML(p)}<small>${esc(r)}</small></button>`).join('')}</div>`,
   need:6,btn:'Дальше: угадай тоны',play:(z,el)=>playWord(z,el),onGo:()=>{S.p4=1;keep();step2();}});
 const step2=()=>{const items=shuffle(T31).map(([z,p,r,k])=>({z,p,r,k,id:z,miss:z}));
  quiz(n,items,{cols:2,audio:(it,el)=>playWord(it.z,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="t31q"><span class="zh">${it.z}</span><span class="py" id="sy">${esc(plain(it.p))}</span><small>${esc(it.r)}</small></div><div class="tk">Какие тоны?</div>`,
   keys:it=>shuffle([it.k,...shuffle(T31K.filter(x=>x!==it.k)).slice(0,3)]).map(v=>({v,html:`<b style="font-size:28px">${v}</b>`})),
   isRight:(it,x)=>x.v===it.k,
   okText:it=>{const sy=$('#sy');if(sy)sy.outerHTML=pyHTML(it.p);return `Да: <span class="zh">${it.z}</span> ${pyHTML(it.p)} — ${it.k}`;},
   hint:(it,x)=>it.k==='3 + 1'?'Первый слог низко, второй ровно высоко. Послушай ещё раз':'Послушай ещё раз: какой тон у первого слога, какой у второго?',
   save:(s,o,m,a)=>{S.p4=0;keep();finish(n,{score:s,of:o,miss:m,ans:a},sumMiss(s,o,m.map(z=>`<span class="zh">${z}</span>`)));}});};
 (S.p4===1?step2:step1)();}
