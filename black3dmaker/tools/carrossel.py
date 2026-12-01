import sys, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

W, H = 1080, 1350
F = "/usr/share/fonts/truetype/google-fonts/"
ANTON = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"
POP_B = F + "Poppins-Bold.ttf"
POP_M = F + "Poppins-Medium.ttf"
ORANGE = (255, 122, 26)
WHITE = (255, 255, 255)
DARK = (14, 14, 16)


def font(p, s):
    return ImageFont.truetype(p, s)


def cover(path):
    im = Image.open(path).convert("RGB")
    r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H))


def grad(im, top=True, bottom=True, strength=230, size=560):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for i in range(size):
        a = int(strength * (1 - i / size) ** 1.6)
        if top:
            d.line([(0, i), (W, i)], fill=(0, 0, 0, a))
        if bottom:
            d.line([(0, H - 1 - i), (W, H - 1 - i)], fill=(0, 0, 0, a))
    return Image.alpha_composite(im.convert("RGBA"), ov)


def wrap(d, text, f, maxw):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    return lines


def text_block(d, lines, f, x, y, fill=WHITE, gap=1.08, shadow=True):
    for ln in lines:
        if shadow:
            d.text((x + 3, y + 4), ln, font=f, fill=(0, 0, 0, 160))
        d.text((x, y), ln, font=f, fill=fill)
        y += int(f.size * gap)
    return y


def brand(d, n, total):
    f = font(POP_B, 30)
    d.text((60, H - 80), "@black3dmaker", font=f, fill=WHITE)
    s = f"{n}/{total}"
    d.text((W - 60 - d.textlength(s, font=f), H - 80), s, font=f, fill=(255, 255, 255, 200))


def pill(d, text, x, y, f, bg=ORANGE, fg=DARK):
    tw = d.textlength(text, font=f)
    d.rounded_rectangle([x, y, x + tw + 48, y + f.size + 30], radius=40, fill=bg)
    d.text((x + 24, y + 10), text, font=f, fill=fg)


def photo_slide(s, n, total):
    im = grad(cover(s["img"]), top=True, bottom=True)
    d = ImageDraw.Draw(im)
    y = 80
    if s.get("tag"):
        pill(d, s["tag"], 60, y, font(POP_B, 30)); y += 100
    fT = font(ANTON, s.get("size", 104))
    lines = []
    for part in s["title"].split("\n"):
        lines += wrap(d, part.upper(), fT, W - 120)
    fS = font(POP_M, 38)
    subl = wrap(d, s["sub"], fS, W - 120) if s.get("sub") else []
    if s.get("pos") == "bottom":
        y = H - 150 - len(lines) * int(fT.size * 1.08) - len(subl) * int(38 * 1.35) - 30
    y = text_block(d, lines[:-1], fT, 60, y)
    y = text_block(d, lines[-1:], fT, 60, y, fill=ORANGE)
    if subl:
        text_block(d, subl, fS, 60, y + 30, gap=1.35)
    if s.get("swipe"):
        f = font(POP_B, 34); t = "ARRASTA  >>"
        pill(d, t, W - 60 - d.textlength(t, font=f) - 48, H - 190, f, bg=WHITE)
    brand(d, n, total)
    return im


def steps_slide(s, n, total):
    im = Image.new("RGBA", (W, H), DARK)
    d = ImageDraw.Draw(im)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    od.ellipse([W - 520, -320, W + 320, 520], fill=(255, 122, 26, 60))
    im = Image.alpha_composite(im, ov.filter(ImageFilter.GaussianBlur(120)))
    d = ImageDraw.Draw(im)
    fT = font(ANTON, 110)
    y = text_block(d, [s["title"].upper()], fT, 60, 110, fill=WHITE)
    d.rectangle([60, y + 10, 220, y + 22], fill=ORANGE)
    y += 90
    fN = font(ANTON, 120); fH = font(POP_B, 48); fD = font(POP_M, 34)
    for i, (h, desc) in enumerate(s["steps"], 1):
        d.text((60, y - 20), str(i), font=fN, fill=ORANGE)
        d.text((190, y), h, font=fH, fill=WHITE)
        text_block(d, wrap(d, desc, fD, W - 260), fD, 190, y + 66, fill=(200, 200, 200), shadow=False, gap=1.3)
        y += 260
    brand(d, n, total)
    return im


def cta_slide(s, n, total):
    im = cover(s["img"]).filter(ImageFilter.GaussianBlur(14))
    im = ImageEnhance.Brightness(im).enhance(0.35).convert("RGBA")
    d = ImageDraw.Draw(im)
    fT = font(ANTON, 128)
    lines = []
    for part in s["title"].split("\n"):
        lines += wrap(d, part.upper(), fT, W - 120)
    hgt = len(lines) * int(128 * 1.08)
    y = 330
    for i, ln in enumerate(lines):
        x = (W - d.textlength(ln, font=fT)) // 2
        d.text((x, y), ln, font=fT, fill=ORANGE if i == len(lines) - 1 else WHITE)
        y += int(128 * 1.08)
    fS = font(POP_M, 40)
    y += 30
    for ln in wrap(d, s["sub"], fS, W - 160):
        d.text(((W - d.textlength(ln, font=fS)) // 2, y), ln, font=fS, fill=WHITE); y += 56
    f = font(POP_B, 44); t = s["button"]
    tw = d.textlength(t, font=f)
    pill(d, t, int((W - tw - 48) // 2), y + 60, f)
    brand(d, n, total)
    return im


if __name__ == "__main__":
    cfg = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    total = len(cfg["slides"])
    for n, s in enumerate(cfg["slides"], 1):
        fn = {"photo": photo_slide, "steps": steps_slide, "cta": cta_slide}[s["type"]]
        fn(s, n, total).convert("RGB").save(f"{out}/slide{n}.jpg", quality=92)
