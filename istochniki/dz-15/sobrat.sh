#!/bin/sh
# Собирает tasks.part.js из частей (порядок важен)
cd "$(dirname "$0")"
for f in t0.js t_pp.js t_sky.js t3.js t_dj.js t_ton.js t_ask.js t_tr.js t_lad.js t_mem.js t_mj.js t_end.js; do cat "$f"; echo; done > tasks.part.js
