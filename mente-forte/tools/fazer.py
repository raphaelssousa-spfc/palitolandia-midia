#!/usr/bin/env python3
"""Mente Forte (@mentefortefe) - monta um vídeo inteiro a partir de uma pasta.

uso:  python3 fazer.py <pasta>            -> <pasta>/mente_forte_NN.mp4
      python3 fazer.py <pasta> --previa   -> só <pasta>/previa.jpg (folha de quadros, sem render final)

A pasta tem:
  video.json  {"num": 7, "frases": [...], "dourado": [...], "clipes": [{"arquivo": "1_x.mp4", "frases": [0], "inicio": 0}, ...], "cta": 2}
              - frases: uma frase por item, na ordem da narração. As 2 últimas (cta) são o final: "Manda esse vídeo..." e "E segue o Mente Forte."
              - dourado: palavras (minúsculas, sem pontuação) que ficam douradas na legenda.
              - clipes: cada clipe cobre as frases listadas (índices), começando no segundo "inicio" do clipe.
                Todas as frases antes do CTA precisam de um clipe. O CTA usa o fundo escuro com a logo grande.
  clipes/<arquivo>  os MP4 verticais do Pexels.
Voz: pm_santa (padrão do dono). Legenda branca com palavras douradas no terço de cima, logo + @mentefortefe fixos
na zona segura (acima da legenda do TikTok, longe dos botões da direita).
"""
import json, math, os, random, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS, SR = 1080, 1920, 30, 48000
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GOLD, WHITE = (240, 196, 98), (245, 242, 235)

def run(cmd, **kw):
    r = subprocess.run(cmd, **kw)
    if r.returncode: sys.exit(f"falhou: {' '.join(map(str, cmd))[:200]}")
    return r

def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout)

# ---------------------------------------------------------------- narração + tempos
def narracao(d, cfg):
    open(f"{d}/script.txt", "w").write("\n".join(cfg["frases"]) + "\n")
    run([sys.executable, f"{HERE}/voz.py", f"{d}/script.txt", f"{d}/voice.wav", "--voz", cfg.get("voz", "pm_santa")])
    run([sys.executable, f"{HERE}/timing.py", f"{d}/voice.wav", f"{d}/script.txt", "--out", f"{d}/work"])
    P = json.load(open(f"{d}/work/phrases.json"))
    if len(P["phrases"]) != len(cfg["frases"]):
        sys.exit(f"timing achou {len(P['phrases'])} frases, roteiro tem {len(cfg['frases'])}: confira a pontuação")
    return P

