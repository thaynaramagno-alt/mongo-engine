#!/usr/bin/env bash
# Executa D1..D6 do zero e salva as saídas reais em out/
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "$DIR/lib.sh"
bash "$DIR/setup.sh"
{
  echo "data: $(date -u)"; echo "docker: $(docker --version)"
  echo -n "mongod: "; m --eval 'print(db.version())'
  m --eval 'const c=db.serverStatus().wiredTiger.cache; print("cache configurado (bytes):", String(c["maximum bytes configured"])); printjson(rs.status().members.map(x=>({name:x.name,state:x.stateStr})))'
} 2>&1 | tee "$OUT/00_ambiente.txt"
for d in d1 d2 d3 d4 d5 d6; do
  echo; echo ">>>>>>>>>> $d"; bash "$DIR/$d.sh" 2>&1 | tee "$OUT/$d.txt"
done
echo; echo "Pronto. Saídas em: $OUT"
