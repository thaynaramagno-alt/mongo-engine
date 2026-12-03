#!/usr/bin/env bash
# Funções comuns (use com: source lib.sh)
C=mongo-lab
_LIBDIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$_LIBDIR/out"; mkdir -p "$OUT"

# mongosh dentro do contêiner (aceita --eval ou stdin)
m(){ docker exec -i "$C" mongosh --quiet "$@"; }
# executa um arquivo .js dentro do contêiner
mjs(){ local f; f=$(basename "$1"); docker cp "$1" "$C:/tmp/$f" >/dev/null && docker exec "$C" mongosh --quiet "/tmp/$f"; }
# espera o mongod virar PRIMARY
wait_up(){ until docker exec "$C" mongosh --quiet --eval 'print(db.hello().isWritablePrimary)' 2>/dev/null | grep -q true; do sleep 1; done; }
