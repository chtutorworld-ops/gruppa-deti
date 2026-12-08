#!/bin/sh
# Собирает tasks.part.js из частей (порядок важен)
cd "$(dirname "$0")"
for f in t0.js t_pp.js t_sky.js t3.js t4.js t5.js t_lad.js t_mj.js t_nm.js t9.js t_end.js; do cat "$f"; echo; done > tasks.part.js
