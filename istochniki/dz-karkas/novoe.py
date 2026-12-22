# Новое ДЗ из каркаса: заготовка папки istochniki/dz-N/ БЕЗ чтения прошлых ДЗ.
#   python3 dz-karkas/novoe.py 18 "有 没有 和" diktant lesenka propis:3 fraza kartochki madzhong:opt memori:opt
#   модуль:3  — модуль на 3 задания подряд (так делают пропись: по заданию на каждый новый знак)
#   модуль:opt — задание «по желанию» (в % и «не доделано» не входит; ставить в конец)
# Делает: dz.json (номер, задания по порядку, заглушки текста), копии файлов модулей (данные в начале каждого
# файла — заменить на материал этого урока), img/ для модулей, которым нужны фото. Потом:
#   1) заполнить dz.json (названия, подзаголовок, lead, cherty, zvuk, kabinet_podskazka) и данные в модулях;
#   2) python3 dz-karkas/build.py dz-N ; 3) проверяющий (tests/dz-karkas.js + глубокий тест) ; 4) --vylozhit.
import json, os, shutil, sys

KAR = os.path.dirname(os.path.abspath(__file__)); ISTO = os.path.dirname(KAR)
# id: (файлы по порядку, run, название-заглушка, эмодзи, что нужно ещё)
KATALOG = {
 'dva-zvuka':        (['dva-zvuka.js'], 'dict()', 'X или Y? (пара звуков, которую путают) → финаль', '👂', 'данные DJ/JF; голос диктанта audio/dict/'),
 'diktant':          (['diktant.js'], 'dk()', 'Диктант: слог и тон', '👂', 'данные DK [пиньинь, иероглиф для звука]; голос диктанта'),
 'ton-3s':           (['ton-3s.js'], 'tone3()', 'Тон за 3 секунды', '⏱️', 'карточки из знакомых иероглифов'),
 'rakety':           (['rakety-fon.js', 'rakety.js'], 'rockets()', 'Разбей ракеты нужного тона', '🚀', 'данные RK — только повторение, без 不'),
 'podpishi-pinyin':  (['podpishi-pinyin.js'], 'sign()', 'Подпиши пиньинь и тоны', '✏️', 'SG_TEXT — связный текст из пройденного, SG_RU'),
 'lesenka':          (['lesenka.js'], 'lad()', 'Лесенка: 8 ступенек', '🪜', 'LW слова, LLOOK похожие, cherty — эти знаки'),
 'slaydy-novyh':     (['propis.js', 'slaydy-novyh.js'], 'ex()', 'Новые иероглифы: из чего состоят', '📖', 'EXS/EXQ + PRD/PRG из propis.js (разбор частей)'),
 'novye-po-odnomu':  (['novye-po-odnomu.js'], 'learn()', 'Новые слова по одному: разбор → пример → пропись', '📖', 'LN — по слайду на слово, сразу пропись'),
 'propis':           (['propis.js'], 'propis({n})', 'Пишем …', '✍️', 'PRD[номер задания] = [знак, пиньинь, перевод, …], PRG — цвета частей'),
 'kotel':            (['kotel.js'], 'kotel()', 'Котёл ключей', '⚗️', 'рецепты в kat/alch.js (dz.json "kat":["alch.js"])'),
 'kartochki':        (['kartochki.js'], 'kit()', 'Карточки: иероглиф + пиньинь + перевод', '🃏', 'KIT'),
 'fraza':            (['fraza.js'], 'sq()', 'Собери фразу', '🧩', 'SQ [русский, плитки, лишние, знак]; SQPY пиньинь новых'),
 'sprosi-golosom':   (['sprosi-golosom.js'], 'ask()', 'Спроси голосом', '🎙️', 'TLK реплики, ответы голосом 小美 (audio/girl, tools/audio-girl.txt), фото img/f-*.webp'),
 'perevod-palcem':   (['perevod-palcem.js'], 'trans()', 'Переведи и напиши пальцем', '✍️', 'TR фразы, TRC пиньинь+смысл каждого знака'),
 'memori':           (['memori.js'], 'memo()', 'Мемори', '🃏', 'MEM пары'),
 'madzhong':         (['madzhong.js'], 'mahjong()', 'Маджонг ключей', '🀄', 'MJK ключи, MJT кости, MJI; на телефоне меньше костей'),
 'melodiya':         (['melodiya.js'], 'mel()', 'Мелодия фразы', '🎼', 'MLF фразы [пиньинь, перевод], MLR раунды [верная, ловушка, ловушка]; звук фраз — audio-list.txt'),
 'tony-dialog':      (['tony-dialog.js'], 'tones()', 'Расставь тоны в диалоге', '🎯', 'TD диалог [кто, перевод, [[слоги, тоны, перевод]]], TPART части'),
 'tetrad':           (['tetrad.js'], 'tetr()', 'Тетрадь 小美 с ошибками', '📓', 'TTE/TTX/TTP; в "cherty" — и знаки, и неверные части'),
 'dom':              (['dom.js'], 'dom()', 'Заселяем дом', '🏠', 'DMR фразы 有/没有, DMW фото img/f-*.webp'),
 'jqx':              (['jqx.js'], 'jqx()', 'j, q или x?', '👂', 'правило j q x → слышит слог, выбирает инициаль; JQX_EX/JQX_POOL, голос диктанта'),
 'karty-tonov':      (['karty-tonov.js'], 'ktones()', 'Карточки тонов', '🎨', 'KT [знак, пиньинь с тоном, перевод]; ошибки — в конец'),
 'albom':            (['albom.js'], 'alb()', 'Альбом 小美: найди фото', '📸', 'ALR реплики голосом 小美 (audio-girl.txt), ALW фото img/f-*.webp'),
}
if len(sys.argv) < 4 or not sys.argv[1].isdigit():
    print(__doc__ if __doc__ else ''); print('Модули:'); [print(f'  {k:16} {v[2]} — {v[4]}') for k, v in KATALOG.items()]
    sys.exit('пример: python3 dz-karkas/novoe.py 18 "有 没有 和" diktant lesenka propis:3 fraza memori:opt')
