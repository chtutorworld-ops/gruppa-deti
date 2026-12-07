/* ---------- данные ---------- */
const TASKS=[null,
 {t:'Пропись: 谁 哥 姐 弟 妹',s:'Смотри, обведи 2 раза и напиши по памяти',run:()=>propis()},
 {t:'Семейный альбом',s:'Кто на фото у 小美? Подпиши фото, а потом найди фото по фразе',run:()=>album()},
 {t:'Собери фразу',s:'他是谁？ 他是我哥哥。 你妹妹叫什么名字？ — из плиток',run:()=>sq()},
 {t:'Мемори (запасная игра)',s:'Найди пары: иероглиф + перевод. И новые слова семьи',run:()=>memo()}];
const NT=TASKS.length-1;
const stopRec=()=>{};
const INI2=['z','c','s','zh','ch','sh'];
const TMARK={1:'ˉ',2:'ˊ',3:'ˇ',4:'ˋ'};
const TONES={'ā':1,'á':2,'ǎ':3,'à':4,'ē':1,'é':2,'ě':3,'è':4,'ō':1,'ó':2,'ǒ':3,'ò':4,'ī':1,'í':2,'ǐ':3,'ì':4,'ū':1,'ú':2,'ǔ':3,'ù':4,'ǖ':1,'ǘ':2,'ǚ':3,'ǜ':4};
const toneOf=py=>{for(const ch of py)if(TONES[ch])return TONES[ch];return 0;};
const plain=py=>py.normalize('NFD').replace(/[̀-ͯ]/g,'');
const pyHTML=py=>`<span class="py t${toneOf(py)}">${esc(py)}</span>`;
const pySent=p=>p.split(' ').map(w=>`<span class="t${toneOf(w)}">${esc(w)}</span>`).join(' ');
const bare=t=>String(t).replace(/[，。！？、,.!?\s]/g,'');
const playPhrase=(t,el)=>playWord(bare(t),el);
const MK={a:['ā','á','ǎ','à'],o:['ō','ó','ǒ','ò'],e:['ē','é','ě','è'],i:['ī','í','ǐ','ì'],u:['ū','ú','ǔ','ù'],'ü':['ǖ','ǘ','ǚ','ǜ']};
function toned(base,t){if(!t)return base;const v=/a|e/.exec(base)||/ou/.exec(base)||/[iouü](?!.*[aeiouü])/.exec(base);if(!v)return base;const i=v.index,ch=base[i];return base.slice(0,i)+MK[ch][t-1]+base.slice(i+1);}
// наши иероглифы (уроки 1–11)
const HZ=[['你','ni',3,'ты'],['我','wo',3,'я'],['好','hao',3,'хорошо'],['叫','jiao',4,'звать'],['妈','ma',1,'мама'],['爸','ba',4,'папа'],['他','ta',1,'он'],['她','ta',1,'она'],['们','men',0,'много (людей)'],['吗','ma',0,'вопросительная частица'],['是','shi',4,'являться · да'],['不','bu',4,'не']];
const HZM=Object.fromEntries(HZ.map(h=>[h[0],h]));
const shake=el=>{if(!el)return;el.classList.remove('hint');void el.offsetWidth;el.classList.add('hint');};

/* ---------- клавиатура пиньиня: свои клавиши (экранную клавиатуру телефона не вызываем) ---------- */
const TPATH={1:'M6 8H34',2:'M6 22L34 6',3:'M6 6Q20 34 34 8',4:'M6 6L34 22',0:''};
const TSVG=t=>`<svg class="tsv t${t}" viewBox="0 0 40 28" aria-hidden="true">${t?`<path d="${TPATH[t]}"/>`:'<circle cx="20" cy="14" r="5"/>'}</svg>`;
const KBR=['qwertyuiop','asdfghjkl','zxcvbnmü'];
function pyPad(box,{neutral=false,onEnter}={}){let txt='',tone=-1,locked=false;
 box.innerHTML=`<div class="pyd" id="pyd"><span class="pyv" id="pyv"></span><i class="imcur"></i><span class="pym" id="pym"></span></div>
  <div class="pkb">${KBR.map(r=>`<div>${[...r].map(ch=>`<button class="pk" data-k="${ch}">${ch}</button>`).join('')}${r==='zxcvbnmü'?'<button class="pk bs" data-k="⌫" aria-label="Стереть">⌫</button>':''}</div>`).join('')}</div>
  <div class="ptl">Тон:</div><div class="keys k${neutral?5:4} ptk">${[1,2,3,4].concat(neutral?[0]:[]).map(t=>`<button class="key pt" data-t="${t}" aria-label="${t?t+'-й тон':'нулевой тон'}">${TSVG(t)}<small>${t?t+' тон':'нулевой'}</small></button>`).join('')}</div>`;
 const draw=()=>{const v=box.querySelector('#pyv');if(!v)return;v.textContent=txt;box.querySelector('#pym').innerHTML=tone>=0?`<span class="t${tone}">${tone?tone+' тон':'нулевой тон'}</span>`:'';
  box.querySelectorAll('.pt').forEach(b=>b.classList.toggle('on',+b.dataset.t===tone));api.onChange&&api.onChange();};
 const key=ch=>{if(locked)return;if(ch==='⌫')txt=txt.slice(0,-1);else if(txt.length<7)txt+=ch;draw();};
 box.querySelectorAll('.pk').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>key(b.dataset.k);});
 box.querySelectorAll('.pt').forEach(b=>b.onclick=()=>{if(locked)return;tone=+b.dataset.t;draw();});
 const kd=e=>{if(!box.isConnected){removeEventListener('keydown',kd,true);return;}if(locked||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();if(/^[a-z]$/.test(k)){e.preventDefault();e.stopPropagation();key(k==='v'?'ü':k);}
  else if(k==='backspace'){e.preventDefault();key('⌫');}
  else if(/^[0-4]$/.test(k)&&(k!=='0'||neutral)){e.preventDefault();e.stopPropagation();tone=+k;draw();}};
 addEventListener('keydown',kd,true);
 const api={get:()=>({txt,tone}),ready:()=>txt.length>0&&tone>=0,lock:()=>{locked=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);},
  clear:()=>{txt='';tone=-1;draw();},onChange:null,show:(py)=>{const v=box.querySelector('#pyv');if(v){v.innerHTML=pyHTML(py);box.querySelector('#pym').innerHTML='';}}};
 draw();return api;}
