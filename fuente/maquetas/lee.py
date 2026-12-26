"""Lee las maquetas del sitio (gzip + diferencias) y las separa en piezas sueltas."""
import json,gzip,base64,numpy as np,re
PAL=[(m[0],float(m[1]),float(m[2]),float(m[3]),float(m[4]),float(m[5])) for m in re.findall(r"\['(\w+)',([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+)\]",open('/home/claude/obra/motor.js').read())]
def abre(o,mapa):
    d=np.frombuffer(gzip.decompress(base64.b64decode(o['b'])),np.uint8); n=o['n']; p=0
    def planos(c):
        nonlocal p; out=[]
        for _ in range(c):
            z=d[p:p+n].astype(np.int64)|d[p+n:p+2*n].astype(np.int64)<<8|d[p+2*n:p+3*n].astype(np.int64)<<16; out.append(np.cumsum(np.where(z&1,-((z+1)>>1),z>>1))); p+=3*n
        return np.stack(out,1)
    def bytes_(c):
        nonlocal p; out=[]
        for _ in range(c): out.append(np.cumsum(d[p:p+n].astype(np.int64))&255); p+=n
        return np.stack(out,1)
    P=planos(3)/2000.; N=bytes_(3); M=bytes_(1)[:,0]
    if mapa: planos(2)
    else: bytes_(6)
    m=o['i']; z=d[p:p+m].astype(int)|d[p+m:p+2*m].astype(int)<<8; X=np.zeros(m,int); h=0
    for i in range(m):
        X[i]=h-z[i]
        if z[i]==0: h+=1
    return P,M,X.reshape(-1,3)
def modelo(k): j=json.load(open(f'/home/claude/sitio/m/{k}.json')); return abre(j['map'],1),abre(j['ver'],0)
def piezas(P,M,X):
    """componentes conexas, soldando vertices en la misma posicion"""
    key=np.round(P*500).astype(int); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); par=np.arange(inv.max()+1)
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for t in inv[X]:
        a,b,c=f(t[0]),f(t[1]),f(t[2]); par[b]=a; par[f(c)]=a
    r=np.array([f(i) for i in range(len(par))])[inv]; tr=r[X[:,0]]; return [(X[tr==u]) for u in np.unique(tr)]
