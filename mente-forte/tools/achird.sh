#!/bin/bash
# Voz padrão do Mente Forte (escolha do dono em 30/12/2026): Achird, do Google AI Studio, SEM engrossar.
# Só acerta o volume e põe 1,3 s de silêncio no fim. uso: bash tools/achird.sh <audio.wav> <pasta>/narracao.mp3
set -e
ffmpeg -v error -y -i "$1" -af "highpass=f=60,loudnorm=I=-16:TP=-1.5,aresample=48000,apad=pad_dur=1.3" -ac 1 -b:a 192k "$2"
