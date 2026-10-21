#!/usr/bin/env bash
# Captures NUBI pages at two widths through headless Chrome.
# Usage: tmp-check/shots.sh <port> <outdir>
set -u
PORT="${1:-3055}"
OUT="${2:-tmp-check/shots}"
CHROME=/usr/bin/google-chrome
mkdir -p "$OUT"

shot() { # shot <width> <height> <name> <path>
  W="$1"; H="$2"; NAME="$3"; P="$4"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --no-sandbox \
    --force-device-scale-factor=1 \
    --window-size="$W,$H" \
    --screenshot="$OUT/${W}px-$NAME.png" \
    --virtual-time-budget=9000 \
    "http://localhost:$PORT$P" >/dev/null 2>&1
  echo "  $OUT/${W}px-$NAME.png"
}

for P in "/carte:carte" "/contact:contact" "/blog:blog" "/:home" "/privatisation:privatisation" "/about:about"; do
  path="${P%%:*}"; name="${P##*:}"
  shot 1440 900 "$name" "$path"
done
