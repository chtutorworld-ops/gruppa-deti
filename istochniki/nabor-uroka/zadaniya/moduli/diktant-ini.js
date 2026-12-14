/* ===== МОДУЛЬ diktant-ini · «Диктант: какая инициаль?» (урок 15: d или j) =====
 Что, три шага: 1) правило — две карточки-объяснения + слоги, каждый надо прослушать; 2) «a или b?» — слышишь слог, выбираешь инициаль;
   3) «какой слог?» — слог с новой инициалью: варианты — тот же слог с другим тоном и другая финаль с тем же тоном. Голос диктанта (audio/dict/), один на всё задание.
 Данные (dannye.js):
   DJ=[['dī','低','jī','鸡'], …]          — пары: слог a + иероглиф (по нему ищется звук), слог b + иероглиф; финаль и тон одинаковые
   JF={i:['鸡','急','挤','记'],ie:[…],iao:[…]}  — финали новой инициали: иероглиф для 1–4 тона ('' — нет такого слога)
   DIN={a:'d',b:'j', ra:'как «<b>Д</b>» в «<b>Д</b>митрий»', rb:'«<b>дзь</b>», как в «<b>Д</b>имочка»', rbx:'проверочные слова: …', rax:'',
        ka:'«Дмитрий»', kb:'«Димочка»', ha:'подсказка, если звучало a', hb:'подсказка, если звучало b',
        rule:[0,4,6,3], q2:8, q3:8, fhint:{iao:'Конец слога: слышишь «яо»? …', ie:'…', i:'…'}}
      rule — номера пар из DJ для шага «правило»; q2, q3 — сколько вопросов в шагах 2 и 3.
 TASKS: {id:'diktant-ini', t, s, emo, rule?}.  Пример: урок 15 № 4.
 Звук: все иероглифы DJ и JF — в audio/dict/ (голос диктанта). */
