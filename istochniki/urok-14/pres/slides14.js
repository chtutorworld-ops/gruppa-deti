/* ===================== УРОК 14 · 谁 + семья: 哥哥 姐姐 弟弟 妹妹 · ong ===================== */
/* Урок 14 (Дарья 07.12): повторение → фонетика (нулевой тон в семейных словах, ong, пары eng/ong) → новое: 谁 и семейный альбом 小美.
   Звука в презентации нет: учитель говорит сама. Что говорить — в кабинете учителя. Ключи и фонетики новых слов — полностью. */
{
B.length=0;B.push('Начало','1. Повторение','2. Фонетика','3. Кто это? Семья','Конец');
const OUR=['你','我','好','叫','妈','爸','他','她','们','吗','是','不','什','么','名','字'];
const NEWZ=['谁','哥','姐','弟','妹'];
const tp=s=>tpy8(s);
const hzK=(c,st,size,rest='#C3C8DA',col='#8E5BE8',st2=[],col2='#5B6BD8')=>{const D=(window.HZDATA||{})[c];if(!D)return `<span class="z" style="font-size:${size*.9}px;line-height:1">${c}</span>`;
  return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${st.includes(i)?col:st2.includes(i)?col2:rest}"/>`).join('')}</g></svg>`;};
const PH={baba:'img/f-baba.webp',mama:'img/f-mama.webp',xiaomei:'img/f-xiaomei.webp',gege:'img/f-gege.webp',jiejie:'img/f-jiejie.webp',didi:'img/f-didi.webp',meimei:'img/f-meimei.webp'};
const pol=(k,cap='')=>`<div class="c14pol"><img src="${PH[k]}" alt="">${cap?`<div class="c14cap">${cap}</div>`:''}</div>`;

/* ===== 0. начало ===== */
add(0,'Обложка',`<div class="c11cov">
  <div class="c11cl"><div class="k2">Урок 14</div><div class="c11ct">Кто это?</div>
   <div class="c11cs">Семейный альбом 小美<br><span class="z" style="font-size:34px">谁 · 哥哥 · 姐姐 · 弟弟 · 妹妹</span></div></div>
  <div class="c14cg">${['xiaomei','mama','baba','gege','jiejie','didi','meimei'].map(k=>`<div class="c14pc"><img src="${PH[k]}" alt=""></div>`).join('')}</div></div>`);
const T14=[['1','Пропись: 谁 哥 姐 弟 妹'],['2','Семейный альбом'],['3','Собери фразу'],['4','Мемори (запасная игра)']];
add(0,'Задания урока по QR-коду',`
  <div class="c12qr"><div class="c12qrl"><div class="k2">Пока все подключаются</div>
   <div class="c12qrh">Задания урока — на втором устройстве</div>
   <div class="c12qrt">${T14.map(([n,t])=>`<div class="nk"><b>${n}</b><span>${t}</span></div>`).join('')}</div></div>
   <div class="nk c12qrb"><div class="qrbox" data-qr="${ZURL}"></div><div class="pyn" style="font-size:18px;color:#5B6BD8">Задания урока 14</div></div></div>`);
const cab=(nums,title,sub)=>`${hd('','',title,'left')}
  <div class="c12cab">${nums.map(([n,t,d])=>`<div class="nk c12ci"><div class="c11tn"><span>Задание</span><b>№ ${n}</b></div><b>${t}</b><small>${d}</small></div>`).join('')}
   <div class="nk c12cq"><div class="qrbox" data-qr="${ZURL}#${nums[0][0]}" data-size="150" style="width:166px;height:166px;padding:8px"></div><small>${sub||'Открой кабинет на телефоне'}</small></div></div>`;

/* ===== 1. Повторение ===== */
const FAM0=[['xiaomei','她叫什么名字？','tā jiào shénme míngzi?','她叫小美。','tā jiào Xiǎo Měi.'],
 ['mama','她妈妈叫什么名字？','tā māma jiào shénme míngzi?','她妈妈叫 Wáng Lì。','tā māma jiào Wáng Lì.'],
 ['baba','她爸爸叫什么名字？','tā bàba jiào shénme míngzi?','她爸爸叫 Lǐ Dàmíng。','tā bàba jiào Lǐ Dàmíng.']];
// диктант на листочке: учитель говорит слог, дети пишут пиньинь с тоном; ответы — по клику
const DICT=['bīng','mín','fàng','tān','zhēng','pèn','lǐn','gāng','shén','dìng'];
const NAS=/(ing|ang|eng|ong)$/,NONAS=/(in|an|en)$/;
const plain=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
const fs=s=>{const p=plain(s);const m=NAS.exec(p)||NONAS.exec(p);if(!m)return `<span class="syl u12s">${s}</span>`;const i=m.index;const ng=NAS.test(p);
 return `<span class="syl u12s">${s.slice(0,i)}<b class="${ng?'ng':'n0'}">${s.slice(i)}</b></span>`;};
// открытая самостоятельная на фонетику (разгон): учитель говорит слог, дети показывают 1, 2 или 3
const OC=[[['bīn','bīng','pīng'],2],[['míng','mín','mǐn'],2],[['fàn','fāng','fàng'],3],[['tān','tāng','dān'],1],[['zhēn','zhēng','zhèng'],2],
 [['pèng','bèn','pèn'],3],[['lǐn','lǐng','lín'],1],[['gān','kāng','gāng'],3],[['shén','shéng','chén'],1],[['dìng','dǐng','tìng'],1]];
add(1,'Разгон: какой слог?',`${hd('','','Разгон: какой слог сказал учитель? Покажи 1, 2 или 3','left')}
  <div class="c14oc">${OC.map(([v,a],i)=>`<div class="nk"><span class="c12n">${i+1}</span><div class="c14v">${v.map((w,j)=>`<div><b>${j+1}</b>${fs(w)}${j+1===a?'<i class="rv">✓</i>':''}</div>`).join('')}</div></div>`).join('')}</div>
  <div class="c12note sm">Ответ — жестом в камеру. По клику — правильный</div>`);
add(1,'Задания № 1 и № 2: вспоминаем слова',cab([[1,'Поймай иероглиф','Карточки едут — лови нужную. Все наши иероглифы'],[2,'Собери комплект карточек','Иероглиф + пиньинь + перевод: 什 么 名 字 吗 是 不 妈 爸']],'Работаем в кабинете: задания № 1 и № 2'));
add(1,'Спрашиваем по цепочке',`${hd('','','Спрашиваем по цепочке: 你叫什么名字？','left')}<div class="mode ind">🎤 По цепочке · включи микрофон</div>
  <div class="c12chn">${[1,2,3,4,5].map(i=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i}">${i}</button>
   ${i===1?`<div class="c12cs"><small>начинает</small><span class="z">你叫什么名字？</span></div><div class="c12cs c12last"><small>в конце отвечает</small><span class="z">我叫 …</span></div>`
    :`<div class="c12cs"><small>отвечает</small><span class="z">我叫 …</span></div><div class="c12cs"><small>и спрашивает ${i<5?i+1:1}</small><span class="z">你叫什么名字？</span></div>`}</div>`).join('<span class="c12ar">→</span>')}</div>
  <div class="c12chp nk"><span class="pyn">${tp('nǐ jiào shénme míngzi?')}</span><i>·</i><span class="pyn">${tp('wǒ jiào …')}</span></div>
  <div class="c12note sm">1 спрашивает 2 → 2 отвечает и спрашивает 3 → … → 5 спрашивает 1. Учитель молчит — говорите только вы!</div>`);
add(1,'Помните 小美? Её мама и папа',`${hd('','','Помните 小美? Спрашиваем: 叫什么名字？','left')}
  <div class="c14rep">${FAM0.map(([k,q,qp,a,ap],i)=>`<div class="nk c14ri${i?' rv':''}">${pol(k)}<div class="c14q"><span class="z">${q}</span><span class="pyn">${tp(qp)}</span></div>
   <div class="c14a rv"><span class="z">${a}</span><span class="pyn">${tp(ap)}</span></div></div>`).join('')}</div>`);
add(1,'Задания № 3 и № 4: готовимся к разговору',cab([[3,'Расставь тоны','Мини-диалог 小美 пиньинем без тонов'],[4,'Разговор с 小美','小美 говорит голосом — отвечай в микрофон и спрашивай её про маму и папу']],'Работаем в кабинете: задания № 3 и № 4'));

/* ===== 2. Фонетика ===== */
const ZT=[['妈妈','māma','мама','1 + 0',0],['爸爸','bàba','папа','4 + 0',0],['哥哥','gēge','старший брат','1 + 0',1],['姐姐','jiějie','старшая сестра','3 + 0',1],['弟弟','dìdi','младший брат','4 + 0',1],['妹妹','mèimei','младшая сестра','4 + 0',1]];
add(2,'Нулевой тон в семье',`${hd('','','Нулевой тон: второй слог — коротко и легко','left')}${CHORAL}
  <div class="c14zt">${ZT.map(([z,p,r,t,nw],i)=>`<div class="nk${i>1?' rv':''}${nw?' new':''}"><span class="z">${z}</span><span class="pyn">${tp(p)}</span><b>${t}</b><small>${r}</small>${nw?'<i>новое</i>':''}</div>`).join('')}</div>
  <div class="c12note nk rv">Как <b>māma</b> и <b>bàba</b>: первый слог со своим тоном, второй — <b>нулевой</b>, без значка</div>`);
add(2,'ong — носовая финаль',`${hd('','','ong — новая носовая финаль','left')}
  <div class="u9n">
   <div class="u9ni nk"><img src="img/yazyk.jpg" alt="Рот и язык: спинка языка, нёбо"></div>
   <div class="u9nr">
    <div class="u9nh rv">Как сказать <b>ong</b></div>
    <div class="u9ns rv"><span>1</span><p>Губы <b>круглые</b>, как на <b>o</b></p></div>
    <div class="u9ns rv"><span>2</span><p><b>Отодвигаем язык назад</b> — как голова черепашки прячется в панцирь</p></div>
    <div class="u9ns rv"><span>3</span><p>Звучит как <b>-ng</b> в ing, ang, eng</p></div>
    <div class="u9nw rv">Кончик языка никуда <b>не заворачиваем</b>!</div>
   </div></div>`);
const LEG=`<span class="c12leg"><b class="n0">eng</b> губы спокойные · <b class="ng">ong</b> губы круглые</span>`;
const fe=s=>{const p=plain(s);const i=p.search(/(eng|ong)$/);if(i<0)return `<span class="syl u12s">${s}</span>`;return `<span class="syl u12s">${s.slice(0,i)}<b class="${/ong$/.test(p)?'ng':'n0'}">${s.slice(i)}</b></span>`;};
const PAIRS=[['dēng','dōng'],['tēng','tōng'],['téng','tóng'],['néng','nóng'],['lěng','lǒng'],['děng','dǒng'],['dèng','dòng'],['zhèng','zhòng']];
add(2,'eng / ong: слушай разницу',`${hd('','','eng или ong? Слушай разницу','left')}${LEG}
  <div class="c12pr">${PAIRS.map(([x,y],i)=>`<div class="nk${i>1?' rv':''}">${fe(x)}<i>—</i>${fe(y)}<span class="u9tn">${i/2+1|0}</span></div>`).join('')}</div>
  <div class="c12note nk rv">Тон одинаковый, инициаль одинаковая — меняется только <b>конец</b>: eng или <b>ong</b>?</div>`);
const CHAINS=[['dōng','tóng','dǒng','dòng'],['tōng','nóng','lǒng','zhòng'],['dēng','téng','lěng','dèng'],['fēng','néng','děng','zhèng']];
add(2,'eng / ong: хором',`${hd('','','eng · ong — хором за учителем','left')}${CHORAL}${LEG}
  <div class="c12ch">${CHAINS.map((g,i)=>`<div class="nk${i>1?' rv':''}">${g.map(fe).join('<i class="ar">›</i>')}</div>`).join('')}</div>`);
const SOLO=[['dōng','néng','lǒng','dèng'],['fēng','tóng','děng','zhòng'],['tōng','téng','dǒng','zhèng'],['dēng','nóng','lěng','dòng'],['zhōng','méng','tǒng','bèng']];
add(2,'eng / ong: по очереди',`${hd('','','eng · ong — каждый по очереди','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>${LEG}
  <div class="c12solo">${SOLO.map((g,i)=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i+1}">${i+1}</button><div class="c12sg">${g.map(fe).join('')}</div></div>`).join('')}</div>`);
const SC=['dōng','téng','lǒng','zhèng','néng','tōng','děng','dòng'];
add(2,'Самостоятельная: eng или ong?',`${hd('','','Самостоятельная: eng или ong? Покажи 1 или 2','left')}
  <div class="c12sc"><div class="nk c12sl"><span class="c12f">1</span><b class="n0">eng</b><small>губы спокойные</small></div><div class="nk c12sl"><span class="c12f">2</span><b class="ng">ong</b><small>губы круглые</small></div></div>
  <div class="c12sa">${SC.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="rv">${fe(s)}<em>${/ong$/.test(plain(s))?2:1}</em></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь 1 или 2. По клику открывается ответ</div>`);

/* ===== 3. Новое: 谁 и семья ===== */
add(3,'Альбом 小美: кто это?',`<div class="c14hook">
  <div class="c14book nk"><div class="c14pg l">${pol('xiaomei','我叫小美！')}</div><div class="c14pg r">${pol('gege')}</div></div>
  <div class="c14hq"><div class="c14big rv"><span class="z">他是<em>谁</em>？</span><span class="pyn">${tp('tā shì shéi?')}</span><small>Кто он?</small></div>
   <div class="c14big ans rv"><span class="z">他是我<em>哥哥</em>。</span><span class="pyn">${tp('tā shì wǒ gēge.')}</span><small>Он мой старший брат.</small></div></div></div>`,'c12full');
add(3,'谁 — кто?',`${hd('','','谁 shéi — «кто?»','left')}
  <div class="c14wh">
   <div class="nk c14wr"><span class="z">他是<em>谁</em>？</span><span class="pyn">${tp('tā shì shéi?')}</span><small>Кто он?</small></div>
   <div class="nk c14wr rv"><span class="z">他是<em>我哥哥</em>。</span><span class="pyn">${tp('tā shì wǒ gēge.')}</span><small>Он мой старший брат.</small></div>
   <div class="c12note nk rv">Вопросительное слово стоит <b>там же, где ответ</b> — как <span class="z">什么</span> в <span class="z">你叫什么名字？</span> Порядок слов не меняем!</div>
   <div class="c12tn nk rv"><b>tā shì shéi</b> — тоны 1 · 4 · 2</div></div>`);
// разбор знака: [знак, черты ключа (розовый), черты второй части (синий), части, история]
const hzSlide=(c,py,ru,k1,k2,parts,story)=>`${hd('','',`${c} ${py} — ${ru}`,'left')}
  <div class="c12hz one">
   <div class="nk c12hc">${hzK(c,k1,250,'#C3C8DA','#FF5C8A',k2,'#5B6BD8')}<div class="c12hp">${parts}</div></div>
   <div class="c12story nk rv"><div class="c12st">Из чего состоит</div>${story}</div></div>`;
const part=(z,col,t)=>`<b class="z" style="color:${col}">${z}</b><small>${t}</small>`;
const PL='<i>+</i>';
add(3,'谁 — ключи',hzSlide('谁','shéi','кто?',[0,1],[2,3,4,5,6,7,8,9],
 part('讠','#FF5C8A','ключ «речь»')+PL+part('隹','#5B6BD8','ключ «птица»'),
 `<p><b style="color:#FF5C8A">讠</b> «речь» — «кто?» мы <b>спрашиваем словами</b>.</p>
  <p class="rv"><b style="color:#5B6BD8">隹</b> zhuī — тоже ключ: древний рисунок <b>птицы с коротким хвостом</b>. В 谁 он подсказывает <b>звучание</b>.</p>`));
const FAM=[['gege','哥哥','gēge','старший брат','старше меня','他'],['jiejie','姐姐','jiějie','старшая сестра','старше меня','她'],['didi','弟弟','dìdi','младший брат','младше меня','他'],['meimei','妹妹','mèimei','младшая сестра','младше меня','她']];
add(3,'Семья растёт: братья и сёстры',`${hd('','','Семья 小美 растёт: братья и сёстры','left')}
  <div class="c14fam">${FAM.map(([k,z,p,r,o],i)=>`<div class="nk c14fm${i?' rv':''}">${pol(k)}<span class="z">${z}</span><span class="pyn">${tp(p)}</span><b>${r}</b><small class="${o==='старше меня'?'up':'dn'}">${o==='старше меня'?'↑':'↓'} ${o}</small></div>`).join('')}</div>`);
add(3,'哥 — ключи',hzSlide('哥','gē','старший брат',[0,1,2,3,4],[5,6,7,8,9],
 part('可','#FF5C8A','kě')+PL+part('可','#5B6BD8','kě'),
 `<p>Два одинаковых знака <b>可</b> kě — звучит похоже на <b>gē</b>.</p>
  <p class="rv"><b>可</b> = <b>丁</b> «гвоздь» + <b>口</b> «рот». Ключ всего знака — <b>口</b>, но со смыслом «брат» он <b>не связан</b>: здесь это подсказка к звучанию.</p>`));
add(3,'姐 — ключи',hzSlide('姐','jiě','старшая сестра',[0,1,2],[3,4,5,6,7],
 part('女','#FF5C8A','ключ «женщина» — знакомый!')+PL+part('且','#5B6BD8','qiě'),
 `<p><b style="color:#FF5C8A">女</b> «женщина» — сестра <b>девочка</b>. Этот ключ вы знаете по 妈 и 她!</p>
  <p class="rv"><b style="color:#5B6BD8">且</b> qiě — древний рисунок <b>подставки</b>. Здесь он подсказывает <b>звучание</b>: qiě — jiě.</p>`));
add(3,'弟 — ключи',hzSlide('弟','dì','младший брат',[2,3,4],[0,1,5,6],
 part('弓','#FF5C8A','ключ «лук»')+PL+part('丷丨丿','#5B6BD8','палка'),
 `<p>Древний рисунок: <b>верёвка</b>, намотанная на <b>палку</b> виток за витком — <b>по порядку</b>.</p>
  <p class="rv">Ключ <b style="color:#FF5C8A">弓</b> «лук» — это витки верёвки. По порядку рождения он после меня — <b>младший брат</b>.</p>`));
add(3,'妹 — ключи',hzSlide('妹','mèi','младшая сестра',[0,1,2],[3,4,5,6,7],
 part('女','#FF5C8A','ключ «женщина» — знакомый!')+PL+part('未','#5B6BD8','wèi «ещё не»'),
 `<p><b style="color:#FF5C8A">女</b> «женщина» — сестра <b>девочка</b>.</p>
  <p class="rv"><b style="color:#5B6BD8">未</b> wèi = <b>木</b> «дерево» + ещё одна черта сверху: <b>молодые ветки, которые ещё не выросли</b>. Младшая сестра ещё не выросла! И wèi подсказывает <b>звучание</b>: mèi.</p>`));
add(3,'Пропись: 谁 哥 姐 弟 妹',`${hd('','','Пропись: 谁 · 哥 · 姐 · 弟 · 妹 — пиши на листочке','left')}
  <div class="c14pw">${NEWZ.map(c=>`<div class="nk"><div class="hzw" data-hz="${c}" data-size="200"></div><button class="btn" data-replay="${c}">↻ Ещё раз</button></div>`).join('')}</div>
  <div class="c12note sm">Каждый знак — по 3 раза: смотри порядок черт и пиши</div>`);
add(3,'Задание № 5 — пропись',cab([[5,'Пропись: 谁 哥 姐 弟 妹','Смотри, обведи 2 раза и напиши по памяти — каждый знак']],'Работаем в кабинете: задание № 5'));
// альбом: учитель спрашивает 他是谁？/她是谁？ — ребёнок отвечает по фото в микрофон
const ALB=[['baba','他','爸爸','bàba','Lǐ Dàmíng'],['mama','她','妈妈','māma','Wáng Lì'],['gege','他','哥哥','gēge','Dàlóng'],['jiejie','她','姐姐','jiějie','Nàna'],['didi','他','弟弟','dìdi','Dōngdong'],['meimei','她','妹妹','mèimei','Tiántian']];
add(3,'Альбом 小美: 他是谁？',`${hd('','','Альбом 小美: 他是谁？她是谁？ — отвечаем по очереди','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c14alb">${ALB.map(([k,t,z,p])=>`<div class="nk">${pol(k)}<div class="c14aq"><span class="z">${t}是谁？</span></div><div class="c14aa rv"><span class="z">${t}是我${z}。</span><span class="pyn">${tp(t==='他'?'tā':'tā')} ${tp('shì wǒ '+p+'.')}</span></div></div>`).join('')}</div>`);
add(3,'Альбом 小美: как зовут?',`${hd('','','А как зовут? 他叫什么名字？','left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>
  <div class="c14alb">${ALB.map(([k,t,z,p,nm])=>`<div class="nk">${pol(k)}<div class="c14aq"><span class="z">${t}叫什么名字？</span></div><div class="c14aa rv"><span class="z">${t}叫</span> <span class="pyn">${tp(nm)}</span></div></div>`).join('')}</div>
  <div class="c12note sm">Имена — пиньинем: их не нужно учить</div>`);
const SC2=[['didi',['哥哥','弟弟','妹妹'],2],['jiejie',['妈妈','妹妹','姐姐'],3],['gege',['哥哥','爸爸','弟弟'],1],['meimei',['姐姐','妹妹','妈妈'],2],['baba',['弟弟','哥哥','爸爸'],3]];
add(3,'Самостоятельная: кто это?',`${hd('','','Самостоятельная: кто это у 小美? Покажи 1, 2 или 3','left')}
  <div class="c14sc">${SC2.map(([k,v,a],i)=>`<div class="nk"><span class="c12n">${i+1}</span>${pol(k)}<div class="c14v">${v.map((w,j)=>`<div><b>${j+1}</b><span class="z">${w}</span>${j+1===a?'<i class="rv">✓</i>':''}</div>`).join('')}</div></div>`).join('')}</div>
  <div class="c12note sm">По клику подсвечивается правильный ответ</div>`);
add(3,'Задания № 6 и № 7',cab([[6,'Семейный альбом','Кто на фото? Подпиши фото в альбоме 小美'],[7,'Собери фразу','他是谁？ 她是我姐姐。 你哥哥叫什么名字？ — из плиток']],'Работаем в кабинете: задания № 6 и № 7'));
add(3,'Задание № 8 — мемори (запас)',cab([[8,'Мемори (запасная игра)','Если осталось время: пары иероглиф + перевод, и новые слова тоже']],'Если осталось время: задание № 8'));

/* ===== 4. конец ===== */
add(4,'Урок окончен',`<div class="c11cov"><div class="c11cl"><div class="k2">Урок 14</div><div class="c11ct">Урок окончен!</div>
  <div class="c11cs">Узнали: <span class="z" style="font-size:34px;color:#5B6BD8">他是谁？</span><br>и семью: 哥哥 · 姐姐 · 弟弟 · 妹妹</div></div>
  <div class="c12cg">${OUR.map(z=>`<div class="nk"><span class="z">${z}</span></div>`).join('')}${NEWZ.map(z=>`<div class="nk c11cn"><span class="z">${z}</span></div>`).join('')}</div></div>`);

}
