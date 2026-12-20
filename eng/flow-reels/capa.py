"""Capa padrão do @eng.raphaelserra (identidade visual, pedido do dono 11/12/2026).
# ATENÇÃO (dono 20/12): NÃO usar este script. Capa padrão = eng/flow-reels/capa-padrao.html.

Uso:
  python3 eng/flow-reels/capa.py <video_ou_imagem> <segundo> "<LINHA 1>" "<LINHA 2>" "<SELO>" <saida.jpg>
Ex.:
  python3 eng/flow-reels/capa.py c1.mp4 7.2 "POR QUE TEM FERRO" "SAINDO DO TETO?" "MUNDO DA OBRA" capa.jpg

Regras da identidade:
- 1080x1920. Tudo que importa fica dentro do miolo 3:4 (y 240..1680), que é o que aparece na grade do perfil.
- Selo amarelo (série/tema) em cima do título, título Anton em 2 linhas: 1ª branca, 2ª amarela (#FFC81E), contorno preto.
- Faixa zebrada amarela/preta + @eng.raphaelserra na parte de baixo do miolo.
- Fundo = o quadro mais forte do PROBLEMA (não o rosto), com escurecido em cima e embaixo pra leitura.
"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

KIT = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(KIT, "endcard", "assets", "fonts")
AMARELO = (255, 200, 30)
W, H = 1080, 1920
TOPO, BASE = 240, 1680  # miolo 3:4 que aparece na grade


def quadro(src, t):
    if src.lower().endswith((".jpg", ".jpeg", ".png")):
        return Image.open(src).convert("RGB")
    tmp = tempfile.mktemp(suffix=".png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", src, "-frames:v", "1",
                    "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}", tmp], check=True)
    return Image.open(tmp).convert("RGB")


def gradiente(im, y0, y1, a0, a1):
    h = y1 - y0
    m = Image.new("L", (1, h))
    for y in range(h):
        m.putpixel((0, y), int(a0 + (a1 - a0) * y / max(1, h - 1)))
    im.paste(Image.new("RGB", (W, h), (0, 0, 0)), (0, y0), m.resize((W, h)))


def caber(d, texto, fonte_path, max_w, tam):
    while tam > 60:
        f = ImageFont.truetype(fonte_path, tam)
        if d.textlength(texto, font=f) <= max_w:
            return f
        tam -= 4
    return ImageFont.truetype(fonte_path, tam)


def capa(src, t, l1, l2, selo, out):
    im = quadro(src, t).resize((W, H))
    gradiente(im, 0, 900, 215, 0)
    gradiente(im, 1300, H, 0, 200)
    d = ImageDraw.Draw(im)
    anton = os.path.join(FONTS, "Anton-Regular.ttf")
    fira = os.path.join(FONTS, "FiraSans-Black.ttf")

    # selo
    fs = ImageFont.truetype(fira, 46)
    selo = selo.upper()
    sw = d.textlength(selo, font=fs)
    x0 = (W - sw) / 2 - 34
    y0 = TOPO + 40
    d.rounded_rectangle([x0, y0, x0 + sw + 68, y0 + 78], radius=39, fill=AMARELO)
    d.text((x0 + 34, y0 + 12), selo, font=fs, fill=(15, 15, 15))

    # título
    y = y0 + 110
    for txt, cor in ((l1.upper(), (255, 255, 255)), (l2.upper(), AMARELO)):
        f = caber(d, txt, anton, W - 100, 136)
        w = d.textlength(txt, font=f)
        d.text(((W - w) / 2, y), txt, font=f, fill=cor, stroke_width=10, stroke_fill=(0, 0, 0))
        y += int(f.size * 1.18)

    # faixa zebrada + @
    yb = BASE - 150
    faixa = Image.new("RGB", (W, 22), AMARELO)
    fd = ImageDraw.Draw(faixa)
    for x in range(-40, W + 40, 60):
        fd.polygon([(x, 22), (x + 22, 0), (x + 52, 0), (x + 30, 22)], fill=(15, 15, 15))
    im.paste(faixa, (0, yb))
    fh = ImageFont.truetype(fira, 58)
    h = "@eng.raphaelserra"
    w = d.textlength(h, font=fh)
    d.text(((W - w) / 2, yb + 44), h, font=fh, fill=(255, 255, 255), stroke_width=6, stroke_fill=(0, 0, 0))

    im.save(out, quality=93)
    return out


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) != 6:
        sys.exit(__doc__)
    capa(a[0], float(a[1]), a[2], a[3], a[4], a[5])
    print("ok", a[5])
