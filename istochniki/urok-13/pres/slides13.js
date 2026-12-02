/* ===================== УРОК 13 · in / ing · an / ang · en / eng · 你叫什么名字 ===================== */
/* Урок 13 (Дарья 02.12): всё как в уроке 12, но без раздела «Повторение»; раздел in/ing an/ang en/eng на уроке 12 пробежали — здесь проходим все цепочки и упражнения.
   Звука в презентации нет: слоги и фразы учитель говорит сама. Что говорить — в кабинете учителя. */
B.length=0;B.push('Начало','1. in · ing · an · ang · en · eng','2. Как тебя зовут?','Конец');
const OUR12=['你','我','好','叫','妈','爸','他','她','们','吗','是','不'];
const NEW12=[['什么','shénme','что? какой?'],['名字','míngzi','имя']];
const tp=s=>tpy8(s);
const tpe=s=>tpy8(s).replace(/<span /g,'<em ').replace(/<\/span>/g,'</em>');
// иероглиф из черт Hanzi Writer: черты ключа — фиолетовым, остальные — светлые
const hzK=(c,st,size,rest='#C3C8DA',col='#8E5BE8')=>{const D=(window.HZDATA||{})[c];if(!D)return `<span class="z" style="font-size:${size*.9}px;line-height:1">${c}</span>`;
  return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${st.includes(i)?col:rest}"/>`).join('')}</g></svg>`;};

/* ===== 0. начало ===== */
add(0,'Обложка',`<div class="c11cov">
  <div class="c11cl"><div class="k2">Урок 13</div><div class="c11ct">Как тебя зовут?</div>
   <div class="c11cs">in · ing · an · ang · en · eng<br>и фраза 你叫什么名字</div></div>
  <div class="c12cg">${OUR12.map(z=>`<div class="nk"><span class="z">${z}</span></div>`).join('')}${['什','么','名','字'].map(z=>`<div class="nk c11cn"><span class="z">${z}</span></div>`).join('')}</div></div>`);
const T12=[['1','Пропись: 什 么 名 字'],['2','Собери вопрос'],['3','Маджонг ключей'],['4','Мемори (запасная игра)']];
add(0,'Задания урока по QR-коду',`
  <div class="c12qr"><div class="c12qrl"><div class="k2">Пока все подключаются</div>
   <div class="c12qrh">Задания урока — на втором устройстве</div>
   <div class="c12qrt">${T12.map(([n,t])=>`<div class="nk"><b>${n}</b><span>${t}</span></div>`).join('')}</div></div>
   <div class="nk c12qrb"><div class="qrbox" data-qr="${ZURL}"></div><div class="pyn" style="font-size:18px;color:#5B6BD8">Задания урока 13</div></div></div>`);

const cab=(nums,title,sub)=>`${hd('','',title,'left')}
  <div class="c12cab">${nums.map(([n,t,d])=>`<div class="nk c12ci"><div class="c11tn"><span>Задание</span><b>№ ${n}</b></div><b>${t}</b><small>${d}</small></div>`).join('')}
   <div class="nk c12cq"><div class="qrbox" data-qr="${ZURL}#${nums[0][0]}" data-size="150" style="width:166px;height:166px;padding:8px"></div><small>${sub||'Открой кабинет на телефоне'}</small></div></div>`;

/* ===== 2. in ing · an ang · en eng ===== */
const NAS=/(ing|ang|eng)$/,NONAS=/(in|an|en)$/;
const plain12=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
// слог: финаль цветом — синий = без носа (in an en), фиолетовый = носовая (ing ang eng)
const fs12=s=>{const p=plain12(s);const m=NAS.exec(p)||NONAS.exec(p);if(!m)return `<span class="syl u12s">${s}</span>`;const i=m.index;const ng=NAS.test(p);
 return `<span class="syl u12s">${s.slice(0,i)}<b class="${ng?'ng':'n0'}">${s.slice(i)}</b></span>`;};
const LEG=`<span class="c12leg"><b class="n0">in an en</b> без носа · <b class="ng">ing ang eng</b> носовая</span>`;
add(1,'in — не носовая',`${hd('','','in — НЕ носовая: как an и en','left')}
  <div class="u9n">
   <div class="u9ni nk"><img src="img/yazyk.jpg" alt="Рот и язык: спинка языка, нёбо"></div>
   <div class="u9nr">
    <div class="u9nh rv">Как сказать <b>in</b></div>
    <div class="u9ns rv"><span>1</span><p>Как в <b>an</b> и <b>en</b>: язык <b>подушечкой</b> мягко прижми к нёбу</p></div>
    <div class="u9ns rv"><span>2</span><p>На <b>i</b> лицо уходит в <b>улыбку</b></p></div>
    <div class="u9nw rv">В конце <b>нет</b> «нг» — коротко и легко</div>
   </div></div>`);
add(1,'-ng — носовые финали',`${hd('','','ing · ang · eng — носовые финали','left')}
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
 add(1,`${a} / ${b}: слушай разницу`,pairsSlide(f));
 add(1,`${a} / ${b}: хором`,chorusSlide(f));
 add(1,`${a} / ${b}: по очереди`,soloSlide(f));
 add(1,`${a} / ${b}: самостоятельная`,scSlide(f));});
// самостоятельная вперемешку (Дарья 30.11: диктант на новом рано — угадываем носовой или нет, учитель говорит сама)
const SCMIX=['bīn','tāng','fěn','líng','màn','zhèng','pín','gāng','mén','shěng'];
add(1,'Самостоятельная: все три пары',`${hd('','','Самостоятельная: без носа или носовой? Покажи 1 или 2','left')}
  <div class="c12sc"><div class="nk c12sl"><span class="c12f">1</span><b class="n0">in · an · en</b><small>без носа</small></div><div class="nk c12sl"><span class="c12f">2</span><b class="ng">ing · ang · eng</b><small>носовой</small></div></div>
  <div class="c12sa c12mix">${SCMIX.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="rv">${fs12(s)}<em>${NAS.test(plain12(s))?2:1}</em></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь 1 или 2. По клику открывается ответ</div>`);

/* ===== 3. 你叫什么名字 ===== */
// аэропорт: Антон прилетел, Да Мин встречает с табличкой. Реплики — небольшие полупрозрачные облачка по клику
const DLG12=[['r','Да Мин','Āndōng，你好！','Āndōng, nǐ hǎo!','Антон, привет!'],['l','Антон','你好！<br>你叫什么名字？','nǐ hǎo! nǐ jiào shénme míngzi?','Привет! Как тебя зовут?'],
 ['r','Да Мин','我叫 Dàmíng！','wǒ jiào Dàmíng!','Меня зовут Да Мин!'],['l','Антон','我叫 Āndōng！','wǒ jiào Āndōng!','А меня — Антон!']];
add(2,'Аэропорт: встреча',`<div class="c12air"><img src="img/aeroport.webp" alt="Аэропорт: Да Мин встречает Антона с табличкой ANTON">
  <div class="c12bub">${DLG12.map(([s,who,z,p,r],i)=>`<div class="c12b ${s} b${i+1} rv"><small>${who}</small><div class="z">${z.replace('什么名字','<em>什么名字</em>')}</div><div class="pyn">${tp(p)}</div><span>${r}</span></div>`).join('')}</div></div>`,'c12full');
const WORDS=[['你','nǐ','ты'],['叫','jiào','звать'],['什么','shénme','что? какое?'],['名字','míngzi','имя']];
add(2,'你叫什么名字 по косточкам',`${hd('','','你叫什么名字？ — разбираем по косточкам','left')}
  <div class="c12w">${WORDS.map(([z,p,r],i)=>`<div class="nk c12wi${i>1?' new':''}${i?' rv':''}"><span class="z">${z}</span><div class="pyn">${tp(p)}</div><b>${r}</b>${i>1?'<i>новое</i>':''}</div>`).join('<span class="c12plus">+</span>')}</div>
  <div class="c12lit nk rv"><span>Дословно:</span> «Ты зовёшься <b>каким именем</b>?» <span class="c12eq">=</span> <b>Как тебя зовут?</b></div>
  <div class="c12tn nk rv"><b>me</b> и <b>zi</b> — нулевой тон: коротко и без значка</div>`);
// новые иероглифы: [иероглиф, пиньинь, перевод, части [[знак, черты, цвет, подпись]], история]
add(2,'什么 — что? какой?',`${hd('','','什么 shénme — «что? какой?»','left')}
  <div class="c12hz">
   <div class="nk c12hc">${hzK('什',[0,1],210,'#2B3270','#FF5C8A')}<div class="c12hp"><b class="z" style="color:#FF5C8A">亻</b><small>«человек» — знакомый ключ!</small><i>+</i><b class="z">十</b><small>«десять»</small></div></div>
   <div class="nk c12hc">${hzK('么',[],210,'#2B3270')}<div class="c12hp"><small style="max-width:none">么 — из знака «крошечный».<br>Читается <b>me</b>, нулевой тон</small></div></div>
   <div class="c12hs c12two nk rv"><div class="c12tt"><b>什么</b> работает на <b>два фронта</b></div>
    <div class="c12fr"><div><small>«что?»</small><span class="z">你叫什么？</span><em>дословно «Ты зовёшься <b>что</b>?»</em></div>
     <div class="rv"><small>«какой?»</small><span class="z">什么名字？</span><em><b>какое</b> имя?</em></div></div></div></div>`);
add(2,'名 — имя',`${hd('','','名 míng — имя','left')}
  <div class="c12hz one">
   <div class="nk c12hc">${hzK('名',[0,1,2],250,'#FF5C8A','#5B6BD8')}<div class="c12hp"><b class="z" style="color:#5B6BD8">夕</b><small>«вечер»</small><i>+</i><b class="z" style="color:#FF5C8A">口</b><small>«рот» — знакомый ключ!</small></div></div>
   <div class="c12story nk rv"><div class="c12st">История знака</div><p>Вечером <b>темно</b> — лица не видно. Кто идёт? Приходится <b>назвать себя ртом</b>.</p><p class="rv">Вечер + рот = <b>имя</b></p></div></div>`);
add(2,'字 — знак',`${hd('','','字 zì — знак, иероглиф','left')}
  <div class="c12hz one">
   <div class="nk c12hc">${hzK('字',[0,1,2],250,'#FF5C8A','#5B6BD8')}<div class="c12hp"><b class="z" style="color:#5B6BD8">宀</b><small>«крыша»</small><i>+</i><b class="z" style="color:#FF5C8A">子</b><small>«ребёнок» — знакомый ключ!</small></div></div>
   <div class="c12story nk rv"><div class="c12st">История знака</div><p>Под <b>крышей</b> дома родился <b>ребёнок</b> — ему дают имя и знак.</p><p class="rv">字 — «знак, иероглиф». <b>名字</b> míngzi — «имя»</p></div></div>`);
add(2,'Пропись: 什 么 名 字',`${hd('','','Пропись: 什 · 么 · 名 · 字 — пиши на листочке','left')}
  <div class="c12pw">${['什','么','名','字'].map(c=>`<div class="nk"><div class="hzw" data-hz="${c}" data-size="240"></div><button class="btn" data-replay="${c}">↻ Ещё раз</button></div>`).join('')}</div>
  <div class="c12note sm">Каждый знак — по 3 раза: смотри порядок черт и пиши</div>`);
add(2,'Задание № 1 — пропись',cab([[1,'Пропись: 什 么 名 字','Смотри, обведи 2 раза и напиши по памяти — каждый знак']],'Работаем в кабинете: задание № 1'));
// главное: кто + 叫什么名字
const WHO=[['你','nǐ','тебя','Как тебя зовут?'],['他','tā','его','Как его зовут?'],['她','tā','её','Как её зовут?'],['你妈妈','nǐ māma','твою маму','Как зовут твою маму?'],['你爸爸','nǐ bàba','твоего папу','Как зовут твоего папу?'],['你们','nǐmen','вас','Как вас зовут?']];
add(2,'Кто + 叫什么名字？',`${hd('','','Кто? + 叫什么名字？','left')}
  <div class="c12who">
   <div class="c12wl">
    <div class="nk c12frame"><span class="c12slot">кто?</span><span class="z">叫什么名字？</span></div>
    <div class="c12rows">${WHO.map(([z,p,r,ru])=>`<div class="nk rv"><span class="z"><em>${z}</em>叫什么名字？</span><span class="pyn">${tp(p+' jiào shénme míngzi?')}</span><small>${ru}</small></div>`).join('')}</div></div>
   <div class="c12wr">${WHO.map(([z,p,r])=>`<div class="nk"><span class="z">${z}</span><small>${tp(p)}</small></div>`).join('')}</div></div>`);
add(2,'Частая ошибка',`${hd('','','Осторожно: «кто» говорим только один раз!','left')}
  <div class="c12err">
   <div class="nk c12bad"><span class="c12x">✗</span><span class="z">他妈妈<s>你</s>叫什么名字？</span><small>Два «кто» подряд: 他妈妈 и 你 — так нельзя</small></div>
   <div class="nk c12good rv"><span class="c12v">✓</span><span class="z">他妈妈叫什么名字？</span><span class="pyn">${tp('tā māma jiào shénme míngzi?')}</span><small>Как зовут его маму?</small></div>
   <div class="c12note nk rv"><b>你</b> в 你叫什么名字 — это и есть «кто». Ставишь другого — <b>你</b> убираешь</div></div>`);
add(2,'Как ответить?',`${hd('','','Как ответить?','left')}
  <div class="c12ans">${[['你叫什么名字？','nǐ jiào shénme míngzi?','我叫 …','wǒ jiào …','Меня зовут …'],['他叫什么名字？','tā jiào shénme míngzi?','他叫 …','tā jiào …','Его зовут …'],['你妈妈叫什么名字？','nǐ māma jiào shénme míngzi?','我妈妈叫 …','wǒ māma jiào …','Мою маму зовут …']].map(([q,qp,a,ap,ar],i)=>`<div class="nk${i?' rv':''}"><div><span class="z">${q}</span><span class="pyn">${tp(qp)}</span></div><i>→</i><div class="rv"><span class="z">${a}</span><span class="pyn">${tp(ap)}</span><small>${ar}</small></div></div>`).join('')}</div>
  <div class="c12note nk rv">Вопрос и ответ похожи: <b>什么名字</b> меняем на <b>имя</b></div>`);
const VN=[['她叫什么名字？',1,'Как её зовут?'],['你妈妈你叫什么名字？',2,'два «кто»'],['你爸爸叫什么名字？',1,'Как зовут твоего папу?'],['他你叫什么名字？',2,'два «кто»'],['你们叫什么名字？',1,'Как вас зовут?'],['她妈妈你叫什么名字？',2,'два «кто»']];
add(2,'Самостоятельная: верно или нет?',`${hd('','','Самостоятельная: 1 — верно, 2 — неверно','left')}
  <div class="c12vn">${VN.map(([z,a,r],i)=>`<div class="nk"><span class="c12n">${i+1}</span><span class="z">${z}</span><div class="rv c12va ${a===1?'ok':'no'}"><b>${a===1?'1 · верно':'2 · неверно'}</b><small>${r}</small></div></div>`).join('')}</div>`);
add(2,'Задание № 2 — собери вопрос',cab([[2,'Собери вопрос','Кто + 叫什么名字: собери вопрос из плиток. Осторожно: лишний 你 и 吗!']],'Работаем в кабинете: задание № 2'));
add(2,'Спрашиваем по цепочке',`${hd('','','Спрашиваем по цепочке: 你叫什么名字？','left')}<div class="mode ind">🎤 По цепочке · включи микрофон</div>
  <div class="c12chn">${[1,2,3,4,5].map(i=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i}">${i}</button>
   ${i===1?`<div class="c12cs"><small>начинает</small><span class="z">你叫什么名字？</span></div><div class="c12cs c12last"><small>в конце отвечает</small><span class="z">我叫 …</span></div>`
    :`<div class="c12cs"><small>отвечает</small><span class="z">我叫 …</span></div><div class="c12cs"><small>и спрашивает ${i<5?i+1:1}</small><span class="z">你叫什么名字？</span></div>`}</div>`).join('<span class="c12ar">→</span>')}</div>
  <div class="c12chp nk"><span class="pyn">${tp('nǐ jiào shénme míngzi?')}</span><i>·</i><span class="pyn">${tp('wǒ jiào …')}</span></div>
  <div class="c12note sm">1 спрашивает 2 → 2 отвечает и спрашивает 3 → … → 5 спрашивает 1. Учитель молчит — говорите только вы!</div>`);
add(2,'Задание № 3 — маджонг ключей',cab([[3,'Маджонг ключей','Ключи новых иероглифов: 十 десять · 夕 вечер · 子 ребёнок · 亻 человек · 宀 крышка с точкой · 口 рот']],'Работаем в кабинете: задание № 3'));
add(2,'Задание № 4 — мемори (запас)',cab([[4,'Мемори (запасная игра)','Если осталось время: найди пары иероглиф + перевод, и 什么, 名字 тоже']],'Если осталось время: задание № 4'));

/* ===== 4. конец ===== */
add(3,'Урок окончен',`<div class="c11cov"><div class="c11cl"><div class="k2">Урок 13</div><div class="c11ct">Урок окончен!</div>
  <div class="c11cs">Повторили: in · ing · an · ang · en · eng<br>и вопрос <span class="z" style="font-size:34px;color:#5B6BD8">你叫什么名字？</span></div></div>
  <div class="c12cg">${OUR12.map(z=>`<div class="nk"><span class="z">${z}</span></div>`).join('')}${['什','么','名','字'].map(z=>`<div class="nk c11cn"><span class="z">${z}</span></div>`).join('')}</div></div>`);
