// проверяющий кабинета учителя ДЗ 15: без автозагрузки, «↻ Обновить», клик по имени, отчёт, подробности по каждому заданию, полный текст звука
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/dz-16/uchitel/';
const full={t1:{score:30,of:34,miss:['姐姐']},
 t2:{score:10,of:12,miss:['jié','wǎ'],ans:[['jié','die2',false],['jié','jie2',false],['wǎ','wa3',true]]},
 t3:{score:6,of:7,miss:['几 «столик»'],ans:[]},t4:{score:6,of:6,misses:2,found:[]},
 t5:{score:1,of:1,errs:0,mem:0,c:'有'},t6:{score:0,of:1,errs:2,mem:'показ',c:'没'},t7:{score:0,of:1,errs:3,mem:2,c:'和'},
 t8:{score:7,of:8,miss:['我没有弟弟。'],ans:[['У меня нет младшего брата.','我不有弟弟',false],['У меня нет младшего брата.','我没有弟弟',true]]},
 t9:{score:5,of:6,errs:1,conf:[['没','hé']],miss:['没']},t10:{score:2,of:2,hints:1,mixes:0,errs:3,secs:184}};
const subs=[{sid:'s1',name:'Семён',parts:full},{sid:'s2',name:'Афина',parts:{t1:{score:16,of:16}}},{sid:'t',name:'учитель',parts:{}}];
(async()=>{require('fs').mkdirSync('/tmp/claude-0/d16u',{recursive:true});const b=await chromium.launch();let bad=0;const no=m=>{bad++;console.log('  ✗',m);};
 for(const [v,w,h] of [['desk',1280,800],['phone',390,844]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}});let lists=0;
  await ctx.route(/fonts\.googleapis/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await ctx.route(/workers\.dev\/api\/dz\/list/,r=>{lists++;if(!/hw=dz16/.test(r.request().url()))no('запрос не dz16');r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({subs,aud:{}})});});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.goto(BASE);await p.waitForTimeout(800);if(lists)no(v+': данные загрузились без кнопки');
  await p.click('#ref');await p.waitForTimeout(1200);if(lists!==1)no(v+': после «Обновить» запросов '+lists);
  const rows=await p.$$eval('#tb tr',t=>t.length);if(rows!==3)no(v+': строк таблицы '+rows);
  const th=await p.$$eval('#tb th',t=>t.length);if(th!==12)no(v+': столбцов '+th);
  await p.click('td.nm[data-open="s1"]');await p.waitForTimeout(800);if(!await p.$eval('.dc[data-sid="s1"]',d=>d.classList.contains('op')))no(v+': клик по имени не открыл карточку');
  await p.click('.dc[data-sid="s2"]>button');await p.waitForTimeout(300);
  const rep=await p.$eval('.dc[data-sid="s2"] .rep',e=>e.textContent);if(!/Нужно доделать: № 2/.test(rep))no(v+': отчёт без «Нужно доделать»');
  const rep1=await p.$eval('.dc[data-sid="s1"] .rep',e=>e.textContent);if(!/Все задания сделаны/.test(rep1))no(v+': отчёт Семёна: '+rep1.slice(0,300));
  await p.$eval('.dc[data-sid="s1"] details',d=>d.open=true);const dt=await p.textContent('.dc[data-sid="s1"] details');
  for(const z of ['звучал','die2','几 «столик»','промахов 2','подсмотрел','我不有弟弟','ошибок 1','3:04'])if(!dt.includes(z))no(v+': в подробностях нет «'+z+'»');
  const txt=await p.textContent('#zvuk');for(const z of ['jī · yāo','我有哥哥。','几 + 又','小美有哥哥和姐姐。','你有姐姐吗？','氵 вода'])if(!txt.includes(z))no(v+': нет текста '+z);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>2)no(v+': горизонтальная прокрутка '+ov);
  await p.screenshot({path:`/tmp/claude-0/d16u/uchitel-${v}.png`,fullPage:true});
  if(errs.length)no(v+': ошибки '+errs.join(' | '));await ctx.close();}
 console.log(bad?'✗ проблемы':'✓ кабинет чисто');await b.close();process.exit(bad?1:0);})();
