/* ================= 2. Собери комплект карточек (из урока 11): иероглиф + пиньинь + перевод ================= */
const KIT=[['谁','shei',2,'кто?'],['哥','ge',1,'старший брат'],['姐','jie',3,'старшая сестра'],['弟','di',4,'младший брат'],['妹','mei',4,'младшая сестра'],['是','shi',4,'являться'],['叫','jiao',4,'звать']];
function kit(){const n=6,L=KIT,R=L.length;let errs=0,got=0;const conf=[];const py=i=>toned(L[i][1],L[i][2]);
 const C={h:shuffle(L.map((_,i)=>i)),p:shuffle(L.map((_,i)=>i)),r:shuffle(L.map((_,i)=>i))};const pick={h:null,p:null,r:null};
 const face=(k,i)=>k==='h'?`<span class="zh">${L[i][0]}</span>`:k==='p'?pyHTML(py(i)):`<span>${esc(L[i][3])}</span>`;
 shell(n,{step:'0 / '+R,sub:'Нажми <b>иероглиф</b>, его <b>пиньинь</b> и <b>перевод</b> — получится комплект. Собери все 7.',
  scene:`<div class="kt14"><div class="kt14h">Иероглиф</div><div class="kt14h">Пиньинь</div><div class="kt14h">Перевод</div>
   ${['h','p','r'].map(k=>`<div class="kt14c">${C[k].map(i=>`<button class="kt14k k-${k}" data-k="${k}" data-i="${i}">${face(k,i)}</button>`).join('')}</div>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div>`});
 const el=(k,i)=>document.querySelector(`.kt14k[data-k="${k}"][data-i="${i}"]`);
 const clear=()=>{['h','p','r'].forEach(k=>{if(pick[k]!=null)el(k,pick[k]).classList.remove('sel');pick[k]=null;});};
 const ok2=()=>{const {h,p,r}=pick;if(h!=null&&r!=null&&h!==r)return false;const a=h!=null?h:r;if(a!=null&&p!=null&&py(a)!==py(p))return false;return true;};
 const lbl=(k,i)=>k==='h'?L[i][0]:k==='p'?py(i):L[i][3];
 $$('.kt14k').forEach(b=>b.onclick=()=>{if(b.classList.contains('done'))return;const k=b.dataset.k,i=+b.dataset.i;
  if(pick[k]===i){b.classList.remove('sel');pick[k]=null;return;}
  if(pick[k]!=null)el(k,pick[k]).classList.remove('sel');pick[k]=i;b.classList.add('sel');
  if(!ok2()){errs++;const others=['h','p','r'].filter(x=>x!==k&&pick[x]!=null).map(x=>lbl(x,pick[x]));conf.push([lbl(k,i),others.join(' · ')]);
   const sel=['h','p','r'].filter(x=>pick[x]!=null).map(x=>el(x,pick[x]));sel.forEach(e=>{e.classList.add('bad');shake(e);});
   const hh=pick.h!=null?pick.h:pick.r;fb(hh!=null&&pick.p!=null?`Это не один комплект: <span class="zh">${L[hh][0]}</span> читается ${pyHTML(py(hh))}`:'Это не один комплект — попробуй ещё раз','hint');
   later(()=>{sel.forEach(e=>e.classList.remove('bad'));clear();},700);return;}
  fb('','');
  if(pick.h!=null&&pick.p!=null&&pick.r!=null){const set=['h','p','r'].map(x=>el(x,pick[x]));const ci=+set[0].dataset.i;set.forEach(e=>{e.classList.remove('sel');e.classList.add('done');e.disabled=true;});
   ['h','p','r'].forEach(x=>pick[x]=null);got++;setCnt(got+' / '+R);fb(`Комплект: <span class="zh">${L[ci][0]}</span> ${pyHTML(py(ci))} — ${esc(L[ci][3])}`,'ok');playWord({'哥':'哥哥','姐':'姐姐','弟':'弟弟','妹':'妹妹'}[L[ci][0]]||L[ci][0]);
   if(got===R)later(()=>finish(n,{score:Math.max(0,R-Math.min(R,errs)),of:R,errs,conf:conf.slice(0,20),miss:[...new Set(conf.map(x=>x[0]))].slice(0,8)},
    `<p>${errs?`Ошибок: ${errs}. Можно повторить для закрепления.`:'Без единой ошибки!'}</p><div class="chips">${L.map(p=>`<span><span class="zh">${p[0]}</span> ${pyHTML(toned(p[1],p[2]))} ${esc(p[3])}</span>`).join('')}</div>`),900);}});}

/* ================= 2. Семейный альбом 小美: подпиши фото (6) → найди фото по фразе (6) ================= */
const FAMW={'爸爸':['bàba','папа','他','m',0],'妈妈':['māma','мама','她','f',0],'哥哥':['gēge','старший брат','他','m',1],'姐姐':['jiějie','старшая сестра','她','f',1],'弟弟':['dìdi','младший брат','他','m',-1],'妹妹':['mèimei','младшая сестра','她','f',-1]};
const FAMP={'爸爸':'img/f-baba.webp','妈妈':'img/f-mama.webp','哥哥':'img/f-gege.webp','姐姐':'img/f-jiejie.webp','弟弟':'img/f-didi.webp','妹妹':'img/f-meimei.webp'};
const FAMK=Object.keys(FAMW);
function famWhy(want,got){const W=FAMW[want],G=FAMW[got];
 if(W[3]!==G[3])return W[3]==='m'?'На фото мальчик или девочка? Посмотри ещё раз':'На фото девочка или мальчик? Посмотри ещё раз';
 if(W[4]===0||G[4]===0)return W[4]===0?'Посмотри на возраст: это взрослый — мама или папа':'Это не взрослый — это брат или сестра 小美';
 return W[4]>0?'Он(а) <b>старше</b> 小美 или младше? Старше — значит 哥哥 / 姐姐':'Он(а) <b>младше</b> 小美 или старше? Младше — значит 弟弟 / 妹妹';}
function album(){const n=7;const A=shuffle(FAMK.slice()),Bq=shuffle(FAMK.slice()).slice(0,3);let k=0,score=0;const miss=[],ans=[];const N=A.length+Bq.length;
 const done=()=>finish(n,{score,of:N,miss,ans},`<p>С первой попытки: ${score} из ${N}.</p><div class="chips">${FAMK.map(w=>`<span><span class="zh">${w}</span> ${esc(FAMW[w][1])}</span>`).join('')}</div>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.map(esc).join(' · ')}</span></p>`:''}`);
 const say=w=>`${FAMW[w][2]}是我${w}`;
 const one=()=>{if(k>=N)return done();
  if(k<A.length){// 2.1 подпиши фото
   const w=A[k],t=FAMW[w][2];let tries=0,solved=false;
   shell(n,{step:'7.1 · '+(k+1)+' / '+A.length,sub:'Альбом 小美. <b>Кто на фото?</b> Ответь за 小美: «他是我…» — нажми слово',
    scene:`<div class="alw"><div class="alpol"><img src="${FAMP[w]}" alt=""></div><div class="alq"><span class="zh">${t}是谁？</span><span class="alqr"><span class="py">${pySent('tā shì shéi?')}</span>${lsnBtn(t+'是谁','Прослушать')}</span></div></div>`,
    pult:`<div class="fb" id="fb"></div><div class="alk" id="kk">${shuffle(FAMK.slice()).map(x=>`<button class="alb" data-v="${x}"><b class="zh">${x}</b><small>${esc(FAMW[x][0])}</small></button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alb').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фото '+w,g,!tries]);b.classList.add('ok');
     fb(`<span class="zh">${say(w)}。</span> <i>${esc(FAMW[w][2]==='他'?'tā':'tā')} shì wǒ ${esc(FAMW[w][0])}</i>`,'ok');playPhrase(say(w));const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фото '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);fb(famWhy(w,g),'hint');}});
  }else{// 2.2 найди фото по фразе
   const i=k-A.length,w=Bq[i];let tries=0,solved=false;const opts=shuffle(FAMK.slice());
   shell(n,{step:'7.2 · '+(i+1)+' / '+Bq.length,sub:'<b>Найди фото</b>: о ком говорит 小美?',
    scene:`<div class="alf"><span class="zh">${say(w)}。</span><span class="py">${pySent('tā shì wǒ '+FAMW[w][0]+'.')}</span>${lsnBtn(say(w))}</div><div class="alg" id="kk">${opts.map(x=>`<button class="alp" data-v="${x}"><img src="${FAMP[x]}" alt="фото"></button>`).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});later(()=>playPhrase(say(w)),400);
   $$('#kk .alp').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фраза '+w,g,!tries]);b.classList.add('ok');fb(`Верно: <span class="zh">${w}</span> — ${esc(FAMW[w][1])}`,'ok');const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фраза '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);
     fb(`Это <span class="zh">${g}</span> — ${esc(FAMW[g][1])}. А нужен <span class="zh">${w}</span>: ${FAMW[w][3]==='m'?'мальчик':'девочка'}, ${FAMW[w][4]>0?'старше 小美':FAMW[w][4]<0?'младше 小美':'взрослый'}`,'hint');}});}};
 one();}

/* ================= 3. Собери фразу (плитки, есть лишние) ================= */
const SQPY={'他':'tā','她':'tā','我':'wǒ','你':'nǐ','是':'shì','谁':'shéi','吗':'ma','叫':'jiào','什么':'shénme','名字':'míngzi','哥哥':'gēge','姐姐':'jiějie','弟弟':'dìdi','妹妹':'mèimei'};
// новые слова подписаны пиньинем, знакомые — без; одна плитка лишняя
const SQNEW=['谁','哥哥','姐姐','弟弟','妹妹'];
const SQ=[['Кто он?',['他','是','谁'],['吗'],'？'],['Он мой старший брат.',['他','是','我','哥哥'],['谁'],'。'],
 ['Кто она?',['她','是','谁'],['吗'],'？'],['Она моя младшая сестра.',['她','是','我','妹妹'],['姐姐'],'。'],
 ['Он мой младший брат.',['他','是','我','弟弟'],['吗'],'。'],['Она моя старшая сестра.',['她','是','我','姐姐'],['妹妹'],'。']];
const SIBS=['哥哥','姐姐','弟弟','妹妹'];
function sq(){const n=8;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=SQ.length)return finish(n,{score,of:SQ.length,miss,ans},`<p>С первой попытки: ${score} из ${SQ.length}.</p><p>Главное: <span class="zh">谁</span> стоит там же, где ответ — <span class="zh">他是谁？ → 他是我哥哥。</span></p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [ru,right,traps,pn]=SQ[k];const bank=shuffle(right.concat(traps)).map((t,i)=>({t,i}));let line=[],tries=0,solved=false;
  shell(n,{step:(k+1)+' / '+SQ.length,sub:'Собери предложение: нажимай плитки по порядку. Одна плитка лишняя — не бери её! Новые слова подписаны пиньинем.',
   scene:`<div class="sqq">«${esc(ru)}»</div><div class="sql" id="sql"></div><div class="sqb" id="sqb"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const tile=(x,cls)=>`<button class="sqt${cls?' '+cls:''}${SQNEW.includes(x.t)?'':' old'}" data-i="${x.i}"><b class="zh">${esc(x.t)}</b>${SQNEW.includes(x.t)?`<small>${esc(SQPY[x.t])}</small>`:''}</button>`;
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
   if(got.includes('吗'))h=right.includes('谁')?'<span class="zh">吗</span> тут не нужен: вопрос уже задаёт <span class="zh">谁</span>.':'Это ответ, а не вопрос: <span class="zh">吗</span> не нужен.';
   else if(got.includes('谁')&&!right.includes('谁'))h='Это ответ, а не вопрос: <span class="zh">谁</span> «кто?» тут лишний.';
   else if(got.includes('什么')&&!right.includes('什么'))h='Спрашиваем «кто?» — это <span class="zh">谁</span>, а не <span class="zh">什么</span>.';
   else if(sib&&gsib&&gsib!==sib)h=`Не тот брат или сестра: <span class="zh">${gsib}</span> — ${esc(FAMW[gsib][1])}. Прочитай ещё раз: «${esc(ru)}»`;
   else if(got.length<right.length)h='Не хватает плитки — прочитай фразу ещё раз';
   else if(right.includes('谁'))h='Порядок как в ответе: <span class="zh">他是我哥哥</span> → <span class="zh">他是谁</span>. 谁 стоит в конце';
   else if(right.includes('叫'))h='Порядок: кто → <span class="zh">叫</span> → <span class="zh">什么</span> → <span class="zh">名字</span>';
   else h='Порядок: кто → <span class="zh">是</span> → <span class="zh">我</span> → кто он мне';
   shake($('#sql'));fb(h,'hint');};
  draw();};
 one();}

/* ================= 4. Мемори — запасная игра (из урока 11) ================= */
const MEM=[['谁','кто?'],['哥哥','старший брат'],['姐姐','старшая сестра'],['弟弟','младший брат'],['妹妹','младшая сестра'],['妈妈','мама'],['爸爸','папа'],['他','он'],['她','она'],['是','являться · да'],['什么','что? какой?'],['名字','имя']];
function memo(){const n=11,L=MEM,NP=L.length;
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

