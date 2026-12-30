#!/bin/bash
# Voz 5 (padrão do Mente Forte, escolha do dono em 30/12/2026): engrossa e dá força na narração do Google AI Studio.
# uso: bash tools/voz5.sh <audio do AI Studio.wav> <pasta do vídeo>/narracao.mp3
# Não muda a duração da fala; só põe 1,3 s de silêncio no fim (o final não corta seco).
set -e
ffmpeg -v error -y -i "$1" -af "rubberband=pitch=0.88:formant=shifted,highpass=f=60,equalizer=f=130:t=q:w=1:g=4,equalizer=f=2800:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=5:attack=5:release=80:makeup=5,alimiter=limit=0.95,loudnorm=I=-16:TP=-1.5,aresample=48000,apad=pad_dur=1.3" -ac 1 -b:a 192k "$2"
