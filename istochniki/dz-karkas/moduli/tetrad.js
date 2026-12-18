/* ================= Тетрадь 小美 с ошибками (новый формат, Дарья 18.12, ДЗ 17; вид по её правке 18.12 18:40) =================
   Страница тетради: несколько предложений и «Найди N ошибок». В некоторых иероглифах одна часть написана не так
   (冫 вместо 氵 в 没, 末 вместо 未 в 妹…). Ребёнок нажимает иероглиф → он открывается крупно → нажимает часть,
   которая, по его мнению, неверная. Нашёл — часть красная, «Молодец, нашёл ошибку!» и верный иероглиф рядом.
   Нажал верный иероглиф или верную часть — мягкая подсказка. Неверный знак свёрстан из двух частей (настоящего такого знака нет).
   Неверный знак рисуется из черт (данные Hanzi Writer): черты верной части заменяются чертами неверной, вписанными в то же место.
   Данные: TTE={знак:[левая, правая, какая неверная 0|1, пиньинь, перевод, почему]}; TTX={знак:[неверная часть, номера черт верной части]};
   TTP=[[предложения, [места знаков с ошибкой]]]. В dz.json "cherty" — и знаки, и неверные части (冫 目 末 彳 亻 木). */
const TTE={
 '没':['冫','殳',0,'méi','нет (没有)','<b>氵</b> «вода» — три капли. А у 小美 две капли: <b>冫</b> — это «лёд».'],
 '姐':['女','目',1,'jiě','старшая сестра','<b>且</b> «подставка» стоит на длинной черте. У 小美 вышло <b>目</b> «глаз».'],
 '妹':['女','末',1,'mèi','младшая сестра','<b>未</b> wèi: верхняя черта <b>короче</b> нижней. У 小美 наоборот — получилось <b>末</b>.'],
 '谁':['亻','隹',0,'shéi','кто?','<b>讠</b> «речь»: «кто?» спрашиваем словами. У 小美 вышел <b>亻</b> «человек».'],
 '他':['彳','也',0,'tā','он','<b>亻</b> «человек» — одна наклонная черта сверху. У 小美 две: <b>彳</b> «шаг».'],
 '和':['木','口',0,'hé','и','<b>禾</b> «колос» — у дерева сверху ещё наклонная черта. У 小美 просто <b>木</b> «дерево».']};
const TTX={'没':['冫',[0,1,2]],'姐':['目',[3,4,5,6,7]],'妹':['末',[3,4,5,6,7]],'谁':['亻',[0,1]],'他':['彳',[0,1]],'和':['木',[0,1,2,3,4]]};
const TTOK={'没':'氵','姐':'且','妹':'未','谁':'讠','他':'亻','和':'禾'};
const TTP=[
 ['我没有姐姐。我有哥哥和弟弟。',[1,3]],
 ['她有妹妹吗？他是谁？',[2,6,8]],
 ['你有弟弟和妹妹吗？',[4]]];
const ttWord={'没':'没有','妹':'妹妹','姐':'姐姐'};
// рамка черт: все пары чисел в путях
const ttBox=P=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;P.forEach(p=>{const m=p.match(/-?\d+(\.\d+)?/g)||[];for(let i=0;i+1<m.length;i+=2){const x=+m[i],y=+m[i+1];a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y);}});return [a,b,c,d];};
// неверный знак: остальные черты как есть, а вместо верной части — черты неверной, вписанные в её рамку; каждая часть — своя группа data-s
const ttGlyph=(c,big,size)=>{const D=HZDATA[c],[W,idx]=TTX[c],WD=HZDATA[W],bad=TTE[c][2];
 if(!D||!WD)return `<span class="zh">${c}</span>`;
 const keep=D.strokes.filter((_,i)=>!idx.includes(i)),tb=ttBox(idx.map(i=>D.strokes[i])),wb=ttBox(WD.strokes);
 const sx=(tb[2]-tb[0])/(wb[2]-wb[0]),sy=(tb[3]-tb[1])/(wb[3]-wb[1]);
 const g1=`<g class="ttpart" data-s="${bad}" transform="translate(${tb[0]},${tb[1]}) scale(${sx},${sy}) translate(${-wb[0]},${-wb[1]})">${WD.strokes.map(d=>`<path d="${d}"/>`).join('')}<rect x="${wb[0]-40}" y="${wb[1]-40}" width="${wb[2]-wb[0]+80}" height="${wb[3]-wb[1]+80}" fill="transparent"/></g>`;
 const kb=ttBox(keep);const g2=`<g class="ttpart" data-s="${1-bad}">${keep.map(d=>`<path d="${d}"/>`).join('')}<rect x="${kb[0]-20}" y="${kb[1]-20}" width="${kb[2]-kb[0]+40}" height="${kb[3]-kb[1]+40}" fill="transparent"/></g>`;
 return `<svg class="ttg${big?' big':''}" viewBox="0 0 1024 1024" width="${size}" height="${size}"><g transform="translate(0,900) scale(1,-1)">${g2}${g1}</g></svg>`;};
