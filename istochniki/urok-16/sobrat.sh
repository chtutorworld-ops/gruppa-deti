#!/bin/sh
# Собирает tasks.part.js из частей (порядок важен)
cd "$(dirname "$0")"
for f in t0.js t_sky.js t_kit.js t_dj.js t_yw.js t_31.js t_pr.js t_sq.js t3.js t_mem.js t_end.js; do cat "$f"; echo; done > tasks.part.js
