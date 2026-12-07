exec(open('/home/claude/palitolandia-midia/motor/capas.py').read().split("W,K,Y,R=")[0])
from PIL import Image
W,K,Y,R='#ffffff','#1a1030','#ffd23f','#ff2d2d'
im=Image.open('frames/f0060.jpg').convert('RGBA')
strip(im,"PARECE MENTIRA #16",90,'#7b3fe4',W,70,0)
strip(im,"O QUE VEIO 1º?",240,W,K,110,-3); strip(im,"LEITE CONDENSADO",410,Y,K,92,2); strip(im,"OU LÂMPADA?",580,"#a8323a",W,110,-2)
burst(im,860,1450,165,"E AÍ?",'#7b3fe4',70); tag(im,1700)
im.convert('RGB').save('out/capa.jpg',quality=92)
