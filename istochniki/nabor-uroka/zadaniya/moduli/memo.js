/* ===== МОДУЛЬ memo · «Мемори» =====
 Что: открывай по две карточки, найди пары. Пара = слово (иероглифы) + перевод ИЛИ + фото. Таймер и счёт ходов. Когда пара найдена — звучит слово (audio/<код слова>.mp3).
 Данные (dannye.js):
   MEM=[['谁','кто?'],['哥哥','img/f-gege.webp','старший брат'], …]   — [слово, перевод или путь к картинке, перевод для картинки]
   (старый вариант: перевод для картинки в MEMRU={'哥哥':'старший брат'})
 TASKS: {id:'memo', t, s, emo, rule?} — rule: своя строка правила над полем.
 Пример: урок 15 № 1 (фото семьи), урок 14 № 8 (иероглиф + перевод).
 Звук: все слова MEM должны быть в audio-list.txt сайта. */
MOD.memo=()=>memo();
function memo(){const n=NUM.memo,L=MEM,NP=L.length;
 const isImg=t=>/\.(webp|jpe?g|png)$/.test(t),PHOTO=L.some(x=>isImg(x[1]));
 const RU=i=>L[i][2]||(typeof MEMRU!=="undefined"&&MEMRU[L[i][0]])||L[i][1];
 const cards=shuffle(L.flatMap(([a,b],i)=>[{i,k:'zh',t:a},isImg(b)?{i,k:'ph',t:b}:{i,k:'ru',t:b}]));
 shell(n,{step:'пар: 0 / '+NP,sub:TT(n).rule||(PHOTO?'Открывай по <b>две</b> карточки: найди к слову его фото.':'Открывай по <b>две</b> карточки и найди к иероглифу его перевод.'),
  scene:`<div class="mhud"><span>⏱ <b id="mt">0:00</b></span><span>ходов: <b id="mm">0</b></span></div><div class="mem${PHOTO?' m15':''}" id="mg" style="${PHOTO?'--mc:'+Math.min(7,NP):''}">${cards.map((c,j)=>`<button class="mc" data-j="${j}" aria-label="Карточка ${j+1}"><span class="mcb"><i>汉</i></span>${c.k==='ph'?`<span class="mcf ph"><img src="${c.t}" alt=""></span>`:`<span class="mcf ${c.k}${c.t.length>8?' long':''}">${esc(c.t)}</span>`}</button>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div>`});
 let open=[],moves=0,pairs=0,errs=0,lock=false;const t0=Date.now(),conf=[];
 const tick=()=>{const s=Math.floor((Date.now()-t0)/1000);const el=$('#mt');if(!el)return;el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');later(tick,1000);};tick();
 const lbl=c=>c.k==='ph'?'фото: '+RU(c.i):c.t;
 $$('.mc').forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('up'))return;const c=cards[+b.dataset.j];
  b.classList.add('up');open.push([b,c]);if(open.length<2)return;moves++;$('#mm').textContent=moves;const [[b1,c1],[b2,c2]]=open;open=[];
  if(c1.i===c2.i){pairs++;setCnt('пар: '+pairs+' / '+NP);later(()=>{b1.classList.add('ok');b2.classList.add('ok');},250);
   const z=L[c1.i][0];playWord(z);fb(`<span class="zh">${esc(z)}</span> — «${esc(RU(c1.i))}»`,'ok');if(pairs===NP)later(end,1400);}
  else{errs++;lock=true;conf.push([lbl(c1),lbl(c2)]);b1.classList.add('no');b2.classList.add('no');fb('Не пара — запомни, где они лежат','hint');
   later(()=>{b1.classList.remove('up','no');b2.classList.remove('up','no');lock=false;},950);}});
 function end(){const sec=Math.round((Date.now()-t0)/1000);const hw=moves%10===1&&moves%100!==11?'ход':(moves%10>=2&&moves%10<=4&&(moves%100<12||moves%100>14))?'хода':'ходов';
  finish(n,{score:NP,of:NP,moves,errs,sec,conf:conf.slice(0,20)},`<p>Все ${NP} пар найдены за ${moves} ${hw} · ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}</p><div class="chips">${L.map(([a],i)=>`<span><span class="zh">${esc(a)}</span> ${esc(RU(i))}</span>`).join('')}</div>`);}}
/*__UCHITEL__*/
UCH.memo={
 how:p=>`все ${p.of} пар найдены за ${p.moves} ходов, ошибок ${p.errs||0}`,
 cell:p=>`<td class="g">✓<small>${p.of} пар · ${p.moves} ход.</small></td>`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: ${p.of} пар за ${p.moves} ходов, ${Math.floor((p.sec||0)/60)}:${String((p.sec||0)%60).padStart(2,'0')}, ошибок ${p.errs||0}</h4>${(p.conf||[]).length?`<div class="bl">${p.conf.map(r=>`<div class="no">✗ открыл(а) вместе: ${esc(r[0])} + ${esc(r[1])}</div>`).join('')}</div>`:''}`,
 zvuk:n=>({kh:'когда пара найдена, звучит слово',kn:'Пары: '+MEM.map((x,i)=>`<span class="zh">${esc(x[0])}</span> — ${esc(/\.(webp|jpe?g|png)$/.test(x[1])?'фото: '+(x[2]||(typeof MEMRU!=='undefined'&&MEMRU[x[0]])||''):x[1])}`).join(' · ')})};
