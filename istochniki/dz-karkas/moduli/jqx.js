/* ================= j, q или x? Правило (новые инициали q и x) → слышит слог, выбирает инициаль =================
   ДЗ 18 (Дарья 22.12: «новая инфа в ДЗ всегда правилом, новые инициали в том числе»).
   Объяснение Дарьи с урока 18: q = «тсь», x = «сь», середина языка к верхнему нёбу. j–q через предыхание НЕ объяснять.
   Голос диктанта (audio/dict/), один на всё задание. Финали только пройденные: i ie iao in ing (ü не пройдена — ju qu xu не берём).
   Данные: JQX_RULE — карточки правила; JQX_EX — примеры в правиле (по 4 на инициаль); JQX_POOL — слоги для вопросов [пиньинь, знак для звука];
   JQX_N — сколько вопросов (поровну j, q, x). */
const JQX_RULE=[['j','дзь','как мягкое «<b>дзь</b>»'],['q','тсь','как русское «<b>тсь</b>»'],['x','сь','как русское «<b>сь</b>»']];
const JQX_EX={j:[['jī','鸡'],['jiě','姐'],['jiào','叫'],['jīn','今']],q:[['qī','七'],['qiē','切'],['qiáo','桥'],['qín','琴']],x:[['xī','西'],['xiè','谢'],['xiǎo','小'],['xīng','星']]};
const JQX_POOL={j:[['jí','急'],['jǐ','挤'],['jì','记'],['jiē','街'],['jié','洁'],['jiāo','交'],['jiǎo','脚'],['jǐng','井']],
 q:[['qí','骑'],['qǐ','起'],['qì','气'],['qié','茄'],['qiāo','敲'],['qǐng','请'],['qiě','且']],
 x:[['xí','习'],['xǐ','洗'],['xì','细'],['xiē','些'],['xiě','写'],['xiāo','消'],['xiào','笑'],['xīn','心']]};
const JQX_N=12;
const JQX_HINT={j:'Тут мягкое «дзь» — это <b>j</b>. Послушай ещё раз',q:'Тут «тсь» — это <b>q</b>. Послушай ещё раз',x:'Тут «сь» — это <b>x</b>. Послушай ещё раз'};
function jqx(){const n=1;S['jq'+n]=S['jq'+n]||0;
 const rule=()=>ruleStep(n,{sub:'Новые звуки <b>q</b> и <b>x</b> и знакомый <b>j</b>. У всех трёх <b>серединка языка поднимается к верхнему нёбу</b>. Нажми на каждый слог и послушай.',
   html:`<div class="jq18r">${JQX_RULE.map(([i,ru,t])=>`<div class="jq18c ${i}"><span class="py">${i}</span><p>${t}</p></div>`).join('')}</div>
    <div class="jq18x">${JQX_RULE.map(([i])=>`<div class="jq18row ${i}"><span class="py jq18h">${i}</span>${JQX_EX[i].map(([p,c])=>`<button class="key sk jq18k" data-snd="${c}"><span class="py">${p}</span></button>`).join('')}</div>`).join('')}</div>`,
   need:12,btn:'Дальше: j, q или x?',play:(c,el)=>playDict(c,el),onGo:()=>{S['jq'+n]=1;keep();ask();}});
 const ask=()=>{const per=Math.ceil(JQX_N/3),seen=new Set();
  const take=i=>shuffle(JQX_POOL[i].filter(([p])=>!seen.has(p)&&seen.add(p))).slice(0,per).map(([py,c])=>({py,c,f:i,id:py,miss:py}));
  let items=shuffle(['j','q','x'].flatMap(take)).slice(0,JQX_N);
  // одна и та же инициаль не больше двух раз подряд
  for(let i=2;i<items.length;i++)if(items[i].f===items[i-1].f&&items[i].f===items[i-2].f){const j=items.findIndex((x,k)=>k>i&&x.f!==items[i].f);if(j>0)[items[i],items[j]]=[items[j],items[i]];}
  quiz(n,items,{cols:3,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="syl" id="sy">&nbsp;</div><div class="tk">j, q или x?</div>`,
   keys:()=>JQX_RULE.map(([i,ru])=>({v:i,cls:'dj15k jq18b '+i,html:`<span class="py" style="font-size:36px">${i}</span><small>«${ru}»</small>`})),
   isRight:(it,x)=>x.v===it.f,
   okText:it=>{const sy=$('#sy');if(sy)sy.innerHTML=pyHTML(it.py);return `Да, это <b>${it.f}</b>: ${pyHTML(it.py)}`;},
   hint:it=>JQX_HINT[it.f],
   save:(s,o,m,a)=>{S['jq'+n]=0;keep();finish(n,{score:s,of:o,miss:m,ans:a},sumMiss(s,o,m.map(pyHTML)));}});};
 (S['jq'+n]===1?ask:rule)();}