# ---------------------------------------------------------------- trilha + efeitos
def trilha(d, P):
    D = P["frames30"] / 30; N = int(D * SR); t = np.arange(N) / SR
    midi = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]]
    mus = np.zeros(N, np.float32)
    for i in range(int(D // 4) + 1):
        s, e = int(i * 4 * SR), min(N, int((i + 1) * 4 * SR + 0.8 * SR))
        if s >= N: break
        tt = np.arange(e - s) / SR; env = np.minimum(1, tt / 0.8) * np.minimum(1, (e - s) / SR - tt + 0.01)
        for m in chords[i % 4]:
            f = midi(m)
            mus[s:e] += ((np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt + .5) + .25 * np.sin(2 * np.pi * f * 1.003 * tt)) * env * .15).astype(np.float32)
        mus[s:e] += (.25 * np.sin(2 * np.pi * midi(chords[i % 4][0] - 12) * tt) * env).astype(np.float32)
    for k in range(int(D)):
        s = int(k * SR); n = min(N - s, int(1.5 * SR)); tt = np.arange(n) / SR
        mus[s:s + n] += (.12 * np.sin(2 * np.pi * midi(chords[(k // 4) % 4][k % 3] + 12) * tt) * np.exp(-tt * 3)).astype(np.float32)
    mus *= np.minimum(1, t / 1.0) * np.minimum(1, (D - t) / 1.5)
    rng = np.random.default_rng(1); sfx = np.zeros(N, np.float32)
    def place(sig, t0):
        i = int(t0 * SR); j = min(N, i + len(sig))
        if 0 <= i < N: sfx[i:j] += sig[: j - i]
    for p in P["phrases"]:
        n = int(.45 * SR); tt = np.arange(n) / SR; X = np.fft.rfft(rng.standard_normal(n).astype(np.float32))
        X *= 1 / (1 + (np.fft.rfftfreq(n, 1 / SR) / 900) ** 4)
        place(np.fft.irfft(X, n).astype(np.float32) * np.sin(np.pi * tt / .45) ** 2 * .5, max(0, p["s"] - .3))
    for t0 in (P["phrases"][0]["s"], P["phrases"][-1]["s"]):
        n = int(1.2 * SR); tt = np.arange(n) / SR
        place((np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 3)).astype(np.float32), t0)
    for name, x in (("music.wav", mus), ("sfx.wav", sfx)):
        with wave.open(f"{d}/{name}", "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(x / max(1e-9, np.abs(x).max()) * .9, -1, 1) * 32767).astype(np.int16).tobytes())
    run([sys.executable, f"{HERE}/mix.py", "voice.wav", "music.wav", "sfx.wav"], cwd=d)

# ---------------------------------------------------------------- fundo com os clipes
def fundo(d, cfg, P):
    ph = P["phrases"]; ncta = cfg.get("cta", 2); fim = ph[len(ph) - ncta]["s"] - .3
    cl = cfg["clipes"]; parts = []
    for k, c in enumerate(cl):
        a = 0 if k == 0 else ph[min(c["frases"])]["s"] - .3
        b = fim if k == len(cl) - 1 else ph[min(cl[k + 1]["frases"])]["s"] - .3
        src = f"{d}/clipes/{c['arquivo']}"; ini = float(c.get("inicio", 0)); need = b - a
        if not src.lower().endswith((".jpg", ".jpeg", ".png", ".webp")) and dur(src) - ini < need: ini = max(0, dur(src) - need - .05)
        out = f"{d}/work/seg{k}.mp4"
        if src.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
            # foto: movimento lento (aproxima ou afasta, alternando) - "Ken Burns"
            nf = int(need * FPS) + 2
            z = f"1+0.10*on/{nf}" if k % 2 == 0 else f"1.10-0.10*on/{nf}"
            vf = (f"scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,"
                  f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={nf}:s=1080x1920:fps=30,"
                  "eq=brightness=-0.04:saturation=0.9")
            run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", vf, "-frames:v", str(nf), "-an",
                 "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", out])
        else:
            vf = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,eq=brightness=-0.06:saturation=0.9"
            if dur(src) < need: vf = "loop=-1:size=32767," + vf
            run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ini:.2f}", "-i", src, "-t", f"{need:.3f}", "-vf", vf, "-an",
                 "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", out])
        parts.append(out)
    open(f"{d}/work/list.txt", "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{d}/work/list.txt", "-c", "copy", f"{d}/work/bg.mp4"])

# ---------------------------------------------------------------- quadros
class BGReader:
    def __init__(self, path):
        self.path = path; self.idx = -1; self.p = None; self.im = None
        self.n = int(round(dur(path) * FPS)) - 1
    def get(self, i):
        i = min(i, self.n)
        if self.im is not None and i == self.idx: return self.im
        if self.p is None or i < self.idx:
            self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{i / FPS:.3f}", "-i", self.path, "-f", "rawvideo",
                                       "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
            self.idx = i - 1
        while self.idx < i:
            buf = self.p.stdout.read(W * H * 3)
            if len(buf) < W * H * 3: break
            self.idx += 1; self.im = Image.frombytes("RGB", (W, H), buf)
        return self.im

