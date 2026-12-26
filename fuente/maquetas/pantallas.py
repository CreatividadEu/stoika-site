"""Recorta las capturas de cada tienda para usarlas como fachada y saca el estampado de la camiseta."""
from PIL import Image,ImageFilter
import numpy as np
D='/home/claude/bl/pantallas/'; T='/home/claude/bl/tx/'
Image.open(D+'kernel-1600.webp').convert('RGB').save(T+'kernel.png'); Image.open(D+'luisa-1600.webp').convert('RGB').crop((8,0,1440,895)).save(T+'luisa.png'); m=Image.open(D+'makakooo-1600.webp').convert('RGB')
for i,(a,b) in enumerate(((18,508),(549,1039),(1081,1571))): m.crop((a,163,b,840)).save(T+f'mk{i+1}.png')
im=m.crop((655,250,945,660)); a=np.asarray(im).astype(float); h,w=a.shape[:2]; s=a.max(2)-a.min(2); k=np.maximum(np.clip((a.min(2)-185)/25,0,1)*np.clip((34-s)/14,0,1),np.clip((110-a.max(2))/60,0,1)); y,x=np.mgrid[0:h,0:w]; k*=((x-w*.5)/(w*.27))**2+((y-h*.54)/(h*.27))**2<1
o=im.convert('RGBA'); o.putalpha(Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))); o.save(T+'tee_a.png')