// разбор слога: инициаль + финаль
const INI_ALL=['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','z','c','s','j','q','x','r','y','w'];
const splitS=s=>{const i=INI_ALL.find(x=>s.startsWith(x))||'';return {ini:i,fin:s.slice(i.length)};};
const PAIRS_ASP=[['b','p'],['d','t'],['g','k'],['z','c'],['zh','ch']];
const isPair=(a,b,L)=>L.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
function pyWhy(want,got){// want/got: {txt,tone} → подсказка по делу
 const W=splitS(want.txt),G=splitS(got.txt);const out=[];
 if(/[а-яё]/i.test(got.txt))out.push('Печатай латинскими буквами');
 else if(W.ini!==G.ini){
  if(isPair(W.ini,G.ini,PAIRS_ASP))out.push('Начало слога: слышишь выдох «х»? Предыхательный или нет?');
  else if(isPair(W.ini,G.ini,[['z','zh'],['c','ch'],['s','sh']]))out.push('Начало слога: z c s или zh ch sh? Это разные строчки');
  else if(isPair(W.ini,G.ini,[['n','l']]))out.push('Начало слога: n или l? Послушай ещё раз');
  else out.push('Начало слога (инициаль) не та');}
 if(W.fin!==G.fin&&!out.length)out.push(isPair(W.fin,G.fin,[['in','ing'],['an','ang'],['en','eng']])?`Конец слога: ${W.fin.replace(/g$/,'')} или ${W.fin.replace(/g$/,'')}g? Послушай ещё раз`:'Конец слога (финаль) не тот');
 if(want.tone!==got.tone)out.push(want.tone===0?'Тут нулевой тон: коротко и без значка':'Тон: ровно (1), вверх (2), ямкой (3) или вниз (4)?');
 return out.join('. ');}


let LVSTOP=null;
function stopGame(){if(LVSTOP){LVSTOP();LVSTOP=null;}if(MJ){MJ();MJ=null;}stopRec();}
const GRID='<svg class="g" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#D3D8E6" stroke-width=".5" fill="none"><path d="M50 4V96M4 50H96" stroke-dasharray="2 2"/><path d="M4 4L96 96M96 4L4 96" stroke-dasharray="1.5 2.5"/></g></svg>';
function hwOpts(sz,extra){return Object.assign({width:sz,height:sz,padding:sz*.08,showOutline:false,showCharacter:false,
 outlineColor:'#DCE0EB',strokeColor:'#1E2350',drawingColor:'#5B6BD8',drawingWidth:Math.round(sz/18),highlightColor:'#8E5BE8',
 strokeAnimationSpeed:1,delayBetweenStrokes:260,charDataLoader:(ch,ok)=>ok(HZDATA[ch])},extra||{});}
// одна клетка: квиз Hanzi Writer

/* ================= 1. Пропись: 什 么 名 字 (смотри → обведи 2 раза → по памяти) ================= */
const PR=[['谁','shéi','кто?'],['哥','gē','старший брат (哥哥)'],['姐','jiě','старшая сестра (姐姐)'],['弟','dì','младший брат (弟弟)'],['妹','mèi','младшая сестра (妹妹)']];
const PRST=['Смотри, как пишется','Обведи по контуру','Ещё раз по контуру','Напиши по памяти'];
function propis(){const n=1;let ci=0,st=0,errs=0;const log=[];
 const step=()=>{if(ci>=PR.length)return finish(n,{score:log.filter(x=>x[2]).length,of:PR.length,errs,log},`<p>Все 5 знаков прописаны: <span class="zh">谁 哥 姐 弟 妹</span>.</p>${errs?`<p>Ошибок в чертах: ${errs}. Пропиши ещё раз на листочке те, где ошибался.</p>`:'<p>Без ошибок в чертах! 🏆</p>'}`);
  const [c,py,ru]=PR[ci];
  shell(n,{step:(ci+1)+' / '+PR.length+' · '+(st+1)+' / 4',sub:'',
   scene:`<div class="lq">${st===3?"":`<b class="zh" style="font-size:34px">${c}</b>`} <span class="py">${esc(py)}</span> <small>«${esc(ru)}»</small></div><div class="tk"><b>${PRST[st]}</b></div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div>${st===0?'<button class="quiet" id="rp">↻ Ещё раз</button>':''}${st===3?'<button class="quiet" id="dk">Не помню — покажи</button>':''}<button class="main" id="mn"${st===0?'':' disabled'}>Дальше</button>`});
  const box=$('#hw'),mn=$('#mn');const go=()=>{st++;if(st>3){st=0;ci++;}step();};
  if(!window.HanziWriter||!HZDATA[c]){mn.disabled=false;mn.onclick=go;return;}
  const sz=box.clientWidth||260;
  if(st===0){const hw=HanziWriter.create(box,c,hwOpts(sz,{showOutline:true}));const an=()=>{hw.hideCharacter();hw.animateCharacter();};later(an,300);$('#rp').onclick=an;mn.onclick=go;return;}
  let mist=0,done=false;const hw=HanziWriter.create(box,c,hwOpts(sz,{showOutline:st<3}));
  hw.quiz({showHintAfterMisses:st<3?1:2,highlightOnComplete:true,
   onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!done)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||done)return;done=true;errs+=mist;const d=$('#dk');if(d)d.remove();
    if(st===3)log.push([c,mist,mist===0]);
    fb(mist?'Готово · были ошибки в чертах':'Отлично, без ошибок!',mist?'hint':'ok');mn.disabled=false;mn.onclick=go;}});
  const dk=$('#dk');if(dk)dk.onclick=()=>{if(done)return;done=true;dk.remove();try{hw.cancelQuiz()}catch(e){}errs++;log.push([c,'показ',false]);
   fb('Смотри, как он пишется, и потом напиши на листочке','hint');hw.showOutline();hw.animateCharacter({onComplete:()=>{mn.disabled=false;mn.onclick=go;}});};};
 step();}