def montar(d, cfg, P, so=None):
    ph = P["phrases"]; NF = P["frames30"]; ncta = cfg.get("cta", 2); first_cta = len(ph) - ncta; last = len(ph) - 1
    KEY = set(w.lower() for w in cfg.get("dourado", [])) | {"mente", "forte"}
    syl = lambda w: max(1, len(re.findall(r"[aeiouáéíóúâêôãõà]+", w.lower())))
    for p in ph:
        ws = p["text"].split(); tot = sum(syl(w) for w in ws); t = p["s"]; p["w"] = []
        for w in ws: p["w"].append((w, t)); t += (p["e"] - p["s"]) * syl(w) / tot
    fonts = {}
    def font(sz):
        if sz not in fonts: fonts[sz] = ImageFont.truetype(BOLD, sz)
        return fonts[sz]
    def layout(words, sz):
        f = font(sz); lines, cur = [], []
        for w in words:
            if cur and f.getlength(" ".join(cur + [w])) > W - 160: lines.append(cur); cur = [w]
            else: cur.append(w)
        return lines + [cur]
    ease = lambda x: 1 - (1 - max(0, min(1, x))) ** 3
    dark = Image.new("RGB", (W, H), (6, 6, 8)); g = Image.new("L", (W, H), 0); gd = ImageDraw.Draw(g)
    for r in range(900, 0, -10): gd.ellipse([W / 2 - r, H * .42 - r, W / 2 + r, H * .42 + r], fill=int(95 * (1 - r / 900) ** 1.8))
    dark.paste(Image.new("RGB", (W, H), (110, 78, 28)), (0, 0), g)
    logo = Image.open(f"{HERE}/../logo.png").convert("RGB")
    mask = Image.new("L", logo.size, 0); ImageDraw.Draw(mask).ellipse([0, 0, *logo.size], fill=255)
    logo_wm = logo.resize((110, 110), Image.LANCZOS); mwm = mask.resize((110, 110)).point(lambda v: int(v * .92))
    logo_big = logo.resize((420, 420), Image.LANCZOS); mb = mask.resize((420, 420))
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(shade)
    for y in range(H): sd.line([(0, y), (W, y)], fill=(0, 0, 0, int(150 * max(0, 1 - abs(y - H * .30) / 520))))
    random.seed(3)
    dust = [(random.uniform(0, W), random.uniform(0, H), random.uniform(1.5, 4.5), random.uniform(10, 40), random.uniform(0, 6.28)) for _ in range(70)]
    BG = BGReader(f"{d}/work/bg.mp4")
    backease = lambda x: 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2 if x < 1 else 1.0

    # ---- estilo "I mistura" (escolhido pelo dono 03/12): palavra forte gigante em letra de livro dourada,
    #      o resto da frase pequeno em cima e embaixo. Nada no meio da foto.
    MONT = "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
    SERIF_I = "/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-BoldItalic.ttf"
    _fm, _fs = {}, {}
    def fmont(sz):
        if sz not in _fm:
            try: _fm[sz] = ImageFont.truetype(MONT, sz); _fm[sz].set_variation_by_axes([700])
            except Exception: _fm[sz] = font(sz)
        return _fm[sz]
    def fserif(sz):
        if sz not in _fs:
            try: _fs[sz] = ImageFont.truetype(SERIF_I, sz)
            except Exception: _fs[sz] = font(sz)
        return _fs[sz]
    clean = lambda w: re.sub(r"[^\wáéíóúâêôãõçà]", "", w.lower())
    efe = cfg.get("efeitos", [])
    def key_index(k, p):
        e = efe[k] if k < len(efe) and isinstance(efe[k], dict) else {}
        if e.get("palavra"):
            for j, (w, _) in enumerate(p["w"]):
                if clean(w) == clean(e["palavra"]): return j
        ks = [j for j, (w, _) in enumerate(p["w"]) if clean(w) in KEY and clean(w) not in ("mente", "forte")]
        return ks[-1] if ks else None
    def wrap(words, f, maxw=W - 160):
        out, cur = [], []
        for w in words:
            if cur and f.getlength(" ".join(cur + [w])) > maxw: out.append(cur); cur = [w]
            else: cur.append(w)
        return out + ([cur] if cur else [])
    def estilo_mistura(dr, k, p, t):
        words = p["w"]; ki = key_index(k, p); fsm = fmont(64); lhs = 84
        if ki is None:
            rows = [("s", ln) for ln in wrap(list(range(len(words))) and [w for w, _ in words], fmont(76))]
            fsm = fmont(76); lhs = 98; bef, aft, key = [w for w, _ in words], [], None
        bef = [w for w, _ in words[:ki]] if ki is not None else [w for w, _ in words]
        aft = [w for w, _ in words[ki + 1:]] if ki is not None else []
        kw = words[ki][0] if ki is not None else None
        # pontuação colada na palavra forte vai para o texto pequeno
        tail = ""
        if kw:
            m = re.match(r"^(.*?)([,.;:!?…]+)$", kw)
            if m: kw, tail = m.group(1), m.group(2)
        if tail: aft = [tail] + aft if not aft else aft
        lb, la = wrap(bef, fsm), wrap(aft, fsm)
        ksz = 200
        while kw and fserif(ksz).getlength(kw) > W - 120 and ksz > 90: ksz -= 10
        kh = int(ksz * 1.05) if kw else 0
        total = len(lb) * lhs + kh + len(la) * lhs
        y = max(190, int(H * .30) - total // 2)
        n = 0
        def put(ln, y):
            nonlocal n
            x = (W - fsm.getlength(" ".join(ln))) / 2
            for w in ln:
                tt = words[n][1] if n < len(words) else p["s"]; vis = ease((t - tt + .05) / .15)
                if w == tail and ki is not None: tt = words[ki][1]; vis = ease((t - tt + .05) / .15)
                else: n += 1
                if vis > 0:
                    c = tuple(int(v * vis + 6 * (1 - vis)) for v in WHITE); yy = y + int(14 * (1 - vis))
                    dr.text((x + 3, yy + 4), w, font=fsm, fill=(0, 0, 0)); dr.text((x, yy), w, font=fsm, fill=c)
                x += fsm.getlength(w + " ")
        for ln in lb: put(ln, y); y += lhs
        if kw:
            tt = words[ki][1]; x = (t - tt + .05) / .35
            if x > 0:
                sc = max(.05, backease(min(1, x))); fk = fserif(max(10, int(ksz * sc)))
                a = min(1, x * 2); c = tuple(int(v * a + 6 * (1 - a)) for v in GOLD)
                dr.text((W / 2 + 5, y + kh // 2 + 7), kw, font=fk, fill=(0, 0, 0), anchor="mm")
                dr.text((W / 2, y + kh // 2), kw, font=fk, fill=c, anchor="mm")
            n = ki + 1; y += kh
        for ln in la: put(ln, y); y += lhs

    def frame(i):
        t = i / FPS; s = 1 + .10 * i / NF; bw, bh = int(W * s), int(H * s)
        img = dark.resize((bw, bh), Image.BILINEAR).crop(((bw - W) // 2, (bh - H) // 2, (bw - W) // 2 + W, (bh - H) // 2 + H))
        cidx = 0
        for k, p in enumerate(ph):
            if t >= p["s"] - .3: cidx = k
        if cidx < first_cta:
            img = Image.alpha_composite(BG.get(i).convert("RGBA"), shade).convert("RGB")
        else:
            fade = (t - (ph[first_cta]["s"] - .3)) / .35
            if fade < 1:
                lastbg = Image.alpha_composite(BG.get(BG.n).convert("RGBA"), shade).convert("RGB")
                img = Image.blend(lastbg, img, max(0, fade))
        dr = ImageDraw.Draw(img)
        for (x, y, r, sp, phs) in dust:
            yy = (y - sp * t) % H; xx = x + 12 * math.sin(t * .6 + phs); a = int(90 + 80 * math.sin(t * 1.5 + phs))
            dr.ellipse([xx - r, yy - r, xx + r, yy + r], fill=(min(255, 120 + a // 2), min(255, 90 + a // 3), 40))
        dr = ImageDraw.Draw(img)
        # barra de progresso dourada no topo (segura a pessoa até o fim)
        dr.rectangle([0, 0, int(W * i / NF), 9], fill=GOLD)
        cur = None
        for k, p in enumerate(ph):
            nxt = ph[k + 1]["s"] if k + 1 < len(ph) else 99
            if p["s"] - .1 <= t < nxt - .1: cur = (k, p)
        if cur:
            k, p = cur
            if k != last:
                estilo_mistura(dr, k, p, t)
            else:
              ws = [w for w, _ in p["w"]]; sz = 84
              lines = layout(ws, sz); f = font(sz); lh = int(sz * 1.25); y0 = int(H * .56); n = 0
              for li, ln in enumerate(lines):
                x = (W - f.getlength(" ".join(ln))) / 2
                for w in ln:
                    vis = ease((t - p["w"][n][1] + .05) / .15); n += 1
                    if vis > 0:
                        col = GOLD if re.sub(r"[^\wáéíóúâêôãõçà]", "", w.lower()) in KEY else WHITE
                        col = tuple(int(c * vis + 6 * (1 - vis)) for c in col); yy = y0 + li * lh + int(18 * (1 - vis))
                        dr.text((x + 4, yy + 5), w, font=f, fill=(0, 0, 0)); dr.text((x, yy), w, font=f, fill=col)
                    x += f.getlength(w + " ")
            if k == last:
                a = ease((t - p["s"] + .3) / .6); s2 = int(420 * (.85 + .15 * a))
                img.paste(logo_big.resize((s2, s2)), ((W - s2) // 2, int(H * .32) - s2 // 2), mb.resize((s2, s2)).point(lambda v: int(v * a)))
                dr.text((W / 2, int(H * .75)), "@mentefortefe", font=font(60), fill=tuple(int(c * a) for c in GOLD), anchor="mm")
        if not (cur and cur[0] == last):
            wm = Image.new("RGBA", (W, H), (0, 0, 0, 0)); wd = ImageDraw.Draw(wm)
            wm.paste(logo_wm, (W // 2 - 55, 1320), mwm)
            wd.text((W / 2 + 2, 1462), "@mentefortefe", font=font(40), fill=(0, 0, 0, 160), anchor="mm")
            wd.text((W / 2, 1460), "@mentefortefe", font=font(40), fill=(245, 242, 235, 235), anchor="mm")
            img = Image.alpha_composite(img.convert("RGBA"), wm).convert("RGB")
        return img

    if so is not None:
        ims = [frame(i).resize((270, 480)) for i in so]
        sheet = Image.new("RGB", (270 * len(ims), 480))
        for k, im in enumerate(ims): sheet.paste(im, (k * 270, 0))
        sheet.save(f"{d}/previa.jpg", quality=85); return
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", f"{d}/work/video_tmp.mp4"], stdin=subprocess.PIPE)
    for i in range(NF): ff.stdin.write(frame(i).tobytes())
    ff.stdin.close(); ff.wait()
    out = f"{d}/mente_forte_{cfg['num']:02d}.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-i", f"{d}/work/video_tmp.mp4", "-i", f"{d}/mix_raw.wav", "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "192k", "-shortest", out])
    print("pronto:", out, f"{dur(out):.1f}s")

if __name__ == "__main__":
    d = os.path.abspath(sys.argv[1]); cfg = json.load(open(f"{d}/video.json")); os.makedirs(f"{d}/work", exist_ok=True)
    P = json.load(open(f"{d}/work/phrases.json")) if os.path.exists(f"{d}/work/phrases.json") and os.path.exists(f"{d}/voice.wav") else narracao(d, cfg)
    if not os.path.exists(f"{d}/mix_raw.wav"): trilha(d, P)
    fundo(d, cfg, P)
    if "--previa" in sys.argv:
        ph = P["phrases"]; pick = [int((p["s"] + p["e"]) / 2 * FPS) for p in ph]
        montar(d, cfg, P, so=pick)
        print("previa:", f"{d}/previa.jpg")
    else:
        montar(d, cfg, P)
