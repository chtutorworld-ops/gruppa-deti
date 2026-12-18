/* ================= 2. Диктант: слушай слог, напиши его латиницей и выбери тон ================= */
// Дарья 15.12: «обязательно тренировка фонетики — диктант, где надо написать слог и тон».
// ДЗ 17: звуки диктанта урока 17 — j d y w и вторая строка z c s zh ch sh, по 3 слога каждого тона. Голос диктанта (audio/dict).
const DK=[['jiē','街'],['zhī','知'],['cā','擦'],['dí','敌'],['shé','蛇'],['yáo','摇'],['jiǎo','脚'],['cǐ','此'],['wǎ','瓦'],['zì','字'],['chì','翅'],['sì','四']];
function dkWhy(want,got){const W=splitS(want.txt),G=splitS(got.txt),out=[];
 if(/[а-яё]/i.test(got.txt))out.push('Печатай латинскими буквами');
 else if(W.ini!==G.ini){
  if(isPair(W.ini,G.ini,[['d','j']]))out.push('Начало слога: d или j? j — мягкое, как «дзь»');
  else if(W.ini==='y')out.push('Начало слога: слышишь «й»? Это y');
  else if(W.ini==='w')out.push('Начало слога: слышишь w, как в английском? Это w');
  else return pyWhy(want,got);}
 else if(W.fin!==G.fin)out.push(isPair(W.fin,G.fin,[['ie','iao']])?'Конец слога: ie или iao? Послушай ещё раз':'Конец слога (финаль) не тот — послушай ещё раз');
 if(want.tone!==got.tone)out.push('Тон: ровно (1), вверх (2), ямкой (3) или вниз (4)?');
 return out.join('. ');}
function dk(){const n=2;S.dk=S.dk||{k:0,score:0,miss:[],ans:[],order:shuffle(DK.map((_,i)=>i))};const D=S.dk;
 const one=()=>{if(D.k>=D.order.length){const r={score:D.score,of:D.order.length,miss:D.miss,ans:D.ans};S.dk=null;keep();return finish(n,r,sumMiss(r.score,r.of,r.miss.map(pyHTML)));}
  const [py,c]=DK[D.order[D.k]],want={txt:plain(py),tone:toneOf(py)};let tries=0,answered=false;
  shell(n,{step:(D.k+1)+' / '+D.order.length,sub:'Слушай слог. Напиши его <b>латиницей</b> и выбери <b>тон</b>. Звуки: <b>j d y w</b> и <b>z c s zh ch sh</b>. Помни: ci «цы», chi «чшы».',
   scene:`<div class="yw16q"><button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div id="pp" class="pp"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main soft" id="ag">${IC.snd} Послушать ещё раз</button><button class="main" id="mn" disabled>Проверить</button>`});
  const P=pyPad($('#pp')),mn=$('#mn');const play=()=>playDict(c,$('#ps'));$('#ps').onclick=play;$('#ag').onclick=play;later(play,350);
  P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  const close=(ok)=>{answered=true;P.lock();P.show(py);mn.textContent=D.k+1<D.order.length?'Дальше':'Готово';later(play,150);keep();};
  mn.onclick=()=>{if(answered){D.k++;keep();one();return;}const g=P.get();
   if(g.txt===want.txt&&g.tone===want.tone){if(!tries)D.score++;D.ans.push([py,g.txt+g.tone,!tries]);fb('Верно: '+pyHTML(py),'ok');close(true);return;}
   tries++;D.ans.push([py,g.txt+g.tone,false]);if(tries===1)D.miss.push(py);keep();
   if(tries>=2){fb('Запомни: '+pyHTML(py)+' — послушай ещё раз','hint');close(false);return;}
   P.clear();fb(dkWhy(want,g)+'. Набери слог заново','hint');};};
 one();}
