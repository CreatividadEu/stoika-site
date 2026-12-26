"""Genera m/tuyo.json (base vacia con la figura naranja) y m/red.json + m/red.jpg (los locales de la red)."""
import json,base64,numpy as np,sys
from PIL import Image, ImageFilter
sys.path.insert(0,'.'); from fmt import *
M='/home/claude/sitio/m/'
PAL=['yeso','base','gris','tinta','luz','roble','ambar','rosa','cobalto','salvia','marino','camel','lila','crema','celeste','rojo','fresa','menta','choco','vainilla','mora','waffle','baldosin','mostaza','caja','laton','galleta','menu','azul','verde','naranja','tomate','acero','teal','limon','carey','ml','coche','cristal','senal','luzf','led','coral']
# ---------- base vacia
X0,Y0,Y1,R,H=6.7,-4.1,7.5,.42,.30
def contorno(bx,y0,y1,r,n=8):
    p=[]
    for sx,sy,a0 in [(1,-1,-90),(1,1,0),(-1,1,90),(-1,-1,180)]:
        for i in range(n+1):
            a=np.radians(a0+90*i/n); p.append((sx*(bx-r)+r*np.cos(a),(y1-r if sy>0 else y0+r)+r*np.sin(a),np.cos(a),np.sin(a)))
    return p
P=[];N=[];Q=[];U=[];X=[]
def v(p,n,m,u): P.append([round(c*S) for c in p]); N.append([int(round(c*127))&255 for c in n]); Q.append(PAL.index(m)); U.append([int(np.clip(u[0],0,1)*65535),int(np.clip(u[1],0,1)*65535)]); return len(P)-1
def uvT(x,y): return ((y-Y0)/(Y1-Y0)*654/1024+4/1024,(28+(6.7-x)/13.4*760)/1024)
c=contorno(X0-.05,Y0+.05,Y1-.05,R-.05); ce=v((0,1.7,H),(0,0,1),'base',uvT(0,1.7)); ar=[v((x,y,H),(0,0,1),'base',uvT(x,y)) for x,y,_,_ in c]
for i in range(len(ar)): X+= [ce,ar[i],ar[(i+1)%len(ar)]]
b=contorno(X0,Y0,Y1,R)
def lado(nx,ny): return (.915,.35) if ny<-.7 else (.888,.40) if nx<-.7 else (.4,.012) if nx>.7 else (.888,.55)
def tira(a,b_,za,zb,inc):
    for i in range(len(a)):
        j=(i+1)%len(a); ids=[]
        for (q,z) in ((a[i],za),(a[j],za),(b_[i],zb),(b_[j],zb)):
            n=np.array([q[2]*(1-inc),q[3]*(1-inc),inc]); n=n/np.linalg.norm(n); ids.append(v((q[0],q[1],z),n,'base',lado(q[2],q[3])))
        X.extend([ids[0],ids[1],ids[2],ids[2],ids[1],ids[3]])
tira(b,b,0,H-.05,0); tira(b,c,H-.05,H,.6)
mapa=escribir({'P':np.array(P),'N':np.array(N),'M':np.array(Q),'U':np.array(U),'X':np.array(X)},1)
# figura: una persona de pie de otra maqueta, en naranja
t=leer(json.load(open(M+'tucarro.json'))['ver'],0); p=t['P']/S
def dentro(q,a,b): return (q[:,0]>=a[0]-.02)&(q[:,0]<=b[0]+.02)&(q[:,1]>=a[1]-.02)&(q[:,1]<=b[1]+.02)
s=dentro(p,(1.35,-1.72),(1.87,-1.42))&(p[:,2]<2.1); tri=t['X'].reshape(-1,3); tri=tri[s[tri].all(1)]
f={k:a.copy() for k,a in t.items() if k!='X'}; f['X']=tri.reshape(-1); q=p[np.unique(tri)]; cx,cy=(q[:,0].min()+q[:,0].max())/2,(q[:,1].min()+q[:,1].max())/2
f['P'][:,0]+=round((1.04-cx)*S); f['P'][:,1]+=round((-1.2-cy)*S); f['M'][:]=PAL.index('senal')
ver=escribir(f,0); json.dump({'m':'tuyo','base':[6.7,-4.1,7.5],'losa':[0,0,0,0],'map':mapa,'ver':ver,'vid':[],'logos':[]},open(M+'tuyo.json','w'),separators=(',',':'))
print('tuyo',mapa['n'],ver['n'],len(np.unique(tri)))