MOD['diktant-ini']=()=>dictIni();
const DJSYL=DJ.flatMap(([d,dc,j,jc])=>[{py:d,c:dc,f:DIN.a},{py:j,c:jc,f:DIN.b}]);
const JSYL=[];Object.entries(JF).forEach(([f,cs])=>cs.forEach((c,t)=>{if(c)JSYL.push({f,t:t+1,c,py:toned(DIN.b+f,t+1)});}));
const jpy=(f,t)=>toned(DIN.b+f,t);
function dictIni(){const n=NUM['diktant-ini'],PK='p'+n,RK='r'+n;S[PK]=S[PK]||0;
 const step1=()=>ruleStep(n,{sub:TT(n).rule||'Вспомним правило. Нажми на каждый слог и послушай.',
   html:`<div class="dj15r"><div class="dj15c"><span class="py">${DIN.a}</span><p>${DIN.ra}</p>${DIN.rax?`<small>${DIN.rax}</small>`:''}</div><div class="dj15c j"><span class="py">${DIN.b}</span><p>${DIN.rb}</p>${DIN.rbx?`<small>${DIN.rbx}</small>`:''}</div></div>
    <div class="anc">${[[DIN.a,DIN.rule],[DIN.b,DIN.rule]].map(([f,ix])=>`<div class="sgb gf anb"><div class="anh"><span class="py">${f}</span></div>
     <div class="anx">${ix.map(i=>{const p=DJ[i];return `<button class="key sk gf" data-snd="${f===DIN.a?p[1]:p[3]}"><span class="py">${f===DIN.a?p[0]:p[2]}</span></button>`;}).join('')}</div></div>`).join('')}</div>`,
   need:DIN.rule.length*2,btn:`Дальше: ${DIN.a} или ${DIN.b}?`,play:(c,el)=>playDict(c,el),onGo:()=>{S[PK]=1;keep();step2();}});
 let r2=null;
 const step2=()=>{const items=shuffle([...shuffle(DJSYL.filter(s=>s.f===DIN.a)).slice(0,DIN.q2/2),...shuffle(DJSYL.filter(s=>s.f===DIN.b)).slice(0,DIN.q2/2)]).map(s=>({...s,id:s.py,miss:s.py}));
  quiz(n,items,{cols:2,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="syl" id="sy">&nbsp;</div><div class="tk">${DIN.a} или ${DIN.b}?</div>`,
   keys:()=>[{v:DIN.a,cls:'dj15k',html:`<span class="py" style="font-size:34px">${DIN.a}</span><small>${DIN.ka}</small>`},{v:DIN.b,cls:'dj15k',html:`<span class="py" style="font-size:34px">${DIN.b}</span><small>${DIN.kb}</small>`}],
   isRight:(it,x)=>x.v===it.f,
   okText:it=>{const sy=$('#sy');if(sy)sy.innerHTML=pyHTML(it.py);return `Да, это <b>${it.f}</b>: ${pyHTML(it.py)}`;},
   hint:it=>it.f===DIN.b?DIN.hb:DIN.ha,
   save:(s,o,m,a)=>{r2=[s,o,m,a];S[RK]=r2;S[PK]=2;keep();step3();}});};
 const step3=()=>{const pick=shuffle(JSYL).slice(0,DIN.q3);
  const items=pick.map(s=>{const ot=shuffle([1,2,3,4].filter(t=>t!==s.t))[0];const of=shuffle(Object.keys(JF).filter(f=>f!==s.f&&JF[f][s.t-1]))[0];
   return {...s,id:s.py,miss:s.py,oth:[jpy(s.f,ot),jpy(of,s.t)]};});
  quiz(n,items,{cols:Object.keys(JF).length>2?3:2,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="tk">Какой слог ты слышишь? Смотри и на конец слога, и на тон</div>`,
   keys:it=>shuffle([it.py,...it.oth]).map(p=>({v:p,html:pyHTML(p).replace('class="py','style="font-size:30px" class="py')})),
   isRight:(it,x)=>x.v===it.py,
   okText:it=>`Да, это ${pyHTML(it.py)}`,
   hint:(it,x)=>{const g=plain(x.v),w=plain(it.py);return g!==w?(DIN.fhint[it.f]||'Конец слога не тот. Послушай ещё раз'):'Слог верный, а тон? Ровно (1), вверх (2), ямкой (3) или вниз (4)';},
   save:(s3,o3,m3,a3)=>{const [s2,o2,m2,a2]=r2||S[RK]||[0,0,[],[]];S[PK]=0;S[RK]=null;keep();
    finish(n,{score:s2+s3,of:o2+o3,miss:[...m2,...m3],ans:[...a2.map(x=>['dj',...x]),...a3.map(x=>['jt',...x])]},sumMiss(s2+s3,o2+o3,[...m2,...m3].map(pyHTML)));}});};
 [step1,step1,step2,step3][S[PK]===1?2:S[PK]===2?3:0]();}
/*__UCHITEL__*/
UCH['diktant-ini']={
 how:p=>`диктант: верно с первого раза ${p.score} из ${p.of}`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: с первого раза ${p.score}/${p.of}</h4><div class="bl">${(p.ans||[]).map(r=>`<div class="${r[3]?'':'no'}">${r[3]?'✓':'✗'} ${r[0]==='dj'?DIN.a+' или '+DIN.b:'какой слог'}: звучал <span class="py">${esc(r[1])}</span>${r[3]?'':' — со 2-й попытки'}</div>`).join('')}</div>`,
 zvuk:n=>({kh:'голос диктанта (один на всё задание, протяжно); слоги выбираются случайно — у каждого ребёнка в карточке видно, какие звучали',
  kn:`${n}.1 правило: ${DIN.a} — ${DIN.ra.replace(/<[^>]+>/g,'')}, ${DIN.b} — ${DIN.rb.replace(/<[^>]+>/g,'')}; послушать ${DIN.rule.map(i=>DJ[i][0]).join(' ')} и ${DIN.rule.map(i=>DJ[i][2]).join(' ')}.<br>${n}.2 «${DIN.a} или ${DIN.b}?» — ${DIN.q2} слогов из: ${DJ.map(p=>p[0]+' '+p[2]).join(' · ')}.<br>${n}.3 «Какой слог?» — ${DIN.q3} слогов из: ${Object.entries(JF).map(([f,cs])=>cs.map((c,t)=>c?toned(DIN.b+f,t+1):'').filter(Boolean).join(' ')).join(' · ')}; варианты: тот же слог с другим тоном и другая финаль с тем же тоном.`})};
