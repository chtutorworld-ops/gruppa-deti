#!/bin/sh
# Собирает tasks.part.js из частей (порядок важен)
cd "$(dirname "$0")"
for f in t0.js t1.js t_pp.js t_lad.js t_rec.js t_say.js t_end.js; do cat "$f"; echo; done > tasks.part.js
