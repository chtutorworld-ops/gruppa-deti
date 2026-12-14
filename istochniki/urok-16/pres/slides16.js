/* ===================== УРОК 16 · 我有… 和… / 我没有… · y w · тоны 3+1 ===================== */
/* Урок 16 (сценарий утверждён Дарьей 14.12): повторение урока 15 → фонетика урока 15 (d–j) → y и w → тоновые пары (правила + 3+1)
   → хук «две семьи» → диалог → разбор 有 → пишем 有 → разбор 没 → пишем 没 → разбор 和 → пишем 和 (Дарья: разобрали слово — сразу пишем)
   → планетарий 我有 / 我没有 → спрашиваем друг друга по альбомам → собери фразу → 2 игры про запас.
   Звука в презентации нет: учитель говорит сама. Что говорить — в кабинете учителя. */
{
B.length=0;B.push('Начало','1. Повторение','2. Звуки','3. Тоны','4. Новое: 有 没有 和','Конец');
const NEWZ=['有','没','和'];
const tp=s=>tpy8(s);
const plain=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
const hzK=(c,st,size,rest='#C3C8DA',col='#8E5BE8',st2=[],col2='#5B6BD8')=>{const D=(window.HZDATA||{})[c];if(!D)return `<span class="z" style="font-size:${size*.9}px;line-height:1">${c}</span>`;
  return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${st.includes(i)?col:st2.includes(i)?col2:rest}"/>`).join('')}</g></svg>`;};
const PH={baba:'img/f-baba.webp',mama:'img/f-mama.webp',xiaomei:'img/f-xiaomei.webp',gege:'img/f-gege.webp',jiejie:'img/f-jiejie.webp',didi:'img/f-didi.webp',meimei:'img/f-meimei.webp',sestry:'img/fam-sestry.webp',bratya:'img/fam-bratya.webp'};
const pol=(k,cap='')=>`<div class="c14pol"><img src="${PH[k]}" alt="">${cap?`<div class="c14cap">${cap}</div>`:''}</div>`;
const em=s=>s.replace(/(没有|有|和)/g,'<em>$1</em>');

/* ===== 0. начало ===== */
add(0,'Обложка',`<div class="c11cov">
  <div class="c11cl"><div class="k2">Урок 16</div><div class="c11ct">我有… 我没有…</div>
   <div class="c11cs">Звуки <b>y</b> и <b>w</b> · тоны <b>3 + 1</b><br>и новые слова <span class="z" style="font-size:34px">有 · 没有 · 和</span></div></div>
  <div class="c16cv"><div class="c14pol">${`<img src="${PH.sestry}" alt="">`}</div><div class="c14pol">${`<img src="${PH.bratya}" alt="">`}</div></div></div>`);
const T16=[['1','Собери комплект карточек'],['2','d или j?'],['3','Звуки y и w'],['4','Тоны 3 + 1'],['5','Пишем 有'],['6','Пишем 没'],['7','Пишем 和'],['8','Собери фразу']];
add(0,'Задания урока по QR-коду',`
  <div class="c12qr"><div class="c12qrl"><div class="k2">Пока все подключаются</div>
   <div class="c12qrh">Задания урока — на втором устройстве</div>
   <div class="c12qrt c16qrt">${T16.map(([n,t])=>`<div class="nk"><b>${n}</b><span>${t}</span></div>`).join('')}</div></div>
   <div class="nk c12qrb"><div class="qrbox" data-qr="${ZURL}"></div><div class="pyn" style="font-size:18px;color:#5B6BD8">Задания урока 16</div></div></div>`);
const cab=(nums,title,sub)=>`${hd('','',title,'left')}
  <div class="c12cab">${nums.map(([n,t,d])=>`<div class="nk c12ci"><div class="c11tn"><span>Задание</span><b>№ ${n}</b></div><b>${t}</b><small>${d}</small></div>`).join('')}
   <div class="nk c12cq"><div class="qrbox" data-qr="${ZURL}#${nums[0][0]}" data-size="150" style="width:166px;height:166px;padding:8px"></div><small>${sub||'Открой кабинет на телефоне'}</small></div></div>`;

/* ===== 1. Повторение урока 15 (без пиньиня) ===== */
const SC2=[['gege',['弟弟','哥哥','妹妹'],2],['meimei',['妹妹','姐姐','妈妈'],1],['didi',['哥哥','爸爸','弟弟'],3],['jiejie',['妈妈','姐姐','妹妹'],2],['mama',['姐姐','妹妹','妈妈'],3]];
add(1,'Разгон: кто это?',`${hd('','','Разгон: кто это у 小美? Покажи 1, 2 или 3','left')}
  <div class="c14sc">${SC2.map(([k,v,a],i)=>`<div class="nk"><span class="c12n">${i+1}</span>${pol(k)}<div class="c14v">${v.map((w,j)=>`<div><b>${j+1}</b><span class="z">${w}</span>${j+1===a?'<i class="rv">✓</i>':''}</div>`).join('')}</div></div>`).join('')}</div>
  <div class="c12note sm">По клику подсвечивается правильный ответ</div>`);
add(1,'Задание № 1: вспоминаем слова',cab([[1,'Собери комплект карточек','Иероглиф + пиньинь + перевод: 谁 哥 姐 弟 妹 叫']],'Работаем в кабинете: задание № 1'));
const ALB=[['baba','他','爸爸','Lǐ Dàmíng'],['mama','她','妈妈','Wáng Lì'],['gege','他','哥哥','Dàlóng'],['jiejie','她','姐姐','Nàna'],['didi','他','弟弟','Dōngdong'],['meimei','她','妹妹','Tiántian']];
add(1,'Альбом 小美: кто это и как зовут?',`${hd('','','Альбом 小美: 他是谁？他叫什么名字？ — отвечаем по очереди','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c14alb c16alb">${ALB.map(([k,t,z,nm])=>`<div class="nk">${pol(k)}<div class="c14aq"><span class="z">${t}是谁？</span></div><div class="c14aa rv"><span class="z">${t}是我${z}。</span></div><div class="c14aq rv"><span class="z">${t}叫什么名字？</span></div><div class="c14aa rv"><span class="z">${t}叫</span> <span class="pyn">${tp(nm)}</span></div></div>`).join('')}</div>`);

/* ===== 2. Звуки: d–j (урок 15) и новые y, w ===== */
add(2,'d и j: вспоминаем',`${hd('','','d или j? Вспоминаем','left')}
  <div class="c15jr">
   <div class="nk c15jc"><span class="c15l d">d</span><p>как «<b>Д</b>» в «<b>Д</b>митрий»</p><small>твёрдо</small></div>
   <div class="nk c15jc j"><span class="c15l">j</span><p>«<b>дзь</b>» — как в «<b>Д</b>имочка»</p><small>мягко</small></div></div>
  <div class="c15dj">${[['dī','jī'],['dié','jié'],['dǐ','jǐ'],['diào','jiào']].map(([d,j],i)=>`<div class="nk${i?' rv':''}"><span class="syl u12s">${d}</span><i>—</i><span class="syl u12s c15jj">${j}</span></div>`).join('')}</div>
  ${CHORAL}`);
const DJS=['jī','diē','jiào','dǐ','jié','dì','diāo','jǐ'];
add(2,'Самостоятельная: d или j?',`${hd('','','Самостоятельная: d или j? Покажи 1 или 2','left')}
  <div class="c12sc"><div class="nk c12sl"><span class="c12f">1</span><b class="n0">d</b><small>«Дмитрий»</small></div><div class="nk c12sl"><span class="c12f">2</span><b class="ng">j</b><small>«Димочка»</small></div></div>
  <div class="c12sa">${DJS.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="rv"><span class="syl u12s">${s}</span><em>${s[0]==='d'?1:2}</em></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь 1 или 2. По клику открывается ответ</div>`);
add(2,'Задание № 2',cab([[2,'d или j?','Слушай слог и выбери: d или j']],'Работаем в кабинете: задание № 2'));
const yw=s=>{const p=plain(s);return `<span class="syl u12s"><b class="${p[0]==='y'?'c16y':'c16w'}">${s[0]}</b>${s.slice(1)}</span>`;};
const LEG16=`<span class="c12leg"><b class="c16y">y</b> «й» · <b class="c16w">w</b> как английский w</span>`;
add(2,'Новые звуки: y и w',`${hd('','','Два новых звука: y и w','left')}
  <div class="c16yw">
   <div class="nk c16yc"><span class="c16big c16y">y</span><p>«<b>й</b>»</p><div class="c16ex">${['yā','yě','yào','yǒu'].map(yw).join('')}</div></div>
   <div class="nk c16yc rv"><span class="c16big c16w">w</span><p>как английский <b>w</b></p><div class="c16ex">${['wā','wǒ','wèi','wéi'].map(yw).join('')}</div></div></div>
  <div class="c12note nk rv">Вы это уже говорите: <span class="z">我</span> <b>wǒ</b>!</div>`);
const CH16=[['yā','yá','yǎ','yà'],['yē','yé','yě','yè'],['yāo','yáo','yǎo','yào'],['yōu','yóu','yǒu','yòu'],['wā','wá','wǎ','wà'],['wēi','wéi','wěi','wèi']];
add(2,'y и w: хором',`${hd('','','y · w — хором за учителем','left')}${CHORAL}${LEG16}
  <div class="c12ch c16ch">${CH16.map((g,i)=>`<div class="nk${i>1?' rv':''}">${g.map(yw).join('<i class="ar">›</i>')}</div>`).join('')}</div>`);
const SOLO16=[['yā','wéi','yǒu','wà'],['wā','yáo','wěi','yè'],['yōu','wá','yě','wèi'],['wēi','yé','wǎ','yào'],['yē','yóu','wǒ','yà']];
add(2,'y и w: по очереди',`${hd('','','y · w — каждый по очереди','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>${LEG16}
  <div class="c12solo">${SOLO16.map((g,i)=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i+1}">${i+1}</button><div class="c12sg">${g.map(yw).join('')}</div></div>`).join('')}</div>`);
add(2,'Задание № 3',cab([[3,'Звуки y и w','Слушай слог и напиши его с тоном']],'Работаем в кабинете: задание № 3'));

/* ===== 3. Тоны: правила + пара 3 + 1 ===== */
const RUL=[['3 + 3 → 2 + 3','你好','nǐ hǎo','говорим ní hǎo'],['Неполный 3-й','我叫','wǒ jiào','3-й перед 1, 2, 4 — только вниз'],['Нулевой тон','妈妈 · 姐姐','māma · jiějie','второй слог — коротко и легко'],['不 перед 4-м','不是','bú shì','不 звучит bú']];
add(3,'Вспоминаем правила тонов',`${hd('','','Вспоминаем: как меняются тоны','left')}
  <div class="c16rl">${RUL.map(([h,z,p,r],i)=>`<div class="nk${i?' rv':''}"><b>${h}</b><span class="z hz3" data-hz3d="${z.replace(/ · /g,'')}" data-col="#7C5CD9" data-w="250" data-h="${z.length>3?90:120}">${z}</span><span class="pyn">${tp(p)}</span><small>${r}</small></div>`).join('')}</div>`);
const W31=[['有妈妈','yǒu māma','есть мама'],['有哥哥','yǒu gēge','есть старший брат'],['手机','shǒujī','телефон'],['老师','lǎoshī','учитель'],['好吃','hǎochī','вкусно'],['北京','Běijīng','Пекин'],['首都','shǒudū','столица']];
add(3,'Пара 3 + 1',`${hd('','','Пара 3 + 1: 3-й неполный — вниз, и сразу ровно высоко','left')}${CHORAL}
  <div class="c16t31"><div class="nk c16tc"><b>3</b><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 14Q18 36 30 34"/></svg><small>вниз — и всё</small></div><i>+</i><div class="nk c16tc"><b>1</b><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 8H54"/></svg><small>ровно высоко</small></div></div>
  <div class="c16w31">${W31.map(([z,p,r],i)=>`<div class="nk${i>1?' rv':''}"><span class="z">${z}</span><span class="pyn">${tp(p)}</span><small>${r}</small></div>`).join('')}</div>`);
const SOLO31=[['手机','有妈妈','北京'],['老师','有哥哥','好吃'],['首都','手机','有妈妈'],['北京','老师','有哥哥'],['好吃','首都','手机']];
const P31=Object.fromEntries(W31.map(x=>[x[0],x[1]]));
add(3,'3 + 1: по очереди',`${hd('','','3 + 1 — каждый по очереди','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c12solo c16solo">${SOLO31.map((g,i)=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i+1}">${i+1}</button><div class="c12sg">${g.map(z=>`<span class="c16sw"><span class="z">${z}</span><span class="pyn">${tp(P31[z])}</span></span>`).join('')}</div></div>`).join('')}</div>`);
add(3,'Задание № 4',cab([[4,'Тоны 3 + 1','Слушай слово и выбери сочетание тонов']],'Работаем в кабинете: задание № 4'));

/* ===== 4. Новое: 有 没有 和 ===== */
add(4,'Две семьи',`<div class="c16two">
  <div class="c16f">${pol('sestry')}<div class="c16lb rv">только сёстры</div></div>
  <div class="c16q"><div class="k2">Смотрим</div><b>Чем различаются<br>эти семьи?</b></div>
  <div class="c16f">${pol('bratya')}<div class="c16lb rv">только братья</div></div></div>`,'c12full');
const DLG=[['l','你有姐姐吗？','nǐ yǒu jiějie ma?','У тебя есть старшая сестра?'],
 ['r','我没有姐姐。我有哥哥和弟弟。','wǒ méiyǒu jiějie. wǒ yǒu gēge hé dìdi.','У меня нет старшей сестры. У меня есть старший брат и младший брат.'],
 ['r','你有哥哥吗？','nǐ yǒu gēge ma?','А у тебя есть старший брат?'],
 ['l','我没有哥哥。我有姐姐和妹妹。','wǒ méiyǒu gēge. wǒ yǒu jiějie hé mèimei.','У меня нет старшего брата. У меня есть старшая сестра и младшая сестра.']];
add(4,'Диалог двух семей',`<div class="c16dg">
  <div class="c16f sm">${pol('sestry')}</div>
  <div class="c16dl">${DLG.map(([s,z,p,r],i)=>`<div class="nk c16b ${s}${i?' rv':''}"><span class="z">${em(z)}</span><span class="pyn">${tp(p)}</span><small>${r}</small></div>`).join('')}
   <div class="c16nw rv"><span>Новые слова:</span><b class="z">有</b><b class="z">没有</b><b class="z">和</b></div></div>
  <div class="c16f sm">${pol('bratya')}</div></div>`,'c12full');
// разбор знака: [знак, черты 1-й части (розовый), черты 2-й части (синий), части, история]
const hzSlide=(c,py,ru,k1,k2,parts,story,ex)=>`${hd('','',`${c} ${py} — ${ru}`,'left')}
  <div class="c12hz one">
   <div class="nk c12hc">${hzK(c,k1,250,'#C3C8DA','#FF5C8A',k2,'#5B6BD8')}<div class="c12hp">${parts}</div></div>
   <div class="c12story nk rv"><div class="c12st">Из чего состоит</div>${story}${ex?`<div class="c16hx">${ex}</div>`:''}</div></div>`;
const part=(z,col,t)=>`<b class="z" style="color:${col}">${z}</b><small>${t}</small>`;
const PL='<i>+</i>';
const exl=(z,p)=>`<span class="z">${em(z)}</span> <span class="pyn">${tp(p)}</span>`;
add(4,'有 — ключи',hzSlide('有','yǒu','есть, иметь',[0,1],[2,3,4,5],
 part('𠂇','#FF5C8A','рука (как 又)')+PL+part('月','#5B6BD8','здесь «мясо»'),
 `<p><b style="color:#FF5C8A">𠂇</b> — это <b>рука</b>: так пишется ключ 又 «рука» сверху знака.</p>
  <p class="rv"><b style="color:#5B6BD8">月</b> — здесь не «луна», а <b>кусок мяса</b> (древний 肉).</p>
  <p class="rv"><b>Рука держит мясо</b> — значит, у меня <b>есть</b>!</p>`,exl('我有哥哥。','wǒ yǒu gēge.')));
add(4,'Задание № 5: пишем 有',cab([[5,'Пишем 有','Сначала ключи, потом смотри, обведи 2 раза и напиши по памяти']],'Работаем в кабинете: задание № 5'));
add(4,'没 — ключи',hzSlide('没','méi','нет (没有 — нет, не имею)',[0,1,2],[3,4,5,6],
 part('氵','#FF5C8A','ключ «вода»')+PL+part('殳','#5B6BD8','shū = 几 + 又 «рука»'),
 `<p><b style="color:#FF5C8A">氵</b> — ключ «<b>вода</b>».</p>
  <p class="rv"><b style="color:#5B6BD8">殳</b> shū — тоже ключ: сверху <b>几</b>, снизу <b>又</b> «<b>рука</b>».</p>
  <p class="rv">Первый смысл: вещь <b>ушла под воду</b>, рука её не достанет — <b>исчезло, нет</b>.</p>
  <p class="rv c16rule"><span class="z">有</span> отрицаем <b>только</b> <span class="z">没</span>: <span class="z">没有</span> <b>méiyǒu</b> (2 + 3). «不有» не бывает!</p>`,exl('我没有姐姐。','wǒ méiyǒu jiějie.')));
add(4,'Задание № 6: пишем 没',cab([[6,'Пишем 没','Сначала ключи, потом смотри, обведи 2 раза и напиши по памяти']],'Работаем в кабинете: задание № 6'));
add(4,'和 — ключи',hzSlide('和','hé','и',[5,6,7],[0,1,2,3,4],
 part('禾','#5B6BD8','hé «колос»')+PL+part('口','#FF5C8A','ключ «рот»'),
 `<p><b style="color:#FF5C8A">口</b> — ключ «<b>рот</b>»: говорим, звучим.</p>
  <p class="rv"><b style="color:#5B6BD8">禾</b> hé — тоже ключ: <b>колос</b> на поле (丿 + 木 «дерево»). Он подсказывает <b>звучание</b>: hé.</p>
  <p class="rv">Голоса звучат <b>вместе</b> — отсюда «<b>и</b>».</p>
  <p class="rv c16rule"><span class="z">和</span> соединяет <b>только существительные</b>: <span class="z">哥哥和弟弟</span>, <span class="z">姐姐和妹妹</span>.</p>`,exl('我有哥哥和弟弟。','wǒ yǒu gēge hé dìdi.')));
add(4,'Задание № 7: пишем 和',cab([[7,'Пишем 和','Сначала ключи, потом смотри, обведи 2 раза и напиши по памяти']],'Работаем в кабинете: задание № 7'));
const R2=['哥哥','姐姐','弟弟','妹妹'];
const R3=[['我有哥哥。','wǒ yǒu gēge.'],['我没有妹妹。','wǒ méiyǒu mèimei.'],['我有姐姐和弟弟。','wǒ yǒu jiějie hé dìdi.'],['我没有哥哥和姐姐。','wǒ méiyǒu gēge hé jiějie.']];
add(4,'Планетарий: 我有 / 我没有',`${hd('','','Собери сам: центр + кольцо','left')}
  <div class="c16pl">
   <div class="c16orb"><div class="c16ring2">${R2.map((z,i)=>`<span class="nk c16p p${i}"><span class="z">${z}</span></span>`).join('')}<span class="nk c16p p4 c16and"><span class="z">和</span></span></div>
    <div class="c16core"><span class="z hz3" data-hz3d="我有" data-w="230" data-h="96">我有</span><i></i><span class="z hz3" data-hz3d="我没有" data-w="300" data-h="96">我没有</span></div></div>
   <div class="c16r3"><div class="k2">Готовые примеры</div>${R3.map(([z,p],i)=>`<div class="nk rv"><span class="z">${em(z)}</span><span class="pyn">${tp(p)}</span></div>`).join('')}</div></div>`,'c12full');
const KIDS=['Радмир','Султан','Вова','Афина','Семён'];
add(4,'Спроси друга',`<div class="c15stage">
  <div class="c15spot" aria-hidden="true"></div>
  <div class="c15t"><div class="k2">Спроси друга</div><div class="c15sh">У тебя есть…?</div></div>
  <div class="c15line">${KIDS.map((k,i)=>`<button class="nk c15kid" data-alb="${k}"><span class="c15kn">${i+1}</span><b>${k}</b><small>открыть альбом</small></button>`).join('')}</div>
  <div class="c15cue nk"><span class="z">你有哥哥吗？</span><i>→</i><span class="z">我有哥哥。</span><i>/</i><span class="z">我没有哥哥。</span><i>→</i><span class="z">我有姐姐和弟弟。</span></div>
  <div class="c15ask"><span>Спрашиваем по цепочке:</span><span class="z">你有姐姐吗？</span><span class="z">你有弟弟吗？</span><span class="z">你有妹妹吗？</span></div></div>`,'c12full');
add(4,'Задание № 8',cab([[8,'Собери фразу','我有哥哥和弟弟。 我没有姐姐。 你有妹妹吗？ — из плиток']],'Работаем в кабинете: задание № 8'));
add(4,'Игры про запас',cab([[9,'Разбей ракеты нужного тона','Ракеты летят быстро — разбей только нужный тон'],[10,'Мемори','Пары иероглиф + перевод: 有 没有 和 и семья']],'Если осталось время: задания № 9 и № 10'));

/* ===== 5. конец ===== */
add(5,'Урок окончен',`<div class="c11cov"><div class="c11cl"><div class="k2">Урок 16</div><div class="c11ct">Урок окончен!</div>
  <div class="c11cs">Новые звуки <b class="c16y">y</b> и <b class="c16w">w</b> · тоны 3 + 1<br><span class="z" style="font-size:34px">我有哥哥和弟弟。我没有姐姐。</span></div></div>
  <div class="c12cg c16end">${['有','没有','和','谁','哥哥','姐姐','弟弟','妹妹'].map(z=>`<div class="nk"><span class="z">${z}</span></div>`).join('')}</div></div>`);

addEventListener('load',()=>window.hz3dMount&&hz3dMount());
}
