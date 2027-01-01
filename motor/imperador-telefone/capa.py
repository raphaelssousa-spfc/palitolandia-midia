exec(open('/home/claude/palitolandia-midia/motor/capas.py').read().split("W,K,Y,R=")[0])
from PIL import Image
W,K,Y,R='#ffffff','#1a1030','#ffd23f','#ff2d2d'
im=Image.open('frames/f0060.jpg').convert('RGBA')
strip(im,"O IMPERADOR",250,W,K,90,-3); strip(im,"E O TELEFONE",410,Y,K,95,2); strip(im,"EM 1876",570,"#1f9d55",W,100,-2)
burst(im,860,1450,165,"O QUE ELE\nDISSE?",'#e0453a',44); tag(im,1700)
im.convert('RGB').save('out/capa.jpg',quality=92)
