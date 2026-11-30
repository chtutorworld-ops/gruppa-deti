// проверяющий кабинета учителя ДЗ 12: без автозагрузки, «↻ Обновить», клик по имени открывает карточку, записи, отчёт
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/dz-12/uchitel/';
const subs=[{sid:'s1',name:'Семён',parts:{t1:{score:1,of:1,kc:'100%'},t2:{score:6,of:8,miss:['妹','驴']},t3:{score:8,of:10,miss:['吃'],ans:[['吃',false,0,false],['早',true,2,true]]},t4:{score:12,of:12},
 t5:{score:13,of:16,miss:['bīng'],ans:[['bīng',false],['mén',true]]},t6:{score:8,of:10,miss:['cā'],ans:[['cā','zā · cā',false]]},t7:{score:2,of:2,hints:1,mixes:0,errs:3,secs:300}}},
 {sid:'s2',name:'Афина',parts:{t1:{score:1,of:1,kc:'другое устройство'},t3p:{i:2,ok:1,ans:[['休',true,0,false]]}}},{sid:'t',name:'учитель',parts:{}}];
(async()=>{const b=await chromium.launch();let bad=0;const no=m=>{bad++;console.log('  ✗',m);};
 for(const [v,w,h] of [['desk',1280,800],['phone',390,844]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}});let lists=0;
  await ctx.route(/workers\.dev\/api\/dz\/list/,r=>{lists++;r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({subs,aud:{s1:{l1:1,l2:1,l3:1,l4:1,l5:1,l6:1,l7:1}}})});});
  await ctx.route(/workers\.dev\/api\/dz\/play/,r=>r.fulfill({status:200,body:''}));
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE);await p.waitForTimeout(800);
  if(lists)no(v+': данные загрузились без кнопки');
  await p.click('#ref');await p.waitForTimeout(600);
  if(lists!==1)no(v+': после «Обновить» запросов '+lists);
  const rows=await p.$$eval('#tb tr',t=>t.length);if(rows!==3)no(v+': строк таблицы '+rows+' (учитель должен скрываться)');
  await p.click('td.nm[data-open="s1"]');await p.waitForTimeout(800);
  if(!await p.$eval('.dc[data-sid="s1"]',d=>d.classList.contains('op')))no(v+': клик по имени не открыл карточку');
  await p.click('.dc[data-sid="s2"]>button');await p.waitForTimeout(300);
  if(!await p.$eval('.dc[data-sid="s2"]',d=>d.classList.contains('op')))no(v+': кнопка имени не открыла карточку');
  const rep=await p.$eval('.dc[data-sid="s2"] .rep',e=>e.textContent);if(!/Нужно доделать: № 2/.test(rep))no(v+': отчёт без «Нужно доделать»');
  await p.$eval('.dc[data-sid="s1"] details',d=>d.open=true);
  const dt=await p.textContent('.dc[data-sid="s1"] details');for(const z of ['звучал слог','брал(а) подсказку','100%','неверных пар 3'])if(!dt.includes(z))no(v+': в подробностях нет '+z);
  const txt=await p.textContent('#zvuk');for(const z of ['bīn – bīng','kàn – kàng','pèn – pèng','zhèng'])if(!txt.includes(z))no(v+': нет текста '+z);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>2)no(v+': горизонтальная прокрутка '+ov);
  await p.screenshot({path:`/tmp/claude-0/shots/u12-${v}.png`,fullPage:true});
  if(errs.length)no(v+': ошибки '+errs.join(' | '));await ctx.close();}
 console.log(bad?'✗ проблемы':'✓ кабинет чисто');await b.close();})();
