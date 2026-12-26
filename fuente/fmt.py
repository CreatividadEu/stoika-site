import json,base64,gzip,numpy as np
S=2000
def leer(o,mapa):
    d=np.frombuffer(gzip.decompress(base64.b64decode(o['b'])),np.uint8); n=o['n']; p=0
    def planos(c):
        nonlocal p; out=[]
        for k in range(c):
            z=d[p:p+n].astype(np.int64)|d[p+n:p+2*n].astype(np.int64)<<8|d[p+2*n:p+3*n].astype(np.int64)<<16
            out.append(np.cumsum(np.where(z&1,-((z+1)>>1),z>>1))); p+=3*n
        return np.stack(out,1)
    def bytes_(c):
        nonlocal p; out=[]
        for k in range(c): out.append(np.cumsum(d[p:p+n].astype(np.int64))&255); p+=n
        return np.stack(out,1)
    r={'P':planos(3),'N':bytes_(3),'M':bytes_(1)[:,0]}
    if mapa: r['U']=planos(2)
    else: r['A']=bytes_(3); r['B']=bytes_(3)
    m=o['i']; z=d[p:p+m].astype(int)|d[p+m:p+2*m].astype(int)<<8; X=[];h=0
    for q in z:
        X.append(h-q)
        if q==0: h+=1
    r['X']=np.array(X); return r
def escribir(r,mapa):
    # los indices exigen vertices en orden de primera aparicion
    ord_=[];ya={}
    for i in r['X']:
        if i not in ya: ya[i]=len(ord_); ord_.append(i)
    o=np.array(ord_); X=np.array([ya[i] for i in r['X']]); n=len(o); b=b''
    def planos(a):
        out=b''
        for k in range(a.shape[1]):
            v=np.diff(a[:,k].astype(np.int64),prepend=0); z=np.where(v<0,-v*2-1,v*2)
            out+=(z&255).astype(np.uint8).tobytes()+((z>>8)&255).astype(np.uint8).tobytes()+((z>>16)&255).astype(np.uint8).tobytes()
        return out
    def by(a): return b''.join((np.diff(a[:,k].astype(np.int64),prepend=0)&255).astype(np.uint8).tobytes() for k in range(a.shape[1]))
    b+=planos(r['P'][o])+by(r['N'][o])+by(r['M'][o][:,None])
    b+=planos(r['U'][o]) if mapa else by(r['A'][o])+by(r['B'][o])
    h=0;zs=[]
    for i in X:
        zs.append(h-i)
        if h==i: h+=1
    zs=np.array(zs); b+=(zs&255).astype(np.uint8).tobytes()+(zs>>8).astype(np.uint8).tobytes()
    return {'n':n,'i':len(X),'b':base64.b64encode(gzip.compress(b,9)).decode()}
