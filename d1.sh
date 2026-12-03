#!/usr/bin/env bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "$DIR/lib.sh"
echo "################ D1: estrutura física ################"
R=$(mjs "$DIR/d1.js"); echo "$R"
COL=$(echo "$R" | sed -n 's/^COLFILE=//p'); IDX=$(echo "$R" | sed -n 's/^IDXFILE=//p'); AV=$(echo "$R" | sed -n 's/^AVFILE=//p')
echo; echo "== Arquivos no disco =="
docker exec "$C" sh -c "ls -l /data/db/$COL /data/db/$IDX /data/db/$AV"
for F in $COL $AV $IDX; do
  echo; echo "== 'A320' dentro de $F (offset em bytes) =="
  docker exec "$C" sh -c "grep -a -b -o A320 /data/db/$F | head -3" || true
done
OFF=$(docker exec "$C" sh -c "grep -a -b -o A320 /data/db/$COL | head -1 | cut -d: -f1")
if [ -n "$OFF" ]; then
  START=$(( OFF>40 ? OFF-40 : 0 ))
  echo; echo "== Bytes crus da página da coleção ao redor do documento ($COL) =="
  docker exec "$C" sh -c "od -A d -t x1z -j $START -N 112 /data/db/$COL"
fi
