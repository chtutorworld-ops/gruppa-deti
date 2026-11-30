/* ===================== УРОК 12 · in / ing · an / ang · en / eng · 你叫什么名字 ===================== */
/* Порядок Дарьи (30.11): повторение (диктант-самостоятельная, ключи: кабинет № 1 + самостоятельная, № 2 поймай, № 3 лесенка, № 4 тоны)
   → in / ing, an / ang, en / eng (правило, разница, хором, по очереди, самостоятельная 1 / 2, кабинет № 5 диктант)
   → аэропорт → 你叫什么名字 по косточкам → 什么 名 字 → пропись → «кто + 叫什么名字» → ошибка → самостоятельная.
   Звука в презентации нет: слоги и фразы учитель говорит сама (Дарья 30.11). Что говорить — в кабинете учителя. */
B.length=0;B.push('Начало','1. Повторение','2. in · ing · an · ang · en · eng','3. Как тебя зовут?','Конец');
const OUR12=['你','我','好','叫','妈','爸','他','她','们','吗','是','不'];
const NEW12=[['什么','shénme','что? какой?'],['名字','míngzi','имя']];
const tp=s=>tpy8(s);
const tpe=s=>tpy8(s).replace(/<span /g,'<em ').replace(/<\/span>/g,'</em>');
// иероглиф из черт Hanzi Writer: черты ключа — фиолетовым, остальные — светлые
const hzK=(c,st,size,rest='#C3C8DA',col='#8E5BE8')=>{const D=(window.HZDATA||{})[c];if(!D)return `<span class="z" style="font-size:${size*.9}px;line-height:1">${c}</span>`;
  return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${st.includes(i)?col:rest}"/>`).join('')}</g></svg>`;};

/* ===== 0. начало ===== */
add(0,'Обложка',`<div class="c11cov">
  <div class="c11cl"><div class="k2">Урок 12</div><div class="c11ct">Как тебя зовут?</div>
   <div class="c11cs">in · ing · an · ang · en · eng<br>и новая фраза</div></div>
  <div class="c12cg">${OUR12.map(z=>`<div class="nk"><span class="z">${z}</span></div>`).join('')}${['什','么','名','字'].map(z=>`<div class="nk c11cn"><span class="z">${z}</span></div>`).join('')}</div></div>`);
const T12=[['1','Повторяем ключи'],['2','Поймай иероглиф'],['3','Лесенка: 是 不 吗'],['4','Расставь тоны'],['5','Пропись: 什 么 名 字'],['6','Мемори (запасная игра)']];
add(0,'Задания урока по QR-коду',`
  <div class="c12qr"><div class="c12qrl"><div class="k2">Пока все подключаются</div>
   <div class="c12qrh">Задания урока — на втором устройстве</div>
   <div class="c12qrt">${T12.map(([n,t])=>`<div class="nk"><b>${n}</b><span>${t}</span></div>`).join('')}</div></div>
   <div class="nk c12qrb"><div class="qrbox" data-qr="${ZURL}"></div><div class="pyn" style="font-size:18px;color:#5B6BD8">Задания урока 12</div></div></div>`);

/* ===== 1. повторение ===== */
// диктант-самостоятельная: учитель говорит слог вслух, дети показывают 1, 2 или 3
const SD=[[['bān','pān','fān'],0],[['zhī','chī','shī'],1],[['gǒu','kǒu','hǒu'],2],[['mèi','méi','měi'],1],[['nǎo','lǎo','hǎo'],1],
 [['cài','sài','zài'],0],[['fēn','fén','fèn'],2],[['cì','sì','zì'],1],[['tāo','dāo','gāo'],1],[['kěn','hěn','gěn'],0]];
const sdBox=(t,k)=>{const [o,a]=t;return `<div class="nk c10t"><div class="c10tn">${k}</div><div class="c12ear">🗣 Слушай учителя</div><div class="c10to">${o.map((s,i)=>`<div class="c10o${i===a?' ok':''}"><span>${i+1}</span><b class="c12py">${tpe(s)}</b>${i===a?'<i class="rv">верно</i>':''}</div>`).join('')}</div></div>`;};
add(1,'Диктант-самостоятельная: как работаем',`${hd('','','Диктант-самостоятельная','left')}
  <div class="c12how">
   <div class="nk"><b>1</b><p>Учитель говорит слог</p></div>
   <div class="nk"><b>2</b><p>Покажи в камеру <span class="c12f">1</span> <span class="c12f">2</span> или <span class="c12f">3</span></p></div>
   <div class="nk"><b>3</b><p>По клику откроется, какой верный</p></div></div>
  <div class="c12note nk">Слушай <b>начало</b> слога (z c s или zh ch sh? предыхательный или нет?) и <b>тон</b></div>`);
for(let i=0;i<SD.length;i+=2)add(1,`Диктант-самостоятельная ${i/2+1}`,`${hd('','','Диктант-самостоятельная: покажи 1, 2 или 3','left')}<div class="c10tw c12sd">${sdBox(SD[i],i+1)}${sdBox(SD[i+1],i+2)}</div>`);

const cab=(nums,title,sub)=>`${hd('','',title,'left')}
  <div class="c12cab">${nums.map(([n,t,d])=>`<div class="nk c12ci"><div class="c11tn"><span>Задание</span><b>№ ${n}</b></div><b>${t}</b><small>${d}</small></div>`).join('')}
   <div class="nk c12cq"><div class="qrbox" data-qr="${ZURL}#${nums[0][0]}" data-size="150" style="width:166px;height:166px;padding:8px"></div><small>${sub||'Открой кабинет на телефоне'}</small></div></div>`;
add(1,'Задание № 1 — повторяем ключи',cab([[1,'Повторяем ключи','10 ключей из наших иероглифов: как называется и в каком иероглифе живёт']],'Работаем в кабинете: задание № 1'));

// ключи — ТОЛЬКО из наших 12 иероглифов: [ключ, название, [[иероглиф, черты ключа]], варианты названий]
const KEYS=[['女','женщина',[['妈',[0,1,2]],['好',[0,1,2]],['她',[0,1,2]]],['рот','женщина','отец']],
 ['口','рот',[['叫',[0,1,2]],['吗',[0,1,2]]],['солнце','крышка','рот']],
 ['亻','человек',[['你',[0,1]],['他',[0,1]],['们',[0,1]]],['человек','ребёнок','удав']],
 ['父','отец',[['爸',[0,1,2,3]]],['лошадь','отец','человек']],
 ['日','солнце',[['是',[0,1,2,3]]],['солнце','рот','маленький']],
 ['子','ребёнок',[['好',[3,4,5]]],['женщина','крышка','ребёнок']],
 ['小','маленький',[['你',[4,5,6]]],['маленький','отец','лошадь']],
 ['⺈','крышка',[['你',[2,3]]],['удав','крышка','солнце']],
 ['巴','удав',[['爸',[4,5,6,7]]],['человек','лошадь','удав']],
 ['马','лошадь',[['妈',[3,4,5]],['吗',[3,4,5]]],['лошадь','ребёнок','рот']]];
add(1,'Ключи-самостоятельная: как работаем',`${hd('','','Ключи-самостоятельная','left')}
  <div class="c12how">
   <div class="nk"><b>1</b><p>Видишь ключ — напиши его <b>название</b> на листочке или скажи про себя</p></div>
   <div class="nk"><b>2</b><p>Не вспомнил? Появятся варианты: покажи <span class="c12f">1</span> <span class="c12f">2</span> <span class="c12f">3</span></p></div>
   <div class="nk"><b>3</b><p>В каком из наших <b>12 иероглифов</b> живёт этот ключ?</p></div></div>
  <div class="c12our nk">${OUR12.map(z=>`<span class="z">${z}</span>`).join('')}</div>`);
KEYS.forEach(([k,name,hosts,opts],i)=>add(1,`Ключи-самостоятельная ${i+1}: ${k}`,`${hd('','',`Ключ № ${i+1}: как называется?`,'left')}
  <div class="c12k">
   <div class="nk c12kk"><span class="z">${k}</span><small>Напиши название на листочке<br>или скажи про себя</small></div>
   <div class="c12kr">
    <div class="c10to rv">${opts.map((s,j)=>`<div class="c10o${s===name?' ok':''}"><span>${j+1}</span><b class="c12ko">${s}</b>${s===name?'<i class="rv">верно</i>':''}</div>`).join('')}</div>
    <div class="nk c12kh rv"><div class="c12kq">В каком из наших 12 иероглифов он живёт?</div>
     <div class="c12kz">${hosts.map(([c,st])=>`<div>${hzK(c,st,hosts.length>2?132:156)}</div>`).join('')}</div></div>
   </div></div>`));
add(1,'Задания № 2 и 3 в кабинете',cab([[2,'Поймай иероглиф','Карточки едут по кругу: лови нужную'],[3,'Лесенка: 是 不 吗','8 ступенек: от пиньиня до письма по памяти']],'Работаем в кабинете: задания № 2 и 3'));
add(1,'Задание № 4 — расставь тоны',cab([[4,'Расставь тоны','Диалог пиньинем без тонов: поставь тоны сам. В конце увидишь ошибки и правильные слова']],'Работаем в кабинете: задание № 4'));

/* ===== 2. in ing · an ang · en eng ===== */
const NAS=/(ing|ang|eng)$/,NONAS=/(in|an|en)$/;
const plain12=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
// слог: финаль цветом — синий = без носа (in an en), фиолетовый = носовая (ing ang eng)
const fs12=s=>{const p=plain12(s);const m=NAS.exec(p)||NONAS.exec(p);if(!m)return `<span class="syl u12s">${s}</span>`;const i=m.index;const ng=NAS.test(p);
 return `<span class="syl u12s">${s.slice(0,i)}<b class="${ng?'ng':'n0'}">${s.slice(i)}</b></span>`;};
const LEG=`<span class="c12leg"><b class="n0">in an en</b> без носа · <b class="ng">ing ang eng</b> носовая</span>`;
add(2,'in — не носовая',`${hd('','','in — НЕ носовая: как an и en','left')}
  <div class="u9n">
   <div class="u9ni nk"><img src="img/yazyk.jpg" alt="Рот и язык: спинка языка, нёбо"></div>
   <div class="u9nr">
    <div class="u9nh rv">Как сказать <b>in</b></div>
    <div class="u9ns rv"><span>1</span><p>Как в <b>an</b> и <b>en</b>: язык <b>подушечкой</b> мягко прижми к нёбу</p></div>
    <div class="u9ns rv"><span>2</span><p>На <b>i</b> лицо уходит в <b>улыбку</b></p></div>
    <div class="u9nw rv">В конце <b>нет</b> «нг» — коротко и легко</div>
   </div></div>`);
add(2,'-ng — носовые финали',`${hd('','','ing · ang · eng — носовые финали','left')}
  <div class="u9n">
   <div class="u9ni nk"><img src="img/yazyk.jpg" alt="Рот и язык: спинка языка, нёбо"></div>
   <div class="u9nr">
    <div class="u9nh rv">Как сказать <b>-ng</b></div>
    <div class="u9ns rv"><span>1</span><p>Похоже на английское окончание <b>-ing</b></p></div>
    <div class="u9ns rv"><span>2</span><p><b>Отодвигаем язык назад</b>, будто оттягиваем весь язык</p></div>
    <div class="u9ns rv"><span>3</span><p>Как <b>голова черепашки прячется в панцирь</b></p></div>
    <div class="u9nw rv">Кончик языка никуда <b>не заворачиваем</b>!</div>
   </div></div>`);
const PAIRS={in:[['bīn','bīng'],['pīn','pīng'],['mín','míng'],['lín','líng'],['lǐn','lǐng'],['mǐn','mǐng'],['bìn','bìng'],['lìn','lìng']],
 an:[['bān','bāng'],['zhān','zhāng'],['mán','máng'],['tán','táng'],['gǎn','gǎng'],['lǎn','lǎng'],['pàn','pàng'],['kàn','kàng']],
 en:[['bēn','bēng'],['fēn','fēng'],['mén','méng'],['chén','chéng'],['běn','běng'],['shěn','shěng'],['pèn','pèng'],['zhèn','zhèng']]};
const CHAINS={in:[['pīn','pín','pǐn','pìn'],['līn','lín','lǐn','lìn'],['tīng','tíng','tǐng','tìng'],['bīng','míng','bǐng','bìng']],
 an:[['fān','fán','fǎn','fàn'],['tān','tán','tǎn','tàn'],['fāng','fáng','fǎng','fàng'],['tāng','táng','tǎng','tàng']],
 en:[['fēn','fén','fěn','fèn'],['shēn','shén','shěn','shèn'],['fēng','féng','fěng','fèng'],['pēng','péng','pěng','pèng']]};
const SOLO12={in:[['bīn','líng','pǐn','bìng'],['tīng','mín','lǐng','lìn'],['pīn','míng','mǐn','dìng'],['bīng','nín','tǐng','pìn'],['dīng','lín','bǐng','mìng']],
 an:[['fān','táng','gǎn','kàng'],['bāng','mán','lǎng','pàn'],['tān','fáng','zhǎn','shàng'],['zhāng','lán','fǎng','kàn'],['shān','páng','tǎn','bàng']],
 en:[['fēn','chéng','běn','pèng'],['fēng','mén','shěng','zhèn'],['bēn','péng','fěn','zhèng'],['shēng','shén','pěng','mèn'],['gēn','méng','shěn','bèng']]};
// открытая самостоятельная: учитель говорит слог, 1 = без носа, 2 = носовая
const SC12={in:['bīng','pín','mín','lìng','tīng','nín','lǐn','bìng'],an:['fāng','tán','màn','gǎng','kàng','bān','zhǎn','shāng'],en:['fēn','péng','shěng','mén','gēn','chéng','zhèng','běn']};
const PNAME={in:['in','ing'],an:['an','ang'],en:['en','eng']};
const pairsSlide=f=>{const [a,b]=PNAME[f];return `${hd('','',`${a} или ${b}? Слушай разницу`,'left')}${LEG}
  <div class="c12pr">${PAIRS[f].map(([x,y],i)=>`<div class="nk${i>1?' rv':''}">${fs12(x)}<i>—</i>${fs12(y)}<span class="u9tn">${i/2+1|0}</span></div>`).join('')}</div>
  <div class="c12note nk rv">Тон одинаковый, инициаль одинаковая — меняется только <b>конец</b>: ${a} или <b>${b}</b>?</div>`;};
const chorusSlide=f=>{const [a,b]=PNAME[f];return `${hd('','',`${a} · ${b} — хором за учителем`,'left')}${CHORAL}${LEG}
  <div class="c12ch">${CHAINS[f].map((g,i)=>`<div class="nk${i>1?' rv':''}">${g.map(fs12).join('<i class="ar">›</i>')}</div>`).join('')}</div>`;};
const soloSlide=f=>{const [a,b]=PNAME[f];return `${hd('','',`${a} · ${b} — каждый по очереди`,'left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c12solo">${SOLO12[f].map((g,i)=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i+1}">${i+1}</button><div class="c12sg">${g.map(fs12).join('')}</div></div>`).join('')}</div>`;};
const scSlide=f=>{const [a,b]=PNAME[f];return `${hd('','',`Самостоятельная: ${a} или ${b}? Покажи 1 или 2`,'left')}
  <div class="c12sc"><div class="nk c12sl"><span class="c12f">1</span><b class="n0">${a}</b><small>без носа</small></div><div class="nk c12sl"><span class="c12f">2</span><b class="ng">${b}</b><small>носовая</small></div></div>
  <div class="c12sa">${SC12[f].map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="rv">${fs12(s)}<em>${NAS.test(plain12(s))?2:1}</em></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь 1 или 2. По клику открывается ответ</div>`;};
['in','an','en'].forEach(f=>{const [a,b]=PNAME[f];
 add(2,`${a} / ${b}: слушай разницу`,pairsSlide(f));
 add(2,`${a} / ${b}: хором`,chorusSlide(f));
 add(2,`${a} / ${b}: по очереди`,soloSlide(f));
 add(2,`${a} / ${b}: самостоятельная`,scSlide(f));});
// самостоятельная вперемешку (Дарья 30.11: диктант на новом рано — угадываем носовой или нет, учитель говорит сама)
const SCMIX=['bīn','tāng','fěn','líng','màn','zhèng','pín','gāng','mén','shěng'];
add(2,'Самостоятельная: все три пары',`${hd('','','Самостоятельная: без носа или носовой? Покажи 1 или 2','left')}
  <div class="c12sc"><div class="nk c12sl"><span class="c12f">1</span><b class="n0">in · an · en</b><small>без носа</small></div><div class="nk c12sl"><span class="c12f">2</span><b class="ng">ing · ang · eng</b><small>носовой</small></div></div>
  <div class="c12sa c12mix">${SCMIX.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="rv">${fs12(s)}<em>${NAS.test(plain12(s))?2:1}</em></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь 1 или 2. По клику открывается ответ</div>`);

/* ===== 3. 你叫什么名字 ===== */
// аэропорт: Антон прилетел, Да Мин встречает с табличкой. Реплики — небольшие полупрозрачные облачка по клику
const DLG12=[['r','Да Мин','Āndōng，你好！','Āndōng, nǐ hǎo!','Антон, привет!'],['l','Антон','你好！<br>你叫什么名字？','nǐ hǎo! nǐ jiào shénme míngzi?','Привет! Как тебя зовут?'],
 ['r','Да Мин','我叫 Dàmíng！','wǒ jiào Dàmíng!','Меня зовут Да Мин!'],['l','Антон','我叫 Āndōng！','wǒ jiào Āndōng!','А меня — Антон!']];
add(3,'Аэропорт: встреча',`<div class="c12air"><img src="img/aeroport.webp" alt="Аэропорт: Да Мин встречает Антона с табличкой ANTON">
  <div class="c12bub">${DLG12.map(([s,who,z,p,r],i)=>`<div class="c12b ${s} b${i+1} rv"><small>${who}</small><div class="z">${z.replace('什么名字','<em>什么名字</em>')}</div><div class="pyn">${tp(p)}</div><span>${r}</span></div>`).join('')}</div></div>`,'c12full');
const WORDS=[['你','nǐ','ты'],['叫','jiào','звать'],['什么','shénme','что? какое?'],['名字','míngzi','имя']];
add(3,'你叫什么名字 по косточкам',`${hd('','','你叫什么名字？ — разбираем по косточкам','left')}
  <div class="c12w">${WORDS.map(([z,p,r],i)=>`<div class="nk c12wi${i>1?' new':''}${i?' rv':''}"><span class="z">${z}</span><div class="pyn">${tp(p)}</div><b>${r}</b>${i>1?'<i>новое</i>':''}</div>`).join('<span class="c12plus">+</span>')}</div>
  <div class="c12lit nk rv"><span>Дословно:</span> «Ты зовёшься <b>каким именем</b>?» <span class="c12eq">=</span> <b>Как тебя зовут?</b></div>
  <div class="c12tn nk rv"><b>me</b> и <b>zi</b> — нулевой тон: коротко и без значка</div>`);
// новые иероглифы: [иероглиф, пиньинь, перевод, части [[знак, черты, цвет, подпись]], история]
add(3,'什么 — что? какой?',`${hd('','','什么 shénme — «что? какой?»','left')}
  <div class="c12hz">
   <div class="nk c12hc">${hzK('什',[0,1],210,'#2B3270','#FF5C8A')}<div class="c12hp"><b class="z" style="color:#FF5C8A">亻</b><small>«человек» — знакомый ключ!</small><i>+</i><b class="z">十</b><small>«десять»</small></div></div>
   <div class="nk c12hc">${hzK('么',[],210,'#2B3270')}<div class="c12hp"><small style="max-width:none">么 — из знака «крошечный».<br>Читается <b>me</b>, нулевой тон</small></div></div>
   <div class="c12hs c12two nk rv"><div class="c12tt"><b>什么</b> работает на <b>два фронта</b></div>
    <div class="c12fr"><div><small>«что?»</small><span class="z">你叫什么？</span><em>дословно «Ты зовёшься <b>что</b>?»</em></div>
     <div class="rv"><small>«какой?»</small><span class="z">什么名字？</span><em><b>какое</b> имя?</em></div></div></div></div>`);
add(3,'名 — имя',`${hd('','','名 míng — имя','left')}
  <div class="c12hz one">
   <div class="nk c12hc">${hzK('名',[0,1,2],250,'#FF5C8A','#5B6BD8')}<div class="c12hp"><b class="z" style="color:#5B6BD8">夕</b><small>«вечер»</small><i>+</i><b class="z" style="color:#FF5C8A">口</b><small>«рот» — знакомый ключ!</small></div></div>
   <div class="c12story nk rv"><div class="c12st">История знака</div><p>Вечером <b>темно</b> — лица не видно. Кто идёт? Приходится <b>назвать себя ртом</b>.</p><p class="rv">Вечер + рот = <b>имя</b></p></div></div>`);
add(3,'字 — знак',`${hd('','','字 zì — знак, иероглиф','left')}
  <div class="c12hz one">
   <div class="nk c12hc">${hzK('字',[0,1,2],250,'#FF5C8A','#5B6BD8')}<div class="c12hp"><b class="z" style="color:#5B6BD8">宀</b><small>«крыша»</small><i>+</i><b class="z" style="color:#FF5C8A">子</b><small>«ребёнок» — знакомый ключ!</small></div></div>
   <div class="c12story nk rv"><div class="c12st">История знака</div><p>Под <b>крышей</b> дома родился <b>ребёнок</b> — ему дают имя и знак.</p><p class="rv">字 — «знак, иероглиф». <b>名字</b> míngzi — «имя»</p></div></div>`);
add(3,'Пропись: 什 么 名 字',`${hd('','','Пропись: 什 · 么 · 名 · 字 — пиши на листочке','left')}
  <div class="c12pw">${['什','么','名','字'].map(c=>`<div class="nk"><div class="hzw" data-hz="${c}" data-size="240"></div><button class="btn" data-replay="${c}">↻ Ещё раз</button></div>`).join('')}</div>
  <div class="c12note sm">Каждый знак — по 3 раза: смотри порядок черт и пиши</div>`);
add(3,'Задание № 5 — пропись',cab([[5,'Пропись: 什 么 名 字','Смотри, обведи 2 раза и напиши по памяти — каждый знак']],'Работаем в кабинете: задание № 5'));
// главное: кто + 叫什么名字
const WHO=[['你','nǐ','тебя','Как тебя зовут?'],['他','tā','его','Как его зовут?'],['她','tā','её','Как её зовут?'],['你妈妈','nǐ māma','твою маму','Как зовут твою маму?'],['你爸爸','nǐ bàba','твоего папу','Как зовут твоего папу?'],['你们','nǐmen','вас','Как вас зовут?']];
add(3,'Кто + 叫什么名字？',`${hd('','','Кто? + 叫什么名字？','left')}
  <div class="c12who">
   <div class="c12wl">
    <div class="nk c12frame"><span class="c12slot">кто?</span><span class="z">叫什么名字？</span></div>
    <div class="c12rows">${WHO.map(([z,p,r,ru])=>`<div class="nk rv"><span class="z"><em>${z}</em>叫什么名字？</span><span class="pyn">${tp(p+' jiào shénme míngzi?')}</span><small>${ru}</small></div>`).join('')}</div></div>
   <div class="c12wr">${WHO.map(([z,p,r])=>`<div class="nk"><span class="z">${z}</span><small>${tp(p)}</small></div>`).join('')}</div></div>`);
add(3,'Частая ошибка',`${hd('','','Осторожно: «кто» говорим только один раз!','left')}
  <div class="c12err">
   <div class="nk c12bad"><span class="c12x">✗</span><span class="z">他妈妈<s>你</s>叫什么名字？</span><small>Два «кто» подряд: 他妈妈 и 你 — так нельзя</small></div>
   <div class="nk c12good rv"><span class="c12v">✓</span><span class="z">他妈妈叫什么名字？</span><span class="pyn">${tp('tā māma jiào shénme míngzi?')}</span><small>Как зовут его маму?</small></div>
   <div class="c12note nk rv"><b>你</b> в 你叫什么名字 — это и есть «кто». Ставишь другого — <b>你</b> убираешь</div></div>`);
add(3,'Как ответить?',`${hd('','','Как ответить?','left')}
  <div class="c12ans">${[['你叫什么名字？','nǐ jiào shénme míngzi?','我叫 …','wǒ jiào …','Меня зовут …'],['他叫什么名字？','tā jiào shénme míngzi?','他叫 …','tā jiào …','Его зовут …'],['你妈妈叫什么名字？','nǐ māma jiào shénme míngzi?','我妈妈叫 …','wǒ māma jiào …','Мою маму зовут …']].map(([q,qp,a,ap,ar],i)=>`<div class="nk${i?' rv':''}"><div><span class="z">${q}</span><span class="pyn">${tp(qp)}</span></div><i>→</i><div class="rv"><span class="z">${a}</span><span class="pyn">${tp(ap)}</span><small>${ar}</small></div></div>`).join('')}</div>
  <div class="c12note nk rv">Вопрос и ответ похожи: <b>什么名字</b> меняем на <b>имя</b></div>`);
const VN=[['她叫什么名字？',1,'Как её зовут?'],['你妈妈你叫什么名字？',2,'два «кто»'],['你爸爸叫什么名字？',1,'Как зовут твоего папу?'],['他你叫什么名字？',2,'два «кто»'],['你们叫什么名字？',1,'Как вас зовут?'],['她妈妈你叫什么名字？',2,'два «кто»']];
add(3,'Самостоятельная: верно или нет?',`${hd('','','Самостоятельная: 1 — верно, 2 — неверно','left')}
  <div class="c12vn">${VN.map(([z,a,r],i)=>`<div class="nk"><span class="c12n">${i+1}</span><span class="z">${z}</span><div class="rv c12va ${a===1?'ok':'no'}"><b>${a===1?'1 · верно':'2 · неверно'}</b><small>${r}</small></div></div>`).join('')}</div>`);
add(3,'Спрашиваем по цепочке',`${hd('','','Спрашиваем по цепочке: 你叫什么名字？','left')}<div class="mode ind">🎤 По цепочке · включи микрофон</div>
  <div class="c12chn">${[1,2,3,4,5].map(i=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i}">${i}</button>
   ${i===1?`<div class="c12cs"><small>начинает</small><span class="z">你叫什么名字？</span></div><div class="c12cs c12last"><small>в конце отвечает</small><span class="z">我叫 …</span></div>`
    :`<div class="c12cs"><small>отвечает</small><span class="z">我叫 …</span></div><div class="c12cs"><small>и спрашивает ${i<5?i+1:1}</small><span class="z">你叫什么名字？</span></div>`}</div>`).join('<span class="c12ar">→</span>')}</div>
  <div class="c12chp nk"><span class="pyn">${tp('nǐ jiào shénme míngzi?')}</span><i>·</i><span class="pyn">${tp('wǒ jiào …')}</span></div>
  <div class="c12note sm">1 спрашивает 2 → 2 отвечает и спрашивает 3 → … → 5 спрашивает 1. Учитель молчит — говорите только вы!</div>`);
add(3,'Задание № 6 — мемори (запас)',cab([[6,'Мемори (запасная игра)','Если осталось время: найди пары иероглиф + перевод, и 什么, 名字 тоже']],'Если осталось время: задание № 6'));

/* ===== 4. конец ===== */
add(4,'Урок окончен',`<div class="c11cov"><div class="c11cl"><div class="k2">Урок 12</div><div class="c11ct">Урок окончен!</div>
  <div class="c11cs">Сегодня: in · ing · an · ang · en · eng<br>и вопрос <span class="z" style="font-size:34px;color:#5B6BD8">你叫什么名字？</span></div></div>
  <div class="c12cg">${OUR12.map(z=>`<div class="nk"><span class="z">${z}</span></div>`).join('')}${['什','么','名','字'].map(z=>`<div class="nk c11cn"><span class="z">${z}</span></div>`).join('')}</div></div>`);
