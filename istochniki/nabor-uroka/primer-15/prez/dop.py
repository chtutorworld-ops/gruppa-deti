# Урок 15, своё в презентации: «На сцене» — альбом ребёнка из ДЗ 14 (код и вид альбома берём прямо из ДЗ 14, фото — из site/dz-14/img/)
import os
def dop(s, ctx):
    rd = ctx['rd']; D14 = os.path.join(ctx['ROOT'], 'istochniki', 'dz-14')
    t9 = rd(os.path.join(D14, 't9.js')); albjs = t9[t9.index('const FAMD='):t9.index('// сжимаем фото')]
    oldimg = "const AIMG=/\\/uchitel/.test(location.pathname)?'../img/':'img/';"
    assert oldimg in albjs, 'AIMG'; albjs = albjs.replace(oldimg, "const AIMG='../dz-14/img/';")
    c14 = rd(os.path.join(D14, 'dz14.css')); albcss = ':root{--o-mu:#7D86A3;--o-t:#3D4560;--o-sh1:#C5CBD8}\n' + c14[c14.index('/* сам альбом */'):c14.index('/* 10.')]
    i = s.index('</style>\n\n<div id="stage">'); s = s[:i] + albcss + s[i:]
    glue = "const esc=s=>String(s==null?'':s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));const meName=()=>({hz:'…',py:[],ru:''});const IC={ok:''};const S={};\n"
    return s + '\n<script>\n(function(){\n' + glue + albjs + '\nwindow.bookHTML=bookHTML;window.bookMount=bookMount;window.esc=window.esc||esc;})();\n' + rd(os.path.join(ctx['P'], 'alb15.js')) + '</script>\n'
