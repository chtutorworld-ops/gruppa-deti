/* ===================== УРОК 18 · q и x · спрашиваем друг друга о семье ===================== */
/* Сценарий согласован с Дарьей 18.12: фонетика (разминка 3 + 2 на наших фразах → по очереди: каждому по паре 2+3, 3+4, 3+3, 3+1, 3+2 →
   новые инициали q и x с рисунком рта сбоку → хором → по очереди → самостоятельная j / q / x жестами) → бегущие карточки →
   хвост урока 17: полный шэдоуинг диалога урока 16 → перевод пиньинем → комнаты Zoom: досье одноклассника, рассказ о собеседнике → ракеты и маджонг.
   q = «тсь», x = «сь», середина языка к верхнему нёбу (объяснение Дарьи). НЕ объяснять j–q как пару по предыханию.
   Звука в презентации нет: учитель говорит сама. Что говорить — в кабинете учителя. */
{
B.length=0;B.push('Начало','1. Фонетика','2. Иероглифы','3. Диалог','4. Комнаты Zoom','5. Игры','Конец');
const TC={1:'#1FA77A',2:'#E8910C',3:'#6A5BFF',4:'#F0407A',0:'#9AA2BC'};
const sy=s=>`<span style="color:${TC[BL.tone(s)]}">${s}</span>`;           // один слог цветом тона
const pys=s=>s.split(' ').map(sy).join(' ');                                  // слоги через пробел

/* ===== 0. начало ===== */
add(0,'Обложка',BL.cover({n:18,title:'q, x и 有',sub:'Новые звуки q и x,<br>а потом спрашиваем друг друга о семье',right:BL.hzGrid(['有','没','和','哥','姐','弟','妹','谁','叫'])}));
const T18=[[1,'Бегущие карточки'],[2,'Переведи пиньинем'],[3,'Досье одноклассника'],[4,'Ракеты на тоны'],[5,'Маджонг ключей']];
add(0,'Задания урока по QR-коду',`<div class="c17qr">${BL.qr(18,T18)}</div>`);

/* ===== 1. фонетика ===== */
// разминка хором: [пиньинь, иероглифы (если наша фраза)]
const W32=[['wǒ méi yǒu','我没有'],['nǐ méi yǒu','你没有'],['wǒ hé mā ma','我和妈妈'],['nǐ hé wǒ','你和我'],['kě néng'],['yǒu míng'],['hěn cháng'],['mǎ tóu'],['hěn máng'],['hěn nán']];
add(1,'Разминка: 3 + 2',`${hd('','','Разминка: 3 + 2 — читаем хором','left')}
  <div class="c17rule nk"><b>3-й неполный</b> — только вниз, и сразу вверх <b>2-й</b></div>
  <div class="c17w c18w">${W32.map(([p,z],i)=>`<div class="nk"><span class="c17n">${i+1}</span>${z?`<span class="z c18z">${z}</span>`:''}<b class="c17s">${pys(p)}</b></div>`).join('')}</div>`,'c12full');
// по очереди: каждому по паре на каждое сочетание
const TCOMB=['2 + 3','3 + 4','3 + 3 → 2 + 3','3 + 1','3 + 2'];
const TPO=[['méi yǒu','wǒ jiào','wǒ yǒu','lǎo shī','wǒ méi'],['nín hǎo','kě lè','nǐ yǒu','shǒu jī','nǐ hé'],['máo bǐ','hǎo kàn','nǐ hǎo','hǎo chī','kě néng'],
 ['bái mǎ','zǎo fàn','hěn hǎo','Běi jīng','yǒu míng'],['hé mǎ','kǎo shì','kě yǐ','hěn gāo','hěn máng']];
add(1,'По очереди: сочетания тонов',`${hd('','','Сочетания тонов — каждый читает свои','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c12solo c18to">${TPO.map((g,i)=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i+1}">${i+1}</button><div class="c18tl">${g.map(p=>`<b>${pys(p)}</b>`).join('')}</div></div>`).join('')}
   <div class="nk c18tk"><div class="k2">В каждом ряду по порядку</div>${TCOMB.map(t=>`<span>${t}</span>`).join('')}</div></div>`,'c12full');

// рот сбоку: q — середина языка прижата к нёбу, x — поднята к нёбу, остаётся щель
const MOUTH=x=>{const d=x?13:0,y=v=>v+d;
 return `<svg class="c18m" viewBox="40 40 330 270" aria-label="рот сбоку">
  <path d="M60,124 C85,121 100,121 112,121 C126,114 140,110 158,106 C195,92 235,87 268,92 C300,97 326,116 338,142 L352,142 C346,96 302,58 248,54 L60,54 Z" fill="#F2D4C6"/>
  <path d="M60,188 C88,186 102,185 116,185 C170,214 250,224 300,218 L326,304 L60,304 Z" fill="#F2D4C6"/>
  <path d="M120,170 C126,150 146,128 170,${y(110)} C190,${y(95)} 214,${y(89)} 240,${y(89)} C272,${y(89)} 300,${y(110)} 312,${y(150)} C320,190 318,246 322,296 L300,296 C292,250 262,212 202,202 C162,196 134,190 120,170 Z" fill="#FF8FB0" stroke="#E0457B" stroke-width="3"/>
  <rect x="102" y="120" width="15" height="28" rx="5" fill="#fff" stroke="#C9C2DA" stroke-width="2"/>
  <rect x="102" y="156" width="15" height="26" rx="5" fill="#fff" stroke="#C9C2DA" stroke-width="2"/>
  <ellipse cx="80" cy="132" rx="20" ry="15" fill="#E8909E"/><ellipse cx="80" cy="172" rx="20" ry="15" fill="#E8909E"/>
  ${x?`<path d="M336,210 C334,130 270,${y(84)} 210,${y(84)} C170,${y(86)} 140,122 68,152" fill="none" stroke="#5B6BD8" stroke-width="4" stroke-dasharray="9 8"/><path d="M62,155 l15,-12 l1,15 z" fill="#5B6BD8"/>`
     :`<circle cx="226" cy="91" r="14" fill="none" stroke="#664796" stroke-width="4"/>`}
  <text x="196" y="74" class="c18ml">нёбо</text>
  <text x="252" y="${x?168:158}" text-anchor="middle" class="c18ml t">середина языка</text></svg>`;};
const QX=[['q','тсь','Как русское <b>«тсь»</b>, только <b>серединку языка прижимаем к верхнему нёбу</b>',0,['qī','qí','qǐ','qì','qiāo','qīng','qiě','qín']],
 ['x','сь','Как русское <b>«сь»</b>, и механика такая же: <b>середина языка поднимается к верхнему нёбу</b>',1,['xī','xí','xǐ','xì','xiǎo','xīng','xiě','xìn']]];
QX.forEach(([c,ru,how,isx,ex])=>add(1,`Новая инициаль ${c}`,`${hd('','',`Новая инициаль ${c}`,'left')}
  <div class="c18qx"><div class="nk c18qb"><span class="c18q">${c}</span><b>«${ru}»</b><small>${how}</small></div>
   <div class="nk c18mw">${MOUTH(isx)}</div>
   <div class="c18qe">${ex.map((s,i)=>`<div class="nk${i>3?' rv':''}"><span class="syl u12s">${BL.tp(s)}</span></div>`).join('')}</div></div>`,'c12full'));
add(1,'q — хором',BL.hor('q — хором за учителем',[['qī','qí','qǐ','qì'],['qiē','qié','qiě','qiè'],['qiāo','qiáo','qiǎo','qiào'],['qīn','qín','qǐn','qìn'],['qīng','qíng','qǐng','qìng']],[]));
add(1,'x — хором',BL.hor('x — хором за учителем',[['xī','xí','xǐ','xì'],['xiē','xié','xiě','xiè'],['xiāo','xiáo','xiǎo','xiào'],['xīng','xíng','xǐng','xìng']],[]));
add(1,'q и x — по очереди',BL.poOcheredi('q и x — каждый читает свои',[['qī','xié','qiǎo','xìng'],['xī','qié','xiǎo','qìn'],['qīng','xí','qiě','xiào'],['xiē','qín','xǐ','qiào'],['qiāo','xíng','qǐng','xiè']],[]));
const SJQX=['qī','jiào','xiě','qíng','jǐn','xiǎo','jié','qìn','xī','jiāo'];
const jqx=s=>({j:1,q:2,x:3})[s[0]];
add(1,'Самостоятельная: j, q или x?',`${hd('','','Самостоятельная: j, q или x? Покажи 1, 2 или 3','left')}
  <div class="c12sc c18sc">${[['j','«дзь»'],['q','«тсь»'],['x','«сь»']].map(([f,ru],k)=>`<div class="nk c12sl"><span class="c12f">${k+1}</span><b>${f}</b><small>${ru}</small></div>`).join('')}</div>
  <div class="c12sa c18sa">${SJQX.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="rv"><span class="syl u12s">${BL.tp(s)}</span><em>${jqx(s)}</em></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь 1, 2 или 3. По клику открывается ответ</div>`,'c12full');

/* ===== 2. иероглифы ===== */
add(2,'Задание № 1: бегущие карточки',BL.cab([[1,'Бегущие карточки','Все наши иероглифы едут — поймай нужный']],'Разгоняемся в кабинете: задание № 1'));

/* ===== 3. диалог: шэдоуинг ===== */
const PH={sestry:'img/fam-sestry.webp',bratya:'img/fam-bratya.webp'};
const DLG=[['l','你有姐姐吗？','nǐ yǒu jiějie ma?','У тебя есть старшая сестра?'],
 ['r','我没有姐姐。我有哥哥和弟弟。','wǒ méiyǒu jiějie. wǒ yǒu gēge hé dìdi.','У меня нет старшей сестры. У меня есть старший брат и младший брат.'],
 ['r','你有哥哥吗？','nǐ yǒu gēge ma?','А у тебя есть старший брат?'],
 ['l','我没有哥哥。我有姐姐和妹妹。','wǒ méiyǒu gēge. wǒ yǒu jiějie hé mèimei.','У меня нет старшего брата. У меня есть старшая сестра и младшая сестра.']];
const em=s=>s.replace(/(没有|有|和)/g,'<em>$1</em>');
add(3,'Диалог урока 16',`<div class="c16dg c17dg">
  <div class="c16f sm">${BL.photo(PH.sestry)}</div>
  <div class="c16dl">${DLG.map(([s,z,p,r],i)=>`<div class="nk c16b ${s}${i?' rv':''}"><span class="z">${em(z)}</span><span class="pyn">${BL.tp(p)}</span><small>${r}</small></div>`).join('')}</div>
  <div class="c16f sm">${BL.photo(PH.bratya)}</div></div>`,'c12full');
// шэдоуинг: [знаки, слоги, перевод, номер реплики, шаги [от, до)]
const SH=[['你有姐姐吗？','nǐ yǒu jiě jie ma','У тебя есть старшая сестра?',0,[[1,4],[0,4],[2,5],[1,5],[0,5]]],
 ['我没有姐姐。','wǒ méi yǒu jiě jie','У меня нет старшей сестры.',1,[[1,3],[0,3],[2,5],[1,5],[0,5]]],
 ['我有哥哥和弟弟。','wǒ yǒu gē ge hé dì di','У меня есть старший брат и младший брат.',1,[[4,7],[2,7],[0,4],[1,7],[0,7]]],
 ['你有哥哥吗？','nǐ yǒu gē ge ma','А у тебя есть старший брат?',2,[[1,4],[0,4],[2,5],[1,5],[0,5]]],
 ['我没有哥哥。','wǒ méi yǒu gē ge','У меня нет старшего брата.',3,[[1,3],[0,3],[2,5],[1,5],[0,5]]],
 ['我有姐姐和妹妹。','wǒ yǒu jiě jie hé mèi mei','У меня есть старшая сестра и младшая сестра.',3,[[4,7],[2,7],[0,4],[1,7],[0,7]]]];
SH.forEach(([z,p,ru,li,steps],si)=>{const ch=[...z.replace(/[。？]/g,'')],ps=p.split(' '),punct=z.slice(-1);
 const cls=i=>steps.map(([a,b],k)=>i>=a&&i<b?' h'+(k+1):'').join('');
 add(3,`Шэдоуинг ${si+1}/${SH.length}: ${z}`,`${hd('','',`Шэдоуинг: повторяй сразу за учителем — с той же интонацией и паузами · ${si+1} / ${SH.length}`,'left')}
  <div class="shd">
   <div class="shl">${DLG.map(([s,dz],i)=>`<div class="nk shli${i===li?' cur':''}"><span class="z">${dz}</span></div>`).join('')}</div>
   <div class="shm"><div class="nk shs${ch.length>6?" long":""}">${ch.map((c,i)=>`<div class="shc${cls(i)}"><span class="z">${c}</span><span class="shp">${sy(ps[i])}</span></div>`).join('')}<span class="z shpu">${punct}</span></div>
    <div class="shru">${ru}</div>
    <div class="shk">${steps.map(([a,b],k)=>`<span class="nk chip${k+1}"><b>${k+1}</b><span class="z">${ch.slice(a,b).join('')}</span></span>`).join('')}</div></div>
   ${steps.map((_,k)=>`<i class="rv skm sk${k+1}"></i>`).join('')}</div>`,'c12full');});
add(3,'Задание № 2: переведи',BL.cab([[2,'Переведи пиньинем','Фраза по-русски — пиши по слогу пиньинем и выбирай тон']],'Работаем в кабинете: задание № 2'));

/* ===== 4. комнаты Zoom ===== */
add(4,'Что такое комната в Zoom',`${hd('','','Комната в Zoom: разговариваем вдвоём','left')}
  <div class="c17zm">
   <div class="nk c17zl"><div class="c17zi"><span></span><span></span></div><b>Комната</b><small>В Zoom она называется <b>«сессионный зал»</b>. Это маленький урок только для двоих: учитель отправляет вас <b>парами</b>.</small></div>
   <div class="c17zs">
    <div class="nk rv"><b>1</b><p>Появится окно с приглашением — нажми <b>«Войти»</b> (Join).</p></div>
    <div class="nk rv"><b>2</b><p>В комнате только вы двое. Включите <b>микрофон</b> и <b>камеру</b>.</p></div>
    <div class="nk rv"><b>3</b><p>Учитель может зайти к вам. Нужна помощь — кнопка <b>«Попросить помощи»</b>.</p></div>
    <div class="nk rv"><b>4</b><p>Время закончится — Zoom сам <b>вернёт всех на урок</b>. Не нажимай «Выйти из конференции»!</p></div>
   </div></div>`,'c12full');
const DQ=[['你好！','nǐ hǎo!','Поздоровайся'],['你叫什么名字？','nǐ jiào shénme míngzi?','Спроси имя'],['你有妈妈和爸爸吗？','nǐ yǒu māma hé bàba ma?','Есть мама и папа? Есть — спроси имена'],
 ['你妈妈叫什么名字？','nǐ māma jiào shénme míngzi?','Как зовут маму?'],['你爸爸叫什么名字？','nǐ bàba jiào shénme míngzi?','Как зовут папу?'],['你有哥哥吗？','nǐ yǒu gēge ma?','Есть старший брат? Есть — спроси имя']];
add(4,'Задание № 3: досье одноклассника',`${hd('','','В комнате: досье одноклассника — задание № 3','left')}
  <div class="c17ds">
   <div class="c17dq">${DQ.map(([z,p,r],i)=>`<div class="nk${i>1?' rv':''}"><b>${i+1}</b><span class="z">${z}</span><span class="pyn">${BL.tp(p)}</span><small>${r}</small></div>`).join('')}</div>
   <div class="c17dr"><div class="nk c12cq"><div class="qrbox" data-qr="${ZURL}#3" data-size="150" style="width:166px;height:166px;padding:8px"></div><small>Открой задание № 3</small></div>
    <div class="nk c17dn"><b>Спрашиваете ДРУГ ДРУГА</b><small>Записывай ответы в досье. Ставь галочку «есть» — появится поле для имени. Свои имена можно записать заранее, чтобы правильно продиктовать.</small></div></div></div>`,'c12full');
const KIDS=['Радмир','Султан','Вова','Афина','Семён'];
add(4,'Представь собеседника',`${hd('','','Вернулись! Расскажи о собеседнике','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c17pr">
   <div class="c17pt">${[['他叫…。 / 她叫…。','tā jiào …'],['他有妈妈和爸爸。','tā yǒu māma hé bàba.'],['他妈妈叫…。他爸爸叫…。','tā māma jiào … tā bàba jiào …'],['他有哥哥，他哥哥叫…。','tā yǒu gēge, tā gēge jiào …'],['他没有哥哥。','tā méiyǒu gēge.']].map(([z,p])=>`<div class="nk"><span class="z">${em(z)}</span><span class="pyn">${BL.tp(p)}</span></div>`).join('')}</div>
   <div class="c17pk">${KIDS.map((k,i)=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить: ${k}">${i+1}</button><b>${k}</b></div>`).join('')}</div></div>`,'c12full');

/* ===== 5. игры ===== */
add(5,'Задания № 4 и № 5: игры',BL.cab([[4,'Разбей ракеты нужного тона','Разбивай только ракеты нужного тона'],[5,'Маджонг ключей','Снимай пары костей с одним ключом']],'Играем в кабинете: задания № 4 и № 5'));
add(6,'Урок окончен',BL.end({n:18,sub:'Молодцы! Вы спросили друг друга о семье по-китайски',right:BL.hzGrid(['有','没','和','哥','姐','弟','妹','谁','叫'])}));
}
