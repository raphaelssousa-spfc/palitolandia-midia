exec(open('/home/claude/palitolandia-midia/motor/capas.py').read().split("W,K,Y,R=")[0])
from PIL import Image
W,K,Y,R='#ffffff','#1a1030','#ffd23f','#ff2d2d'
im=Image.open('frames/f0050.jpg').convert('RGBA')
strip(im,"EM VÊNUS,",250,W,K,90,-3); strip(im,"1 DIA DURA MAIS",410,Y,K,90,2); strip(im,"QUE 1 ANO?!",570,"#7b3fe4",W,100,-2)
burst(im,860,1450,165,"COMO?!",'#e0453a',62); tag(im,1700)
im.convert('RGB').save('out/capa.jpg',quality=92)
