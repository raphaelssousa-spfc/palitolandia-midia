exec(open('/home/claude/palitolandia-midia/motor/capas.py').read().split("W,K,Y,R=")[0])
from PIL import Image
W,K,Y,R='#ffffff','#1a1030','#ffd23f','#ff2d2d'
im=Image.open('frames/f0040.jpg').convert('RGBA')
strip(im,"VERDADE OU MITO? #6",90,'#7b3fe4',W,70,0)
strip(im,"PEIXINHO DOURADO",240,W,K,96,-3); strip(im,"SÓ LEMBRA POR",400,Y,K,100,2); strip(im,"3 SEGUNDOS?",560,"#a8323a",W,110,-2)
burst(im,860,1450,165,"E AÍ?",'#7b3fe4',70); tag(im,1700)
im.convert('RGB').save('out/capa.jpg',quality=92)
