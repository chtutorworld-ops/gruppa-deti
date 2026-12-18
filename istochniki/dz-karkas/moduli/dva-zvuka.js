/* ================= 1. d или j? → ji / jie / jiao с тоном (голос диктанта, один на всё задание) ================= */
// пары d / j: одна финаль и один тон, меняется только инициаль
const DJ=[['dī','低','jī','鸡'],['dí','敌','jí','急'],['dǐ','底','jǐ','挤'],['dì','地','jì','记'],['diē','爹','jiē','街'],['dié','碟','jié','洁'],['diāo','雕','jiāo','交'],['diào','掉','jiào','叫']];
const DJSYL=DJ.flatMap(([d,dc,j,jc])=>[{py:d,c:dc,f:'d'},{py:j,c:jc,f:'j'}]);
// j + i / ie / iao во всех тонах
const JF={i:['鸡','急','挤','记'],ie:['街','洁','姐','借'],iao:['交','嚼','脚','叫']};
const JSYL=[];Object.entries(JF).forEach(([f,cs])=>cs.forEach((c,t)=>JSYL.push({f,t:t+1,c,py:toned('j'+f,t+1)})));
const jpy=(f,t)=>toned('j'+f,t);
function dict(){const n=1;S.p1=S.p1||0;
 const step1=()=>ruleStep(n,{sub:'Вспомним правило. Нажми на каждый слог и послушай.',
   html:`<div class="dj15r"><div class="dj15c"><span class="py">d</span><p>как «<b>Д</b>» в «<b>Д</b>митрий»</p></div><div class="dj15c j"><span class="py">j</span><p>«<b>дзь</b>», как в «<b>Д</b>имочка»</p><small>проверочные слова: <b>Дима</b>, <b>дюшес</b></small></div></div>
    <div class="anc">${[['d',[0,4,6,3]],['j',[0,4,6,3]]].map(([f,ix])=>`<div class="sgb gf anb"><div class="anh"><span class="py">${f}</span></div>
     <div class="anx">${ix.map(i=>{const p=DJ[i];return `<button class="key sk gf" data-snd="${f==='d'?p[1]:p[3]}"><span class="py">${f==='d'?p[0]:p[2]}</span></button>`;}).join('')}</div></div>`).join('')}</div>`,
   need:8,btn:'Дальше: d или j?',play:(c,el)=>playDict(c,el),onGo:()=>{S.p1=1;keep();step2();}});
 let r2=null;
 const step2=()=>{const items=shuffle([...shuffle(DJSYL.filter(s=>s.f==='d')).slice(0,4),...shuffle(DJSYL.filter(s=>s.f==='j')).slice(0,4)]).map(s=>({...s,id:s.py,miss:s.py}));
  quiz(n,items,{cols:2,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="syl" id="sy">&nbsp;</div><div class="tk">d или j?</div>`,
   keys:()=>[{v:'d',cls:'dj15k',html:'<span class="py" style="font-size:34px">d</span><small>«Дмитрий»</small>'},{v:'j',cls:'dj15k',html:'<span class="py" style="font-size:34px">j</span><small>«Димочка»</small>'}],
   isRight:(it,x)=>x.v===it.f,
   okText:it=>{const sy=$('#sy');if(sy)sy.innerHTML=pyHTML(it.py);return `Да, это <b>${it.f}</b>: ${pyHTML(it.py)}`;},
   hint:it=>it.f==='j'?'Слышишь мягкое «дзь», как в «Димочка»? Послушай ещё раз':'Тут твёрдое «д», как в «Дмитрий». Послушай ещё раз',
   save:(s,o,m,a)=>{r2=[s,o,m,a];S.r1=r2;S.p1=2;keep();step3();}});};
 const step3=()=>{const pick=shuffle(JSYL).slice(0,8);
  const items=pick.map(s=>{const ot=shuffle([1,2,3,4].filter(t=>t!==s.t))[0];const of=shuffle(['i','ie','iao'].filter(f=>f!==s.f))[0];
   return {...s,id:s.py,miss:s.py,oth:[jpy(s.f,ot),jpy(of,s.t)]};});
  quiz(n,items,{cols:3,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="tk">Какой слог ты слышишь? Смотри и на конец слога, и на тон</div>`,
   keys:it=>shuffle([it.py,...it.oth]).map(p=>({v:p,html:pyHTML(p).replace('class="py','style="font-size:30px" class="py')})),
   isRight:(it,x)=>x.v===it.py,
   okText:it=>`Да, это ${pyHTML(it.py)}`,
   hint:(it,x)=>{const g=plain(x.v),w=plain(it.py);return g!==w?(w==='jiao'?'Конец слога: слышишь «яо»? Послушай ещё раз':w==='jie'?'Конец слога: слышишь «иэ»? Послушай ещё раз':'Конец слога: просто i. Послушай ещё раз'):'Слог верный, а тон? Ровно (1), вверх (2), ямкой (3) или вниз (4)';},
   save:(s3,o3,m3,a3)=>{const [s2,o2,m2,a2]=r2||S.r1||[0,0,[],[]];S.p1=0;S.r1=null;keep();
    finish(n,{score:s2+s3,of:o2+o3,miss:[...m2,...m3],ans:[...a2.map(x=>['dj',...x]),...a3.map(x=>['jt',...x])]},sumMiss(s2+s3,o2+o3,[...m2,...m3].map(pyHTML)));}});};
 [step1,step1,step2,step3][S.p1===1?2:S.p1===2?3:0]();}
