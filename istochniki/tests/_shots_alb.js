const {chromium}=require('playwright');const OUT='/mnt/project-files/dz14-alb-proba';require('fs').mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();
 for(const [v,w,h,m] of [['phone',390,844,true],['pc',1280,860,false]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,deviceScaleFactor:2});
  await ctx.route(/workers\.dev|\/audio\//,r=>r.fulfill({status:200,body:'{}'}));
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/dz-14/?name=Афина');await sleep(800);
  const prep=async(step,extra)=>{await p.evaluate(([step,extra])=>{S.name='Афина';
    const N={baba:['Сергей',0],mama:['Анна',1],gege:['Максим',0],meimei:['Алиса',1],mao:['Мурка',0],gou:['Бобик',0]};const names={};for(const k in N)names[k]=nmName(N[k][0],!!N[k][1]);
    S.alb=Object.assign({fam:['baba','mama','gege','meimei'],pets:['mao','gou'],names,photo:{baba:'img/f-baba.webp',mama:'img/f-mama.webp',gege:'img/f-gege.webp',meimei:'img/f-meimei.webp'},color:'ame',frame:'pol',fc:'white',bg:'akv1',cov:'city',st:['star','flower','butterfly','lantern','bow','crown'],step},extra||{});
    keep();TASKS[9].run();scrollTo(0,0);},[step,extra]);await sleep(900);};
  await prep(1);await p.screenshot({path:`${OUT}/${v}-1-kto.png`,fullPage:m});
  await prep(4);await p.screenshot({path:`${OUT}/${v}-2-oblozhka-fon.png`,fullPage:true});
  await prep(5,{frame:'arch',fc:'gold'});await p.screenshot({path:`${OUT}/${v}-3-ramki-stikery.png`,fullPage:true});
  for(const [nm,ex] of [['akv',{}],['kosmos',{bg:'kosm',cov:'wall',color:'green',frame:'gold',fc:'gold'}],['more',{bg:'more',cov:'kosm',color:'sky',frame:'round',fc:'orange'}],['bumaga',{bg:'bum',cov:'lant',color:'red',frame:'arch',fc:'red'}]]){
   await prep(6,ex);const bk=await p.$('.abk');await bk.scrollIntoViewIfNeeded();
   await bk.screenshot({path:`${OUT}/${v}-4-kniga-${nm}-oblozhka.png`});
   for(let i=1;i<=2;i++){await p.click('.bkb[data-d="1"]');await sleep(1000);await bk.screenshot({path:`${OUT}/${v}-4-kniga-${nm}-${i}.png`});}
   if(nm==='akv'){await p.click('.bkb[data-d="1"]');await sleep(1000);await bk.screenshot({path:`${OUT}/${v}-4-kniga-${nm}-3-pitomcy.png`});
    // середина перелистывания
    await p.click('.bkb[data-d="-1"]');await sleep(380);await bk.screenshot({path:`${OUT}/${v}-4-kniga-${nm}-listaet.png`});await sleep(800);}
  }
  await prep(6,{});await p.screenshot({path:`${OUT}/${v}-5-shag6.png`});
  console.log(v,'errors:',errs);await ctx.close();}
 await b.close();})();
