#!/usr/bin/env bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "$DIR/lib.sh"
echo "################ D4: limpeza (pode levar ~3 min por causa do TTL) ################"
mjs "$DIR/d4.js"
