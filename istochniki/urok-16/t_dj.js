/* ================= 2. d или j? (фонетика урока 15; голос диктанта, один на всё задание) ================= */
// пары d / j: одна финаль и один тон, меняется только инициаль
const DJ=[['dī','低','jī','鸡'],['dí','敌','jí','急'],['dǐ','底','jǐ','挤'],['dì','地','jì','记'],['diē','爹','jiē','街'],['dié','碟','jié','洁'],['diāo','雕','jiāo','交'],['diào','掉','jiào','叫']];
const DJSYL=DJ.flatMap(([d,dc,j,jc])=>[{py:d,c:dc,f:'d'},{py:j,c:jc,f:'j'}]);
function dict(){const n=2;S.p2=S.p2||0;
 const step1=()=>ruleStep(n,{sub:'Вспомним правило. Нажми на каждый слог и послушай.',
   html:`<div class="dj15r"><div class="dj15c"><span class="py">d</span><p>как «<b>Д</b>» в «<b>Д</b>митрий»</p></div><div class="dj15c j"><span class="py">j</span><p>«<b>дзь</b>», как в «<b>Д</b>имочка»</p><small>проверочные слова: <b>Дима</b>, <b>дюшес</b></small></div></div>
    <div class="anc">${[['d',[0,4,6,3]],['j',[0,4,6,3]]].map(([f,ix])=>`<div class="sgb gf anb"><div class="anh"><span class="py">${f}</span></div>
     <div class="anx">${ix.map(i=>{const p=DJ[i];return `<button class="key sk gf" data-snd="${f==='d'?p[1]:p[3]}"><span class="py">${f==='d'?p[0]:p[2]}</span></button>`;}).join('')}</div></div>`).join('')}</div>`,
   need:8,btn:'Дальше: d или j?',play:(c,el)=>playDict(c,el),onGo:()=>{S.p2=1;keep();step2();}});
 const step2=()=>{const items=shuffle([...shuffle(DJSYL.filter(s=>s.f==='d')).slice(0,5),...shuffle(DJSYL.filter(s=>s.f==='j')).slice(0,5)]).map(s=>({...s,id:s.py,miss:s.py}));
  quiz(n,items,{cols:2,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="syl" id="sy">&nbsp;</div><div class="tk">d или j?</div>`,
   keys:()=>[{v:'d',cls:'dj15k',html:'<span class="py" style="font-size:34px">d</span><small>«Дмитрий»</small>'},{v:'j',cls:'dj15k',html:'<span class="py" style="font-size:34px">j</span><small>«Димочка»</small>'}],
   isRight:(it,x)=>x.v===it.f,
   okText:it=>{const sy=$('#sy');if(sy)sy.innerHTML=pyHTML(it.py);return `Да, это <b>${it.f}</b>: ${pyHTML(it.py)}`;},
   hint:it=>it.f==='j'?'Слышишь мягкое «дзь», как в «Димочка»? Послушай ещё раз':'Тут твёрдое «д», как в «Дмитрий». Послушай ещё раз',
   save:(s,o,m,a)=>{S.p2=0;keep();finish(n,{score:s,of:o,miss:m,ans:a.map(x=>['dj',...x])},sumMiss(s,o,m.map(pyHTML)));}});};
 (S.p2===1?step2:step1)();}
