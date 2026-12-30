from PIL import Image, ImageDraw, ImageFont
import math, random
W,H=1080,1350
P="/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
IB="/usr/share/fonts/opentype/inter/Inter-Bold.otf"
IX="/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
CO="/usr/share/fonts/truetype/google-fonts/ofl/comicrelief/ComicRelief-Bold.ttf"
EMO="/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
F=lambda p,s:ImageFont.truetype(p,s)
YEL=(255,196,0);NAVY=(12,38,72);WHITE=(255,255,255);LIGHT=(170,200,235)
def ctext(d,y,t,f,fill,x=W/2):
    bb=d.textbbox((0,0),t,font=f);d.text((x-(bb[2]-bb[0])/2-bb[0],y),t,font=f,fill=fill)
def emoji(S=170,ang=30):
    fe=F(EMO,109);em=Image.new("RGBA",(160,160),(0,0,0,0))
    ImageDraw.Draw(em).text((8,8),"\U0001F923",font=fe,embedded_color=True)
    em=em.crop(em.getbbox());em=em.resize((S,int(S*em.height/em.width)),Image.LANCZOS)
    R=S*.47;g=Image.new("RGBA",(420,420),(0,0,0,0));gcx,gcy=210,250
    g.paste(em,(int(gcx-em.width/2),int(gcy-em.height/2)),em)
    hat=Image.new("RGBA",(400,300),(0,0,0,0));hd=ImageDraw.Draw(hat);hcx,hby=200,180
    HW=(252,252,252);HS=(196,202,212);dr=R*.8
    hd.pieslice([hcx-dr,hby-dr*1.05,hcx+dr,hby+dr*.95],180,360,fill=HW,outline=HS,width=3)
    hd.rounded_rectangle([hcx-12,hby-dr*1.05-6,hcx+12,hby-6],radius=9,fill=HS)
    bw=R*1.12;hd.rounded_rectangle([hcx-bw,hby-8,hcx+bw,hby+14],radius=11,fill=HS)
    hat=hat.rotate(ang,center=(hcx,hby),resample=Image.BICUBIC)
    ux,uy=-math.sin(math.radians(ang)),-math.cos(math.radians(ang));off=R*.86
    g.paste(hat,(int(gcx+ux*off-hcx),int(gcy+uy*off-hby)),hat)
    return g.crop(g.getbbox())
def grid(d,bg,g1,g2):
    d.rectangle([0,0,W,H],fill=bg)
    for x in range(0,W,30):d.line([(x,0),(x,H)],fill=g1)
    for y in range(0,H,30):d.line([(0,y),(W,y)],fill=g1)
    for x in range(0,W,150):d.line([(x,0),(x,H)],fill=g2,width=2)
    for y in range(0,H,150):d.line([(0,y),(W,y)],fill=g2,width=2)

# ---------- A: guindaste ----------
img=Image.new("RGB",(W,H));d=ImageDraw.Draw(img)
grid(d,(14,42,80),(28,62,105),(40,78,125))
f=F(IX,40);t="31 DE DEZEMBRO";bb=d.textbbox((0,0),t,font=f);pw=bb[2]-bb[0]+70
d.rounded_rectangle([(W-pw)/2,70,(W+pw)/2,148],radius=39,fill=YEL)
d.text(((W-pw)/2+35-bb[0],109-(bb[3]-bb[1])/2-bb[1]),t,font=f,fill=NAVY)
ctext(d,180,"FELIZ",F(P,70),WHITE);ctext(d,250,"2027!",F(P,132),YEL)
# predio em obra
bx0,bx1,by1=250,700,1010
for k in range(4):
    y=by1-k*100
    d.rectangle([bx0,y-8,bx1,y],fill=WHITE)
    for x in range(bx0,bx1+1,75):
        if k<3: d.rectangle([x,y-100,x+10,y],fill=LIGHT)
        else: d.rectangle([x,y-60,x+4,y],fill=LIGHT)  # ferragem exposta
# andaime lateral

# torre guindaste
tx=820
d.rectangle([tx-8,500,tx+8,by1],fill=YEL)
for y in range(520,by1,40):
    d.line([(tx-8,y),(tx+8,y+40)],fill=NAVY,width=3);d.line([(tx+8,y),(tx-8,y+40)],fill=NAVY,width=3)
d.rectangle([140,490,tx+90,510],fill=YEL)
d.polygon([(tx-8,500),(tx+8,500),(tx,450)],fill=YEL)
d.line([(tx,450),(180,490)],fill=LIGHT,width=3);d.line([(tx,450),(tx+90,490)],fill=LIGHT,width=3)
d.rectangle([tx+60,510,tx+110,550],fill=YEL)
# faixa pendurada
d.line([(200,510),(200,560)],fill=LIGHT,width=4);d.line([(200,510),(330,560)],fill=LIGHT,width=3);d.line([(200,510),(70,560)],fill=LIGHT,width=3)
d.rounded_rectangle([40,560,360,670],radius=10,fill=WHITE)
ctext(d,575,"ANO NOVO",F(P,44),NAVY,x=200)
ctext(d,630,"em obras",F(CO,26),(210,60,50),x=200)
# emoji no topo

# escora + tape