# ---------- red de locales
SR=1000; T=1024; at=np.zeros((T,T,3),np.float32)
def celda(i): return (i%4)*256,(i//4)*256
yy,xx=np.mgrid[0:256,0:256]/255.
def pon(i,r,g): x,y=celda(i); at[y:y+256,x:x+256,0]=r; at[y:y+256,x:x+256,1]=g
pon(0,.93-.10*np.maximum(np.abs(xx-.5),np.abs(yy-.5))*2,0*xx)                    # cubierta
pon(1,.52+.36*(1-yy)**.7,.34*np.exp(-((xx-.5)/.34)**2)*yy**2)                    # muro de frente: mas oscuro abajo
pon(2,.42+.26*(1-yy)**.8,0*xx)                                                   # muro lateral
pon(3,.80+.10*(1-yy),0*xx)                                                       # muro al sol
def huella(w,d,fr):                                                              # acera 13 x 11: sombra de contacto y luz que sale
    X_=(xx-.5)*13; Y_=(1-yy)*11-4; dx=np.maximum(np.abs(X_)-w/2,0); dy=np.maximum(np.maximum(-Y_,Y_-d),0); e=np.hypot(dx,dy)
    r=.90*(1-.42*np.exp(-e/.7)); g=np.where(Y_<0,.96*np.exp(-(np.abs(Y_)/2.3)**1.3)*np.exp(-(X_/(w*fr))**4),.0)+.16*np.exp(-e/2.2); return r,np.clip(g,0,1)
for i,(w,d,fr) in enumerate([(10,6.4,.5),(5.2,4,.75),(11.4,7,.52),(7,6.4,.5)]): pon(4+i,*huella(w,d,fr))
def suelo(sx,sy):                                                                # 24 x 24 alrededor de la acera
    X_=(xx-.5)*24+1.4; Y_=(1-yy-.5)*24+1.8; dx=np.maximum(np.abs(X_)-6.5,0); dy=np.maximum(np.maximum(-4-Y_,Y_-7),0); e=np.hypot(dx,dy); so=np.exp(-np.hypot(np.maximum(np.abs(X_-1.2)-6.5,0),np.maximum(np.maximum(-3-Y_,Y_-8.4),0))/1.0)
    ed=np.clip(np.minimum.reduce([xx,1-xx,yy,1-yy])/.16,0,1); r=.90-(.34*np.exp(-e/.9)+.16*so)*ed; g=.42*np.exp(-np.hypot(np.maximum(np.abs(X_)-3.5,0)/3.2,(Y_+4.6)/2.6)**2)*ed; return r,g
pon(8,*suelo(0,0)); im=Image.fromarray((np.clip(at,0,1)*255).astype(np.uint8)); im.save(M+'red.jpg',quality=88,subsampling=0)
VP=[];VU=[];VX=[];RG=[]
def cara(ps,cel,w,uv=((0,1),(1,1),(0,0),(1,0)),i=6):
    x,y=celda(cel); k=len(VP)
    for p_,u_ in zip(ps,uv): VP.append([round(p_[0]*SR),round(p_[1]*SR),round(p_[2]*SR),w]); VU.append([int((x+3+u_[0]*249)/T*65535),int((y+3+u_[1]*249)/T*65535)])
    VX.extend([k,k+1,k+2,k+2,k+1,k+3])
def caja(x0,x1,y0,y1,z0,z1,top=0,fr=1):
    cara([(x0,y0,z0),(x1,y0,z0),(x0,y0,z1),(x1,y0,z1)],fr,0); cara([(x1,y0,z0),(x1,y1,z0),(x1,y0,z1),(x1,y1,z1)],2,0); cara([(x0,y1,z0),(x0,y0,z0),(x0,y1,z1),(x0,y0,z1)],3,0); cara([(x1,y1,z0),(x0,y1,z0),(x1,y1,z1),(x0,y1,z1)],2,0)
    cara([(x0,y0,z1),(x1,y0,z1),(x0,y1,z1),(x1,y1,z1)],top,0)
def vent(x0,x1,z0,z1,y=0.): cara([(x0,y-.03,z0),(x1,y-.03,z0),(x0,y-.03,z1),(x1,y-.03,z1)],0,1)
def vlat(x,y0,y1,z0,z1,s): cara([(x+s*.03,y0,z0),(x+s*.03,y1,z0),(x+s*.03,y0,z1),(x+s*.03,y1,z1)],0,1)
def modelo(fn,cel):
    a=len(VX); cara([(-6.5,-4,.3),(6.5,-4,.3),(-6.5,7,.3),(6.5,7,.3)],cel,0)
    for q in ([(-6.5,-4),(6.5,-4)],[(6.5,-4),(6.5,7)],[(-6.5,7),(-6.5,-4)]): cara([(*q[0],0),(*q[1],0),(*q[0],.3),(*q[1],.3)],3 if q[0][1]==-4 else 2,0)
    fn(); b_=len(VX); cara([(-10.6,-10.2,.01),(13.4,-10.2,.01),(-10.6,13.8,.01),(13.4,13.8,.01)],8,2); RG.append([a,b_-a,b_,6])
def m0(): caja(-5,5,0,6.4,.3,4.3); [vent(-4.6+i*3.1,-1.7+i*3.1,.5,2.9) for i in range(3)]
def m1(): caja(-4.6,4.6,0,6,.3,4.7); vent(-4.1,-1.2,.9,3.1); vent(1.2,4.1,.9,3.1); vent(-.8,.8,.35,2.9)
def m2():
    caja(-2.6,2.6,0,4,.3,1.4); caja(-3.2,3.2,-.6,4.6,3.0,3.45); caja(-2.4,2.4,.2,3.8,1.4,3.0); vent(-2.4,2.4,1.5,2.95,.2); vlat(-2.4,.3,3.7,1.5,2.95,-1); vlat(2.4,.3,3.7,1.5,2.95,1)
def m3(): caja(-4.6,4.6,0,6.4,.3,7.8); vent(-4,-.6,.5,3.0); vent(.4,4,.5,3.0); [vent(-3.9+i*2.1,-2.5+i*2.1,4.5,6.6) for i in range(4)]
def m4(): caja(-5,5,0,6.4,.3,3.9); vent(-4.7,4.7,.5,2.8); vlat(-5,.3,4.6,.5,2.8,-1); vlat(5,.3,3.0,.5,2.8,1)
def m5(): caja(-3.5,3.5,0,6.4,.3,5.2); vent(-3,.4,.6,2.8); vent(.9,2.8,.35,2.8); caja(-3.5,3.5,-1.1,0,3.05,3.2)
def m6(): caja(-5.7,5.7,0,7,.3,3.6); [vent(-5.3+i*2.16,-3.5+i*2.16,.5,2.7) for i in range(5)]
for f_,c_ in ((m0,4),(m1,4),(m2,5),(m3,4),(m4,4),(m5,7),(m6,6)): modelo(f_,c_)
e=lambda a,t: base64.b64encode(np.array(a,t).tobytes()).decode()
json.dump({'S':SR,'n':len(VP),'i':len(VX),'r':RG,'p':e(VP,np.int16),'e':e(VU,np.uint16),'x':e(VX,np.uint16)},open(M+'red.json','w'),separators=(',',':')); print('red',len(VP),len(VX),RG)
