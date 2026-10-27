#!/bin/sh
# Garde visuelle + contraste rendu de la loi chaude (2026-10-23).
export PATH=/home/ares/.nvm/versions/node/v24.18.1/bin:/usr/local/bin:/usr/bin:/bin
cd /home/ares/nubi || exit 1
C=$(cat tmp-check/contrastes.expr)
echo "===== CONTRASTES DU CHROME ====="
for p in "" /club /terrasse /restaurant /carte /book /privatisation /contact; do
  printf '%-16s ' "${p:-/}"
  W=1440 H=900 EXPR="$C" node tmp-check/mesure.mjs "http://localhost:3055$p" -1 2>&1 | tail -1
done
echo "===== CAPTURES ====="
for r in / /club /terrasse /restaurant /carte /book; do
  n=$(echo "$r" | tr -d '/')
  n=${n:-acceuil}
  node tmp-check/shoot.mjs 3055 "$r" "chaud-1440-$n" 1440 900 0 1200 2400 >/dev/null 2>&1
  node tmp-check/shoot.mjs 3055 "$r" "chaud-390-$n" 390 844 0 >/dev/null 2>&1
  printf '%s fait\n' "$r"
done
