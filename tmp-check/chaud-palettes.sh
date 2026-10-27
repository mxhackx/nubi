#!/bin/sh
# Garde de la loi du 2026-10-23 : la MÊME signature de couleurs, avant (froid-*)
# et après (chaud-*), sur les mêmes routes et le même gabarit.
export PATH=/home/ares/.nvm/versions/node/v24.18.1/bin:/usr/local/bin:/usr/bin:/bin
cd /home/ares/nubi || exit 1
E=$(cat tmp-check/couleurs.expr)
for r in "acceuil:" "club:/club" "terrasse:/terrasse" "restaurant:/restaurant" \
         "carte:/carte" "book:/book" "privatisation:/privatisation" \
         "blog:/blog" "contact:/contact" "gallery:/galerie"; do
  name=${r%%:*}
  path=${r#*:}
  W=1440 H=900 EXPR="$E" node tmp-check/mesure.mjs "http://localhost:3055${path}" -1 \
    > "tmp-check/palettes/chaud-${name}.json" 2> "tmp-check/palettes/chaud-${name}.err"
  printf '%s %s o %s err\n' "$name" "$(wc -c < tmp-check/palettes/chaud-${name}.json)" "$(wc -c < tmp-check/palettes/chaud-${name}.err)"
done