/* ================= 2. Семейный альбом 小美: подпиши фото (6) → найди фото по фразе (6) ================= */
const FAMW={'爸爸':['bàba','папа','他','m',0],'妈妈':['māma','мама','她','f',0],'哥哥':['gēge','старший брат','他','m',1],'姐姐':['jiějie','старшая сестра','她','f',1],'弟弟':['dìdi','младший брат','他','m',-1],'妹妹':['mèimei','младшая сестра','她','f',-1]};
const FAMP={'爸爸':'img/f-baba.webp','妈妈':'img/f-mama.webp','哥哥':'img/f-gege.webp','姐姐':'img/f-jiejie.webp','弟弟':'img/f-didi.webp','妹妹':'img/f-meimei.webp'};
const FAMK=Object.keys(FAMW);
function famWhy(want,got){const W=FAMW[want],G=FAMW[got];
 if(W[3]!==G[3])return W[3]==='m'?'На фото мальчик или девочка? Посмотри ещё раз':'На фото девочка или мальчик? Посмотри ещё раз';
 if(W[4]===0||G[4]===0)return W[4]===0?'Посмотри на возраст: это взрослый — мама или папа':'Это не взрослый — это брат или сестра 小美';
 return W[4]>0?'Он(а) <b>старше</b> 小美 или младше? Старше — значит 哥哥 / 姐姐':'Он(а) <b>младше</b> 小美 или старше? Младше — значит 弟弟 / 妹妹';}
function album(){const n=2;const A=shuffle(FAMK.slice()),Bq=shuffle(FAMK.slice());let k=0,score=0;const miss=[],ans=[];const N=A.length+Bq.length;
 const done=()=>finish(n,{score,of:N,miss,ans},`<p>С первой попытки: ${score} из ${N}.</p><div class="chips">${FAMK.map(w=>`<span><span class="zh">${w}</span> ${esc(FAMW[w][1])}</span>`).join('')}</div>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.map(esc).join(' · ')}</span></p>`:''}`);
 const say=w=>`${FAMW[w][2]}是我${w}`;
 const one=()=>{if(k>=N)return done();
  if(k<A.length){// 2.1 подпиши фото
   const w=A[k],t=FAMW[w][2];let tries=0,solved=false;
   shell(n,{step:'2.1 · '+(k+1)+' / '+A.length,sub:'Альбом 小美. <b>Кто на фото?</b> Ответь за 小美: «他是我…» — нажми слово',
    scene:`<div class="alw"><div class="alpol"><img src="${FAMP[w]}" alt=""></div><div class="alq"><span class="zh">${t}是谁？</span><span class="py">${pySent('tā shì shéi?')}</span></div></div>`,
    pult:`<div class="fb" id="fb"></div><div class="alk" id="kk">${shuffle(FAMK.slice()).map(x=>`<button class="alb" data-v="${x}"><b class="zh">${x}</b><small>${esc(FAMW[x][0])}</small></button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alb').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фото '+w,g,!tries]);b.classList.add('ok');
     fb(`<span class="zh">${say(w)}。</span> <i>${esc(FAMW[w][2]==='他'?'tā':'tā')} shì wǒ ${esc(FAMW[w][0])}</i>`,'ok');playPhrase(say(w));const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фото '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);fb(famWhy(w,g),'hint');}});
  }else{// 2.2 найди фото по фразе
   const i=k-A.length,w=Bq[i];let tries=0,solved=false;const opts=shuffle(FAMK.slice());
   shell(n,{step:'2.2 · '+(i+1)+' / '+Bq.length,sub:'<b>Найди фото</b>: о ком говорит 小美?',
    scene:`<div class="alf"><span class="zh">${say(w)}。</span><span class="py">${pySent('tā shì wǒ '+FAMW[w][0]+'.')}</span></div><div class="alg" id="kk">${opts.map(x=>`<button class="alp" data-v="${x}"><img src="${FAMP[x]}" alt="фото"></button>`).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alp').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фраза '+w,g,!tries]);b.classList.add('ok');fb(`Верно: <span class="zh">${w}</span> — ${esc(FAMW[w][1])}`,'ok');const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фраза '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);
     fb(`Это <span class="zh">${g}</span> — ${esc(FAMW[g][1])}. А нужен <span class="zh">${w}</span>: ${FAMW[w][3]==='m'?'мальчик':'девочка'}, ${FAMW[w][4]>0?'старше 小美':FAMW[w][4]<0?'младше 小美':'взрослый'}`,'hint');}});}};
 one();}

