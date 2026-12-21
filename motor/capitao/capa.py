exec(open('/home/claude/palitolandia-midia/motor/capas.py').read().split("W,K,Y,R=")[0])
from PIL import Image
W,K,Y,R='#ffffff','#1a1030','#ffd23f','#ff2d2d'
im=Image.open('frames/f0060.jpg').convert('RGBA')
strip(im,"PARECE MENTIRA #19",90,'#7b3fe4',W,70,0)
strip(im,"O QUE VEIO 1º?",240,W,K,110,-3); strip(im,"CAPITÃO AMÉRICA",410,Y,K,100,2); strip(im,"OU EUA NA GUERRA?",580,"#a8323a",W,96,-2)
burst(im,860,1450,165,"E AÍ?",'#7b3fe4',70); tag(im,1700)
im.convert('RGB').save('out/capa.jpg',quality=92)
