/* ===== МОДУЛЬ propis · «Пропись» (Hanzi Writer) =====
 Что: для каждого знака 4 шага — смотри, как пишется (анимация, «Ещё раз») → обведи по контуру → ещё раз по контуру → напиши по памяти («Не помню — покажи»).
 Ошибки в чертах считаются; в кабинете видно, какие знаки по памяти без ошибок.
 Данные (dannye.js):
   PR=[['谁','shéi','кто?'],['哥','gē','старший брат (哥哥)'], …]   — [знак, пиньинь с тоном, перевод]
 TASKS: {id:'propis', t, s, emo}.  Пример: урок 14 № 5, урок 13 № 1. Звука нет. Данные черт сборщик берёт сам. */
MOD.propis=()=>propis();
const PRST=['Смотри, как пишется','Обведи по контуру','Ещё раз по контуру','Напиши по памяти'];
function propis(){const n=NUM.propis;let ci=0,st=0,errs=0;const log=[];
 const step=()=>{if(ci>=PR.length)return finish(n,{score:log.filter(x=>x[2]).length,of:PR.length,errs,log},`<p>Все знаки прописаны: <span class="zh">${PR.map(x=>x[0]).join(' ')}</span>.</p>${errs?`<p>Ошибок в чертах: ${errs}. Пропиши ещё раз на листочке те, где ошибался.</p>`:'<p>Без ошибок в чертах! 🏆</p>'}`);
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
/*__UCHITEL__*/
UCH.propis={
 how:p=>`по памяти без ошибок ${p.score} из ${p.of}, ошибок в чертах ${p.errs||0}`,
 cell:p=>{const k=p.of?p.score/p.of:0;return `<td class="${k>=.8?'g':k>=.5?'m':'b'}">${p.score}/${p.of}<small>ош. ${p.errs||0}</small></td>`;},
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: по памяти без ошибок ${p.score}/${p.of}, ошибок в чертах ${p.errs||0}</h4><div class="bl">${(p.log||[]).map(r=>`<div class="${r[2]?'':'no'}"><span class="zh">${esc(r[0])}</span> — ${r[1]==='показ'?'попросил(а) показать':r[1]?'ошибок: '+r[1]:'без ошибок'}</div>`).join('')}</div>`,
 zvuk:n=>({kh:'звука нет',kn:PR.map(x=>`<span class="zh">${x[0]}</span> ${esc(x[1])} ${esc(x[2])}`).join(' · ')})};
