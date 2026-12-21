exec(open('/home/claude/palitolandia-midia/motor/capas.py').read().split("W,K,Y,R=")[0])
from PIL import Image
W,K,Y,R='#ffffff','#1a1030','#ffd23f','#ff2d2d'
im=Image.open('stills/c/f0060.jpg').convert('RGBA')
strip(im,"A RAINHA ELIZABETH",250,W,K,96,-3); strip(im,"E A MARILYN MONROE",410,Y,K,96,2); strip(im,"NASCERAM NO MESMO ANO",570,"#7b3fe4",W,80,-2)
burst(im,860,1450,165,"SÉRIO?",'#e0453a',62); tag(im,1700)
im.convert('RGB').save('out/capa.jpg',quality=92)
