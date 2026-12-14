/* ===================== УРОК 15 · j: 姐姐 и 叫 · ie iao · хвост урока 14 + выступление с альбомом ===================== */
/* Урок 15 (сценарий утверждён Дарьей 09.12): повторение (хвост урока 14, альбом, выступление) → новое: инициаль j, финали ie iao.
   Звука в презентации нет: учитель говорит сама. Что говорить — в кабинете учителя. Ключи и фонетики новых слов — полностью. */
{
B.length=0;B.push('Начало','1. Повторение','2. Выступление','3. Новый звук j','Конец');
const OUR=['你','我','好','叫','妈','爸','他','她','们','吗','是','不','什','么','名','字'];
const NEWZ=['谁','哥','姐','弟','妹'];
const tp=s=>tpy8(s);
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const hzK=(c,st,size,rest='#C3C8DA',col='#8E5BE8',st2=[],col2='#5B6BD8')=>{const D=(window.HZDATA||{})[c];if(!D)return `<span class="z" style="font-size:${size*.9}px;line-height:1">${c}</span>`;
  return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${st.includes(i)?col:st2.includes(i)?col2:rest}"/>`).join('')}</g></svg>`;};
const PH={baba:'img/f-baba.webp',mama:'img/f-mama.webp',xiaomei:'img/f-xiaomei.webp',gege:'img/f-gege.webp',jiejie:'img/f-jiejie.webp',didi:'img/f-didi.webp',meimei:'img/f-meimei.webp'};
const pol=(k,cap='')=>`<div class="c14pol"><img src="${PH[k]}" alt="">${cap?`<div class="c14cap">${cap}</div>`:''}</div>`;

/* ===== 0. начало ===== */
add(0,'Обложка',`<div class="c11cov">
  <div class="c11cl"><div class="k2">Урок 15</div><div class="c11ct">姐姐 и 叫</div>
   <div class="c11cs">Новый звук <b class="c15j">j</b> · финали <b>ie</b> и <b>iao</b><br>и выступление с семейным альбомом</div></div>
  <div class="c14cg">${['xiaomei','mama','baba','gege','jiejie','didi','meimei'].map(k=>`<div class="c14pc"><img src="${PH[k]}" alt=""></div>`).join('')}</div></div>`);
const T15=[['1','Мемори: семья 小美'],['2','Собери комплект карточек'],['3','Расставь тоны'],['4','Диктант: d или j?']];
add(0,'Задания урока по QR-коду',`
  <div class="c12qr"><div class="c12qrl"><div class="k2">Пока все подключаются</div>
   <div class="c12qrh">Задания урока — на втором устройстве</div>
   <div class="c12qrt">${T15.map(([n,t])=>`<div class="nk"><b>${n}</b><span>${t}</span></div>`).join('')}</div></div>
   <div class="nk c12qrb"><div class="qrbox" data-qr="${ZURL}"></div><div class="pyn" style="font-size:18px;color:#5B6BD8">Задания урока 15</div></div></div>`);
const cab=(nums,title,sub)=>`${hd('','',title,'left')}
  <div class="c12cab">${nums.map(([n,t,d])=>`<div class="nk c12ci"><div class="c11tn"><span>Задание</span><b>№ ${n}</b></div><b>${t}</b><small>${d}</small></div>`).join('')}
   <div class="nk c12cq"><div class="qrbox" data-qr="${ZURL}#${nums[0][0]}" data-size="150" style="width:166px;height:166px;padding:8px"></div><small>${sub||'Открой кабинет на телефоне'}</small></div></div>`;


/* ===== 1. Повторение ===== */
// разгон: открытая самостоятельная «какой тон?» — учитель говорит слог, дети показывают 1–4 пальцами
const RT=['bīng','fǎng','tàng','míng','zhēng','gòng','lǐng','nóng','dǒng','téng'];
const TN=s=>{const m={'ā':1,'á':2,'ǎ':3,'à':4,'ē':1,'é':2,'ě':3,'è':4,'ī':1,'í':2,'ǐ':3,'ì':4,'ō':1,'ó':2,'ǒ':3,'ò':4};for(const c of s)if(m[c])return m[c];return 0;};
add(1,'Разгон: какой тон?',`${hd('','','Разгон: какой тон? Покажи пальцами 1, 2, 3 или 4','left')}
  <div class="c14dict c15rt">${RT.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="c15b"><b>${plain(s)}</b><div class="rv"><span class="syl u12s">${tp(s)}</span><em>${TN(s)}</em></div></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь тон пальцами. По клику открывается ответ</div>`);
const SC2=[['didi',['哥哥','弟弟','妹妹'],2],['jiejie',['妈妈','妹妹','姐姐'],3],['gege',['哥哥','爸爸','弟弟'],1],['meimei',['姐姐','妹妹','妈妈'],2],['baba',['弟弟','哥哥','爸爸'],3]];
add(1,'Самостоятельная: кто это?',`${hd('','','Самостоятельная: кто это у 小美? Покажи 1, 2 или 3','left')}
  <div class="c14sc">${SC2.map(([k,v,a],i)=>`<div class="nk"><span class="c12n">${i+1}</span>${pol(k)}<div class="c14v">${v.map((w,j)=>`<div><b>${j+1}</b><span class="z">${w}</span>${j+1===a?'<i class="rv">✓</i>':''}</div>`).join('')}</div></div>`).join('')}</div>
  <div class="c12note sm">По клику подсвечивается правильный ответ</div>`);
add(1,'Задания № 1 и № 2: вспоминаем слова',cab([[1,'Мемори: семья 小美','Найди пары: фото и слово'],[2,'Собери комплект карточек','Иероглиф + пиньинь + перевод: 谁 哥 姐 弟 妹 妈 爸 叫 是']],'Работаем в кабинете: задания № 1 и № 2'));
const ALB=[['baba','他','爸爸','bàba','Lǐ Dàmíng'],['mama','她','妈妈','māma','Wáng Lì'],['gege','他','哥哥','gēge','Dàlóng'],['jiejie','她','姐姐','jiějie','Nàna'],['didi','他','弟弟','dìdi','Dōngdong'],['meimei','她','妹妹','mèimei','Tiántian']];
add(1,'Альбом 小美: 他是谁？',`${hd('','','Альбом 小美: 他是谁？她是谁？ — отвечаем по очереди','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c14alb">${ALB.map(([k,t,z,p])=>`<div class="nk">${pol(k)}<div class="c14aq"><span class="z">${t}是谁？</span></div><div class="c14aa rv"><span class="z">${t}是我${z}。</span><span class="pyn">${tp('tā shì wǒ '+p+'.')}</span></div></div>`).join('')}</div>`);
add(1,'Альбом 小美: как зовут?',`${hd('','','А как зовут? 他叫什么名字？她叫什么名字？','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c14alb">${ALB.map(([k,t,z,p,nm])=>`<div class="nk">${pol(k)}<div class="c14aq"><span class="z">${t}叫什么名字？</span></div><div class="c14aa rv"><span class="z">${t}叫</span> <span class="pyn">${tp(nm)}</span></div></div>`).join('')}</div>
  <div class="c12note sm">Имена — пиньинем: их не нужно учить</div>`);
add(1,'Задание № 3: тоны',cab([[3,'Расставь тоны','Диалог про альбом 小美 пиньинем без тонов']],'Работаем в кабинете: задание № 3'));

/* ===== 2. Выступление: мой альбом ===== */
const PLAN=[['你们好！','nǐmen hǎo!','Поздоровайся с залом'],['我叫 …','wǒ jiào …','Скажи, как тебя зовут'],['他是我爸爸。他叫 …','tā shì wǒ bàba. tā jiào …','Покажи фото и расскажи, кто это'],['她是我妈妈。她叫 …','tā shì wǒ māma. tā jiào …','Ещё фото: мама, брат, сестра…']];
add(2,'Сцена: мой альбом',`<div class="c15st">
  <div class="c15sl"><div class="k2">Сцена</div><div class="c15sh">Мой семейный альбом</div>
   <div class="c15sp">${PLAN.map(([z,p,r],i)=>`<div class="nk${i?' rv':''}"><b>${i+1}</b><div><span class="z">${z}</span><span class="pyn">${tp(p)}</span></div><small>${r}</small></div>`).join('')}</div></div>
  <div class="c15sr"><div class="c15aud nk rv"><div class="k2">Зрители</div><p>Слушают и задают <b>один вопрос</b>:</p>
   <div class="c15q"><span class="z">他是谁？</span><span class="z">她叫什么名字？</span></div></div>
   <div class="c15bow nk rv"><span>👏</span><p>Выступил — <b>поклон</b>, зал аплодирует!</p></div></div></div>`,'c12full');
const KIDS=['Радмир','Султан','Вова','Афина','Семён'];
add(2,'На сцене',`<div class="c15stage">
  <div class="c15spot" aria-hidden="true"></div>
  <div class="c15t"><div class="k2">На сцене</div><div class="c15sh">Выступает…</div></div>
  <div class="c15line">${KIDS.map((k,i)=>`<button class="nk c15kid" data-alb="${k}"><span class="c15kn">${i+1}</span><b>${k}</b><small>открыть альбом</small></button>`).join('')}</div>
  <div class="c15cue nk"><span class="z">你们好！我叫 …</span><i>→</i><span class="z">他是我 … 他叫 …</span><i>→</i><span class="z">她是我 … 她叫 …</span><i>→</i><span>поклон 👏</span></div>
  <div class="c15ask"><span>Зал спрашивает:</span><span class="z">他是谁？</span><span class="z">她叫什么名字？</span></div></div>`,'c12full');

/* ===== 3. Новый звук j: ie, iao ===== */
add(3,'Вы это уже говорите!',`<div class="c15hk">
  <div class="c15hl"><div class="k2">Вы это уже говорите!</div>
   <div class="c15w nk"><span class="z">姐姐</span><span class="pyn"><b class="c15j">j</b>iě<b class="c15j">j</b>ie</span><small>старшая сестра</small></div>
   <div class="c15w nk rv"><span class="z">叫</span><span class="pyn"><b class="c15j">j</b>iào</span><small>звать</small></div></div>
  <div class="c15hr rv"><div class="c15big"><b class="c15j">j</b></div><p>Сегодня разберём, из чего это состоит:<br>звук <b class="c15j">j</b> и финали <b>ie</b> и <b>iao</b></p></div></div>`,'c12full');
add(3,'Звук j: Дмитрий и Димочка',`${hd('','','Звук j — мягкий','left')}
  <div class="c15jr">
   <div class="nk c15jc"><span class="c15l d">d</span><p>как «<b>Д</b>» в «<b>Д</b>митрий»</p><small>твёрдо</small></div>
   <div class="nk c15jc j rv"><span class="c15l">j</span><p>«<b>дзь</b>» — как в «<b>Д</b>имочка»</p><small>мягко</small></div></div>
  <div class="c15chk nk rv"><span>Проверочные слова:</span><b>Дима</b><b>дюшес</b></div>
  <div class="c15dj rv">${[['dī','jī'],['dié','jié'],['dǐ','jǐ'],['diào','jiào']].map(([d,j])=>`<div class="nk"><span class="syl u12s">${d}</span><i>—</i><span class="syl u12s c15jj">${j}</span></div>`).join('')}</div>`);
add(3,'j + i: хором',`${hd('','','j + i — хором за учителем','left')}${CHORAL}
  <div class="c15one"><div class="nk">${['jī','jí','jǐ','jì'].map(s=>`<span class="syl u12s">${tp(s)}</span>`).join('<i class="ar">›</i>')}</div></div>`);
const FIN=(f,ru,how,ex)=>`${hd('','',`Финаль ${f}`,'left')}
  <div class="c15fn"><div class="nk c15fb"><span class="c15f">${f}</span><b>«${ru}»</b><small>${how}</small></div>
   <div class="c15fx">${ex.map((s,i)=>`<div class="nk${i>3?' rv':''}${/^j/.test(s)?' jj':''}"><span class="syl u12s">${tp(s)}</span></div>`).join('')}</div></div>`;
add(3,'Финаль ie',FIN('ie','иэ','i и e — одним слогом',['biē','miè','diē','tiě','niè','liè','jiē','jiě']));
add(3,'Финаль iao',FIN('iao','яо','одним слогом, в конце губы круглые',['biāo','miào','diāo','tiáo','niǎo','liào','jiāo','jiào']));
const fi=s=>{const p=plain(s);const i=p.search(/(iao|ie)$/);if(i<0)return `<span class="syl u12s">${s}</span>`;return `<span class="syl u12s">${s.slice(0,i)}<b class="${/iao$/.test(p)?'ng':'n0'}">${s.slice(i)}</b></span>`;};
const LEG15=`<span class="c12leg"><b class="n0">ie</b> «иэ» · <b class="ng">iao</b> «яо»</span>`;
const PR15=[['biē','biāo'],['jié','jiáo'],['tiě','tiǎo'],['miè','miào']];
add(3,'ie / iao: слушай разницу',`${hd('','','ie или iao? Слушай разницу','left')}${LEG15}
  <div class="c12pr c15pr">${PR15.map(([x,y],i)=>`<div class="nk${i?' rv':''}">${fi(x)}<i>—</i>${fi(y)}<span class="u9tn">${i+1}</span></div>`).join('')}</div>
  <div class="c12note nk rv">Тон одинаковый, инициаль одинаковая — меняется только <b>конец</b>: ie или <b>iao</b>?</div>`);
const CH15=[['jī','jí','jǐ','jì'],['jiē','jié','jiě','jiè'],['jiāo','jiáo','jiǎo','jiào'],['miāo','miáo','miǎo','miào'],['diē','bié','tiě','liè']];
add(3,'Хором: цепочки',`${hd('','','j · ie · iao — хором за учителем','left')}${CHORAL}${LEG15}
  <div class="c12ch c15ch">${CH15.map((g,i)=>`<div class="nk${i>1?' rv':''}">${g.map(fi).join('<i class="ar">›</i>')}</div>`).join('')}</div>`);
const SOLO15=[['miáo','tiě','jiē','diào'],['jiǎo','miè','biāo','jié'],['liè','diē','biǎo','tiáo'],['jiě','piào','bié','jiāo'],['jiè','liáo','tiē','miǎo']];
add(3,'По очереди',`${hd('','','ie · iao — каждый по очереди','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>${LEG15}
  <div class="c12solo">${SOLO15.map((g,i)=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i+1}">${i+1}</button><div class="c12sg">${g.map(fi).join('')}</div></div>`).join('')}</div>`);
const SC15=['jiē','miào','tiě','jiǎo','bié','liáo','jiè','biāo'];
add(3,'Самостоятельная: ie или iao?',`${hd('','','Самостоятельная: ie или iao? Покажи 1 или 2','left')}
  <div class="c12sc"><div class="nk c12sl"><span class="c12f">1</span><b class="n0">ie</b><small>«иэ»</small></div><div class="nk c12sl"><span class="c12f">2</span><b class="ng">iao</b><small>«яо»</small></div></div>
  <div class="c12sa">${SC15.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="rv">${fi(s)}<em>${/iao$/.test(plain(s))?2:1}</em></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь 1 или 2. По клику открывается ответ</div>`);
add(3,'Задание № 4 — диктант',cab([[4,'Диктант: d или j?','Слушай слог: d или j? Потом выбери слог с тоном: ji, jie или jiao']],'Работаем в кабинете: задание № 4'));
const BACK=[['我叫 …','wǒ jiào …'],['她叫 …','tā jiào …'],['我姐姐叫 …','wǒ jiějie jiào …']];
add(3,'Снова слова: 姐姐 и 叫',`${hd('','','Снова слова: 姐姐 и 叫','left')}
  <div class="c15bk"><div class="nk c15bw"><span class="z">姐姐</span><span class="pyn">${tp('jiějie')}</span><b>3 + 0</b></div><div class="nk c15bw"><span class="z">叫</span><span class="pyn">${tp('jiào')}</span><b>4</b></div></div>
  <div class="c15ph">${BACK.map(([z,p],i)=>`<div class="nk rv"><span class="z">${z}</span><span class="pyn">${tp(p)}</span></div>`).join('')}</div>
  <div class="c12note nk rv">Помните? <b>wǒ jiějie</b> — 3 + 3, говорим <b>wó jiějie</b></div>`);

/* ===== 4. конец ===== */
add(4,'Урок окончен',`<div class="c11cov"><div class="c11cl"><div class="k2">Урок 15</div><div class="c11ct">Урок окончен!</div>
  <div class="c11cs">Новый звук <b class="c15j">j</b>: <span class="pyn">jī · jiě · jiào</span><br>финали <b>ie</b> и <b>iao</b></div></div>
  <div class="c12cg">${OUR.concat(NEWZ).map(z=>`<div class="nk"><span class="z">${z}</span></div>`).join('')}</div></div>`);

}
