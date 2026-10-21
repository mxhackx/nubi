#!/usr/bin/env bash
# Fabrique un clip de 6 s à partir de photos du lieu : trois plans de 2,4 s,
# fondu enchaîné de 0,6 s, léger travelling avant.
# Usage: clip.sh <sortie.mp4> <L> <h> <img1> <img2> <img3>
set -euo pipefail
out="$1"; W="$2"; H="$3"; shift 3
imgs=("$@")
n=${#imgs[@]}

ins=()
for img in "${imgs[@]}"; do ins+=(-loop 1 -t 2.4 -i "public/images/$img.webp"); done

pre=""
for ((i=0;i<n;i++)); do
  pre+="[$i:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},zoompan=z='min(1+0.07*on/58,1.07)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=24,setsar=1,format=yuv420p[v$i];"
done

chain=""
prev="v0"
for ((i=1;i<n;i++)); do
  off=$(awk -v i="$i" 'BEGIN{printf "%.1f", i*1.8}')
  chain+="[${prev}][v${i}]xfade=transition=fade:duration=0.6:offset=${off}[x${i}];"
  prev="x${i}"
done

ffmpeg -y "${ins[@]}" -filter_complex "${pre}${chain%;}" -map "[${prev}]" \
  -an -c:v libx264 -crf 30 -preset slow -movflags +faststart "$out" 2>&1 | tail -2
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$out"
