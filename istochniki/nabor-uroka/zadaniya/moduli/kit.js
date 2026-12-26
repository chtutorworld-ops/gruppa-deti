/* ===== МОДУЛЬ kit · «Собери комплект карточек» =====
 Что: три колонки — иероглиф, пиньинь, перевод. Ребёнок нажимает три карточки одного знака → комплект. Ошибка — карточки трясутся, подсказка по чтению.
 Данные (dannye.js):
   KIT=[['谁','shei',2,'кто?'],['哥','ge',1,'старший брат (哥哥)'], …]   — [иероглиф, пиньинь без тона, тон 0–4, перевод]
   KIT_PART=6   (необязательно) — сколько комплектов на одном экране; больше — следующая порция (чтобы всё помещалось на экран)
   KITWORD={'哥':'哥哥','妈':'妈妈'}   (необязательно) — какое слово звучит после комплекта (по умолчанию сам иероглиф)
 TASKS: {id:'kit', t, s, emo, rule?}.  Пример: урок 15 № 2, урок 14 № 2.
 Звук: каждый иероглиф (или слово из KITWORD) — в audio-list.txt. */
MOD.kit=()=>kit();
function kit(part=0,errs=0,conf=[]){const n=NUM.kit,ALL=KIT,PN=(typeof KIT_PART!=='undefined'&&KIT_PART)||ALL.length,NP=Math.ceil(ALL.length/PN),L=ALL.slice(part*PN,(part+1)*PN),R=L.length,B=part*PN,RA=ALL.length;let got=0;const py=i=>toned(L[i][1],L[i][2]);
 const C={h:shuffle(L.map((_,i)=>i)),p:shuffle(L.map((_,i)=>i)),r:shuffle(L.map((_,i)=>i))};const pick={h:null,p:null,r:null};
 const face=(k,i)=>k==='h'?`<span class="zh">${L[i][0]}</span>`:k==='p'?pyHTML(py(i)):`<span>${esc(L[i][3])}</span>`;
 shell(n,{step:B+' / '+RA,sub:TT(n).rule||`Нажми <b>иероглиф</b>, его <b>пиньинь</b> и <b>перевод</b> — получится комплект. Собери все ${RA}${NP>1?` (часть ${part+1} из ${NP})`:''}.`,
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
   ['h','p','r'].forEach(x=>pick[x]=null);got++;setCnt((B+got)+' / '+RA);fb(`Комплект: <span class="zh">${L[ci][0]}</span> ${pyHTML(py(ci))} — ${esc(L[ci][3])}`,'ok');playWord(((typeof KITWORD!=='undefined'&&KITWORD)||{})[L[ci][0]]||L[ci][0]);
   if(got===R&&part<NP-1)later(()=>kit(part+1,errs,conf),1100);
   else if(got===R)later(()=>finish(n,{score:Math.max(0,RA-Math.min(RA,errs)),of:RA,errs,conf:conf.slice(0,20),miss:[...new Set(conf.map(x=>x[0]))].slice(0,8)},
    `<p>${errs?`Ошибок: ${errs}. Можно повторить для закрепления.`:'Без единой ошибки!'}</p><div class="chips">${ALL.map(p=>`<span><span class="zh">${p[0]}</span> ${pyHTML(toned(p[1],p[2]))} ${esc(p[3])}</span>`).join('')}</div>`),900);}});}
/*__UCHITEL__*/
UCH.kit={
 how:p=>`все ${p.of} комплектов собраны, ошибок ${p.errs||0}`,
 cell:p=>{const e=p.errs||0;return `<td class="${e<=2?'g':e<=6?'m':'b'}">✓<small>ошибок ${e}</small></td>`;},
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: собрано ${p.of} комплектов, ошибок ${p.errs||0}</h4>${(p.conf||[]).length?`<div class="bl">${p.conf.map(r=>`<div class="no">✗ <span class="zh">${esc(r[0])}</span> + ${esc(r[1])}</div>`).join('')}</div>`:''}`,
 zvuk:n=>({kh:'иероглиф + пиньинь + перевод; после комплекта звучит слово',kn:KIT.map(x=>`<span class="zh">${esc(x[0])}</span> ${esc(toned(x[1],x[2]))} ${esc(x[3])}`).join(' · ')})};
