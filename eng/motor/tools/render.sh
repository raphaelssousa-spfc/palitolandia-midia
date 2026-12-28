#!/bin/bash
# uso (dentro de eng/motor):
#   tools/render.sh still  src/<x>-index.ts <ComposicaoId> "30,250,560" out/previa    -> quadros + out/previa/sheet.jpg
#   tools/render.sh video  src/<x>-index.ts <ComposicaoId> ../videos/<id>.mp4          -> vídeo final (com limitador de áudio)
#   tools/render.sh capa   src/<x>-index.ts <ComposicaoId> ../videos/<id>-capa.jpg     -> capa JPEG
set -e
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm install --silent >/dev/null
CH=$(node -e "require('@sparticuz/chromium').default.executablePath().then(p=>console.log(p))")
B=build_$(basename "$2" .ts)
rm -rf "$B"; npx remotion bundle "$2" --out-dir="$B" >/dev/null
OPTS="--browser-executable=$CH --chrome-mode=headless-shell"
# estilo BRINQUEDO 3D (three.js): precisa de WebGL por software
ROOT=$(grep -o "from './[^']*'" "$2" | sed "s/from '.\///;s/'//"); grep -q "\./toy/kit" "src/$ROOT.tsx" 2>/dev/null && OPTS="$OPTS --gl=swangle"
case "$1" in
  still)
    mkdir -p "$5"; IFS=',' read -ra FR <<< "$4"
    printf '%s\n' "${FR[@]}" | xargs -P3 -I{} npx remotion still "$B" "$3" "$5/f{}.png" --frame={} $OPTS >/dev/null 2>&1
    python3 tools/sheet.py "$5" "$5/sheet.jpg" ;;
  video)
    npx remotion render "$B" "$3" out/tmp_render.mp4 $OPTS --concurrency=2 --crf=18 >out/render.log 2>&1
    ffmpeg -y -loglevel error -i out/tmp_render.mp4 -c:v copy -af alimiter=limit=0.89 -c:a aac -b:a 192k -movflags +faststart "$4"
    rm out/tmp_render.mp4; ffprobe -v error -show_entries format=duration -of csv=p=0 "$4" ;;
  capa)
    npx remotion still "$B" "$3" out/capa.png --frame=0 $OPTS >/dev/null 2>&1
    ffmpeg -y -loglevel error -i out/capa.png -q:v 2 "$4" ;;
esac
