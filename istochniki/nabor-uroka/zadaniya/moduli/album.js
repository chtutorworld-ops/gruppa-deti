/* ===== МОДУЛЬ album · «Семейный альбом: кто на фото?» =====
 Что: две части. 1) фото → «他是谁？» → нажми слово (他是我…); 2) фраза «他是我哥哥。» → найди фото. Подсказки по делу: мальчик/девочка, взрослый, старше/младше.
 Данные (dannye.js):
   FAMW={'爸爸':['bàba','папа','他','m',0],'哥哥':['gēge','старший брат','他','m',1],'弟弟':['dìdi','младший брат','他','m',-1], …}
      — [пиньинь, перевод, 他/她, пол m/f, возраст: 0 взрослый, 1 старше хозяина альбома, -1 младше]
   FAMP={'爸爸':'img/f-baba.webp', …}   — фото (в img/ урока)
   ALB_WHO='小美'                       — чей альбом
 TASKS: {id:'album', t, s, emo}.  Пример: урок 14 № 6. Звук: фраза «他是我…» — в audio-list.txt. */
MOD.album=()=>album();
function famWhy(want,got){const W=FAMW[want],G=FAMW[got];
 if(W[3]!==G[3])return W[3]==='m'?'На фото мальчик или девочка? Посмотри ещё раз':'На фото девочка или мальчик? Посмотри ещё раз';
 if(W[4]===0||G[4]===0)return W[4]===0?'Посмотри на возраст: это взрослый — мама или папа':`Это не взрослый — это брат или сестра ${ALB_WHO}`;
 return W[4]>0?`Он(а) <b>старше</b> ${ALB_WHO} или младше? Старше — значит 哥哥 / 姐姐`:`Он(а) <b>младше</b> ${ALB_WHO} или старше? Младше — значит 弟弟 / 妹妹`;}
function album(){const n=NUM.album;const A=shuffle(FAMK.slice()),Bq=shuffle(FAMK.slice());let k=0,score=0;const miss=[],ans=[];const N=A.length+Bq.length;
 const done=()=>finish(n,{score,of:N,miss,ans},`<p>С первой попытки: ${score} из ${N}.</p><div class="chips">${FAMK.map(w=>`<span><span class="zh">${w}</span> ${esc(FAMW[w][1])}</span>`).join('')}</div>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.map(esc).join(' · ')}</span></p>`:''}`);
 const say=w=>`${FAMW[w][2]}是我${w}`;
 const one=()=>{if(k>=N)return done();
  if(k<A.length){// 2.1 подпиши фото
   const w=A[k],t=FAMW[w][2];let tries=0,solved=false;
   shell(n,{step:'2.1 · '+(k+1)+' / '+A.length,sub:`Альбом ${ALB_WHO}. <b>Кто на фото?</b> Ответь за ${ALB_WHO}: «他是我…» — нажми слово`,
    scene:`<div class="alw"><div class="alpol"><img src="${FAMP[w]}" alt=""></div><div class="alq"><span class="zh">${t}是谁？</span><span class="py">${pySent('tā shì shéi?')}</span></div></div>`,
    pult:`<div class="fb" id="fb"></div><div class="alk" id="kk">${shuffle(FAMK.slice()).map(x=>`<button class="alb" data-v="${x}"><b class="zh">${x}</b><small>${esc(FAMW[x][0])}</small></button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alb').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фото '+w,g,!tries]);b.classList.add('ok');
     fb(`<span class="zh">${say(w)}。</span> <i>${esc(FAMW[w][2]==='他'?'tā':'tā')} shì wǒ ${esc(FAMW[w][0])}</i>`,'ok');playPhrase(say(w));const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фото '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);fb(famWhy(w,g),'hint');}});
  }else{// 2.2 найди фото по фразе
   const i=k-A.length,w=Bq[i];let tries=0,solved=false;const opts=shuffle(FAMK.slice());
   shell(n,{step:'2.2 · '+(i+1)+' / '+Bq.length,sub:`<b>Найди фото</b>: о ком говорит ${ALB_WHO}?`,
    scene:`<div class="alf"><span class="zh">${say(w)}。</span><span class="py">${pySent('tā shì wǒ '+FAMW[w][0]+'.')}</span></div><div class="alg" id="kk">${opts.map(x=>`<button class="alp" data-v="${x}"><img src="${FAMP[x]}" alt="фото"></button>`).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alp').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фраза '+w,g,!tries]);b.classList.add('ok');fb(`Верно: <span class="zh">${w}</span> — ${esc(FAMW[w][1])}`,'ok');const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фраза '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);
     fb(`Это <span class="zh">${g}</span> — ${esc(FAMW[g][1])}. А нужен <span class="zh">${w}</span>: ${FAMW[w][3]==='m'?'мальчик':'девочка'}, ${FAMW[w][4]>0?'старше ${ALB_WHO}':FAMW[w][4]<0?'младше ${ALB_WHO}':'взрослый'}`,'hint');}});}};
 one();}
/*__UCHITEL__*/
UCH.album={
 how:p=>`с первой попытки ${p.score} из ${p.of}`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: с первой попытки ${p.score}/${p.of}</h4><div class="bl">${(p.ans||[]).map(r=>`<div class="${r[2]?'':'no'}">${r[2]?'✓':'✗'} ${esc(r[0])}: ответ <span class="zh">${esc(r[1])}</span></div>`).join('')}</div>`,
 zvuk:n=>({kh:'после верного ответа звучит фраза',kn:Object.keys(FAMW).map(w=>`<span class="zh">${FAMW[w][2]}是我${w}。</span> ${esc(FAMW[w][1])}`).join(' · ')})};
