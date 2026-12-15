#!/bin/sh
# Собирает tasks.part.js из частей (порядок важен)
cd "$(dirname "$0")"
for f in t0.js t_pp.js t_lad.js t_dk.js t_pr.js t_ex.js t_kot.js t_sq.js t_kit.js t_mj.js t_end.js; do cat "$f"; echo; done > tasks.part.js
