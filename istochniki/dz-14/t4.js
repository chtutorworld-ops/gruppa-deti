
/* ================= 4. Новые слова по одному: разбор знака → пример → пропись (смотри, обведи, по памяти) =================
   Тексты разбора — как на слайдах урока 14 (Дарья их показывала). Каждую часть называем: ключ — название и смысл, вторая часть — тоже. */
const KCOL='#E0457B',PCOL='#4C5FD5';
const LN=[
 {c:'谁',py:'shéi',ru:'кто?',k:[0,1],p:[2,3,4,5,6,7,8,9],
  parts:[['讠','ключ «речь»',KCOL],['隹','ключ «короткохвостая птица», zhuī',PCOL]],
  story:[`<b style="color:${KCOL}">讠</b> «речь» — «кто?» мы <b>спрашиваем словами</b>.`,`<b style="color:${PCOL}">隹</b> zhuī — тоже ключ: древний рисунок <b>птицы с коротким хвостом</b>. В 谁 он подсказывает <b>звучание</b>.`],
  ex:['他是谁？','tā shì shéi?','Кто он?'],rule:'谁 стоит там же, где ответ: 他是谁？ — 他是我哥哥。'},
 {c:'哥',py:'gē',ru:'старший брат (哥哥 gēge)',k:[0,1,2,3,4],p:[5,6,7,8,9],
  parts:[['可','kě',KCOL],['可','kě',PCOL]],
  story:['Два одинаковых знака <b>可</b> kě — звучит похоже на <b>gē</b>.',`<b>可</b> = <b>丁</b> «гвоздь» + <b>口</b> «рот». Ключ всего знака — <b>口</b>, но со смыслом «брат» он <b>не связан</b>: здесь это подсказка к звучанию.`],
  ex:['他是我哥哥。','tā shì wǒ gēge.','Он мой старший брат.']},
 {c:'弟',py:'dì',ru:'младший брат (弟弟 dìdi)',k:[2,3,4],p:[0,1,5,6],
  parts:[['弓','ключ «лук»',KCOL],['丷 丨 丿','палка',PCOL]],
  story:['Древний рисунок: <b>верёвка</b>, намотанная на <b>палку</b> виток за витком — <b>по порядку</b>.',`Ключ <b style="color:${KCOL}">弓</b> «лук» — это витки верёвки. По порядку рождения он после меня — <b>младший брат</b>.`],
  ex:['他是我弟弟。','tā shì wǒ dìdi.','Он мой младший брат.']},
 {c:'姐',py:'jiě',ru:'старшая сестра (姐姐 jiějie)',k:[0,1,2],p:[3,4,5,6,7],
  parts:[['女','ключ «женщина» — знакомый!',KCOL],['且','qiě, «подставка»',PCOL]],
  story:[`<b style="color:${KCOL}">女</b> «женщина» — сестра <b>девочка</b>. Этот ключ ты знаешь по <span class="zh">妈</span> и <span class="zh">她</span>!`,`<b style="color:${PCOL}">且</b> qiě — древний рисунок <b>подставки</b>. Здесь он подсказывает <b>звучание</b>: qiě — jiě.`],
  ex:['她是我姐姐。','tā shì wǒ jiějie.','Она моя старшая сестра.']},
 {c:'妹',py:'mèi',ru:'младшая сестра (妹妹 mèimei)',k:[0,1,2],p:[3,4,5,6,7],
  parts:[['女','ключ «женщина» — знакомый!',KCOL],['未','wèi, «ещё не»',PCOL]],
  story:[`<b style="color:${KCOL}">女</b> «женщина» — сестра <b>девочка</b>.`,`<b style="color:${PCOL}">未</b> wèi = <b>木</b> «дерево» + ещё одна черта сверху: <b>молодые ветки, которые ещё не выросли</b>. Младшая сестра ещё не выросла! И wèi подсказывает <b>звучание</b>: mèi.`],
  ex:['她是我妹妹。','tā shì wǒ mèimei.','Она моя младшая сестра.']}];
function hzParts(c,k,p,sz){const d=HZDATA[c];if(!d)return `<span class="zh" style="font-size:${sz*.8}px">${c}</span>`;
 return `<svg class="lnsv" viewBox="0 -40 1024 1064" width="${sz}" height="${sz}" aria-label="${c}"><g transform="scale(1,-1) translate(0,-900)">${d.strokes.map((s,i)=>`<path d="${s}" fill="${k.includes(i)?KCOL:p.includes(i)?PCOL:'#232746'}"/>`).join('')}</g></svg>`;}
