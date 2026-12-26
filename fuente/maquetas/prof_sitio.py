"""Profundidad de las dos maquetas que ya salian de la portada, con su mismo encuadre."""
import sys; sys.argv=['x','_']
src=open('/home/claude/bl/maqueta_tiendas.py').read(); a=src.index('def profundidad(n):'); b=src.index('t=time.time(); bpy.ops') ; fn=src[a:src.index('s.view_layers[0].use_pass_z=True')]
from base import *
for k,t,d,yaw,pitch,fov,sy in (('sodexo',(0,1.9,1.1),40.5,-33,38,19,-.01),('tucarro',(0,1.2,2.05),32.5,-27,17,19,.02)):
    s=limpia(); MAT.clear(); QUE='_'; ENC={}
    for P,M,X in lee.modelo(k): me=bpy.data.meshes.new('m'); me.from_pydata([tuple(p) for p in P],[],[tuple(int(i) for i in f) for f in X]); o=bpy.data.objects.new('m',me); s.collection.objects.link(o)
    me=bpy.data.meshes.new('g'); me.from_pydata([(-90,-90,0),(90,-90,0),(90,90,0),(-90,90,0)],[],[(0,1,2,3)]); o=bpy.data.objects.new('g',me); s.collection.objects.link(o)
    camara(s,t,d,yaw,pitch,fov,0,sy,960,600); s.render.film_transparent=False; exec(fn); profundidad((k,d)); print('prof',k)
