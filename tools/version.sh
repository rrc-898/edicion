#!/usr/bin/env bash
# Pone un número de versión nuevo en los enlaces al CSS y al JS de index.html,
# para que el navegador no use la copia antigua que guarda en caché (GitHub Pages: 10 min).
# Uso: tools/version.sh  (antes de cada commit que se vaya a publicar)
set -euo pipefail
cd "$(dirname "$0")/.."
v=$(date +%Y%m%d%H%M)
sed -i -E "s#(assets/(css/estilo\.css|js/datos\.js|js/app\.js))(\?v=[0-9]+)?\"#\1?v=$v\"#g" index.html
grep -o 'assets/[a-z]*/[a-z]*\.\(css\|js\)?v=[0-9]*' index.html
