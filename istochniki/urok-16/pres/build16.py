# Урок 16, презентация: base10.html (движок урока 10/11) + slides16.js + s11.css + s12.css.
# python3 build14.py [папка пакетов /tmp/claude-0/fonts]  (npm: lxgw-wenkai-gb-web 1.530.0 → gb/, hanzi-writer 3.7.3 и hanzi-writer-data 2.0.1 → hw/)
# Пишет index.html сюда и в site/urok-16/ и public/urok-16/ (+ img/). Звука в презентации нет: учитель говорит сама.
import os, re, io, sys, json, base64, shutil
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from fixfonts import fix as fixfonts
from fontTools.ttLib import TTFont
from fontTools import subset
H = os.path.dirname(os.path.abspath(__file__)); U11 = os.path.join(H, '..', '..', 'urok-11')
D = (sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/fonts').rstrip('/') + '/'
r = lambda p: open(p, encoding='utf-8').read()
s = r(os.path.join(U11, 'base10.html'))
a = s.index('/* ===================== УРОК 10 · ДЕТЕКТИВНАЯ'); b = s.index('/* ---------- engine ---------- */')
s = s[:a] + r(os.path.join(H, 'slides16.js')) + '\n\n' + s[b:]
i = s.index('</style>\n\n<div id="stage">'); s = s[:i] + r(os.path.join(U11, 's11.css')) + r(os.path.join(H, 's12.css')) + r(os.path.join(H, 's14.css')) + r(os.path.join(H, 's15.css')) + r(os.path.join(H, 's16.css')) + s[i:]
s = s.replace('<title>Урок 10 — Детективная история</title>', '<title>Урок 16 — 我有… 我没有…</title>')
s = s.replace("'lesson10-slide'", "'lesson16-slide'").replace('gruppa-deti-sait/urok-10/', 'gruppa-deti-sait/urok-16/')
assert 'lesson10' not in s
s = s.replace('<script src="audio-map.js"></script>\n', '')
# объёмные иероглифы (three.js, собран из hz3d.src.js)
q = s.index('<script src="https://cdnjs'); s = s[:q] + '<script>' + r(os.path.join(H, 'hz3d.js')) + '</script>\n' + s[q:]
# «На сцене»: альбом ребёнка из ДЗ 14 (код и вид альбома берём прямо из ДЗ 14, картинки фона — из site/dz-14/img/)
D14 = os.path.join(H, '..', '..', 'dz-14')
t9 = r(os.path.join(D14, 't9.js')); albjs = t9[t9.index('const FAMD='):t9.index('// сжимаем фото')]
oldimg = "const AIMG=/\\/uchitel/.test(location.pathname)?'../img/':'img/';"
assert oldimg in albjs, 'AIMG'; albjs = albjs.replace(oldimg, "const AIMG='../dz-14/img/';")
c14 = r(os.path.join(D14, 'dz14.css')); albcss = ':root{--o-mu:#7D86A3;--o-t:#3D4560;--o-sh1:#C5CBD8}\n' + c14[c14.index('/* сам альбом */'):c14.index('/* 10.')]
i = s.index('</style>\n\n<div id="stage">'); s = s[:i] + albcss + s[i:]
glue = "const esc=s=>String(s==null?'':s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));const meName=()=>({hz:'…',py:[],ru:''});const IC={ok:''};const S={};\n"
s = s + '\n<script>\n(function(){\n' + glue + albjs + '\nwindow.bookHTML=bookHTML;window.bookMount=bookMount;window.esc=window.esc||esc;})();\n' + r(os.path.join(H, 'alb15.js')) + '</script>\n'

# шрифт LXGW: подмножества из woff2-частей пакета
hz = {c for c in s if ord(c) > 0x2E7F} | set('，。！？：；、（）·…—')
GB = D + 'gb/package/lxgwwenkaigb-regular/'
rmin = r(GB + 'result.min.css'); need = set(hz); faces = []
def sub_font(path, text):
    f = TTFont(path); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.ignore_missing_unicodes = True
    ss = subset.Subsetter(o); ss.populate(text=text); ss.subset(f); bio = io.BytesIO(); f.flavor = 'woff2'; f.save(bio); return bio.getvalue()
for m in re.finditer(r'url\((\d+)\.woff2\)[^}]*unicode-range:([^;}]+)', rmin):
    cps = set()
    for rg in m.group(2).split(','):
        rg = rg.strip()[2:]; x, y = (rg.split('-') + [None])[:2]; x = int(x, 16); y = int(y, 16) if y else x
        cps.update(c for c in need if x <= ord(c) <= y)
    if cps:
        faces.append("@font-face{font-family:'LXGW WenKai GB';src:url(data:font/woff2;base64,%s) format('woff2');font-display:block}" % base64.b64encode(sub_font(GB + m.group(1) + '.woff2', ''.join(cps))).decode())
        need -= cps
miss = {c for c in need if ord(c) > 0x2FFF and c not in '，。！？：；、（）'}
if miss: print('НЕТ В ШРИФТЕ:', ''.join(sorted(miss)))
old = "@font-face{font-family:'LXGW WenKai GB';src:url(data:font/woff;base64,__FONT_GB__) format('woff');font-display:block}"
assert old in s; s = s.replace(old, '\n'.join(faces))
HW = r(D + 'hw/hanzi-writer-3.7.3/package/dist/hanzi-writer.min.js')
hzd = {c: json.load(open(D + 'hw/hanzi-writer-data-2.0.1/package/' + c + '.json', encoding='utf-8')) for c in '你我好叫妈爸他她们吗是不什么名字谁哥姐弟妹有没和'}
s = s.replace('__HW__', HW).replace('__HZDATA__', json.dumps(hzd, ensure_ascii=False))
s, nf = fixfonts(s)
open(os.path.join(H, 'index.html'), 'w', encoding='utf-8').write(s)
for root in (os.path.join(H, '..', '..', '..', 'public'), os.path.join(H, '..', '..', '..', '..', 'gruppa-deti-sait', 'site')):
    if os.path.isdir(root):
        d = os.path.join(root, 'urok-16'); os.makedirs(os.path.join(d, 'img'), exist_ok=True)
        shutil.copyfile(os.path.join(H, 'index.html'), os.path.join(d, 'index.html'))
        for f in os.listdir(os.path.join(H, 'img')):
            if not f.endswith('.png'): shutil.copyfile(os.path.join(H, 'img', f), os.path.join(d, 'img', f))
print('KB', len(s) // 1024, 'иероглифов', len(hz))
