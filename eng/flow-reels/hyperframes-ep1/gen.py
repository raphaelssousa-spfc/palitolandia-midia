import json, html, sys
P = sys.argv[1]
words = json.load(open(f"{P}/assets/words.json"))
FONTS = """@font-face{font-family:'Anton';src:url('assets/fonts/Anton-Regular.ttf');}
@font-face{font-family:'Fira Sans Black';src:url('assets/fonts/FiraSans-Black.ttf');}"""
# ---------- captions ----------
groups, cur = [], []
for i, w in enumerate(words):
    if cur and w["clip"] != words[cur[-1]]["clip"]: groups.append(cur); cur = []
    cur.append(i)
    if len(cur) == 3 or w["text"][-1] in ",.?:": groups.append(cur); cur = []
if cur: groups.append(cur)
g_html, g_js = [], []
for gi, g in enumerate(groups):
    a = max(words[g[0]]["start"] - 0.05, 0.1); b = words[g[-1]]["end"] + 0.08
    if gi + 1 < len(groups): b = min(b, words[groups[gi+1][0]]["start"] - 0.06)
    spans = " ".join(f'<span id="lg-w{k}" class="lg-word">{html.escape(words[k]["text"])}</span>' for k in g)
    g_html.append(f'<div id="lg-g{gi}" class="clip lg-group" data-start="{a:.3f}" data-duration="{b-a:.3f}" data-track-index="0"><div id="lg-in{gi}" class="lg-inner">{spans}</div></div>')
    g_js.append(f'tl.fromTo("#lg-in{gi}",{{opacity:0,y:18,scale:0.92}},{{opacity:1,y:0,scale:1,duration:0.14,ease:"power3.out"}},{a:.3f});')
    for k in g:
        g_js.append(f'tl.set("#lg-w{k}",{{color:"#FFC81E",scale:1.08}},{words[k]["start"]:.3f});')
        g_js.append(f'tl.set("#lg-w{k}",{{color:"#FFFFFF",scale:1}},{words[k]["end"]:.3f});')
open(f"{P}/compositions/legenda.html","w").write(f"""<template>
<style>
{FONTS}
#root{{position:absolute;inset:0;}}
.lg-group{{position:absolute;left:0;width:1080px;top:1110px;text-align:center;overflow:visible;}}
.lg-inner{{display:inline-block;}}
.lg-word{{display:inline-block;font-family:'Fira Sans Black';font-size:68px;color:#fff;text-transform:uppercase;margin:0 8px;
 -webkit-text-stroke:10px #000;paint-order:stroke fill;text-shadow:0 6px 14px rgba(0,0,0,.55);}}
</style>
<div id="root" data-composition-id="legenda" data-width="1080" data-height="1920">
{chr(10).join(g_html)}
</div>
<script>
const tl = gsap.timeline({{paused:true}});
{chr(10).join(g_js)}
window.__timelines["legenda"] = tl;
</script>
</template>""")
# ---------- big words behind ----------
AT = [("TOPÓGRAFO","#FFFFFF",3.0,7.7,180),("ESTAÇÃO<br>TOTAL","#FFC81E",8.1,11.6,230),
      ("ESTACA","#FFC81E",24.0,27.6,250),("DO MATO<br>AO ASFALTO","#FFC81E",31.9,35.4,190)]
a_html, a_js = [], []
for i,(t,c,s,e,fs) in enumerate(AT):
    top = 150 if t=="LASER" else 340
    a_html.append(f'<div id="at-{i}" class="clip at" style="top:{top}px" data-start="{s}" data-duration="{e-s:.2f}" data-track-index="0" data-layout-allow-overflow><div id="at-in{i}" class="at-in" style="color:{c};font-size:{fs}px">{t}</div></div>')
    d = e - s
    a_js.append(f'tl.fromTo("#at-in{i}",{{opacity:0,scale:1.35,y:40}},{{opacity:1,scale:1,y:0,duration:0.45,ease:"expo.out"}},{s});')
    a_js.append(f'tl.to("#at-in{i}",{{scale:1.05,duration:{d-0.8:.2f},ease:"none"}},{s+0.45:.2f});')
    a_js.append(f'tl.to("#at-in{i}",{{opacity:0,scale:0.94,duration:0.3,ease:"power2.in"}},{e-0.32:.2f});')
open(f"{P}/compositions/atras.html","w").write(f"""<template>
<style>
{FONTS}
#root{{position:absolute;inset:0;}}
.at{{position:absolute;left:0;width:1080px;top:340px;height:520px;display:flex;align-items:center;justify-content:center;}}
.at-in{{font-family:'Anton';line-height:.95;text-align:center;text-transform:uppercase;text-shadow:0 10px 30px rgba(0,0,0,.35);}}
</style>
<div id="root" data-composition-id="atras" data-width="1080" data-height="1920">
{chr(10).join(a_html)}
</div>
<script>
const tl = gsap.timeline({{paused:true}});
{chr(10).join(a_js)}
window.__timelines["atras"] = tl;
</script>
</template>""")
