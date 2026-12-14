/* ================= 5–7. Пишем 有 / 没 / 和: сначала ключи (Дарья 14.12: «ребята видят ключи перед тем как писать») → смотри → обведи 2 раза → по памяти ================= */
// [знак, пиньинь, перевод, черты 1-й части, черты 2-й части, части, объяснение]
const PRK='#FF5C8A',PRB='#5B6BD8';
const PRD={
 5:['有','yǒu','есть, иметь',[0,1],[2,3,4,5],[['𠂇','рука (как 又)',PRK],['月','здесь «мясо»',PRB]],
  '<p><b style="color:#FF5C8A">𠂇</b> — это <b>рука</b> (так пишется 又 «рука» сверху знака).</p><p><b style="color:#5B6BD8">月</b> — здесь не «луна», а <b>кусок мяса</b>.</p><p><b>Рука держит мясо</b> — значит, у меня <b>есть</b>.</p>'],
 6:['没','méi','нет, не имеет (没有)',[0,1,2],[3,4,5,6],[['氵','вода',PRK],['殳','shū = 几 + 又 «рука»',PRB]],
  '<p><b style="color:#FF5C8A">氵</b> — ключ «<b>вода</b>».</p><p><b style="color:#5B6BD8">殳</b> shū — тоже ключ: сверху <b>几</b>, снизу <b>又</b> «<b>рука</b>».</p><p>Первый смысл: вещь <b>ушла под воду</b>, рука её не достанет — <b>исчезло, нет</b>. Поэтому <span class="zh">没有</span> — «нет, не имею».</p>'],
 7:['和','hé','и',[0,1,2,3,4],[5,6,7],[['禾','hé «колос»',PRB],['口','рот',PRK]],
  '<p><b style="color:#FF5C8A">口</b> — ключ «<b>рот</b>»: говорим, звучим.</p><p><b style="color:#5B6BD8">禾</b> hé — тоже ключ: <b>колос</b> на поле (丿 + 木 «дерево»). Он подсказывает <b>звучание</b>: hé.</p><p>Голоса звучат <b>вместе</b> — отсюда «<b>и</b>».</p><p class="pr16rule"><span class="zh">和</span> соединяет <b>только существительные</b>: <span class="zh">哥哥和弟弟</span>, <span class="zh">姐姐和妹妹</span>.</p>']};
const hzParts=(c,k1,k2,size)=>{const D=HZDATA[c];if(!D)return `<span class="zh" style="font-size:${size*.9}px">${c}</span>`;
 return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${k1.includes(i)?(PRD_COL[c]||[PRK,PRB])[0]:k2.includes(i)?(PRD_COL[c]||[PRK,PRB])[1]:'#C3C8DA'}"/>`).join('')}</g></svg>`;};
const PRD_COL={'和':[PRB,PRK]};
const PRST=['Смотри, как пишется','Обведи по контуру','Ещё раз по контуру','Напиши по памяти'];
function propis(n){const [c,py,ru,k1,k2,parts,story]=PRD[n];S['pr'+n]=S['pr'+n]||0;let st=S['pr'+n],errs=0,mem=null;
 const step=()=>{S['pr'+n]=st;keep();
  if(st===0){// ключи — перед письмом
   shell(n,{step:'ключи',sub:'',
    scene:`<div class="pr16"><div class="pr16h">${hzParts(c,k1,k2,190)}<div class="pr16w"><span class="py">${esc(py)}</span><b>«${esc(ru)}»</b>${lsnBtn(c==='没'?'没有':c,'Послушать')}</div></div>
     <div class="pr16p">${parts.map(([z,t,col],i)=>`${i?'<i>+</i>':''}<div><b class="zh" style="color:${col}">${z}</b><small>${esc(t)}</small></div>`).join('')}</div>
     <div class="pr16s">${story}</div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Понятно — пишем</button>`});
   $('#mn').onclick=()=>{st=1;step();};return;}
  const s=st-1;
  shell(n,{step:s+1+' / 4',sub:'',
   scene:`<div class="lq">${s===3?'':`<b class="zh" style="font-size:34px">${c}</b>`} <span class="py">${esc(py)}</span> <small>«${esc(ru)}»</small></div><div class="pr16mini">${hzParts(c,k1,k2,56)}<span>${parts.map(p=>`<b class="zh" style="color:${p[2]}">${p[0]}</b> ${esc(p[1])}`).join(' + ')}</span></div><div class="tk"><b>${PRST[s]}</b></div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div>${s===0?'<button class="quiet" id="rp">↻ Ещё раз</button>':''}${s===3?'<button class="quiet" id="dk">Не помню — покажи</button>':''}<button class="main" id="mn"${s===0?'':' disabled'}>Дальше</button>`});
  if(s===3){const mm=$('.pr16mini');if(mm)mm.remove();}
  const box=$('#hw'),mn=$('#mn');const go=()=>{st++;if(st>4)return end();step();};
  if(!window.HanziWriter||!HZDATA[c]){mn.disabled=false;mn.onclick=go;return;}
  const sz=box.clientWidth||260;
  if(s===0){const hw=HanziWriter.create(box,c,hwOpts(sz,{showOutline:true}));const an=()=>{hw.hideCharacter();hw.animateCharacter();};later(an,300);$('#rp').onclick=an;mn.onclick=go;return;}
  let mist=0,done=false;const hw=HanziWriter.create(box,c,hwOpts(sz,{showOutline:s<3}));
  hw.quiz({showHintAfterMisses:s<3?1:2,highlightOnComplete:true,
   onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!done)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||done)return;done=true;errs+=mist;const d=$('#dk');if(d)d.remove();
    if(s===3)mem=mist;fb(mist?'Готово · были ошибки в чертах':'Отлично, без ошибок!',mist?'hint':'ok');mn.disabled=false;mn.onclick=go;}});
  const dk=$('#dk');if(dk)dk.onclick=()=>{if(done)return;done=true;dk.remove();try{hw.cancelQuiz()}catch(e){}errs++;mem='показ';
   fb('Смотри, как он пишется, и потом напиши на листочке','hint');hw.showOutline();hw.animateCharacter({onComplete:()=>{mn.disabled=false;mn.onclick=go;}});};};
 const end=()=>{S['pr'+n]=0;keep();const ok=mem===0;
  finish(n,{score:ok?1:0,of:1,errs,mem,c},`<p><span class="zh" style="font-size:40px">${c}</span> ${pyHTML(py)} — «${esc(ru)}»</p><p>${parts.map(p=>`<b class="zh" style="color:${p[2]}">${p[0]}</b> ${esc(p[1])}`).join(' + ')}</p>${ok?'<p>По памяти без ошибок!</p>':'<p>Пропиши его ещё раз на листочке — для закрепления.</p>'}`);};
 step();}
