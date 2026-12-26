"""La plataforma del centro TuCarro ahora gira. Su mapa de luz tenia sin hornear la franja que quedaba escondida bajo el fondo curvo
(gris plano de dia, negro de noche): al girar salia al frente como un arco negro. Se rellena con la luz del borde opuesto de la misma plataforma.
Entra m/tucarro.jpg (o su copia en obra/base_atlas), sale m/tucarro-2.jpg."""
import os,numpy as np; from PIL import Image
M='/home/claude/sitio/m/'; O='/home/claude/obra/base_atlas/'; os.makedirs(O,exist_ok=True)
if os.path.exists(M+'tucarro.jpg'): os.replace(M+'tucarro.jpg',O+'tucarro.jpg')
im=np.asarray(Image.open(O+'tucarro.jpg').convert('RGB')).astype(np.float32); H,W=im.shape[:2]; w=W//2
cx,cy,r=199.19,849.19,147.17           # la tapa de la plataforma en el mapa: circulo ajustado a sus vertices
yy,xx=np.mgrid[0:H,0:w]; d=np.hypot(xx-cx,yy-cy); den=d<r+2.5
for of in (0,w):
    a=im[:,of:of+w]; dia=of==0
    # sin hornear: gris de fondo de dia, negro en la luz interior. Solo dentro del circulo y en su franja inferior
    hueco=den&(yy>=979)&((np.abs(a-47).max(2)<6) if dia else (a.max(2)<40)); hueco|=den&(yy>=981)
    sy=np.clip(np.round(2*cy-yy).astype(int),0,H-1); sx=np.clip(np.round(2*cx-xx).astype(int),0,w-1); espejo=a[sy,sx]
    k=np.clip((yy-977.5)/3.5,0,1)[...,None]*hueco[...,None]; a[:]=a*(1-k)+espejo*k
    print('dia' if dia else 'interior','texeles rellenos',int(hueco.sum()),'media nueva',a[hueco].mean(0).round(0))
Image.fromarray(np.clip(im,0,255).round().astype(np.uint8)).save(M+'tucarro-2.jpg',quality=92,subsampling=0,optimize=True); print(os.path.getsize(O+'tucarro.jpg'),'->',os.path.getsize(M+'tucarro-2.jpg'))