/* ================= 3. Собери фразу (плитки, есть лишние) ================= */
const SQPY={'他':'tā','她':'tā','我':'wǒ','你':'nǐ','是':'shì','谁':'shéi','吗':'ma','叫':'jiào','什么':'shénme','名字':'míngzi','哥哥':'gēge','姐姐':'jiějie','弟弟':'dìdi','妹妹':'mèimei'};
const SQ=[['Кто он?',['他','是','谁'],['吗'],'？'],['Кто она?',['她','是','谁'],['什么'],'？'],
 ['Он мой старший брат.',['他','是','我','哥哥'],['弟弟'],'。'],['Она моя старшая сестра.',['她','是','我','姐姐'],['妹妹'],'。'],
 ['Он мой младший брат.',['他','是','我','弟弟'],['哥哥'],'。'],['Она моя младшая сестра.',['她','是','我','妹妹'],['姐姐'],'。'],
 ['Как зовут твоего старшего брата?',['你','哥哥','叫','什么','名字'],['吗'],'？'],['Как зовут твою младшую сестру?',['你','妹妹','叫','什么','名字'],['谁'],'？']];
const SIBS=['哥哥','姐姐','弟弟','妹妹'];
function sq(){const n=3;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=SQ.length)return finish(n,{score,of:SQ.length,miss,ans},`<p>С первой попытки: ${score} из ${SQ.length}.</p><p>Главное: <span class="zh">谁</span> стоит там же, где ответ — <span class="zh">他是谁？ → 他是我哥哥。</span></p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [ru,right,traps,pn]=SQ[k];const bank=shuffle(right.concat(traps)).map((t,i)=>({t,i}));let line=[],tries=0,solved=false;
  shell(n,{step:(k+1)+' / '+SQ.length,sub:'Собери фразу по-китайски: нажимай плитки по порядку. Лишнюю плитку не бери!',
   scene:`<div class="sqq">«${esc(ru)}»</div><div class="sql" id="sql"></div><div class="sqb" id="sqb"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const tile=(x,cls)=>`<button class="sqt${cls?' '+cls:''}" data-i="${x.i}"><b class="zh">${esc(x.t)}</b><small>${esc(SQPY[x.t])}</small></button>`;
  const draw=()=>{$('#sql').innerHTML=line.length?line.map(x=>tile(x,'in')).join(''):'<span class="sqe">нажми на плитки внизу</span>';
   $('#sqb').innerHTML=bank.map(x=>line.includes(x)?`<span class="sqt gap"></span>`:tile(x)).join('');
   $$('#sqb .sqt[data-i]').forEach(b=>b.onclick=()=>{if(solved)return;line.push(bank[+b.dataset.i]);fb('','');draw();});
   $$('#sql .sqt').forEach(b=>b.onclick=()=>{if(solved)return;line=line.filter(x=>x.i!==+b.dataset.i);fb('','');draw();});
   const mn=$('#mn');if(!solved){mn.disabled=line.length<2;mn.textContent='Проверить';}};
  $('#mn').onclick=()=>{const mn=$('#mn');if(solved){k++;one();return;}
   const got=line.map(x=>x.t);const ok=got.join('|')===right.join('|');const full=right.join('')+pn;
   if(ok){solved=true;if(!tries)score++;ans.push([ru,got.join(''),!tries]);
    $('#sql').classList.add('ok');fb(`Верно: <span class="zh">${esc(full)}</span> <i>${esc(right.map(t=>SQPY[t]).join(' '))}</i>`,'ok');playPhrase(full);mn.disabled=false;mn.textContent=k+1<SQ.length?'Дальше':'Готово';return;}
   tries++;if(tries===1){miss.push(full);ans.push([ru,got.join(''),false]);}
   const sib=right.find(t=>SIBS.includes(t)),gsib=got.find(t=>SIBS.includes(t));let h;
   if(got.includes('吗'))h='<span class="zh">吗</span> тут не нужен: вопрос уже задаёт '+(right.includes('谁')?'<span class="zh">谁</span>':'<span class="zh">什么</span>')+'.';
   else if(got.includes('谁')&&!right.includes('谁'))h='<span class="zh">谁</span> тут лишний: вопрос уже задаёт <span class="zh">什么</span>.';
   else if(got.includes('什么')&&!right.includes('什么'))h='Спрашиваем «кто?» — это <span class="zh">谁</span>, а не <span class="zh">什么</span>.';
   else if(sib&&gsib&&gsib!==sib)h=`Не тот брат или сестра: <span class="zh">${gsib}</span> — ${esc(FAMW[gsib][1])}. Прочитай ещё раз: «${esc(ru)}»`;
   else if(got.length<right.length)h='Не хватает плитки — прочитай фразу ещё раз';
   else if(right.includes('谁'))h='Порядок как в ответе: <span class="zh">他是我哥哥</span> → <span class="zh">他是谁</span>. 谁 стоит в конце';
   else if(right.includes('叫'))h='Порядок: кто → <span class="zh">叫</span> → <span class="zh">什么</span> → <span class="zh">名字</span>';
   else h='Порядок: кто → <span class="zh">是</span> → <span class="zh">我</span> → кто он мне';
   shake($('#sql'));fb(h,'hint');};
  draw();};
 one();}

/* ================= 3. Маджонг ключей новых иероглифов: 十 夕 子 亻 宀 口 (по игре из ДЗ 12 / «Каталога возможностей») ================= */
// пара = две свободные кости с одним ключом. Кость — сам ключ или иероглиф, где этот ключ выделен цветом.
const MJK=[['亻','человек'],['十','десять'],['夕','вечер'],['口','рот'],['宀','крышка с точкой'],['子','ребёнок']];
const MJKN=Object.fromEntries(MJK);
// [иероглиф, ключ, черты ключа] — только наши иероглифы
const MJT={'亻':[['亻',null],['什',[0,1]],['你',[0,1]],['他',[0,1]],['们',[0,1]]],'十':[['十',null],['什',[2,3]]],'夕':[['夕',null],['名',[0,1,2]]],
 '口':[['口',null],['名',[3,4,5]],['叫',[0,1,2]],['吗',[0,1,2]]],'宀':[['宀',null],['字',[0,1,2]]],'子':[['子',null],['字',[3,4,5]],['好',[3,4,5]]]};