const lnWord=L=>L.c==='谁'?'谁':L.c+L.c;
const LNST=['Смотри, как пишется','Обведи по контуру','Напиши по памяти'];
function learn(){const n=4;S.l4n=S.l4n||{i:0,st:0,errs:0,log:[]};const A=S.l4n;
 const step=()=>{if(A.i>=LN.length){const res={score:A.log.filter(x=>x[2]).length,of:LN.length,errs:A.errs,log:A.log};S.l4n=null;keep();
   return finish(n,res,`<p>Все 5 новых знаков разобраны и прописаны: <span class="zh">谁 哥 弟 姐 妹</span>.</p>${A.errs?`<p>Ошибок в чертах: ${A.errs}. Можно прописать ещё раз на листочке.</p>`:'<p>Без ошибок в чертах!</p>'}`);}
  const L=LN[A.i];
  if(A.st===0){// разбор
   shell(n,{step:'слово '+(A.i+1)+' / '+LN.length+' · разбор',sub:'Из чего состоит знак? Нажми на пример, чтобы послушать.',
    scene:`<div class="ln"><div class="lnh">${hzParts(L.c,L.k,L.p,112)}<div class="lnw"><span class="py">${esc(L.py)}</span><b>${esc(L.ru)}</b>${lsnBtn(lnWord(L),'Нажми, чтобы прослушать <b class="zh">'+lnWord(L)+'</b>')}
      <div class="lnp">${L.parts.map(([z,t,col],j)=>`${j?'<i>+</i>':''}<span><b class="zh" style="color:${col}">${z}</b><small>${esc(t)}</small></span>`).join('')}</div></div></div>
     <div class="lns">${L.story.map(s=>`<p>${s}</p>`).join('')}</div>
     <button class="lnex" id="ex"><span class="snd sm">${IC.snd}</span><span><b class="zh">${L.ex[0]}</b><small class="py">${pySent(L.ex[1])}</small><small>${esc(L.ex[2])}</small></span></button>
     ${L.rule?`<div class="lnr">${L.rule.replace(/([㐀-鿿？。]+)/g,'<span class="zh">$1</span>')}</div>`:''}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: пропись ${L.c}</button>`});
   const ex=$('#ex');ex.onclick=()=>playPhrase(L.ex[0],ex.querySelector('.snd'));later(()=>playWord(lnWord(L)),400);later(()=>playPhrase(L.ex[0],ex.querySelector('.snd')),1900);
   $('#mn').onclick=()=>{A.st=1;keep();step();};return;}
  const st=A.st-1;// 0 смотри, 1 обведи, 2 по памяти
  shell(n,{step:'слово '+(A.i+1)+' / '+LN.length+' · пропись '+(st+1)+' / 3',sub:'',
   scene:`<div class="lq">${st===2?'':`<b class="zh" style="font-size:34px">${L.c}</b>`} <span class="py">${esc(L.py)}</span> <small>«${esc(L.ru)}»</small> ${lsnBtn(lnWord(L),'Прослушать')}</div><div class="tk"><b>${LNST[st]}</b></div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div>${st===0?'<button class="quiet" id="rp">↻ Ещё раз</button>':''}${st===2?'<button class="quiet" id="dk">Не помню — покажи</button>':''}<button class="main" id="mn"${st===0?'':' disabled'}>${st===2?(A.i+1<LN.length?'Следующее слово':'Готово'):'Дальше'}</button>`});
  const box=$('#hw'),mn=$('#mn');const go=()=>{A.st++;if(A.st>3){A.st=0;A.i++;}keep();const y=scrollY;step();scrollTo(0,y);};
  if(!window.HanziWriter||!HZDATA[L.c]){mn.disabled=false;mn.onclick=go;return;}
  const sz=box.clientWidth||260;
  if(st===0){const hw=HanziWriter.create(box,L.c,hwOpts(sz,{showOutline:true}));const an=()=>{hw.hideCharacter();hw.animateCharacter();};later(an,300);later(()=>playWord(lnWord(L)),300);$('#rp').onclick=an;mn.onclick=go;return;}
  let mist=0,done=false;const hw=HanziWriter.create(box,L.c,hwOpts(sz,{showOutline:st<2}));
  hw.quiz({showHintAfterMisses:st<2?1:2,highlightOnComplete:true,
   onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!done)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||done)return;done=true;A.errs+=mist;const d=$('#dk');if(d)d.remove();
    if(st===2)A.log.push([L.c,mist,mist===0]);keep();
    fb(mist?'Готово · были ошибки в чертах':'Отлично, без ошибок!',mist?'hint':'ok');mn.disabled=false;mn.onclick=go;}});
  const dk=$('#dk');if(dk)dk.onclick=()=>{if(done)return;done=true;dk.remove();try{hw.cancelQuiz()}catch(e){}A.errs++;A.log.push([L.c,'показ',false]);keep();
   fb('Смотри, как он пишется, и потом напиши на листочке','hint');hw.showOutline();hw.animateCharacter({onComplete:()=>{mn.disabled=false;mn.onclick=go;}});};};
 step();}
