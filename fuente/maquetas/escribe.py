"""Quita el ruido de los mapas horneados y escribe la maqueta: m/<k>.json, m/<k>.jpg y su celda de sombra."""
import sys,json,numpy as np,oidn; sys.path.insert(0,'/home/claude/taller'); from fmt import escribir,S; from PIL import Image
k=sys.argv[1]; kb=float(sys.argv[2]) if len(sys.argv)>2 else 1.; D='/home/claude/bl/t/'; Z=dict(np.load(D+k+'_luz.npz')); X=json.load(open(D+k+'_extra.json'))
dev=oidn.NewDevice(); oidn.CommitDevice(dev)
def limpia(a):
    a=np.ascontiguousarray(a,dtype=np.float32); r=np.zeros_like(a); f=oidn.NewFilter(dev,'RT'); oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]); oidn.SetSharedFilterImage(f,'output',r,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]); oidn.capi.oidnSetFilter1b(f,b'hdr',True) if hasattr(oidn.capi,'oidnSetFilter1b') else None; oidn.CommitFilter(f); oidn.ExecuteFilter(f); print(oidn.GetDeviceError(dev)); oidn.ReleaseFilter(f); return r
def destapa(P,M,T,Av,Bv):
    """los vertices metidos dentro de otra pieza no reciben luz y ensucian lo visible: toman la de sus vecinos"""
    oc=(Av.max(1)<.030)&(Bv.max(1)<.045); n0=oc.sum(); E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); E=np.concatenate([E,E[:,::-1]])
    _,g=np.unique(np.round(P*500).astype(int),axis=0,return_inverse=True); g=g.ravel()
    for _ in range(4):
        e=E[oc[E[:,0]]&~oc[E[:,1]]]; 
        if not len(e): break
        w=np.zeros(len(P)); np.add.at(w,e[:,0],1); q=w>0
        for L in (Av,Bv): s=np.zeros_like(L); np.add.at(s,e[:,0],L[e[:,1]]); L[q]=(s[q].T/w[q]).T
        oc=oc&~q
    for i in np.where(oc)[0]:
        s=np.where((M==M[i])&~oc)[0]
        if len(s): d=((P[s]-P[i])**2).sum(1); j=s[np.argsort(d)[:3]]; 
        if len(s) and d.min()<.25: Av[i]=Av[j].mean(0); Bv[i]=Bv[j].mean(0)
    print('tapados',n0,'de',len(P)); return Av,Bv
Z['Av'],Z['Bv']=destapa(Z['vP'],Z['vM'],Z['vT'],Z['Av'].copy(),Z['Bv'].copy())
A,B=limpia(Z['Am']),limpia(Z['Bm'])
# el suelo libre de la base marca el 215 de las demas maquetas
g=limpia(Z['Ag']); ab=np.median(g[8:40,430:500]); ka=1.066/(np.median(Z['Am'][Z['Am'].max(2)>np.percentile(Z['Am'].max(2),99.5)]) if 0 else ab)*1.0
ka=1.066/ab*1.0; print('ka',ka,'suelo abierto',ab); a8=lambda L,c:(np.sqrt(np.clip(L/c,0,1))*255).round().astype(np.uint8)
im=np.concatenate([a8(A*ka,1.5),a8(B*kb,2.2)],1); Image.fromarray(im).save(f'/home/claude/sitio/m/{k}.jpg',quality=89,subsampling=0,optimize=True)
q=lambda n:np.round(n*127).astype(int)&255
mp=escribir({'P':np.round(Z['mP']*S).astype(int),'N':q(Z['mN']),'M':Z['mM'].astype(int),'U':np.round(np.clip(Z['mU'],0,1)*65535).astype(int),'X':Z['mT'].reshape(-1)},1)
vr=escribir({'P':np.round(Z['vP']*S).astype(int),'N':q(Z['vN']),'M':Z['vM'].astype(int),'A':a8(Z['Av']*ka,1.5).astype(int),'B':a8(Z['Bv']*kb,2.2).astype(int),'X':Z['vT'].reshape(-1)},0)
json.dump({'m':k,'base':[6.3,-3.5,7.0],'losa':X['losa'],'map':mp,'ver':vr,'vid':X['vid'],'logos':X['logos']},open(f'/home/claude/sitio/m/{k}.json','w'),separators=(',',':'))
gb=limpia(Z['Bg']); r=np.sqrt(np.clip(g.mean(2)*ka/1.066/1.3156,0,1)); l=np.sqrt(np.clip(gb.mean(2)*kb*float(sys.argv[3] if len(sys.argv)>3 else 2.1),0,1)); s=np.zeros((512,512,3),np.uint8); s[...,0]=(r*255).round(); s[...,1]=(l*255).round(); Image.fromarray(s).save(D+k+'_suelo.png'); print(k,mp['n'],vr['n'],len(mp['b'])+len(vr['b']))