const MJI={'什':['shén','что (в 什么)'],'名':['míng','имя (в 名字)'],'字':['zì','знак (в 名字)'],'你':['nǐ','ты'],'他':['tā','он'],'们':['men','много людей'],'叫':['jiào','звать'],'吗':['ma','вопрос да/нет'],'好':['hǎo','хорошо']};
const MJ_ROUNDS=[{rads:['亻','十','夕','口','宀','子'],color:true},{rads:['亻','十','夕','口','宀','子'],color:false}];
const MJ_COLS=['#2F80C4','#B8345E','#7152C2','#159C94','#C2621F','#3F6FD8'],MJ_SOFT='#7A6FB0';
const MJ_LAYOUT=(()=>{const L=[],row=(y,a,b,z=0)=>{for(let x=a;x<=b;x++)L.push([x,y,z]);};
 row(0,1,5);row(1,0,6);row(2,0,6);row(3,1,5);row(1,2,4,1);row(2,2,4,1);L.push([3,1,2],[3,2,2]);return L;})();
let MJ=null;
let AC=null;function sfx(kind){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();const f={click:660,ok:880,no:220,win:990}[kind]||600;
 o.frequency.value=f;o.type=kind==='no'?'triangle':'sine';g.gain.setValueAtTime(.0001,AC.currentTime);g.gain.exponentialRampToValueAtTime(.12,AC.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+(kind==='win'?.5:.18));
 o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.6);if(kind==='ok'){const o2=AC.createOscillator();o2.frequency.value=1320;o2.connect(g);o2.start(AC.currentTime+.08);o2.stop(AC.currentTime+.3);}}catch(e){}}
function mjFace(it,col){const d=HZDATA[it.c];if(!d)return `<span class="zh" style="color:${col}">${it.c}</span>`;const ks=it.s||d.strokes.map((_,i)=>i);
 return `<svg viewBox="0 -40 1024 1064"><g transform="scale(1,-1) translate(0,-900)">${d.strokes.map((p,i)=>`<path d="${p}" fill="${ks.includes(i)?col:'#232746'}"/>`).join('')}</g></svg>`;}
