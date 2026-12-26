// Кабинет учителя урока 19: данные по кнопке «Обновить», клик по имени открывает карточку, отчёт родителям, полный текст «что говорить».
// Данные — настоящие сохранения прогона u19.js (DUMP=/tmp/k/saves19.json).
const {chromium}=require('playwright');const fs=require('fs');
const BASE=process.argv[2]||'http://localhost:8765/urok-19/uchitel/';
const S=JSON.parse(fs.readFileSync(process.env.SAVES||'/tmp/k/saves19.json','utf8'));
const parts={};for(const s of S)parts[s.part]=s.data;
const DATA={subs:[{sid:'a',name:'Семён',parts},{sid:'b',name:'Афина',parts:{t1:parts.t1}},{sid:'c',name:'учитель',parts:{t4:parts.t4}}]};
(async()=>{const b=await chromium.launch();let bad=[];
 for(const [w,h] of [[1440,900],[390,844]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
  let calls=0,hw='';await p.route(/workers\.dev\/api/,r=>{calls++;hw=r.request().url();r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(DATA)});});
  await p.goto(BASE);await p.waitForTimeout(800);if(calls)bad.push('загрузка без кнопки');
  await p.click('#ref');await p.waitForTimeout(500);if(!/hw=u19/.test(hw))bad.push('читает не u19: '+hw);
  const rows=await p.$$eval('#tb tr',e=>e.length);if(rows!==3)bad.push('строк таблицы '+rows);
  const cols=await p.$$eval('#tb tr:first-child th',e=>e.length);if(cols!==9)bad.push('столбцов '+cols+' (имя, %, 7 заданий)');
  await p.click('td.nm[data-open="a"]');await p.waitForTimeout(600);if(!await p.$('.dc.op[data-sid="a"]'))bad.push('клик по имени не открыл карточку');
  const rep=await p.$eval('.dc.op .rep',e=>e.textContent).catch(()=>'');if(!/Выполнено: 100%/.test(rep)||!/Урок 19/.test(rep))bad.push('отчёт: '+rep.slice(0,160));
  await p.click('.dc[data-sid="b"]>button');const rb=await p.$eval('.dc[data-sid="b"] .rep',e=>e.textContent);if(!/№ 2, № 3, № 4/.test(rb))bad.push('нет «нужно доделать № 2…»: '+rb.slice(0,200));
  await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));
  const t=await p.textContent('body');
  for(const k of ['что говорить','jī','qiáo','xiǎo','hǎo chī','kě lè','bào gào','jiě jie','你有哥哥吗？','我也有妹妹。','你呢？','也','呢','Бей крота','Собери комплекты','Досье','Пропись'])
   if(!t.includes(k))bad.push('нет на странице: '+k);
  const hx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(hx>2&&w>500)bad.push('горизонтальная прокрутка');
  await p.screenshot({path:`/tmp/claude-0/u19uch-${w}.png`,fullPage:true});bad.push(...er);}
 console.log(bad.length?bad.join('\n'):'✓ кабинет чисто');await b.close();process.exit(bad.length?1:0);})();
