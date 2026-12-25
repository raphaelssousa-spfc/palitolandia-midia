#!/usr/bin/env bash
# render em blocos de 120 quadros com timeout (evita travar o chrome)
P=$1; LAST=$2; cd /home/claude/palitolandia-midia/motor/$P
for try in 1 2 3 4 5 6; do
  for a in $(seq 0 120 $LAST); do b=$((a+119)); [ $b -gt $LAST ] && b=$LAST
    RESUME=1 timeout 420 node render.mjs frames "$a-$b" 2>&1 | grep -v "^PAGE" | tail -1
  done
  [ $(ls frames | wc -l) -ge $((LAST+1)) ] && break
done
echo FIM $(ls frames | wc -l)
