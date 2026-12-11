// проверяющий кабинета учителя ДЗ 15: без автозагрузки, «↻ Обновить», клик по имени, отчёт, подробности по каждому заданию, полный текст звука
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/dz-15/uchitel/';
const full={t1:{score:14,of:16,miss:['jī'],ans:[['dj','jī','d',false],['jt','jiāo','jiāo',true]]},
 t2:{score:18,of:20,errs:2,missed:1,rounds:[{tone:4,errs:1,missed:0,wrong:['妈']}],miss:['妈']},
 t3:{score:18,of:20,late:1,miss:['姐','好'],ans:[['姐',3,'не успел',0],['好',3,1,0],['妈',1,1,1]]},
 t4:{score:12,of:14,miss:['哥哥 gēge'],ans:[['哥哥','gēge',2],['你好','nǐhǎo',1]]},
 t5:{score:7,of:9,miss:['他是谁？'],ans:[['他是谁？','他是水',true,'слог shéi прозвучал как 3-й тон'],['你好！你叫什么名字？','你好你叫什么',false,'не поняла слово 名字']],mic:true,hints:2},
 t6:{score:4,of:6,hints:3,errs:4,miss:['她'],log:[[0,'她',3,2,'написал'],[0,'是',0,0,'написал'],[1,'他',0,0,'написал']]},
 t7:{score:30,of:34,miss:['姐姐']},t8:{score:12,of:12,moves:20}};
const subs=[{sid:'s1',name:'Семён',parts:full},{sid:'s2',name:'Афина',parts:{t1:{score:16,of:16,ans:[]}}},{sid:'t',name:'учитель',parts:{}}];
(async()=>{const b=await chromium.launch();let bad=0;const no=m=>{bad++;console.log('  ✗',m);};
 for(const [v,w,h] of [['desk',1280,800],['phone',390,844]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}});let lists=0;
  await ctx.route(/fonts\.googleapis/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await ctx.route(/workers\.dev\/api\/dz\/list/,r=>{lists++;if(!/hw=dz15/.test(r.request().url()))no('запрос не dz15');r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({subs,aud:{}})});});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.goto(BASE);await p.waitForTimeout(800);if(lists)no(v+': данные загрузились без кнопки');
  await p.click('#ref');await p.waitForTimeout(1200);if(lists!==1)no(v+': после «Обновить» запросов '+lists);
  const rows=await p.$$eval('#tb tr',t=>t.length);if(rows!==3)no(v+': строк таблицы '+rows);
  const th=await p.$$eval('#tb th',t=>t.length);if(th!==11)no(v+': столбцов '+th);
  await p.click('td.nm[data-open="s1"]');await p.waitForTimeout(800);if(!await p.$eval('.dc[data-sid="s1"]',d=>d.classList.contains('op')))no(v+': клик по имени не открыл карточку');
  await p.click('.dc[data-sid="s2"]>button');await p.waitForTimeout(300);
  const rep=await p.$eval('.dc[data-sid="s2"] .rep',e=>e.textContent);if(!/Нужно доделать: № 2/.test(rep))no(v+': отчёт без «Нужно доделать»');
  const rep1=await p.$eval('.dc[data-sid="s1"] .rep',e=>e.textContent);if(!/Все задания сделаны/.test(rep1)||!/По желанию сделал\(а\): № 7, № 8/.test(rep1))no(v+': отчёт Семёна: '+rep1.slice(0,300));
  await p.$eval('.dc[data-sid="s1"] details',d=>d.open=true);const dt=await p.textContent('.dc[data-sid="s1"] details');
  for(const z of ['d или j: звучал','не успел(а)','4 тон: ошибок 1','со 2-й попытки','小美 услышала','не поняла слово 名字','ошибок в чертах 3','подсказок 2','她是谁？'])if(!dt.includes(z))no(v+': в подробностях нет «'+z+'»');
  const txt=await p.textContent('#zvuk');for(const z of ['Дмитрий','jiāo jiáo jiǎo jiào','哥 → 哥哥','Dàlóng','他是我哥哥','她是谁？','他是你弟弟吗？','太好了！再见！'])if(!txt.includes(z))no(v+': нет текста '+z);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>2)no(v+': горизонтальная прокрутка '+ov);
  await p.screenshot({path:`/tmp/claude-0/t15dz/uchitel-${v}.png`,fullPage:true});
  if(errs.length)no(v+': ошибки '+errs.join(' | '));await ctx.close();}
 console.log(bad?'✗ проблемы':'✓ кабинет чисто');await b.close();process.exit(bad?1:0);})();
