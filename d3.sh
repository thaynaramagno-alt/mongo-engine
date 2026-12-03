#!/usr/bin/env bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "$DIR/lib.sh"
echo "################ D3: concorrência e versões ################"
mjs "$DIR/d3.js"
