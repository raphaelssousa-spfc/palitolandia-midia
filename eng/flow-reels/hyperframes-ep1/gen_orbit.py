import sys, json
P = sys.argv[1]
WORDS = [("TOPÓGRAFO","#FFFFFF",3.0,7.7,180,380),("ESTAÇÃO<br>TOTAL","#FFC81E",8.1,10.9,175,330),
         ("ESTACA","#FFC81E",24.0,27.6,225,470),("DO MATO<br>AO ASFALTO","#FFC81E",31.9,35.4,150,330)]
R, ORB = 240, 1.8
FONTS = "@font-face{font-family:'Anton';src:url('assets/fonts/Anton-Regular.ttf');}"
for role in ("atras","frente"):
    pre = "ab" if role=="atras" else "af"
    h, js = [], []
    for i,(t,c,s,e,fs,y) in enumerate(WORDS):
        h.append(f'<div id="{pre}-{i}" class="clip at" data-start="{s}" data-duration="{e-s:.2f}" data-track-index="0" style="top:{y-260}px" data-layout-allow-overflow data-layout-allow-overlap>'
                 f'<div id="{pre}-o{i}" class="orb"><div id="{pre}-t{i}" class="txt" style="color:{c};font-size:{fs}px">{t}</div></div></div>')
        import math
        N=16; kf=[]
        for j in range(1,N+1):
            a=math.radians(180-360*j/N); z=R*math.cos(a); x=R*math.sin(a)
            vis = (1 if z>1 else 0) if role=="frente" else (0 if z>1 else 1)
            kf.append(f'{{x:{x:.1f},z:{z:.1f},opacity:{vis},duration:{ORB/N:.4f},ease:"none"}}')
        v0 = 0 if role=="frente" else 1
        js.append(f'tl.set("#{pre}-o{i}",{{x:0,z:-{R},opacity:{v0}}},{s});')
        js.append(f'tl.to("#{pre}-o{i}",{{keyframes:[{",".join(kf)}]}},{s});')
        js.append(f'tl.to("#{pre}-o{i}",{{z:0,duration:0.5,ease:"power2.out"}},{s+ORB:.2f});')
        js.append(f'tl.fromTo("#{pre}-t{i}",{{opacity:0}},{{opacity:1,duration:0.25,ease:"power1.out"}},{s});')
        js.append(f'tl.to("#{pre}-t{i}",{{scale:1.06,y:-14,duration:{e-s-ORB-0.5:.2f},ease:"none"}},{s+ORB+0.5:.2f});')
        js.append(f'tl.to("#{pre}-t{i}",{{opacity:0,duration:0.3,ease:"power2.in"}},{e-0.32:.2f});')
    open(f"{P}/compositions/{role}.html","w").write(f"""<template>
<style>
{FONTS}
#root{{position:absolute;inset:0;}}
.at{{position:absolute;left:0;width:1080px;height:520px;display:flex;align-items:center;justify-content:center;perspective:1400px;}}
.orb{{transform-style:preserve-3d;}}
.txt{{font-family:'Anton';line-height:.95;text-align:center;text-transform:uppercase;white-space:nowrap;
 -webkit-text-stroke:8px #111;paint-order:stroke fill;text-shadow:0 12px 30px rgba(0,0,0,.45);}}
</style>
<div id="root" data-composition-id="{role}" data-width="1080" data-height="1920">
{chr(10).join(h)}
</div>
<script>
const tl = gsap.timeline({{paused:true}});
{chr(10).join(js)}
window.__timelines["{role}"] = tl;
</script>
</template>""")
print("ok")
