/* ================= 6. Переведи и напиши пальцем (самое трудное, Дарья 11.12) =================
   Русская фраза → ребёнок пишет иероглифы по одному пальцем (HanziWriter quiz, без контура).
   Подсказки ступеньками: 1) пиньинь всей фразы; 2) к текущему иероглифу: пиньинь и смысл + первая черта;
   3) контур иероглифа — обвести. В кабинет уходит, сколько подсказок взял и где ошибался. */
const TR=[
 {ru:'Кто она?',zh:'她是谁？',py:'Tā shì shéi?'},
 {ru:'Он мой старший брат.',zh:'他是我哥哥。',py:'Tā shì wǒ gēge.'},
 {ru:'Как её зовут?',zh:'她叫什么名字？',py:'Tā jiào shénme míngzi?'},
 {ru:'Она твоя старшая сестра?',zh:'她是你姐姐吗？',py:'Tā shì nǐ jiějie ma?'},
 {ru:'Мою младшую сестру зовут Сяо Мэй.',zh:'我妹妹叫小美。',py:'Wǒ mèimei jiào Xiǎo Měi.'},
 {ru:'Он твой младший брат?',zh:'他是你弟弟吗？',py:'Tā shì nǐ dìdi ma?'}];
const TRC={'他':['tā','он'],'她':['tā','она'],'是':['shì','являться'],'谁':['shéi','кто?'],'我':['wǒ','я'],'你':['nǐ','ты'],'哥':['gē','哥哥 — старший брат'],
 '姐':['jiě','姐姐 — старшая сестра'],'弟':['dì','弟弟 — младший брат'],'妹':['mèi','妹妹 — младшая сестра'],'叫':['jiào','звать'],'什':['shén','什么 — что? какой?'],
 '么':['me','什么 — что? какой?'],'名':['míng','名字 — имя'],'字':['zi','名字 — имя'],'吗':['ma','вопрос «да или нет?»'],'小':['xiǎo','小美 — Сяо Мэй'],'美':['měi','小美 — Сяо Мэй']};
const trHz=z=>[...z].filter(c=>/[㐀-鿿]/.test(c));
function trans(){const n=6;S.tr6=S.tr6||{i:0,c:0,log:[],py:0};const A=S.tr6;
 const step=()=>{if(A.i>=TR.length)return end();
  const T=TR[A.i],H=trHz(T.zh);if(A.c>=H.length){A.i++;A.c=0;A.py=0;keep();return sentDone(T);}
  const ch=H[A.c];let hl=0,mist=0,done=false;
  const cells=H.map((c,j)=>`<span class="trc${j<A.c?' ok':j===A.c?' cur':''}">${j<A.c?c:''}</span>`).join('');
  shell(n,{step:'фраза '+(A.i+1)+' / '+TR.length+' · знак '+(A.c+1)+' / '+H.length,sub:'Напиши фразу по-китайски пальцем, по одному знаку. Не помнишь — подсказка.',
   scene:`<div class="trq"><b>«${esc(T.ru)}»</b>${A.py?`<span class="py">${pySent(T.py)}</span>`:''}<div class="trcs">${cells}<span class="trpu">${T.zh.slice(-1)}</span></div></div>
    <div class="trh" id="trh"></div>
    <div class="wbox trwb" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="trbt">${A.py?'':'<button class="quiet" id="h0">💡 Пиньинь фразы</button>'}<button class="quiet" id="h1">💡 Подсказка к знаку</button></div><button class="main" id="mn" disabled>Дальше</button>`});
  const box=$('#hw'),mn=$('#mn');
  const go=()=>{A.c++;keep();const y=scrollY;step();scrollTo(0,y);};
  const logIt=how=>{A.log.push([A.i,ch,mist,hl,how]);keep();};
  if(!window.HanziWriter||!HZDATA[ch]){fb('Напиши <span class="zh">'+ch+'</span> на листочке','hint');mn.disabled=false;mn.onclick=()=>{logIt('лист');go();};return;}
  const sz=box.clientWidth||260;
  const hw=HanziWriter.create(box,ch,hwOpts(sz,{showOutline:false}));
  const quiz=()=>hw.quiz({showHintAfterMisses:hl>=2?1:3,highlightOnComplete:true,
   onMistake:()=>{if(!box.isConnected||done)return;mist++;fb(mist>=3&&hl<2?'Не та черта. Возьми подсказку, если не помнишь знак':'Не та черта — попробуй ещё','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!done)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||done)return;done=true;logIt('написал');
    $('.trc.cur').textContent=ch;$('.trc.cur').classList.add('ok');
    fb((mist||hl?'Готово: ':'Отлично! ')+'<span class="zh">'+ch+'</span> '+pyHTML(TRC[ch]?TRC[ch][0]:''),mist||hl?'hint':'ok');
    const b=$('#h1');if(b)b.disabled=true;mn.disabled=false;mn.onclick=go;later(()=>{if($('#hw')===box)go();},1100);}});
  quiz();
  const h0=$('#h0');if(h0)h0.onclick=()=>{A.py=1;keep();h0.remove();$('.trq b').insertAdjacentHTML('afterend',`<span class="py">${pySent(T.py)}</span>`);};
  $('#h1').onclick=()=>{if(done)return;hl++;const I=TRC[ch]||['',''];
   if(hl===1){$('#trh').innerHTML=`<span>Этот знак: ${pyHTML(I[0])} — ${esc(I[1])}</span>`;$('#h1').textContent='💡 Покажи контур';fb('Смотри: первая черта подсвечена','hint');try{hw.cancelQuiz();}catch(e){}quiz();setTimeout(()=>{try{hw.highlightStroke(0)}catch(e){}},200);}
   else{$('#h1').remove();try{hw.cancelQuiz();}catch(e){}hw.showOutline();fb('Обведи по контуру','hint');quiz();}};};
 const sentDone=T=>{const L=A.log.filter(x=>x[0]===A.i-1);const ok=L.every(x=>!x[2]&&!x[3]);
  shell(n,{step:'фраза '+A.i+' / '+TR.length+' готова',sub:'',
   scene:`<div class="trq done"><b class="zh">${esc(T.zh)}</b><span class="py">${pySent(T.py)}</span><small>«${esc(T.ru)}»</small>${lsnBtn(T.zh,'Прослушать фразу')}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${A.i<TR.length?'Следующая фраза':'Готово'}</button>`});
  fb(ok?'Вся фраза без подсказок и ошибок!':'Фраза написана!','ok');later(()=>playPhrase(T.zh),300);$('#mn').onclick=step;};
 const end=()=>{const L=A.log;const clean=TR.map((_,i)=>L.filter(x=>x[0]===i).every(x=>!x[2]&&!x[3])).filter(Boolean).length;
  const hints=L.reduce((a,x)=>a+x[3],0),errs=L.reduce((a,x)=>a+x[2],0);
  const miss=[...new Set(L.filter(x=>x[3]>=2||x[2]>=3).map(x=>x[1]))];
  const res={score:clean,of:TR.length,hints,errs,miss,log:L};S.tr6=null;keep();
  finish(n,res,`<p>Все ${TR.length} фраз переведены и написаны! Без подсказок и ошибок: ${clean} из ${TR.length}.</p>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.join(' ')}</span></p>`:''}`);};
 step();}