ex=bx0+210
d.rectangle([ex-12,by1-92,ex+12,by1],fill=(176,116,62),outline=(128,80,40),width=3)
d.text((ex+30,by1-150),"escora",font=F(CO,30),fill=(255,99,88));d.text((ex+30,by1-114),"provisória",font=F(CO,30),fill=(255,99,88))
for x in range(-40,W,110):d.arc([x,by1+20,x+60,by1+40],200,340,fill=LIGHT,width=4)
d.line([(60,by1),(W-60,by1)],fill=WHITE,width=6)
ctext(d,1075,"Que cada etapa do seu ano seja",F(IB,48),WHITE);ctext(d,1138,"bem planejada e bem executada.",F(IB,48),WHITE)
ctext(d,1255,"@eng.raphaelserra",F(IB,36),YEL)
img.save("/tmp/A.jpg",quality=92)

# ---------- B: placa de obra ----------
img=Image.new("RGB",(W,H),YEL);d=ImageDraw.Draw(img)
BK=(24,24,24)
def hazard(y0,y1):
    d.rectangle([0,y0,W,y1],fill=YEL)
    for x in range(-200,W+200,90):
        d.polygon([(x,y1),(x+45,y1),(x+45+(y0-y1),y0),(x+(y0-y1),y0)],fill=BK)
    img.paste(img.crop((0,y0,W,y1)),(0,y0))
hz=Image.new("RGB",(W,90),YEL);hd=ImageDraw.Draw(hz)
for x in range(-200,W+200,90):hd.polygon([(x,90),(x+45,90),(x+135,0),(x+90,0)],fill=BK)
img.paste(hz,(0,0));img.paste(hz,(0,H-90))
d.rounded_rectangle([70,150,W-70,1160],radius=30,fill=(250,250,250),outline=BK,width=10)
d.rounded_rectangle([70,150,W-70,340],radius=30,fill=BK)
d.rectangle([70,260,W-70,340],fill=BK)
ctext(d,160,"ATENÇÃO",F(P,80),YEL)
ctext(d,272,"OBRA EM ANDAMENTO",F(IX,42),WHITE)
ctext(d,365,"31 DE DEZEMBRO",F(IX,40),BK)
ctext(d,420,"FELIZ",F(P,76),BK);ctext(d,490,"2027!",F(P,180),(210,60,50))

ctext(d,800,"Que cada etapa do seu ano seja",F(IB,44),BK);ctext(d,860,"bem planejada e bem executada.",F(IB,44),BK)
d.line([(160,975),(W-160,975)],fill=BK,width=3)
ctext(d,995,"Prazo de entrega: 31/12/2027 (aprox.)",F(CO,34),(210,60,50))
ctext(d,1055,"Responsável técnico: o café",F(CO,30),BK)
ctext(d,1190,"@eng.raphaelserra",F(IX,40),BK)
img.save("/tmp/B.jpg",quality=92)

# ---------- C: prancha com carimbo ----------
img=Image.new("RGB",(W,H),(246,248,250));d=ImageDraw.Draw(img)
for x in range(0,W,30):d.line([(x,0),(x,H)],fill=(222,232,242))
for y in range(0,H,30):d.line([(0,y),(W,y)],fill=(222,232,242))
BL=(20,60,130)
d.rectangle([40,40,W-40,H-40],outline=BL,width=6);d.rectangle([54,54,W-54,H-54],outline=BL,width=2)
ctext(d,85,"FELIZ",F(P,110),BL);ctext(d,190,"2027!",F(P,250),(214,150,0))
# fogos em linhas
random.seed(4)
for cx,cy,r in [(190,575,95),(890,575,95)]:
    for a in range(0,360,20):
        x1=cx+math.cos(math.radians(a))*r*.35;y1=cy+math.sin(math.radians(a))*r*.35
        x2=cx+math.cos(math.radians(a))*r;y2=cy+math.sin(math.radians(a))*r
        d.line([(x1,y1),(x2,y2)],fill=BL,width=4);d.ellipse([x2-6,y2-6,x2+6,y2+6],fill=(214,150,0))
# cota
d.line([(100,700),(W-100,700)],fill=BL,width=3)
for x in (100,W-100):d.line([(x,680),(x,720)],fill=BL,width=3);d.line([(x-12,712),(x+12,688)],fill=BL,width=3)
ctext(d,715,"365 dias (medido no olho)",F(CO,34),BL)

ctext(d,790,"Que cada etapa do seu ano seja",F(IB,44),(30,30,30));ctext(d,848,"bem planejada e bem executada.",F(IB,44),(30,30,30))
# carimbo
x0,y0,x1,y1=120,930,W-120,1230
d.rectangle([x0,y0,x1,y1],outline=BL,width=4)
d.line([(x0,y0+100),(x1,y0+100)],fill=BL,width=3);d.line([(x0,y0+200),(x1,y0+200)],fill=BL,width=3);d.line([(540,y0+100),(540,y1)],fill=BL,width=3)
ctext(d,y0+14,"PROJETO: ANO NOVO",F(P,50),BL)
f=F(IB,30);fs=F(CO,32)
d.text((x0+20,y0+112),"REVISÃO",font=F(IB,22),fill=BL);d.text((x0+20,y0+145),"R-2027",font=fs,fill=(30,30,30))
d.text((560,y0+112),"ESCALA",font=F(IB,22),fill=BL);d.text((560,y0+145),"1:365",font=fs,fill=(30,30,30))
d.text((x0+20,y0+212),"DATA",font=F(IB,22),fill=BL);d.text((x0+20,y0+245),"31/12/2026",font=fs,fill=(30,30,30))
d.text((560,y0+212),"RESP. TÉCNICO",font=F(IB,22),fill=BL);d.text((560,y0+245),"@eng.raphaelserra",font=F(CO,30),fill=(30,30,30))
img.save("eng/datas/2026-12-31.jpg",quality=92)
