/* ================= 4. Подпиши пиньинь и тоны: альбом 小美 (слова урока 14) ================= */
// [иероглифы, пиньинь по слогам (тон цифрой), перевод]; имена — с пиньинем, их не подписываем
const SG_TEXT=[['你好','ni3 hao3','привет'],'！',['我','wo3','я'],['叫','jiao4','звать'],['小美','#Xiǎo Měi'],'。',
 ['他','ta1','он'],['是','shi4','являться'],['谁','shei2','кто?'],'？',['他','ta1'],['是','shi4'],['我','wo3'],['哥哥','ge1 ge0','старший брат'],'，',['他','ta1'],['叫','jiao4'],['','#Dàlóng'],'。',
 ['她','ta1','она'],['是','shi4'],['我','wo3'],['姐姐','jie3 jie0','старшая сестра'],'，',['她','ta1'],['叫','jiao4'],['','#Nàna'],'。',
 ['他','ta1'],['是','shi4'],['我','wo3'],['弟弟','di4 di0','младший брат'],'，',['他','ta1'],['叫','jiao4'],['','#Dōngdong'],'。',
 ['她','ta1'],['是','shi4'],['我','wo3'],['妹妹','mei4 mei0','младшая сестра'],'，',['她','ta1'],['叫','jiao4'],['','#Tiántian'],'。',
 ['你','ni3','ты'],['叫','jiao4'],['什么','shen2 me0','что? какой?'],['名字','ming2 zi0','имя'],'？'];
const SG_RU='Привет! Меня зовут Сяо Мэй. Кто он? Он мой старший брат, его зовут Далун. Она моя старшая сестра, её зовут Нана. Он мой младший брат, его зовут Дундун. Она моя младшая сестра, её зовут Тяньтянь. А как зовут тебя?';
const sgSyl=w=>w[1].split(' ').map(x=>({b:x.slice(0,-1),t:+x.slice(-1)}));
const sgPy=w=>w[1][0]==='#'?w[1].slice(1):sgSyl(w).map(s=>toned(s.b,s.t)).join('');
function sign(){const n=4;S.s4=S.s4||{ok:{},tries:{}};const A=S.s4;
 const ask=SG_TEXT.map((w,i)=>[w,i]).filter(([w])=>Array.isArray(w)&&w[1][0]!=='#');
 const firstOf={};ask.forEach(([w,i])=>{if(firstOf[w[0]]==null)firstOf[w[0]]=i;});
 const Q=Object.values(firstOf);// каждое слово спрашиваем один раз, повторы подписываются сами
 const textHTML=cur=>`<div class="sgt">${SG_TEXT.map((w,i)=>{if(!Array.isArray(w))return '';const pn=typeof SG_TEXT[i+1]==='string'?`<span class="sgp">${SG_TEXT[i+1]}</span>`:'';
   const fixed=w[1][0]==='#',known=fixed||A.ok[w[0]];
   if(!w[0])return `<span class="sgw fix nmo"><small class="py">&nbsp;</small><b class="sgnm">${esc(sgPy(w))}</b></span>${pn}`;
   return `<span class="sgw${i===cur?' cur':''}${fixed?' fix':''}"><small class="py">${known?(fixed?esc(sgPy(w)):pySent(sgSyl(w).map(s=>toned(s.b,s.t)).join(' '))):'&nbsp;'}</small><b class="zh">${w[0]}</b></span>${pn}`;}).join('').replace(/(<span class="sgw[^]*?<\/b><\/span>)(<span class="sgp">[^<]*<\/span>)?/g,'<span class="sgg">$1$2</span>')}</div>`;
 const next=()=>{const cur=Q.find(i=>!A.ok[SG_TEXT[i][0]]);
  if(cur==null)return end();
  const w=SG_TEXT[cur],sy=sgSyl(w);let answered=false;A.tries[w[0]]=A.tries[w[0]]||0;
  shell(n,{step:(Q.indexOf(cur)+1)+' / '+Q.length,sub:'',
   scene:textHTML(cur)+`<div id="pp" class="pp sgpp"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const P=sy.length>1?pyPad2($('#pp'),sy.length):pyPad($('#pp'),{neutral:true});const mn=$('#mn');fb(`Подпиши: <span class="zh">${w[0]}</span> — «${esc(w[2]||'')}»`,'');
  P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  
  mn.onclick=()=>{if(answered){const y=scrollY;next();if($('.sgt'))scrollTo(0,y);return;}const g=P.get();const tx=g.txt.replace(/\s/g,''),tns=sy.length>1?g.tones:[g.tone];
   const okT=tx===sy.map(s=>s.b).join(''),okN=tns.every((t,i)=>t===sy[i].t);
   if(okT&&okN){answered=true;A.ok[w[0]]=A.tries[w[0]]?2:1;keep();P.lock();P.show(sgPy(w));fb('Верно! <span class="zh">'+w[0]+'</span> — '+pyHTML(sgPy(w)),'ok');mn.textContent='Дальше';
    const y=scrollY;$('.sgt').outerHTML=textHTML(-1);scrollTo(0,y);return;}
   A.tries[w[0]]++;(A.got=A.got||{})[w[0]]=(A.got[w[0]]||[]).concat(g.txt+' '+tns.join(','));keep();
   const why=[];if(!okT)why.push(/[а-яё]/i.test(tx)?'печатай латинскими буквами':'буквы не те');if(!okN)why.push(sy.length>1?(sy.some(x=>x.t===0)?'тоны не те (второй слог тут нулевой тон)':sy.every(x=>x.t===3)?'тоны не те (пишем 3 + 3, хотя говорим 2 + 3)':'тоны не те'):'тон не тот');
   if(A.tries[w[0]]>=2){answered=true;A.ok[w[0]]=3;keep();P.lock();P.show(sgPy(w));fb(`Запомни: <span class="zh">${w[0]}</span> — ${pyHTML(sgPy(w))}`,'hint');mn.textContent='Дальше';
    const y=scrollY;$('.sgt').outerHTML=textHTML(-1);scrollTo(0,y);return;}
   P.clear();fb('Почти: '+why.join(', ')+'. Набери слово заново','hint');};};
 const end=()=>{const words=Q.map(i=>SG_TEXT[i]);const ok=words.filter(w=>A.ok[w[0]]===1).length;const miss=words.filter(w=>A.ok[w[0]]!==1).map(w=>w[0]+' '+sgPy(w));
  const res={score:ok,of:words.length,miss,ans:words.map(w=>[w[0],sgPy(w),A.ok[w[0]],((A.got||{})[w[0]]||[])])};S.s4=null;keep();
  finish(n,res,`<p>С первой попытки: ${ok} из ${words.length}.</p>${textHTML(-1).replace('class="sgt"','class="sgt sm"')}<div class="sgru">${esc(SG_RU)}</div>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);};
 next();}
