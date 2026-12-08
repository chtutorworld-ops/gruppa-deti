// проверяющий кабинета учителя ДЗ 14: без автозагрузки, «↻ Обновить», клик по имени, отчёт, альбомы с фото, «Показать на уроке», запись рассказа, полный текст звука
const {chromium}=require('playwright');const fs=require('fs');
const BASE=process.argv[2]||'http://localhost:8765/dz-14/uchitel/';
const JPG=fs.readFileSync(__dirname+'/foto.jpg');
const alb={score:1,of:1,fam:['baba','mama','meimei'],names:{baba:{ru:'Сергей',hz:'谢尔盖',py:['xiè','ěr','gài']},mama:{ru:'Анна',hz:'安娜',py:['ān','nà']},meimei:{ru:'Алиса',hz:'阿莉萨',py:['ā','lì','sà']}},me:{ru:'Семён',hz:'谢苗',py:['xiè','miáo']},color:'sap',frame:'gold',st:['heart','star'],photos:['mama']};
const full={t1:{score:7,of:8,miss:['bīng'],ans:[['bīng','n · ng · ing',false],['mén','n · en',true]]},t2:{score:9,of:11,miss:['妈妈 māma'],ans:[['妈妈','māma',2],['你好','nǐhǎo',1]]},
 t3:{score:18,of:20,errs:2,missed:1,rounds:[{tone:4,errs:1,missed:0,wrong:['妈']}],miss:['妈']},t4:{score:5,of:5,errs:2,log:[['谁',0,true],['哥','показ',false]]},t5:{score:7,of:7,misses:1,found:['谁']},
 t6:{score:6,of:7,errs:1,conf:[['谁','gē']]},t7:{score:8,of:9,ans:[['фото 哥哥','弟弟',false]]},t8:{score:5,of:6,ans:[['Кто он?','他是谁吗',false]]},t9:alb,t10:{score:1,of:1,sec:40,text:'你好！我叫谢苗。'},t11:{score:12,of:12,moves:20}};
const subs=[{sid:'s1',name:'Семён',parts:full},{sid:'s2',name:'Афина',parts:{t1:{score:8,of:8,ans:[]},t9:Object.assign({},alb,{photos:[],color:'rose',frame:'round'})}},{sid:'t',name:'учитель',parts:{}}];
(async()=>{const b=await chromium.launch();let bad=0;const no=m=>{bad++;console.log('  ✗',m);};
 for(const [v,w,h] of [['desk',1280,800],['phone',390,844]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}});let lists=0,photos=0;
  await ctx.route(/fonts\.googleapis/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await ctx.route(/workers\.dev\/api\/dz\/list/,r=>{lists++;if(!/hw=dz14/.test(r.request().url()))no('запрос не dz14');r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({subs,aud:{s1:{ph_mama:{type:'image/jpeg'},mono:{type:'audio/webm'}}}})});});
  await ctx.route(/workers\.dev\/api\/dz\/play/,r=>{const u=r.request().url();if(/item=ph_mama/.test(u)&&/sid=s1/.test(u)&&/hw=dz14/.test(u)){photos++;return r.fulfill({status:200,contentType:'image/jpeg',body:JPG});}if(/item=mono/.test(u))return r.fulfill({status:200,contentType:'audio/wav',body:fs.readFileSync(__dirname+'/tone.wav')});no('лишний запрос '+u);r.fulfill({status:404,body:''});});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.goto(BASE);await p.waitForTimeout(800);if(lists)no(v+': данные загрузились без кнопки');
  await p.click('#ref');await p.waitForTimeout(1200);if(lists!==1)no(v+': после «Обновить» запросов '+lists);
  const rows=await p.$$eval('#tb tr',t=>t.length);if(rows!==3)no(v+': строк таблицы '+rows);
  const th=await p.$$eval('#tb th',t=>t.length);if(th!==15)no(v+': столбцов '+th);
  const albs=await p.$$eval('#albs .alb2',e=>e.length);if(albs!==2)no(v+': альбомов '+albs);
  const img=await p.$eval('#albs .alb2 img',e=>e.naturalWidth).catch(()=>0);if(!img)no(v+': фото в альбоме не показалось');
  const at=await p.textContent('#albs');for(const z of ['我叫谢苗','她叫安娜','他是我爸爸','Мама: Анна'])if(!at.includes(z))no(v+': в альбоме нет '+z);
  await p.click('#albs [data-sh="s1"]');await p.waitForTimeout(500);if(!await p.$('#show.on .bk'))no(v+': «Показать на уроке» не открыл книжечку');await p.screenshot({path:`/mnt/project-files/dz14-alb-proba/uchitel-${v}-kniga-oblozhka.png`});for(let i=0;i<2;i++){await p.click('#show .bkb[data-d="1"]');await p.waitForTimeout(950);}await p.screenshot({path:`/mnt/project-files/dz14-alb-proba/uchitel-${v}-kniga-stranicy.png`});
  await p.screenshot({path:`/tmp/claude-0/t14dz/uchitel-show-${v}.png`});
  const nx=await p.$('#show [data-sh="s2"]');if(!nx)no(v+': нет перехода к следующему альбому');else{await nx.click();await p.waitForTimeout(300);if(!/Сергей/.test(await p.textContent('#shb')))no(v+': следующий альбом пустой');}
  await p.click('#shx');await p.waitForTimeout(300);if(await p.$('#show.on'))no(v+': показ не закрылся');
  await p.click('td.nm[data-open="s1"]');await p.waitForTimeout(800);if(!await p.$eval('.dc[data-sid="s1"]',d=>d.classList.contains('op')))no(v+': клик по имени не открыл карточку');
  await p.click('.dc[data-sid="s2"]>button');await p.waitForTimeout(300);
  const rep=await p.$eval('.dc[data-sid="s2"] .rep',e=>e.textContent);if(!/Нужно доделать: № 2/.test(rep))no(v+': отчёт без «Нужно доделать»');
  const rep1=await p.$eval('.dc[data-sid="s1"] .rep',e=>e.textContent);if(!/Все задания сделаны/.test(rep1)||!/По желанию сделал\(а\): № 11/.test(rep1))no(v+': отчёт Семёна: '+rep1.slice(0,200));
  await p.$eval('.dc[data-sid="s1"] details',d=>d.open=true);const dt=await p.textContent('.dc[data-sid="s1"] details');
  for(const z of ['звучал слог','со 2-й попытки','4 тон: ошибок 1','попросил(а) показать','谁 ↔ gē','фото 哥哥','他是谁吗','你好！我叫谢苗'])if(!dt.includes(z))no(v+': в подробностях нет «'+z+'»');
  if(!await p.$('.dc[data-sid="s1"] audio'))no(v+': нет плеера записи');
  const txt=await p.textContent('#zvuk');for(const z of ['bīn','zhèng','dōng','他是我哥哥','她是我妹妹','谁 哥哥 姐姐'])if(!txt.includes(z))no(v+': нет текста '+z);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>2)no(v+': горизонтальная прокрутка '+ov);
  await p.screenshot({path:`/tmp/claude-0/t14dz/uchitel-${v}.png`,fullPage:true});
  if(errs.length)no(v+': ошибки '+errs.join(' | '));await ctx.close();}
 console.log(bad?'✗ проблемы':'✓ кабинет чисто');await b.close();process.exit(bad?1:0);})();