const mjWord=it=>it.s?`<span><b class="zh">${it.c}</b> <i>${esc(MJI[it.c][0])}</i> ${esc(MJI[it.c][1])}</span>`:`<span><b class="zh">${it.c}</b> ключ «${esc(MJKN[it.r])}»</span>`;
function mahjong(){const n=3;S.m3=S.m3||{r:0,hints:0,mixes:0,errs:0,secs:0};const M=S.m3;
 const rule=()=>{shell(n,{step:'правила',sub:'Пасьянс <b>маджонг</b> из ключей новых иероглифов. Правила короткие:',
   scene:`<div class="mjr"><div class="mjk">${MJK.map(([k,nm])=>`<span><b class="zh">${k}</b><small>${esc(nm)}</small></span>`).join('')}</div><ol>
    <li><b>Пара</b> — две кости с <b>одним ключом</b>: ключ <span class="zh kc">夕</span> и <span class="zh">名</span>, где он живёт.</li>
    <li>В <span class="zh">什</span> два ключа: 亻 и 十. Смотри, какой <b>выделен цветом</b>.</li>
    <li>Бери только <b>свободную</b> кость: сверху пусто и открыт бок. Зажатые темнее.</li>
    <li>Застрял — «Подсказка» или «Перемешать».</li></ol>
    <div class="mjdemo" id="dm"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть: раунд ${M.r+1} из ${MJ_ROUNDS.length}</button>`});
  const dm=$('#dm');const demo=[[{c:'夕'},0,0,0,1,MJ_COLS[2]],[{c:'叫',s:[0,1,2]},1,0,0,0,MJ_COLS[3]],[{c:'名',s:[0,1,2]},2,0,0,1,MJ_COLS[2]],[{c:'什',s:[2,3]},1,0,1,1,MJ_COLS[1]]];
  dm.innerHTML=demo.map(([it,x,y,z,f,col])=>`<div class="mt z${z} ${f?'free':'blk'}" style="left:${x*58+z*8+10}px;top:${16-z*10}px;z-index:${z*10+x}">${mjFace(it,col)}</div>`).join('')+'<div class="mjdl"><span>свободна</span><span>зажата</span><span>свободна</span></div>';
  $('#mn').onclick=()=>play();};
 const play=()=>{const R=MJ_ROUNDS[M.r];
  shell(n,{step:'раунд '+(M.r+1)+' / '+MJ_ROUNDS.length,sub:R.color?'Пара — две свободные кости с одним ключом. Цвет ключа подсказывает пару.':'Раунд посложнее: все ключи одного цвета — смотри на <b>форму</b> выделенного ключа.',
   scene:`<div class="mjw" id="mjw"><div class="mjb" id="mjb"></div><div class="mjs"><div class="mjc" id="mjc"></div><div class="mjm" id="mjm"></div>
    <div class="mjbt"><button class="quiet" id="bh">Подсказка</button><button class="quiet" id="bm">Перемешать</button><button class="quiet" id="bu">Отмена</button></div></div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="mjst"><span>Кости: <b id="ml">32</b></span><span>Время: <b id="mt">0:00</b></span></div>`});
  const board=$('#mjb'),msgEl=$('#mjm'),cardsEl=$('#mjc');
  const rads=R.rads,colorOf={};const cs=shuffle(MJ_COLS);rads.forEach((r,i)=>colorOf[r]=R.color?cs[i]:MJ_SOFT);
  const cardCol=r=>R.color?colorOf[r]:'#5B4BA0';
  let tiles=[],sel=null,hist=[],busy=false,t0=0,tick=null,done={},alive=true;
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const msg=h=>{msgEl.innerHTML=h;};
  const over=(a,b)=>Math.abs(a.x-b.x)<1&&Math.abs(a.y-b.y)<1;
  const isFree=(p,set)=>{let l=false,r=false;for(const q of set){if(q===p)continue;if(q.z===p.z+1&&over(p,q))return false;if(q.z===p.z&&Math.abs(q.y-p.y)<1){if(q.x===p.x-1)l=true;else if(q.x===p.x+1)r=true;}}return !(l&&r);};
  const supported=(p,filled,all)=>p.z===0||all.every(q=>q.z!==p.z-1||!over(p,q)||filled.has(q));
  const dead=(filled,all)=>all.some(e=>{if(filled.has(e))return false;let l=false,r=false;for(const q of filled)if(q.z===e.z&&Math.abs(q.y-e.y)<1){if(q.x<e.x)l=true;else if(q.x>e.x)r=true;}return l&&r;});
  function solve(slots,prs){for(let at=0;at<400;at++){const filled=new Set(),out=new Map();let ok=true;
   for(const pr of shuffle(prs)){const cand=shuffle(slots.filter(p=>!filled.has(p)&&supported(p,filled,slots)));let found=null;
    outer:for(let i=0;i<cand.length;i++)for(let j=i+1;j<cand.length;j++){const a=cand[i],b=cand[j];filled.add(a);filled.add(b);
     const good=isFree(a,filled)&&isFree(b,filled)&&!dead(filled,slots)&&supported(b,new Set([...filled].filter(x=>x!==b)),slots)&&supported(a,new Set([...filled].filter(x=>x!==a)),slots);
     if(good&&!(a.z!==b.z&&over(a,b))){found=[a,b];break outer;}filled.delete(a);filled.delete(b);}
    if(!found){ok=false;break;}out.set(found[0],pr[0]);out.set(found[1],pr[1]);}
   if(ok)return out;}return null;}
  const bw=board.clientWidth||340;const TW=Math.max(38,Math.min(68,Math.floor((bw-24)/7.4))),TH=Math.round(TW*1.32),TX=Math.round(TW*.12),TY=Math.round(TW*.15);
  board.style.height=(4*(TH+2)+2*TY+18)+'px';
  const OX=Math.round((bw-7*(TW+2)-2*TX)/2),OY=2*TY+6;
  const posX=t=>OX+t.x*(TW+2)+t.z*TX,posY=t=>OY+t.y*(TH+2)-t.z*TY;
  board.style.setProperty('--tw',TW+'px');board.style.setProperty('--th',TH+'px');
  const face=t=>mjFace(t.item,colorOf[t.item.r])+(R.color?`<i class="dot" style="background:${colorOf[t.item.r]}"></i>`:'');
  function deal(){board.innerHTML='';tiles=[];sel=null;hist=[];rads.forEach(r=>done[r]=0);
   const slots=MJ_LAYOUT.map(([x,y,z])=>({x,y,z}));const prs=[];
   // в каждой паре — ключ и иероглиф с ним (или два иероглифа с одним ключом), всё по кругу
   const pools={};const nextC=r=>{if(!pools[r]||!pools[r].length)pools[r]=shuffle(MJT[r].slice(1));const [c,s]=pools[r].pop();return {c,s,r};};
   const NP={'亻':4,'口':3,'子':3,'十':2,'夕':2,'宀':2};
   rads.forEach(r=>{for(let i=0;i<NP[r];i++){const a=i%2===0||MJT[r].length<4?{c:r,s:null,r}:nextC(r);prs.push([a,nextC(r)]);}});
   rads.forEach(r=>{done[r+'_t']=prs.filter(p=>p[0].r===r).length;});
   const map=solve(slots,prs);
   slots.forEach((s,i)=>{const t=Object.assign(s,{id:i,item:map.get(s),alive:true,free:false});
    t.el=document.createElement('button');t.el.className='mt z'+t.z;t.el.innerHTML=face(t);
    t.el.style.left=posX(t)+'px';t.el.style.top=posY(t)+'px';t.el.style.zIndex=t.z*100+t.y*10+(10-t.x);t.el.setAttribute('aria-label',t.item.c);
    t.el.onclick=()=>pick(t);board.appendChild(t.el);tiles.push(t);});
   cards();refresh();msg('Нажми на свободную кость, потом на вторую с тем же ключом.');}
  function cards(){cardsEl.innerHTML=rads.map(r=>`<div class="rc" data-r="${r}" style="--c:${cardCol(r)}"><span class="k zh">${r}</span><span class="rnm">${esc(MJKN[r])}</span><span class="rcn">${done[r]} / ${done[r+'_t']}</span></div>`).join('');}
  function findPair(){const fr=tiles.filter(t=>t.alive&&t.free);const ps=[];for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++)if(fr[i].item.r===fr[j].item.r)ps.push([fr[i],fr[j]]);return ps.length?ps[Math.random()*ps.length|0]:null;}
  function refresh(){const live=tiles.filter(t=>t.alive);live.forEach(t=>{t.free=isFree(t,live);t.el.classList.toggle('free',t.free);t.el.classList.toggle('blk',!t.free);});
   $('#ml').textContent=live.length;$('#bu').disabled=!hist.length;
   if(live.length&&!findPair()){msg('Ходов нет. Нажми «Перемешать» или «Отмена».');$('#bm').classList.add('glow');}else $('#bm').classList.remove('glow');}
  function pick(t){if(!alive||busy||!t.alive)return;
   if(!t0){t0=performance.now();tick=setInterval(()=>{const e=$('#mt');if(!e){clearInterval(tick);return;}e.textContent=fmt((performance.now()-t0)/1000);},500);}
   if(!t.free){sfx('click');shake(t.el);msg('Эта кость зажата: сверху лежит другая или заняты оба бока.');return;}
   if(sel===t){t.el.classList.remove('sel');sel=null;return;}
   if(!sel){sel=t;t.el.classList.add('sel');sfx('click');return;}
   const a=sel,b=t;
   if(a.item.r===b.item.r){a.el.classList.remove('sel');sel=null;match(a,b);return;}
   M.errs++;keep();sfx('no');shake(a.el);shake(b.el);
   msg(`Ключи разные: <b class="zh" style="color:${cardCol(a.item.r)}">${a.item.r}</b> ${esc(MJKN[a.item.r])} и <b class="zh" style="color:${cardCol(b.item.r)}">${b.item.r}</b> ${esc(MJKN[b.item.r])}.`);
   a.el.classList.remove('sel');sel=b;b.el.classList.add('sel');}
  function match(a,b){const r=a.item.r;a.alive=b.alive=false;hist.push([a,b]);done[r]++;sfx('ok');
   [a,b].forEach(x=>{x.el.classList.add('gone');x.el.classList.remove('sel','hint');});
   const its=a.item.c===b.item.c?[a.item]:[a.item,b.item];
   msg(`<div class="mjf"><b class="zh" style="color:${cardCol(r)}">${r}</b> ${esc(MJKN[r])}</div><div class="ws">${its.filter(it=>it.s).map(mjWord).join('')}</div>`);
   const card=cardsEl.querySelector(`[data-r="${r}"]`);if(card){card.querySelector('.rcn').textContent=done[r]+' / '+done[r+'_t'];card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');}
   refresh();if(tiles.every(t=>!t.alive)){busy=true;later(win,900);}}
  $('#bh').onclick=()=>{if(busy)return;const p=findPair();if(!p){msg('Ходов нет. Нажми «Перемешать».');return;}M.hints++;keep();
   p.forEach(t=>{t.el.classList.remove('hint');void t.el.offsetWidth;t.el.classList.add('hint');});later(()=>p.forEach(t=>t.el.classList.remove('hint')),3100);
   msg(`Посмотри на подсвеченные кости: у обеих ключ <b class="zh" style="color:${cardCol(p[0].item.r)}">${p[0].item.r}</b>.`);};
  $('#bu').onclick=()=>{if(busy||!hist.length)return;const [a,b]=hist.pop();a.alive=b.alive=true;done[a.item.r]--;if(sel){sel.el.classList.remove('sel');sel=null;}
   [a,b].forEach(t=>t.el.classList.remove('gone'));cards();refresh();msg('Ход отменён.');};
  $('#bm').onclick=()=>{if(busy)return;const live=tiles.filter(t=>t.alive);if(live.length<2)return;const byR={};live.forEach(t=>{(byR[t.item.r]=byR[t.item.r]||[]).push(t.item);});
   const prs=[];Object.values(byR).forEach(l=>{l=shuffle(l);for(let i=0;i+1<l.length;i+=2)prs.push([l[i],l[i+1]]);});let map=solve(live,prs);
   if(!map){const flat=MJ_LAYOUT.filter(q=>q[2]===0).map(([x,y])=>({x,y})).sort((a,b)=>(Math.abs(a.y-1.5)+Math.abs(a.x-3)/3)-(Math.abs(b.y-1.5)+Math.abs(b.x-3)/3));
    live.forEach((t,i)=>{t.x=flat[i].x;t.y=flat[i].y;t.z=0;t.el.className='mt z0';t.el.style.left=posX(t)+'px';t.el.style.top=posY(t)+'px';t.el.style.zIndex=t.y*10+(10-t.x);});
    map=solve(live,prs);}
   if(!map)return;M.mixes++;keep();
   if(sel){sel.el.classList.remove('sel');sel=null;}live.forEach(t=>{t.item=map.get(t);t.el.setAttribute('aria-label',t.item.c);t.el.innerHTML=face(t);});
   refresh();msg('Перемешано. Решение точно есть.');};
  function win(){clearInterval(tick);alive=false;M.secs+=t0?Math.round((performance.now()-t0)/1000):0;sfx('win');M.r++;keep();send('t3p',{r:M.r,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs});
   if(M.r<MJ_ROUNDS.length){shell(n,{step:'раунд '+M.r+' готов',sub:'',scene:`<div class="fin-box"><div class="bigc">${IC.ok}</div><h2>Все кости сняты!</h2><p>Раунд ${M.r} из ${MJ_ROUNDS.length}. Дальше ключи будут одного цвета — смотри на форму.</p></div>`,
     pult:`<button class="main" id="mn">Раунд ${M.r+1}</button>`});$('#mn').onclick=play;return;}
   const r={score:MJ_ROUNDS.length,of:MJ_ROUNDS.length,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs};S.m3=null;keep();
   finish(n,r,`<p>Оба раунда пройдены! Время: ${fmt(r.secs)} · подсказки: ${r.hints} · перемешивания: ${r.mixes} · неверные пары: ${r.errs}.</p><div class="chips">${MJK.map(([k,nm])=>`<span><span class="zh">${k}</span> ${esc(nm)}</span>`).join('')}</div>`);}
  MJ=()=>{alive=false;clearInterval(tick);};window.__mj=()=>tiles.filter(t=>t.alive).map(t=>({c:t.item.c,r:t.item.r,x:t.x,y:t.y,z:t.z,free:t.free,id:t.id}));
  deal();};
 if(M.r>0)play();else rule();}

