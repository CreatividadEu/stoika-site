import sys,numpy as np; from PIL import Image
f,o=sys.argv[1:3]; im=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; h,w=im.shape[:2]
c=[(0,'e6e5e2'),(.25,'e8e7e4'),(.5,'eeedea'),(.75,'f3f2f0'),(1,'f5f4f2')]; y=np.linspace(0,1,h); g=np.stack([np.interp(y,[k for k,_ in c],[int(v[i:i+2],16)/255 for _,v in c]) for i in (0,2,4)],1)[:,None]
a=im[...,3:]; r=im[...,:3]*a+g*(1-a); Image.fromarray((np.clip(r,0,1)*255+.5).astype(np.uint8)).save(o,quality=94)
