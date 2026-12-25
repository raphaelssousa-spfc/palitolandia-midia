#!/usr/bin/env bash
# uso: bash finaliza.sh <projeto> <id>   (frames prontos) -> videos/<id>.mp4 com legenda + capa
set -e; P=$1; ID=$2; cd /home/claude/palitolandia-midia/motor/$P; mkdir -p out
N=$(ls frames | wc -l)
python3 - "$N" <<'PY'
import sys; from PIL import Image; import numpy as np
N=int(sys.argv[1])
v=[np.asarray(Image.open(f'frames/f{f:04d}.jpg').convert('L').resize((108,192)),dtype=np.float32) for f in range(N)]
bad=[f for f in range(1,N-1) if np.abs(v[f]-v[f-1]).mean()>6 and np.abs(v[f+1]-v[f]).mean()>6 and np.abs(v[f+1]-v[f-1]).mean()<0.5*np.abs(v[f]-v[f-1]).mean()]
print('PISCADAS:',bad)
PY
bash finish.sh "$ID" | tail -4
ffmpeg -v error -y -i out/$ID.mp4 -vf "ass=legendas.ass" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart out/$ID-leg.mp4
python3 capa.py
cp out/$ID-leg.mp4 ../../videos/$ID.mp4; cp out/capa.jpg ../../videos/$ID-capa.jpg
ffmpeg -v error -y -i ../../videos/$ID.mp4 -vf "fps=1,scale=216:-1,tile=8x4" -frames:v 1 out/folha.jpg
ffprobe -v error -show_entries format=duration -of csv=p=0 ../../videos/$ID.mp4
