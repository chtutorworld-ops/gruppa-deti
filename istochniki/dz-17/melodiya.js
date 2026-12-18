/* ================= Мелодия фразы (новый формат, Дарья 18.12, ДЗ 17) =================
   Ребёнок видит «мелодию» — линии тонов каждого слога фразы — и выбирает, какая из трёх фраз (иероглифы, без пиньиня)
   так звучит. После верного ответа фраза звучит (диктор, целиком) и подписывается пиньинем в цветах тонов.
   Тоны — как в словаре (3 + 3 пишем оба 3-х), нулевой тон — точка.
   Данные: MLF={фраза:[пиньинь, перевод]} (тоны берутся из пиньиня); MLR=[[верная фраза, ловушка, ловушка], …] —
   ловушки той же длины, мелодия отличается в 1–2 слогах. Мелодия — как говорим (3 + 3 → 2 + 3), подпись — как в словаре. Звуки фраз — tools/audio-list.txt (без знаков препинания). */
const MLF={
 '他有妹妹。':['tā yǒu mèi mei','У него есть младшая сестра.'],'我有哥哥。':['wǒ yǒu gē ge','У меня есть старший брат.'],'你有姐姐。':['nǐ yǒu jiě jie','У тебя есть старшая сестра.'],
 '你有哥哥吗？':['nǐ yǒu gē ge ma','У тебя есть старший брат?'],'你有姐姐吗？':['nǐ yǒu jiě jie ma','У тебя есть старшая сестра?'],'她有妹妹吗？':['tā yǒu mèi mei ma','У неё есть младшая сестра?'],
 '我没有哥哥。':['wǒ méi yǒu gē ge','У меня нет старшего брата.'],'我没有姐姐。':['wǒ méi yǒu jiě jie','У меня нет старшей сестры.'],'他没有弟弟。':['tā méi yǒu dì di','У него нет младшего брата.'],
 '我有姐姐和妹妹。':['wǒ yǒu jiě jie hé mèi mei','У меня есть старшая сестра и младшая сестра.'],'我有哥哥和弟弟。':['wǒ yǒu gē ge hé dì di','У меня есть старший брат и младший брат.'],'他有哥哥和妹妹。':['tā yǒu gē ge hé mèi mei','У него есть старший брат и младшая сестра.']};
const MLR=[['他有妹妹。','我有哥哥。','你有姐姐。'],['你有哥哥吗？','你有姐姐吗？','她有妹妹吗？'],['我没有哥哥。','我没有姐姐。','他没有弟弟。'],
 ['我没有姐姐。','我没有哥哥。','你有哥哥吗？'],['我有姐姐和妹妹。','我有哥哥和弟弟。','他有哥哥和妹妹。'],['他没有弟弟。','我没有哥哥。','她有妹妹吗？']];
// мелодия — как ГОВОРИМ (Дарья 18.12): 3 + 3 звучит 2 + 3; цепочка 3 + 3 + 3 → 2 + 2 + 3. Пиньинь подписываем как в словаре.
const mlDict=f=>MLF[f][0].split(' ').map(toneOf);
const mlTones=f=>{const T=mlDict(f);return T.map((t,i)=>t===3&&T[i+1]===3?2:t);};
const mlHz=f=>[...f].filter(c=>/[㐀-鿿]/.test(c));
const ML_NAME={1:'ровно',2:'вверх',3:'ямкой',4:'вниз',0:'точка — нулевой'};
// мелодия: по клетке на слог, в клетке линия тона (нулевой — точка); подпись слога появляется после ответа
const mlMel=(f,show)=>{const T=mlTones(f),D=mlDict(f),H=mlHz(f),P=MLF[f][0].split(' ');
 return `<div class="mlmel">${T.map((t,i)=>`<div class="mlc t${t}"><span class="mlsv">${TSVG(t)}</span><small>${show?`<b class="zh">${H[i]}</b>${pyHTML(P[i])}${D[i]!==t?'<em class="mlsd">звучит 2 тоном</em>':''}`:'&nbsp;'}</small></div>`).join('')}</div>`;};
function mel(){const n=3;let k=0,score=0;const miss=[],ans=[];const R=shuffle(MLR);
 const rule=()=>{shell(n,{step:'правило',sub:'Каждая линия — <b>тон одного слога</b>. Посмотри на мелодию и найди фразу, которая <b>так звучит</b>.',
   scene:`<div class="mlhi"><b>Мелодия — как мы ГОВОРИМ!</b><span>3 + 3 звучит как <b>2 + 3</b>: <span class="zh">你有</span> пишем nǐ yǒu, а говорим <b>ní yǒu</b>.</span><div class="mlmel mlex"><div class="mlc t2"><span class="mlsv">${TSVG(2)}</span><small><b class="zh">你</b>ní</small></div><div class="mlc t3"><span class="mlsv">${TSVG(3)}</span><small><b class="zh">有</b>yǒu</small></div></div></div><div class="mlrule">${[1,2,3,4,0].map(t=>`<div class="mlri t${t}"><span class="mlsv">${TSVG(t)}</span><b>${t?t+' тон':'нулевой'}</b><small>${ML_NAME[t]}</small></div>`).join('')}</div>
    <div class="tk">Второй слог в 哥哥, 姐姐 и 吗 — нулевой тон, точка.</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=one;};
 const one=()=>{if(k>=R.length)return finish(n,{score,of:R.length,miss,ans},sumMiss(score,R.length,miss.map(m=>`<span class="zh">${esc(m)}</span>`)));
  const [right,...tr]=R[k],opts=shuffle([right,...tr]);let first=true,solved=false;
  shell(n,{step:(k+1)+' / '+R.length,sub:'Какая фраза звучит <b>с такой мелодией</b>?',
   scene:`${mlMel(right,false)}<div class="mlop" id="mo">${opts.map((f,i)=>`<button class="mlb" data-i="${i}"><span class="zh">${esc(f)}</span></button>`).join('')}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
  $$('#mo .mlb').forEach(b=>b.onclick=()=>{if(solved)return;const f=opts[+b.dataset.i];
   if(f===right){solved=true;if(first)score++;ans.push([right,f,first]);b.classList.add('ok');
    $('.mlmel').outerHTML=mlMel(right,true);fb(`<span class="zh">${esc(right)}</span> ${pySent(MLF[right][0])} — ${esc(MLF[right][1])}`,'ok');playPhrase(right);
    $$('#mo .mlb').forEach(q=>q.disabled=q!==b);const mn=$('#mn');mn.disabled=false;mn.textContent=k+1<R.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};return;}
   if(first){first=false;miss.push(right);ans.push([right,f,false]);}
   // подсказка по делу: первый слог, где мелодия не совпала
   const A=mlTones(right),G=mlTones(f),H=mlHz(f),i=A.findIndex((t,j)=>t!==G[j]);
   b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);
   fb(i<0?'Посмотри ещё раз на линии':`Посмотри на ${i+1}-й слог: в мелодии <b>${A[i]?A[i]+' тон, '+ML_NAME[A[i]]:'нулевой тон'}</b>, а <span class="zh">${H[i]}</span> — ${G[i]?G[i]+' тон':'нулевой тон'}`,'hint');});};
 rule();}
