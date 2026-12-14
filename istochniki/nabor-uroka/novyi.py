# Заготовка нового урока из набора: python3 novyi.py 16 [memo kit tones …]
# Создаёт istochniki/urok-16/ : urok.json, dannye.js (с образцами данных выбранных модулей), uchitel-prez.html, prez/slaydy.js, img/, prez/img/.
# Данные-образцы берутся из шапок модулей — их надо заменить на материал урока. Ничего не выкладывает.
import json, os, re, sys
KIT = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) < 2: sys.exit('python3 novyi.py <номер урока> [модули…]')
N = int(sys.argv[1]); mods = sys.argv[2:] or ['memo', 'kit', 'tones']
U = os.path.join(KIT, '..', 'urok-%d' % N)
if os.path.exists(os.path.join(U, 'urok.json')): sys.exit('уже есть: ' + U)
os.makedirs(os.path.join(U, 'img'), exist_ok=True); os.makedirs(os.path.join(U, 'prez', 'img'), exist_ok=True)
# наши иероглифы: из последнего урока, собранного набором (или из примера)
src = sorted([d for d in os.listdir(os.path.join(KIT, '..')) if re.fullmatch(r'urok-\d+', d) and os.path.exists(os.path.join(KIT, '..', d, 'dannye.js'))], key=lambda d: int(d[5:]))
dsrc = os.path.join(KIT, '..', src[-1], 'dannye.js') if src else os.path.join(KIT, 'primer-15', 'dannye.js')
hz = next(l for l in open(dsrc, encoding='utf-8') if l.startswith('const HZ=['))
d = ['/* ===== Урок %d · данные заданий. Только данные: без вызова функций (можно HZ.concat). ===== */' % N,
     '// наши иероглифы (взято из %s) — ДОБАВЬ новые знаки прошлого урока: [знак, пиньинь без тона, тон, перевод]' % os.path.relpath(dsrc, KIT), hz.rstrip(), '']
tasks = []
for i, m in enumerate(mods, 1):
    p = os.path.join(KIT, 'zadaniya', 'moduli', m + '.js')
    if not os.path.exists(p): sys.exit('нет модуля ' + m + '. Есть: ' + ', '.join(sorted(f[:-3] for f in os.listdir(os.path.dirname(p)) if f.endswith('.js'))))
    head = open(p, encoding='utf-8').read().split('*/')[0]
    title = re.search(r'«([^»]+)»', head).group(1)
    d.append('/* № %d %s — формат данных (из шапки модуля), ЗАМЕНИ образец на материал урока:' % (i, m))
    d += ['   ' + l.strip() for l in head.split('Данные (dannye.js):')[1].split('TASKS:')[0].strip().split('\n')]
    d.append('*/\n')
    tasks.append({'id': m, 't': title, 's': 'что делаем — одной строкой', 'emo': '⭐'})
open(os.path.join(U, 'dannye.js'), 'w', encoding='utf-8').write('\n'.join(d) + '\n')
cfg = {'n': N, 'hw': 'u%d' % N, 'zh': '汉', 'small': 'Повторение: … Новое: …', 'startH': 'Тема урока', 'startP': 'Сначала повторяем …, потом новое: … Делай по номерам.',
       'prezTitle': 'Урок %d — тема' % N, 'tip': 'Задания: повторение — 1 … · 2 …; новое — 3 …', 'tasks': tasks}
open(os.path.join(U, 'urok.json'), 'w', encoding='utf-8').write(json.dumps(cfg, ensure_ascii=False, indent=1) + '\n')
open(os.path.join(U, 'uchitel-prez.html'), 'w', encoding='utf-8').write(
    '<div class="kr"><div class="kh"><b>Презентация: что говорить</b><span>в презентации звука нет — слоги и фразы говорите вы; в скобках — верный ответ</span></div>\n'
    ' <div class="kn">\n <b>Разгон «Какой тон?»:</b> 1. <b>…</b> (1) · …<br>\n <b>Дальше задания № 1 и № 2 в кабинете</b>, потом: …\n </div></div>\n')
open(os.path.join(U, 'prez', 'slaydy.js'), 'w', encoding='utf-8').write('''/* ===== Урок %d · слайды. Блоки — BL.* из nabor-uroka/prez/bloki.js (витрина: primer-bloki). Свой слайд — add(блок,'название',`html`) ===== */
{
B.length=0;B.push('Начало','1. Повторение','2. Новое','Конец');
add(0,'Обложка',BL.cover({n:%d,title:'Тема',sub:'…',right:BL.hzGrid(['你','我'])}));
add(0,'Задания урока по QR-коду',BL.qr(%d,[%s]));
add(1,'Разгон: какой тон?',BL.razgonTon(['bīng','fǎng','tàng','míng']));
add(1,'Задание № 1',BL.cab([[1,'%s','…']],'Работаем в кабинете: задание № 1'));
add(3,'Урок окончен',BL.end({n:%d,sub:'…'}));
}
''' % (N, N, N, ','.join("[%d,'%s']" % (i, t['t']) for i, t in enumerate(tasks, 1)), tasks[0]['t'], N))
print('создано:', os.path.relpath(U, KIT)); print('дальше: заполнить dannye.js, urok.json, prez/slaydy.js → python3 sobrat.py ../urok-%d' % N)
