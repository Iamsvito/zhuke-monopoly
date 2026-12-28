#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "需要先安裝 Node.js：https://nodejs.org/"; exit 1; }
exec node server/server.js --open "$@"
