# Efeitos por clipe: palavra gigante ATRÁS da pessoa (recorte com u2net_human_seg) + selos/figuras por cima.
# Uso: python3 efeitos.py <pasta_com_cN.mp4> <efeitos.json> <modelo.onnx>
# efeitos.json: {"1": {"atras": "TOPÓGRAFO", "t": 3.5, "y": 0.30, "cor": "branco|amarelo",
#                      "selo": "EP. 1 · DO MATO AO ASFALTO", "selo_t": 0.2, "selo_y": 0.07}, ...}
# Gera fxN.mp4 (1080x1920, com o áudio original). Depois renomeie/aponte para montar.py.
import sys, json, os, subprocess, numpy as np, cv2, onnxruntime as ort
from PIL import Image, ImageDraw, ImageFont

PASTA, CFG, MODELO = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
KIT = os.path.dirname(os.path.abspath(__file__))
FONTS = f"{KIT}/endcard/assets/fonts"
W, H = 1080, 1920
AMARELO, BRANCO = (255, 200, 30), (255, 255, 255)
sess = ort.InferenceSession(MODELO, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name

def mascara(frame_bgr):
    x = cv2.resize(cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB), (320, 320)).astype(np.float32) / 255.0
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    m = sess.run(None, {inp: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
    return np.clip((m - 0.35) / 0.3, 0, 1)

def ease(p): p = min(max(p, 0), 1); return 1 - (1 - p) ** 3

def camada_texto(txt, cor, escala, alfa, y):
    """RGBA 1080x1920 com o texto gigante centralizado em y."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    linhas = txt.split("\n")
    L = max(len(l) for l in linhas)
    tam = 300 if L <= 6 else int(300 * 6.0 / L) + 30
    tam = int(tam * escala)
    f = ImageFont.truetype(f"{FONTS}/Anton-Regular.ttf", tam)
    d = ImageDraw.Draw(img)
    alt = [d.textbbox((0, 0), l, font=f) for l in linhas]
    total = sum(b[3] - b[1] for b in alt) + 10 * (len(linhas) - 1)
    yy = y * H - total / 2
    for l, b in zip(linhas, alt):
        w = b[2] - b[0]
        c = cor + (int(255 * alfa),)
        d.text(((W - w) / 2 - b[0], yy - b[1]), l, font=f, fill=c)
        yy += b[3] - b[1] + 10
    return np.array(img)

def camada_selo(txt, prog, y):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    if prog <= 0: return np.array(img)
    f = ImageFont.truetype(f"{FONTS}/FiraSans-Black.ttf", 46)
    d = ImageDraw.Draw(img)
    b = d.textbbox((0, 0), txt, font=f); tw, th = b[2] - b[0], b[3] - b[1]
    bw, bh = tw + 90, th + 44
    x = (W - bw) / 2 + (1 - ease(prog)) * 700
    yy = y * H
    a = int(255 * ease(prog))
    d.rounded_rectangle([x, yy, x + bw, yy + bh], 22, fill=(15, 15, 15, int(a * 0.78)))
    d.rounded_rectangle([x, yy, x + 16, yy + bh], 8, fill=AMARELO + (a,))
    d.text((x + 50 - b[0], yy + 22 - b[1]), txt, font=f, fill=(255, 255, 255, a))
    return np.array(img)

def over(base, rgba, mask=None):
    a = rgba[..., 3:4].astype(np.float32) / 255.0
    if mask is not None: a = a * (1 - mask[..., None])
    base[:] = base * (1 - a) + rgba[..., :3][..., ::-1].astype(np.float32) * a

for k, c in CFG.items():
    src = f"{PASTA}/c{k}.mp4"
    cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    dur = n / fps
    tmp = f"{PASTA}/fx{k}_v.mp4"
    out = subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {fps} -i - "
                           f"-c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p {tmp}", shell=True, stdin=subprocess.PIPE)
    prev = None; i = 0
    cor = AMARELO if c.get("cor") == "amarelo" else BRANCO
    while True:
        ok, fr = cap.read()
        if not ok: break
        fr = cv2.resize(fr, (W, H), interpolation=cv2.INTER_LANCZOS4)
        t = i / fps
        base = fr.astype(np.float32)
        t0 = c.get("t", 0.3); fim = c.get("ate", dur - 0.15)
        if c.get("atras") and t >= t0 and t <= fim:
            p = ease((t - t0) / 0.4); sai = 1 - ease((t - (fim - 0.3)) / 0.3) if t > fim - 0.3 else 1
            m = mascara(fr)
            m = m if prev is None else 0.6 * m + 0.4 * prev; prev = m
            esc = 1.25 - 0.25 * p + 0.03 * (t - t0) / max(dur - t0, 1)  # leve zoom contínuo
            over(base, camada_texto(c["atras"], cor, esc, 0.95 * p * sai, c.get("y", 0.3)), m)
        if c.get("selo"):
            st = c.get("selo_t", 0.3); se = c.get("selo_ate", dur)
            if st <= t <= se:
                pr = (t - st) / 0.35
                if t > se - 0.3: pr = min(pr, (se - t) / 0.3)
                over(base, camada_selo(c["selo"], pr, c.get("selo_y", 0.07)))
        out.stdin.write(np.clip(base, 0, 255).astype(np.uint8).tobytes()); i += 1
    out.stdin.close(); out.wait()
    subprocess.run(f"ffmpeg -v error -y -i {tmp} -i {src} -map 0:v -map 1:a? -c:v copy -c:a aac -b:a 192k -shortest {PASTA}/fx{k}.mp4", shell=True, check=True)
    os.remove(tmp); print("fx", k, n, "quadros", flush=True)
