# Recorte da pessoa (u2net_human_seg) -> WebM VP9 com alfa, pro HyperFrames ("texto atrás da pessoa").
# Uso: python3 recorte.py <entrada.mp4> <saida.webm> <u2net_human_seg.onnx>
# (Plano B do `hyperframes remove-background` quando o onnxruntime-node não instala.)
import sys, subprocess, numpy as np, cv2, onnxruntime as ort
src, dst, modelo = sys.argv[1:4]
sess = ort.InferenceSession(modelo, providers=["CPUExecutionProvider"]); inp = sess.get_inputs()[0].name
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS)
W, H = int(cap.get(3)), int(cap.get(4))
out = subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s {W}x{H} -r {fps} -i - "
                       f"-c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 -deadline realtime -cpu-used 8 -row-mt 1 -auto-alt-ref 0 {dst}",
                       shell=True, stdin=subprocess.PIPE)
prev = None; n = 0
while True:
    ok, fr = cap.read()
    if not ok: break
    rgb = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
    x = cv2.resize(rgb, (320, 320)).astype(np.float32) / 255.0
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    m = sess.run(None, {inp: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    m = np.clip((cv2.resize(m, (W, H)) - 0.35) / 0.3, 0, 1)
    if prev is not None: m = 0.6 * m + 0.4 * prev
    prev = m
    out.stdin.write(np.dstack([rgb, (m * 255).astype(np.uint8)]).tobytes()); n += 1
    if n % 100 == 0: print(n, flush=True)
out.stdin.close(); out.wait(); print("ok", n)