function tetr(){const n=7;let pg=0,score=0,tot=0;const miss=[],ans=[];
 const page=()=>{if(pg>=TTP.length)return finish(n,{score,of:tot,miss,ans},`<p>Ошибок найдено с первой попытки: ${score} из ${tot}.</p><div class="chips">${Object.keys(TTE).map(c=>`<span><span class="zh">${c}</span> ${pyHTML(TTE[c][3])} ${esc(TTE[c][4])}</span>`).join('')}</div>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.join(' · ')}</span></p>`:''}`);
  const [txt,errs]=TTP[pg];const found=new Set(),tried=new Set();tot+=errs.length;const chars=[...txt];
  const draw=()=>{shell(n,{step:'страница '+(pg+1)+' / '+TTP.length,sub:`<span class="zh">小美</span> писала в тетради. <b>Найди ${errs.length} ${errs.length===1?'ошибку':'ошибки'}</b>: нажми иероглиф, который написан неправильно.`,
    scene:`<div class="ttpage"><div class="ttnote">Тетрадь <span class="zh">小美</span> · найдено ${found.size} из ${errs.length}</div><div class="ttline">${(()=>{let h='<div class="ttsent">';chars.forEach((c,i)=>{h+=/[㐀-鿿]/.test(c)?
      (errs.includes(i)&&!found.has(i)?`<button class="ttc" data-i="${i}">${ttGlyph(c,false,46)}</button>`:`<button class="ttc${found.has(i)?' fixed':''}" data-i="${i}"><span class="zh">${c}</span></button>`):`<span class="ttpn">${c}</span>`;if(/[。？！]/.test(c)&&i<chars.length-1)h+='</div><div class="ttsent">';});return h+'</div>';})()}</div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn" ${found.size===errs.length?'':'disabled'}>${pg+1<TTP.length?'Следующая страница':'Готово'}</button>`});
   $('#mn').onclick=()=>{pg++;page();};
   $$('.ttc').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,c=chars[i];
    if(found.has(i))return fb(`<span class="zh">${c}</span> уже исправлен`,'ok');
    if(!errs.includes(i)){shake(b);return fb(`<span class="zh">${c}</span> написан правильно. Ищи дальше!`,'hint');}
    zoom(i,c);});};
  const zoom=(i,c)=>{const [L,R,bad,py,ru,why]=TTE[c];let first=!tried.has(i);
   {const sc=$('#scene'),pu=$('#pult');sc.style.minHeight=sc.offsetHeight+'px';pu.style.minHeight=pu.offsetHeight+'px';}
   $('#scene').innerHTML=`<div class="ttpage"><div class="ttnote">Нажми часть, которая написана <b>неправильно</b></div><div class="ttzoom">${ttGlyph(c,true,220)}</div></div>`;
   $('#pult').innerHTML=`<div class="fb" id="fb"></div><button class="quiet" id="bk2">‹ Назад к тетради</button>`;$('#bk2').onclick=draw;
   $$('.ttg.big .ttpart').forEach(p=>p.onclick=()=>{const s=+p.dataset.s;
    if(s!==bad){tried.add(i);first=false;shake(p);return fb('Эта часть написана верно. Посмотри на другую: сколько в ней черт, какой они длины?','hint');}
    found.add(i);if(first)score++;else if(!miss.includes(c))miss.push(c);ans.push([c,(bad?R:L)+' найдена',first]);
    $('#scene').innerHTML=`<div class="ttpage ok"><div class="ttnote"><b>Молодец, нашёл(а) ошибку!</b></div><div class="ttfix">${ttGlyph(c,true,120)}<i>→</i><span class="zh ttright">${c}</span></div><div class="ttfx2">${pyHTML(py)} «${esc(ru)}» ${lsnBtn(ttWord[c]||c,'Послушать')}</div><div class="ttwhy">${why}</div></div>`;
    $('.ttfix .ttg .ttpart[data-s="'+bad+'"]').classList.add('red');playWord(ttWord[c]||c);
    $('#pult').innerHTML=`<div class="fb" id="fb"></div><button class="main" id="mn">${found.size===errs.length?'Все ошибки найдены — дальше':'Искать дальше'}</button>`;
    $('#mn').onclick=()=>{if(found.size===errs.length){pg++;page();}else draw();};});};
  draw();};
 page();}
