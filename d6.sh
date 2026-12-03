#!/usr/bin/env bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "$DIR/lib.sh"
echo "################ D6: extensão (busca textual) ################"
R=$(mjs "$DIR/d6.js"); echo "$R"
TXT=$(echo "$R" | sed -n 's/^TXTFILE=//p'); IDX=$(echo "$R" | sed -n 's/^IDXFILE=//p')
echo; echo "== Onde moram os dados? (arquivos separados, ambos gerenciados pelo WiredTiger) =="
docker exec "$C" sh -c "ls -l /data/db/$TXT /data/db/$IDX"
echo; echo "== 'temperatura' no arquivo da COLEÇÃO ($TXT) =="
docker exec "$C" sh -c "grep -a -b -o 'temperatura' /data/db/$TXT | head -3" || true
echo; echo "== 'temperatura' no arquivo do ÍNDICE de texto ($IDX) =="
docker exec "$C" sh -c "grep -a -b -o 'temperatura' /data/db/$IDX | head -3" || true
echo; echo "Conclusão: índice no próprio mongod, atualizado na mesma transação da escrita (sem janela de inconsistência)."
