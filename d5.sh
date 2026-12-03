#!/usr/bin/env bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "$DIR/lib.sh"
WB(){ docker exec "$C" sh -c "grep '^write_bytes' /proc/1/io | cut -d' ' -f2"; }
echo "################ D5: posição RUM ################"
N=100000; P=10
mjs "$DIR/d5_load.js"
docker exec "$C" sync; sleep 2
M=$(mjs "$DIR/d5_metrics.js"); eval "$M"; J0=$JOURNAL; O0=$OPLOG; W0=$(WB)
echo "== ANTES dos updates: write_bytes=$W0 journal=$J0 oplog=$O0"
mjs "$DIR/d5_update.js"
docker exec "$C" sync; sleep 2
W1=$(WB); M=$(mjs "$DIR/d5_metrics.js"); eval "$M"; J1=$JOURNAL; O1=$OPLOG
echo "== DEPOIS dos updates: write_bytes=$W1 journal=$J1 oplog=$O1"
M=$(mjs "$DIR/d5_space.js"); echo "$M"; eval "$M"

echo; echo "== AMPLIFICAÇÃO DE ESCRITA ($N docs x $P passadas de \$inc em 'temp', com índice em temp) =="
awk -v w=$((W1-W0)) -v n=$N -v p=$P -v avg=$AVGOBJ -v j=$((J1-J0)) -v o=$((O1-O0)) 'BEGIN{
  l8=n*p*8; ld=n*p*avg;
  printf "bytes realmente gravados (/proc/1/io write_bytes): %d\n", w;
  printf "  base 8 bytes (só o double):     %d  -> amplificação = %.1fx\n", l8, w/l8;
  printf "  base doc BSON (%d B/doc):       %d  -> amplificação = %.1fx\n", avg, ld, w/ld;
  printf "  componentes: journal=%d B (%.0f%%) | oplog (dados)=%d B | resto = checkpoints de páginas+índice\n", j, 100*j/w, o;
}'
echo; echo "== AMPLIFICAÇÃO DE ESPAÇO =="
awk -v s=$SIZE -v st=$STORAGE -v ix=$INDEX 'BEGIN{
  printf "size lógico=%d | storageSize=%d | totalIndexSize=%d\n", s, st, ix;
  printf "(storageSize + totalIndexSize) / size = %.2fx\n", (st+ix)/s }'

echo; echo "== AMPLIFICAÇÃO DE LEITURA (find temp > 30.75) =="
for mode in scan idx; do
  docker restart "$C" >/dev/null; wait_up
  { echo "const MODE='$mode';"; cat "$DIR/d5_read.js"; } > "$OUT/d5_read_$mode.js"
  mjs "$OUT/d5_read_$mode.js"
done
