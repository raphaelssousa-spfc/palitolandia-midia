#!/usr/bin/env python3
"""Gera 1 imagem 4:5 no Hugging Face (FLUX.1-schnell) sem PC ligado.
Uso: python3 gerar_hf.py "<prompt em ingles>" <saida.jpg> [seed]
Precisa: pip install gradio_client ; variavel HF_TOKEN no ambiente.
"""
import os, sys, shutil
from gradio_client import Client
from PIL import Image

prompt, out = sys.argv[1], sys.argv[2]
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 0
token = os.environ.get("HF_TOKEN")
if not token:
    sys.exit("ERRO: falta HF_TOKEN no ambiente")
spaces = ["black-forest-labs/FLUX.1-schnell", "black-forest-labs/FLUX.1-dev"]
last = None
for sp in spaces:
    try:
        c = Client(sp, token=token, verbose=False)
        steps = 4 if "schnell" in sp else 28
        args = [prompt, seed, seed == 0, 896, 1120]
        if "dev" in sp:
            args += [3.5, steps]
        else:
            args += [steps]
        r = c.predict(*args, api_name="/infer")
        path = r[0] if isinstance(r, (list, tuple)) else r
        if isinstance(path, dict):
            path = path.get("path") or path.get("url")
        Image.open(path).convert("RGB").save(out, "JPEG", quality=95)
        print("OK", sp, out)
        sys.exit(0)
    except Exception as e:
        last = e
        print("falhou", sp, e, file=sys.stderr)
sys.exit(f"ERRO: {last}")
