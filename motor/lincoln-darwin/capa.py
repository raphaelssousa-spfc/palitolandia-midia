exec(open('/home/claude/palitolandia-midia/motor/capas.py').read().split("W,K,Y,R=")[0])
from PIL import Image
W,K,Y,R='#ffffff','#1a1030','#ffd23f','#ff2d2d'
im=Image.open('frames/f0070.jpg').convert('RGBA')
strip(im,"QUEM NASCEU PRIMEIRO?",250,W,K,80,-3); strip(im,"LINCOLN OU",410,Y,K,100,2); strip(im,"DARWIN?",570,"#7b3fe4",W,100,-2)
burst(im,860,1450,165,"APOSTA!",'#e0453a',56); tag(im,1700)
im.convert('RGB').save('out/capa.jpg',quality=92)
