/* ================= 3. Новые иероглифы 有 没 和: слайд на каждый знак (части, ключи, пример со звуком) → проверь себя ================= */
const EXS=[[5,'我有哥哥。','У меня есть старший брат.'],[6,'我没有姐姐。','У меня нет старшей сестры.'],[7,'我有哥哥和弟弟。','У меня есть старший брат и младший брат.']];
const EXQ=[
 {id:'вода',miss:'氵 «вода»',q:'Какой ключ значит «вода»?',a:'氵',o:['氵','口','月','又'],zh:1,h:'Вода — три капли слева, как в 没'},
 {id:'几',miss:'几 «столик»',q:'Что значит ключ <span class="zh">几</span>?',a:'столик',o:['столик','рука','рот','вода'],h:'几 — столик на двух ножках'},
 {id:'又',miss:'又 «рука»',q:'Что значит ключ <span class="zh">又</span>?',a:'рука (ладонь)',o:['рука (ладонь)','столик','мясо','колос'],h:'又 — рука, ладонь'},
 {id:'殳',miss:'几 + 又 = 殳 «оружие»',q:'<span class="zh">几</span> + <span class="zh">又</span> вместе — это ключ…',a:'«оружие»',o:['«оружие»','«вода»','«рот»','«колос»'],h:'Столик + рука = 殳 «оружие»'},
 {id:'月',miss:'月 «мясо» в 有',q:'Что значит <span class="zh">月</span> в знаке <span class="zh">有</span>?',a:'мясо',o:['мясо','рука','вода','столик'],h:'月 в 有 — не луна, а кусок мяса'},
 {id:'和',miss:'口 «рот» в 和',q:'Какой ключ в <span class="zh">和</span> значит «рот»?',a:'口',o:['口','禾','氵','几'],zh:1,h:'Рот — квадратик 口'},
 {id:'和2',miss:'和 — только существительные',q:'<span class="zh">和</span> соединяет…',a:'только существительные',o:['только существительные','целые фразы','любые слова'],h:'哥哥和弟弟 — два существительных'}];
function ex(){const n=3;S.ex=S.ex||0;
 const slide=i=>{const [k,ph,ru]=EXS[i];const [c,py,tr,,,parts,story]=PRD[k];
  shell(n,{step:(i+1)+' / '+(EXS.length+1),sub:'',
   scene:`<div class="pr16 exs"><div class="pr16h">${hzCol(c,PRG[c],170)}<div class="pr16w"><span class="py">${esc(c==='没'?'méiyǒu':py)}</span><b>«${esc(c==='没'?'нет, не имею':tr)}»</b>${lsnBtn(c==='没'?'没有':c,'Послушать')}</div></div>
    <div class="pr16p">${parts.map(([z,t,col],j)=>`${j?'<i>+</i>':''}<div><b class="zh" style="color:${col}">${z}</b><small>${esc(t)}</small></div>`).join('')}</div>
    <div class="pr16s">${story}</div>
    <div class="exph"><span class="zh">${ph}</span><small>${esc(ru)}</small>${lsnBtn(ph,'Послушать фразу')}</div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${i+1<EXS.length?'Следующий иероглиф':'Проверь себя'}</button>${i?'<button class="quiet" id="bk2">Назад</button>':''}`});
  $('#mn').onclick=()=>{S.ex=i+1;keep();i+1<EXS.length?slide(i+1):test();};
  const b=$('#bk2');if(b)b.onclick=()=>{S.ex=i-1;keep();slide(i-1);};};
 const test=()=>quiz(n,EXQ,{cols:2,
   scene:it=>`<div class="tk">Проверь себя</div><div class="exq">${it.q}</div>`,
   keys:it=>shuffle(it.o).map(v=>({v,html:it.zh?`<span class="zh" style="font-size:40px">${v}</span>`:`<b>${esc(v)}</b>`})),
   isRight:(it,x)=>x.v===it.a,okText:it=>'Верно! '+it.h,hint:it=>'Подумай ещё. Посмотри на части знака',
   save:(s,o,m,a)=>{S.ex=0;keep();finish(n,{score:s,of:o,miss:m,ans:a},`<div class="chips">${['<span class="zh">有</span> = 一 丿 + 月 «мясо»','<span class="zh">没</span> = 氵 «вода» + 几 «столик» + 又 «рука»','<span class="zh">几</span> + <span class="zh">又</span> = 殳 «оружие»','<span class="zh">和</span> = 禾 «колос» + 口 «рот»'].map(x=>`<span>${x}</span>`).join('')}</div>`+sumMiss(s,o,m));}});
 S.ex>=EXS.length?test():slide(S.ex);}