/* ================= 4. Мемори — запасная игра (из урока 11) ================= */
const MEM=[['谁','кто?'],['哥哥','старший брат'],['姐姐','старшая сестра'],['弟弟','младший брат'],['妹妹','младшая сестра'],['妈妈','мама'],['爸爸','папа'],['他','он'],['她','она'],['是','являться · да'],['什么','что? какой?'],['名字','имя']];
function memo(){const n=4,L=MEM,NP=L.length;
 const cards=shuffle(L.flatMap(([a,ru],i)=>[{i,k:'zh',t:a},{i,k:'ru',t:ru}]));
 shell(n,{step:'пар: 0 / '+NP,sub:'Открывай по <b>две</b> карточки и найди к иероглифу его перевод.',
  scene:`<div class="mhud"><span>⏱ <b id="mt">0:00</b></span><span>ходов: <b id="mm">0</b></span></div><div class="mem" id="mg">${cards.map((c,j)=>`<button class="mc" data-j="${j}" aria-label="Карточка ${j+1}"><span class="mcb"><i>汉</i></span><span class="mcf ${c.k}${c.t.length>8?' long':''}">${esc(c.t)}</span></button>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div>`});
 let open=[],moves=0,pairs=0,errs=0,lock=false;const t0=Date.now(),conf=[];
 const tick=()=>{const s=Math.floor((Date.now()-t0)/1000);const el=$('#mt');if(!el)return;el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');later(tick,1000);};tick();
 $$('.mc').forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('up'))return;const c=cards[+b.dataset.j];
  b.classList.add('up');open.push([b,c]);if(open.length<2)return;moves++;$('#mm').textContent=moves;const [[b1,c1],[b2,c2]]=open;open=[];
  if(c1.i===c2.i){pairs++;setCnt('пар: '+pairs+' / '+NP);later(()=>{b1.classList.add('ok');b2.classList.add('ok');},250);
   const z=L[c1.i][0];playWord(z);fb(`<span class="zh">${esc(z)}</span> — «${esc(L[c1.i][1])}»`,'ok');if(pairs===NP)later(end,1400);}
  else{errs++;lock=true;conf.push([c1.t,c2.t]);b1.classList.add('no');b2.classList.add('no');fb('Не пара — запомни, где они лежат','hint');
   later(()=>{b1.classList.remove('up','no');b2.classList.remove('up','no');lock=false;},950);}});
 function end(){const sec=Math.round((Date.now()-t0)/1000);const hw=moves%10===1&&moves%100!==11?'ход':(moves%10>=2&&moves%10<=4&&(moves%100<12||moves%100>14))?'хода':'ходов';
  finish(n,{score:NP,of:NP,moves,errs,sec,conf:conf.slice(0,20)},`<p>Все ${NP} пар найдены за ${moves} ${hw} · ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}</p><div class="chips">${L.map(([a,ru])=>`<span><span class="zh">${esc(a)}</span> ${esc(ru)}</span>`).join('')}</div>`);}}

/* ================= список, старт, итоги ================= */
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>Кто это?</h2>
  <p class="lead">Задания урока 14: пропись 谁 哥 姐 弟 妹, семейный альбом 小美, собери фразу и мемори. Делай по номерам.</p>
  <input class="inp" id="nm" autocomplete="given-name" placeholder="Имя и буква фамилии" value="${esc(S.name||'')}">
  <button class="main" id="go">Начать →</button></div></div>`;
 const go=()=>{const v=$('#nm').value.trim();if(!v){$('#nm').focus();toast('Напиши своё имя');return;}
  if(v!==S.name){S.name=v;S.sid=S.sid||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));}keep();flush();list();};
 $('#go').onclick=go;$('#nm').onkeydown=e=>{if(e.key==='Enter')go();};}
