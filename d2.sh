#!/usr/bin/env bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "$DIR/lib.sh"
echo "################ D2: escrita e durabilidade ################"

JS_STATS='
const N=v=>Number(String(v));
const l=db.serverStatus().wiredTiger.log;
const o=db.getSiblingDB("local").oplog.rs;
print("journal: log bytes written =",N(l["log bytes written"])," | log sync operations =",N(l["log sync operations"])," | entradas no oplog =",o.estimatedDocumentCount());
'
snap(){ echo "--- [$1]"; m --eval "$JS_STATS"; docker exec "$C" sh -c 'ls -l --time-style=full-iso /data/db/journal'; }

LOST=0
run_case(){
  local COLL=$1 J=$2
  echo; echo "################ coleção '$COLL' com writeConcern {w:1, j:$J} ################"
  m --eval "db.getSiblingDB('lab').getCollection('$COLL').drop(); print('coleção recriada')"
  snap "ANTES da carga"
  echo "--- última entrada do oplog:"
  m --eval 'printjson(db.getSiblingDB("local").oplog.rs.find().sort({$natural:-1}).limit(1).toArray())'
  local ACK="$OUT/d2_ack_${COLL}.txt"
  m --eval "const c=db.getSiblingDB('lab').getCollection('$COLL'); for(let i=1;i<=1000000;i++){ c.insertOne({seq:i,aviao:'A320',temp:27.9},{writeConcern:{w:1,j:$J}}); print(i); }" > "$ACK" 2>&1 </dev/null &
  local PID=$!
  sleep 3
  snap "DURANTE a carga (3 s) - o journal está crescendo"
  echo "--- kill -9 no mongod (é o PID 1 do contêiner)"
  docker kill -s KILL "$C" >/dev/null
  wait "$PID" 2>/dev/null
  local LAST; LAST=$(grep -E '^[0-9]+$' "$ACK" | tail -1); LAST=${LAST:-0}
  echo "último insert RECONHECIDO (ack) visto pelo cliente: seq=$LAST"
  local T; T=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  docker start "$C" >/dev/null; wait_up
  echo "--- log de recuperação do mongod (replay do journal desde o último checkpoint):"
  docker logs --since "$T" "$C" 2>&1 | grep -i -E "recover|replay|checkpoint" | cut -c1-320 | head -12
  local R; R=$(m --eval "const c=db.getSiblingDB('lab').getCollection('$COLL'); const x=c.find().sort({seq:-1}).limit(1).toArray(); print(c.countDocuments({})+' '+(x.length?x[0].seq:0))")
  local CNT=${R% *} MAX=${R#* }
  LOST=$(( LAST - MAX )); [ "$LOST" -lt 0 ] && LOST=0
  echo "após recuperar: documentos=$CNT | maior seq=$MAX"
  echo ">>> inserts reconhecidos e PERDIDOS: $LOST"
}

for t in 1 2 3; do run_case rapido false; [ "$LOST" -gt 0 ] && break; echo "(nada perdido nesta tentativa; repetindo)"; done
run_case seguro true