N = int(sys.argv[1]); NAZV = sys.argv[2]
D = os.path.join(ISTO, f'dz-{N}')
if os.path.exists(os.path.join(D, 'dz.json')): sys.exit(f'{D}/dz.json уже есть — не затираю')
os.makedirs(D, exist_ok=True)
zad, files, notes = [], [], []
for arg in sys.argv[3:]:
    mid, _, opt = arg.partition(':')
    if mid not in KATALOG: sys.exit(f'нет модуля {mid}. Есть: {", ".join(KATALOG)}. Нужного нет — написать новый модуль (README, «Новый модуль»)')
    fl, run, t, e, note = KATALOG[mid]
    times = int(opt) if opt.isdigit() else 1
    for _ in range(times):
        n = len(zad) + 1
        zad.append({'t': t, 's': 'КОРОТКО: что делает ребёнок и на каком материале', 'e': e, 'modul': fl if len(fl) > 1 else fl[0], 'run': run.format(n=n), **({'opt': True} if opt == 'opt' else {})})
    for f in fl:
        if f not in files: files.append(f); shutil.copyfile(os.path.join(KAR, 'moduli', f), os.path.join(D, f))
    notes.append(f'{mid}: {note}')
    if mid in ('sprosi-golosom', 'dom', 'albom') and os.path.isdir(os.path.join(ISTO, 'dz-15', 'img')):
        shutil.copytree(os.path.join(ISTO, 'dz-15', 'img'), os.path.join(D, 'img'), dirs_exist_ok=True)
cfg = {
 'n': N, 'hw': f'dz{N}', 'zh': NAZV.strip()[:1], 'nazv': NAZV,
 'podzag': 'по порядку: что внутри, через « · »',
 'lead': 'Одно-два предложения ребёнку: что будет в ДЗ, от простого к трудному.',
 'kat': ['alch.js'] if 'kotel.js' in files else [],
 'cherty': '你我好叫妈爸他她们吗是不什么名字小美谁哥姐弟妹有没和',
 'zadaniya': zad,
 'kabinet_podskazka': 'Порядок заданий и решения Дарьи по этому ДЗ (одной строкой).',
 'zvuk': [[f'№ {i} {z["t"]}', 'чей голос (диктор / голос диктанта / 小美 / записи Дарьи)', 'ПОЛНЫЙ текст всего, что звучит, с пиньинем'] for i, z in enumerate(zad, 1)],
}
json.dump(cfg, open(os.path.join(D, 'dz.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'Готово: {D}\n  dz.json — {len(zad)} заданий; файлы: {", ".join(files)}')
print('Заменить данные (материал ЭТОГО урока, только пройденное):'); [print('  •', x) for x in notes]
print(f'Сборка: python3 dz-karkas/build.py dz-{N}   Проверка: node tests/dz-karkas.js http://localhost:8765/dz-{N}/')
