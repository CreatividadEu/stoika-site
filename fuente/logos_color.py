"""Logos de los clientes con su color, para el recorrido. Salen de los mismos vectores y del mismo atlas que llevan las maquetas."""
import re
from PIL import Image
D='/home/claude/sitio/logos/'; t=open('/home/claude/obra/simbolos.html').read()
def sym(i): m=re.search(rf'<symbol id="{i}" viewBox="([^"]+)"[^>]*>(.*?)</symbol>',t,re.S); return m[1],m[2]
def svg(n,i,f=lambda b:b):
    v,b=sym(i); _,_,w,h=map(float,v.split()); open(D+f'c-{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{v}" width="{w*2:.0f}" height="{h*2:.0f}" fill="#0b0b0c">{f(b)}</svg>'); print(n,round(w/h,3))
def puntos(b):
    c=iter(('#ee3141','#fecf02')); return re.sub(r'<circle ',lambda m:f'<circle fill="{next(c)}" ',b)
svg('totto','lg2',puntos); svg('sodexo','lg1'); svg('saju','lg8'); svg('mercado-libre','lg0')
a=Image.open('/home/claude/sitio/m/logos.webp').convert('RGBA').crop((4,325,560,760)); a=a.crop(a.getchannel('A').point(lambda v:255*(v>20)).getbbox()); a.save(D+'c-crem-helado.webp',quality=92,method=6); print('crem',a.size,round(a.width/a.height,3))
b=Image.open('/home/claude/franquicias-latam/public/beiked/beiked-logo-rubine.png').convert('RGBA'); b=b.crop(b.getchannel('A').point(lambda v:255*(v>20)).getbbox()); b.resize((720,round(720*b.height/b.width)),Image.LANCZOS).save(D+'c-beiked.webp',quality=92,method=6); print('beiked',b.size,round(b.width/b.height,3))