function list(){clearTimers();stopGame();try{curA&&curA.pause()}catch(e){}if(!S.name)return start();S.cur=0;keep();
 const first=[...Array(NT).keys()].map(i=>i+1).find(i=>!S.done[i]);
 $('#app').innerHTML=`<div class="scr list fade">${topHTML()}${pbarHTML()}<div class="pan n">
  <h2>Задания по порядку</h2><p class="lead">Делай задания <b>по номерам: 1, 2, 3…</b> Сделанные отмечаются ✓, шкала наверху показывает, сколько готово.${isTest()?'<br><b>Режим учителя: всё открыто, ничего не сохраняется.</b>':''}</p>
  <div class="olist">${TASKS.slice(1).map((T,i)=>{const n=i+1,dn=!!S.done[n],now=!dn&&n===first;
   return `<button class="ti n tile${dn?' done':now?' hot':' todo'}" data-n="${n}"><span class="no">${n}</span><span class="tt"><b>${EMO[n]} ${esc(T.t)}</b><small>${esc(T.s)}</small></span>${dn?'<span class="st">✓ готово</span>':''}</button>`;}).join('')}</div>
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=[],X=[];for(let i=1;i<=NT;i++)(S.done[i]?D:X).push(i);send('itogi',{done:D.length,of:NT,left:X});
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}${y&&r?`<small>верно: ${r.score} из ${r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${X.length?`<div class="left"><h3>⏳ Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  <div class="foot"><button class="main" id="go">К списку заданий</button></div></div></div>`;
 $$('.go').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());$('#go').onclick=list;topOn();}

/* клавиатура на компьютере: цифры выбирают ответ, Enter — главная кнопка */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
 if(/^[1-9]$/.test(e.key)){const k=$$('.keys .key:not(.pt), #kk [data-v]')[+e.key-1];if(k&&!k.disabled){k.click();e.preventDefault();}}
 else if(e.key==='Enter'){const m=$('#mn')||$('#nx')||$('#go');if(m&&!m.disabled){m.click();e.preventDefault();}}});

/*__BOOT__*/
try{const q=new URLSearchParams(location.search).get('name');if(q){if(q!==S.name){S.name=q;S.sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}keep();}}catch(e){}
flush();
const h=location.hash.match(/^#t?(\d+)$/);
if(S.name&&h&&TASKS[+h[1]])TASKS[+h[1]].run();else list();
