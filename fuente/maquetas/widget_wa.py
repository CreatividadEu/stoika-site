"""Boton flotante: el globo de WhatsApp como pieza de maqueta, en el naranja de Stoika. Sale en 33 vistas de giro."""
from base import *
from svgelements import Path
from shapely.geometry import Polygon
import subprocess
A='M20.463 3.488A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L-1.5 25.7L6.362 22.346a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'
B='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z'
N,TAM=33,216; s=limpia(); basicos(); mat('globo','#ff4a1c',.42,.45,0,0,.12); mat('tel',(.86,.855,.845),.5,.35)
piv=bpy.data.objects.new('piv',None); s.collection.objects.link(piv)
def pieza(d,m,alto,bis,y,enc,esc=1,n=300):
    p=Path(d); q=Polygon([((a.x-12)/12*esc,-(a.y-12)/12*esc) for a in (p.point(i/900) for i in range(900))]).buffer(0).buffer(-enc,64); L=q.exterior.length; q=[q.exterior.interpolate(i/n,normalized=True) for i in range(n)]; c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; sp=c.splines.new('POLY'); sp.points.add(n-1); [setattr(sp.points[i],'co',(a.x,a.y,0,1)) for i,a in enumerate(q)]; sp.use_cyclic_u=True; c.extrude=alto; c.bevel_depth=bis; c.bevel_resolution=8; c.materials.append(mat(m))
    o=bpy.data.objects.new('p',c); s.collection.objects.link(o); o.rotation_euler[0]=90*RAD; o.location=(0,y,0); o.parent=piv; return o
pieza(A,'globo',.09,.13,0,.13); pieza(B,'tel',.05,.05,-.235,.022,1.06); luz(s,2.5,.60)
bpy.data.objects['caja'].data.energy=900
camara(s,(0,0,.0),7.05,0,7,19.5,w=TAM,h=TAM); ajusta(s,64); s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'
for i in range(N): piv.rotation_euler[2]=(-48+96*i/(N-1))*RAD; s.render.filepath=T+f'wa/{i:02d}.png'; bpy.ops.render.render(write_still=True)
from PIL import Image
h=Image.new('RGBA',(TAM*11,TAM*3)); [h.paste(Image.open(T+f'wa/{i:02d}.png').convert('RGBA'),((i%11)*TAM,(i//11)*TAM)) for i in range(N)]; h.save(T+'wa.png'); h.save('/home/claude/sitio/img/wa.webp',quality=86,method=6,alpha_quality=90); print('WA',h.size)
