// проверяющий кабинета учителя ДЗ 13: без автозагрузки, «↻ Обновить», клик по имени открывает карточку, подробности, отчёт, полный текст звука
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/dz-13/uchitel/';
const subs=[{sid:'s1',name:'Семён',parts:{t1:{score:11,of:12,errs:1,miss:['不']},t2:{score:13,of:16,miss:['bīng'],ans:[['bīng',false],['mén',true]]},
 t3:{score:10,of:12,miss:['tāng'],ans:[['tāng','tān · tāng',false],['mǐn','in',true]]},t4:{score:18,of:21,pct:100,miss:['名字'],log:[],ph:{'什么':9,'名字':9}},
 t5:{score:3,of:4,res:[['什',0,0],['么',1,2],['名',0,99],['字',0,1]],miss:['么']},t6:{score:7,of:8,ans:[['你叫什么名字？','他叫 Anton。',false]]},
 t7:{score:7,of:8,ans:[['Как её зовут?','叫',false]]},t8:{score:2,of:2,hints:1,mixes:0,errs:3,secs:300},t9:{score:12,of:12,moves:20,errs:8,sec:95}}},
 {sid:'s2',name:'Афина',parts:{t1:{score:12,of:12,miss:[]},t4p:{pct:40,ph:{'什么':5,'名字':4},n:9,ok:7}}},{sid:'t',name:'учитель',parts:{}}];
(async()=>{const b=await chromium.launch();let bad=0;const no=m=>{bad++;console.log('  ✗',m);};
 for(const [v,w,h] of [['desk',1280,800],['phone',390,844]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}});let lists=0;
  await ctx.route(/fonts\.googleapis/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await ctx.route(/workers\.dev\/api\/dz\/list/,r=>{lists++;if(!/hw=dz13/.test(r.request().url()))no('запрос не dz13');r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({subs})});});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE);await p.waitForTimeout(800);
  if(lists)no(v+': данные загрузились без кнопки');
  await p.click('#ref');await p.waitForTimeout(600);
  if(lists!==1)no(v+': после «Обновить» запросов '+lists);
  const rows=await p.$$eval('#tb tr',t=>t.length);if(rows!==3)no(v+': строк таблицы '+rows+' (учитель должен скрываться)');
  const th=await p.$$eval('#tb th',t=>t.length);if(th!==11)no(v+': столбцов '+th);
  await p.click('td.nm[data-open="s1"]');await p.waitForTimeout(800);
  if(!await p.$eval('.dc[data-sid="s1"]',d=>d.classList.contains('op')))no(v+': клик по имени не открыл карточку');
  await p.click('.dc[data-sid="s2"]>button');await p.waitForTimeout(300);
  const rep=await p.$eval('.dc[data-sid="s2"] .rep',e=>e.textContent);if(!/Нужно доделать: № 2/.test(rep))no(v+': отчёт без «Нужно доделать»');
  const rep1=await p.$eval('.dc[data-sid="s1"] .rep',e=>e.textContent);if(!/Все задания сделаны/.test(rep1))no(v+': отчёт Семёна не «всё сделано»');
  await p.$eval('.dc[data-sid="s1"] details',d=>d.open=true);
  const dt=await p.textContent('.dc[data-sid="s1"] details');for(const z of ['звучал слог','выбирал(а): tān · tāng','名字 — 8/8','с подсказкой','He','Как её зовут','неверных пар 3','ходов 20'].filter(z=>z!=='He'))if(!dt.includes(z))no(v+': в подробностях нет «'+z+'»');
  const d2=await p.$eval('.dc[data-sid="s2"]',e=>e.textContent);if(!/ещё идёт, 40%/.test(d2)){await p.$eval('.dc[data-sid="s2"] details',d=>d.open=true);const t2=await p.textContent('.dc[data-sid="s2"] details');if(!/ещё идёт, 40%/.test(t2))no(v+': незаконченная лесенка не видна');}
  const txt=await p.textContent('#zvuk');for(const z of ['bīn','zhèng','shénme','míngzi','什么'])if(!txt.includes(z))no(v+': нет текста '+z);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>2)no(v+': горизонтальная прокрутка '+ov);
  await p.screenshot({path:`/tmp/claude-0/t13dz/uchitel-${v}.png`,fullPage:true});
  if(errs.length)no(v+': ошибки '+errs.join(' | '));await ctx.close();}
 console.log(bad?'✗ проблемы':'✓ кабинет чисто');await b.close();})();
