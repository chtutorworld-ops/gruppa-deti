// Кабинет учителя урока 14: данные по кнопке «Обновить», клик по имени открывает карточку, отчёт родителям, полный текст «что говорить»
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/urok-14/uchitel/';
const DATA={subs:[{sid:'a',name:'Семён',parts:{t2:{score:9,of:9,errs:2,conf:[['名','zì · иероглиф']]},t4:{score:5,of:7,mic:true,miss:['你妈妈叫什么名字？'],ans:[['我叫 …','我叫安娜',true,''],['你妈妈叫什么名字？','你妈妈叫什么',false,'не поняла слово 名字'],['他是谁？','他是水',true,'В слове 谁 слог shéi прозвучал как 3-й тон']]},t1:{score:11,of:12,errs:2,miss:['么']},t3:{score:45,of:47,miss:['hǎo','shì']},t5:{score:4,of:5,errs:5,log:[['谁',0,true],['哥','показ',false],['姐',0,true],['弟',2,false],['妹',0,true]]},t6:{score:10,of:12,miss:['弟弟'],ans:[['фото 弟弟','哥哥',false],['фото 姐姐','姐姐',true]]},t7:{score:7,of:8,miss:['他是谁？'],ans:[['Кто он?','他是谁吗',false],['Кто она?','她是谁',true]]},t8:{score:12,of:12,moves:19,errs:7,sec:95}}},
 {sid:'b',name:'Афина',parts:{t4:{score:7,of:7,mic:false,ans:[]},t3p:{score:20,of:47}}},{sid:'c',name:'учитель',parts:{t4:{score:1,of:1}}}]};
(async()=>{const b=await chromium.launch();let bad=[];
 for(const [w,h] of [[1440,900],[390,844]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
  let calls=0,hw='';await p.route(/workers\.dev\/api/,r=>{calls++;hw=r.request().url();r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(DATA)});});
  await p.route(/fonts\.g/,r=>r.fulfill({status:200,body:''}));
  await p.goto(BASE);await p.waitForTimeout(800);if(calls)bad.push('загрузка без кнопки');
  await p.click('#ref');await p.waitForTimeout(500);if(!/hw=u14/.test(hw))bad.push('читает не u14: '+hw);
  const rows=await p.$$eval('#tb tr',e=>e.length);if(rows!==3)bad.push('строк таблицы '+rows+' (нужно 2 ребёнка + шапка)');
  await p.click('td.nm[data-open="a"]');await p.waitForTimeout(600);if(!await p.$('.dc.op[data-sid="a"]'))bad.push('клик по имени не открыл карточку');
  const rep=await p.$eval('.dc.op .rep',e=>e.textContent);if(!/Выполнено: 100%/.test(rep)||!/Урок 14/.test(rep))bad.push('отчёт: '+rep.slice(0,80));
  await p.click('.dc[data-sid="b"]>button');const rb=await p.$eval('.dc[data-sid="b"] .rep',e=>e.textContent);if(!/№ 2, № 3, № 5, № 6, № 7, № 8/.test(rb))bad.push('нет «нужно доделать № 2»');
  await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));
  const t=await p.textContent('body');
  for(const k of ['что говорить','zhēng','shén','dēng–dōng','他是谁','他是我哥哥','Lǐ Dàmíng','Wáng Lì','Tiántian','просил(а) показать','他是谁吗','她是我妹妹','你妹妹叫什么名字','Разговор с 小美','Собери комплект карточек','zì · иероглиф','你爸爸叫什么名字','他是水','3-й тон','путал(а)','тоны верно 45/47','без проверки','我爸爸叫李大明','идёт'])if(!t.includes(k))bad.push('нет текста: '+k);
  if(/Собери вопрос|Маджонг/.test(t))bad.push('остались задания урока 13');
  const hx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(hx>2&&w>500)bad.push('горизонтальная прокрутка');
  await p.screenshot({path:`/tmp/claude-0/t14/uchitel-${w}.png`,fullPage:true});bad.push(...er);}
 console.log(bad.length?bad.join('\n'):'✓ кабинет чисто');await b.close();process.exit(bad.length?1:0);})();
