# Refina o alfa de um recorte WebM (tapa buracos, borda firme, menos tremida) sem rodar o modelo de novo.
# Uso: python3 refinar_recorte.py <base.mp4> <cutout.webm> <saida.webm>
import sys, subprocess, numpy as np, cv2
base, cut, dst = sys.argv[1:4]
W, H = 1080, 1920
ra = subprocess.Popen(f"ffmpeg -v error -c:v libvpx-vp9 -i {cut} -vf alphaextract -f rawvideo -pix_fmt gray -", shell=True, stdout=subprocess.PIPE)
rb = subprocess.Popen(f"ffmpeg -v error -i {base} -f rawvideo -pix_fmt rgb24 -", shell=True, stdout=subprocess.PIPE)
out = subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s {W}x{H} -r 30 -i - -c:v libvpx-vp9 -pix_fmt yuva420p "
                       f"-b:v 0 -crf 28 -deadline realtime -cpu-used 8 -row-mt 1 -auto-alt-ref 0 {dst}", shell=True, stdin=subprocess.PIPE)
k_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))
k_dil = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
prev = None; n = 0
while True:
    a = ra.stdout.read(W * H); b = rb.stdout.read(W * H * 3)
    if len(a) < W * H or len(b) < W * H * 3: break
    m = np.frombuffer(a, np.uint8).reshape(H, W).astype(np.float32) / 255
    if prev is not None: m = 0.5 * m + 0.5 * prev        # menos tremida
    prev = m
    hard = (m > 0.4).astype(np.uint8)
    hard = cv2.morphologyEx(hard, cv2.MORPH_CLOSE, k_close)  # tapa buracos no corpo
    # preenche buracos internos
    cnts, _ = cv2.findContours(hard, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    fill = np.zeros_like(hard); cv2.drawContours(fill, [c for c in cnts if cv2.contourArea(c) > 1500], -1, 1, -1)
    fill = cv2.dilate(fill, k_dil)                             # borda um pouco pra fora
    alpha = cv2.GaussianBlur(fill.astype(np.float32), (0, 0), 2.0)
    rgb = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    out.stdin.write(np.dstack([rgb, (alpha * 255).astype(np.uint8)]).tobytes()); n += 1
    if n % 200 == 0: print(n, flush=True)
out.stdin.close(); out.wait(); print("ok", n)
