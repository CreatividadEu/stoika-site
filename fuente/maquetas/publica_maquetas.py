"""De los renders a la web: fondo de la portada, dos tamaños y el mapa de profundidad."""
import sys,subprocess,numpy as np; from PIL import Image,ImageFilter
T='/home/claude/bl/t/'; D='/home/claude/sitio/img/'
for q in sys.argv[1:]:
    if q in ('kernel','luisa','makakooo'):
        subprocess.run([sys.executable,'/home/claude/bl/compone.py',T+q+'.png',T+q+'_f.png'],check=True); i=Image.open(T+q+'_f.png').convert('RGB')
        for w in (1920,960): i.resize((w,w*5//8),Image.LANCZOS).save(D+f'{q}-m-{w}.webp',quality=86 if w>1000 else 84,method=6)
    z=np.asarray(Image.open(T+q+'_z.png')).astype(np.float32); z=z/(65535. if z.max()>300 else 255.); print(q,'z',z.min().round(3),z.max().round(3))
    Image.fromarray((np.clip(z,0,1)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).save(D+f'{q}-z.webp',lossless=True,method=6)
