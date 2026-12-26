"""Logos de Frida Kahlo Café (de su manual en Drive) y La Dolce Fina (de su web), de imagen a vector."""
import numpy as np, potrace
from PIL import Image
D='/home/claude/sitio/logos/'; F='/tmp/claude-tool-results/3980b696-7152-5bdf-8b3f-350049c4e2e5/'
V={}
for n,f,h,col in (('frida','mcp-claude-in-chrome-blob-1798302891585-6tad5k-5f489e8f.jpg',190,'#1b2fb0'),('dolce-fina','mcp-claude-in-chrome-blob-1798302951535-9491ts-328e8543.jpg',245,'#b096d4')):
    i=Image.open(F+f).convert('L').crop((0,0,1318,h)); i=i.resize((i.width*3,i.height*3),Image.LANCZOS); a=np.asarray(i)<128; ys,xs=np.where(a); a=a[max(ys.min()-3,0):ys.max()+4,max(xs.min()-3,0):xs.max()+4]; H,W=a.shape
    p=potrace.Bitmap(~a).trace(turdsize=20,alphamax=1.0,opttolerance=.35); d=''; r=lambda q:f'{q.x/3:.1f} {q.y/3:.1f}'
    for c in p:
        d+='M'+r(c.start_point)
        for s in c.segments: d+=('L'+r(s.c)+'L'+r(s.end_point)) if s.is_corner else ('C'+r(s.c1)+' '+r(s.c2)+' '+r(s.end_point))
        d+='Z'
    v=f'0 0 {W/3:.0f} {H/3:.0f}'; V[n]=(v,d); open(D+f'c-{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{v}" width="{W/3:.0f}" height="{H/3:.0f}" fill="{col}" fill-rule="evenodd"><path d="{d}"/></svg>'); print(n,v,len(d),round(W/H,2))
import json; json.dump(V,open('/home/claude/taller/logos_nuevos.json','w'))
