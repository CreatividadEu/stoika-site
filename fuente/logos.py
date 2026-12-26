from PIL import Image
import numpy as np
R='/home/claude/franquicias-latam/public/'; D='/home/claude/sitio/logos/'
def alfa(n,a,h=96):
    a=np.clip(a,0,1); ys,xs=np.where(a>.04); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    im=Image.new('RGBA',(a.shape[1],a.shape[0]),(255,255,255,0)); im.putalpha(Image.fromarray((a*255).astype(np.uint8)))
    w=round(im.width*h/im.height); im.resize((w,h),Image.LANCZOS).save(D+n+'.webp',quality=90,method=6); print(n,w,h)
L=lambda f: np.asarray(Image.open(R+f).convert('RGBA')).astype(np.float32)/255
lum=lambda x: x[...,0]*.2126+x[...,1]*.7152+x[...,2]*.0722
alfa('collision',L('logos/logo_collision.png')[...,3]); alfa('semana',L('fotos_home/logo_semana.png')[...,3]); alfa('finanzas-personales',L('fotos_home/finanzas_personales_logo.png')[...,3],110)
x=L('fotos_home/logo_la_republica.png'); alfa('la-republica',np.minimum(x[...,1],x[...,2])**1.1)
x=L('fotos_home/logo_crunchbase.png'); alfa('crunchbase',np.clip((x[...,0]-.12)/.86,0,1))
x=L('logo_onu_1.png'); alfa('naciones-unidas',x[...,3],110)
x=L('logo_mintic_1.png'); l=lum(x); alfa('mintic',x[...,3]*np.clip((l-.26)/.62,0,1),130)
alfa('saju',L('saju/saju-wordmark.png')[...,3],120); alfa('beiked',L('beiked/beiked-logo-rubine.png')[...,3],140)
a=np.asarray(Image.open('/home/claude/sitio/m/logos.webp').convert('RGBA')).astype(np.float32)/255; a=a[330:755,10:560]; roj=a[...,3]*np.clip(1.25-1.5*np.minimum(a[...,1],a[...,2]),0,1); alfa('crem-helado',roj,150)

alfa('bid-es',L('logo_bid_3.png')[...,3],130)
