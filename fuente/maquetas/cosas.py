"""Muebles y plantas que comparten las maquetas en vivo."""
from vivo import *
rnd=random.Random(11)
def rota(x,y,rot,dx,dy): c,s=math.cos(rot*RAD),math.sin(rot*RAD); return x+dx*c-dy*s,y+dx*s+dy*c
def silla(x,y,rot,m,z=H+.012,alto=.45,resp=.42):
    """silla de tubo que mira a -y con rot 0"""
    vcil(x,y,z+alto-.03,.205,.035,m,.008,16)
    for dx,dy in ((-.15,-.15),(.15,-.15),(-.15,.15),(.15,.15)): a=rota(x,y,rot,dx,dy); b=rota(x,y,rot,dx*1.25,dy*1.25); vtubo((*b,z),(*a,z+alto-.02),.013,m,6)
    P=[rota(x,y,rot,.20*math.cos(t),.20*abs(math.sin(t))) for t in np.linspace(0,math.pi,9)]
    for i in range(8): vtubo((*P[i],z+alto+resp),(*P[i+1],z+alto+resp),.014,m,6)
    for i in (0,2,4,6,8): vtubo((*P[i],z+alto),(*P[i],z+alto+resp),.011,m,5)
def mesa(x,y,r,m,pie,z=H+.012,alto=.74): vcil(x,y,z+alto-.04,r,.04,m,.012,28); vtubo((x,y,z),(x,y,z+alto-.04),.028,pie,8); vcil(x,y,z,r*.55,.022,pie,.006,20)
def banco(x,y,m,pie,z=H+.012,alto=.68):
    vcil(x,y,z+alto-.05,.165,.055,m,.014,16)
    for t in (45,135,225,315): vtubo((x+.17*math.cos(t*RAD),y+.17*math.sin(t*RAD),z),(x+.10*math.cos(t*RAD),y+.10*math.sin(t*RAD),z+alto-.04),.013,pie,6)
def taza(x,y,z,m='yeso',r=.045,h=.085): vcil(x,y,z,r*.8,h,m,.006,12,r)
def agave(x,y,z,R,al,m='agave',n=15,sem=0,ancho=.13):
    r=random.Random(sem); P=[];T=[]
    for i in range(n):
        a=i*137.5*RAD+r.uniform(-.2,.2); t=i/n; inc=.25+1.05*t; L=R*(1.05-.25*t); k=len(P); d=np.array([math.cos(a),math.sin(a)]); q=np.array([-d[1],d[0]])
        for u,w in ((0,.6),(.34,1.),(.68,.72)):
            c=d*L*u*math.cos(inc)*(1+.12*u); zz=z+al*u*math.sin(inc)*1.05-(.10*u*u*al if inc<.7 else 0); hw=ancho*w*.5
            P+= [(x+c[0]-q[0]*hw,y+c[1]-q[1]*hw,zz+.018),(x+c[0],y+c[1],zz-.018),(x+c[0]+q[0]*hw,y+c[1]+q[1]*hw,zz+.018)]
        c=d*L*math.cos(inc)*1.12; P.append((x+c[0],y+c[1],z+al*math.sin(inc)*1.05-(.10*al if inc<.7 else 0)))
        for s in range(2):
            for e in range(2): o=k+s*3+e; T+= [[o,o+1,o+4],[o,o+4,o+3]]
        T+= [[k+6,k+7,k+9],[k+7,k+8,k+9]]
    P=np.array(P); T=np.array(T); vmalla(np.concatenate([P,P-[0,0,.012]]),np.concatenate([T,T[:,::-1]+len(P)]),m,60)
def maceta(x,y,z,r,h,m): vcil(x,y,z,r*.74,h,m,.012,20,r); vcil(x,y,z+h-.05,r*1.06,.06,m,.012,20)
def boj(x,y,z,R,m,e=.92,sem=0,sub=3,amp=.075,fr=7.5):
    """arbusto recortado: bola lisa con bultos de hoja"""
    from mathutils import noise
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for w in bm.verts: q=w.co.copy(); w.co=q*(1-amp+amp*2*abs(noise.noise(q*fr*.45+Vector((sem*3.1,sem,0))))*1.6+amp*.5*noise.noise(q*fr+Vector((sem,0,sem*2.3))))
    me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); o=obj('boj',me,'yeso'); o.location=(x,y,z); o.scale=(R,R,R*e); return v(suave(o,180),m)
def follaje(x,y,z,R,m='hoja',n=9,e=.8,sem=0):
    """copa redonda hecha de bolas facetadas"""
    if n==1: return boj(x,y,z,R,m,e,sem)
    r=random.Random(sem); vbola(x,y,z,R*.80,m,2,(1,1,e),.06,sem)
    for i in range(n):
        a=i*2.399963; w=1-2*(i+.5)/n; q=math.sqrt(1-w*w); d=R*.52; vbola(x+d*q*math.cos(a),y+d*q*math.sin(a),z+d*w*e,R*r.uniform(.44,.56),m,2,(1,1,.92),.09,sem*31+i)
def mano(k,x,y,z,rot,lado,dz=0):
    """punto de la mano (lado 1 o -1) de una figura ya colocada"""
    q=FIG[k][0]; al=q[:,2].max(); s=q[(q[:,2]>al*.38)&(q[:,2]<al*.66)]; r_=s[np.argsort(-(s[:,0]*lado*1.+(-s[:,1])*.35))[:8]]; c=r_.mean(0); c[2]=r_[:,2].min(); a,b=rota(x,y,rot,c[0],c[1]); return a,b,z+c[2]+dz
def bolsa(k,x,y,z,rot,lado,m,g=(.10,.22,.26)):
    a,b,h=mano(k,x,y,z,rot,lado); vcaja(a,b,h-g[2]-.10,*g,m,.010,rot+(0 if g[0]<g[1] else 90)); vtubo((*rota(a,b,rot,0,-.06),h-.10),(a,b,h+.02),.007,'tinta',4); vtubo((*rota(a,b,rot,0,.06),h-.10),(a,b,h+.02),.007,'tinta',4)
def cono(x,y,z,sabor,funda='glicina',e=1.): vcil(x,y,z,.012*e,.13*e,funda,0,10,.034*e); vbola(x,y,z+.150*e,.046*e,sabor,1,(1,1,1.0)); vbola(x+.006,y,z+.200*e,.036*e,sabor,1)
