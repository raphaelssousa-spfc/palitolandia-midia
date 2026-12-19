#!/usr/bin/env python3
"""Gera 1 imagem 4:5 no Pollinations.ai (gratis, sem conta, sem token).
Uso: python3 gerar_pollinations.py "<prompt em ingles>" <saida.jpg> [seed]
Precisa: dominio image.pollinations.ai liberado na rede.
"""
import io, re, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image

prompt, out = sys.argv[1], sys.argv[2]
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
q = urllib.parse.urlencode({"width": 896, "height": 1120, "seed": seed,
                            "nologo": "true", "model": "flux", "enhance": "false"})
url = "https://image.pollinations.ai/prompt/" + urllib.parse.quote(prompt, safe="") + "?" + q
last = None
for tentativa in range(8):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "black3dmaker/1.0"})
        with urllib.request.urlopen(req, timeout=180) as r:
            data = r.read()
        img = Image.open(io.BytesIO(data)).convert("RGB")
        if img.width < 300:
            raise RuntimeError("imagem pequena demais")
        img.save(out, "JPEG", quality=95)
        print("OK pollinations", out, img.size)
        sys.exit(0)
    except urllib.error.HTTPError as e:
        corpo = e.read().decode("utf-8", "ignore")
        last = f"{e} {corpo[:200]}"
        print("falhou tentativa", tentativa + 1, last, file=sys.stderr)
        m = re.search(r"Retry after (\d+)s", corpo)
        time.sleep(max(int(m.group(1)) if m else 0, 5) + 2 if e.code == 402 else 15)
    except Exception as e:
        last = e
        print("falhou tentativa", tentativa + 1, e, file=sys.stderr)
        time.sleep(15)
sys.exit(f"ERRO: {last}")
