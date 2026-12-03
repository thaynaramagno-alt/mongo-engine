#!/usr/bin/env bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "$DIR/lib.sh"
cd "$DIR" && docker compose up -d
until docker exec "$C" mongosh --quiet --eval 'print(db.adminCommand({ping:1}).ok)' 2>/dev/null | grep -q 1; do sleep 1; done
docker exec "$C" mongosh --quiet --eval '
  try { rs.status() } catch(e) { rs.initiate({_id:"rs0",members:[{_id:0,host:"localhost:27017"}]}) }' >/dev/null
wait_up
echo "MongoDB pronto (replica set rs0, 1 nó)."
