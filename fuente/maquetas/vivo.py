"""Taller de maquetas en vivo: geometria con cartas de luz, horneado de dia / interior y escritura en el formato de la portada.
   Dos clases de pieza: 'mapa' (superficies grandes, luz en textura) y 'ver' (objetos pequenos, luz por vertice)."""
from base import *
import mapbox_earcut as earcut, json, subprocess, time
S_=2000; IP={p[0]:i for i,p in enumerate(lee.PAL)}; COL={p[0]:p[1:4] for p in lee.PAL}
C=[]; VER=[]; VID=[]; LOG=[]; LAMP=[]
def carta(P,N,UV,T,m,d=1.): C.append(dict(P=np.array(P,float),N=np.array(N,float),U=np.array(UV,float),T=np.array(T,int).reshape(-1,3),m=m,d=d))
EJ={'f':((1,0,0),(0,0,1),(0,-1,0)),'t':((-1,0,0),(0,0,1),(0,1,0)),'i':((0,-1,0),(0,0,1),(-1,0,0)),'d':((0,1,0),(0,0,1),(1,0,0)),'a':((1,0,0),(0,1,0),(0,0,1)),'b':((-1,0,0),(0,1,0),(0,0,-1))}
def bloque(x,y,z,sx,sy,sz,m='yeso',b=.02,rot=0,sin='b',d=1.,caras=None):
    """caja por su centro en planta y su base en z, con canto suave; cada cara es una carta de luz. caras: {'f':'material'}"""
    c,s=math.cos(rot*RAD),math.sin(rot*RAD); h=np.array([sx/2,sy/2,sz/2]); o=np.array([x,y,z+sz/2]); b=min(b,.3*min(sx,sy,sz)); R=np.array([[c,-s,0],[s,c,0],[0,0,1]])
    for k,(u,v,n) in EJ.items():
        if k in sin: continue
        u,v,n=map(np.array,(u,v,n)); hu,hv,hn=(abs(h@a) for a in (u,v,n)); mm=(caras or {}).get(k,m)
        if b<=0: P=[u*a*hu+v*e*hv+n*hn for a,e in ((-1,-1),(1,-1),(1,1),(-1,1))]; N=[n]*4; U=[(a*hu,e*hv) for a,e in ((-1,-1),(1,-1),(1,1),(-1,1))]; T=[0,1,2,0,2,3]
        else:
            q=b*(1-.7071); P=[];N=[];U=[];T=[]; iu,iv=hu-b,hv-b; r=.785*b; Q=[(-1,-1),(1,-1),(1,1),(-1,1)]
            for a,e in Q: P.append(u*a*iu+v*e*iv+n*hn); N.append(n); U.append((a*iu,e*iv))
            for i,(a,e) in enumerate(Q):                     # por esquina: hacia u, hacia v, punta
                P+= [u*a*(hu-q)+v*e*iv+n*(hn-q), u*a*iu+v*e*(hv-q)+n*(hn-q), u*a*(hu-q)+v*e*(hv-q)+n*(hn-q*1.3)]; N+= [(n+u*a)/1.414,(n+v*e)/1.414,(n+u*a+v*e)/1.732]; U+= [(a*(iu+r),e*iv),(a*iu,e*(iv+r)),(a*(iu+r),e*(iv+r))]
            T=[0,1,2,0,2,3]; K=lambda i,j: 4+i*3+j
            for i,j,w in ((0,1,1),(1,2,0),(2,3,1),(3,0,0)): T+= [K(i,w),K(j,w),j,K(i,w),j,i]
            for i,(a,e) in enumerate(Q): t=[K(i,0),i,K(i,1),K(i,0),K(i,1),K(i,2)]; T+= t if a*e<0 else [t[0],t[2],t[1],t[3],t[5],t[4]]
        P=[R@p+o for p in P]; N=[R@w for w in N]; carta(P,N,U,T,mm,d)
def tri(anillos):
    v=np.array([p for a in anillos for p in a],np.float64); r=np.cumsum([len(a) for a in anillos]).astype(np.uint32); return v,earcut.triangulate_float64(v,r).reshape(-1,3)
def normales2(p):
    p=np.array(p,float); a=p-np.roll(p,1,0); b=np.roll(p,-1,0)-p; n1=np.stack([a[:,1],-a[:,0]],1); n2=np.stack([b[:,1],-b[:,0]],1); n1/=np.linalg.norm(n1,axis=1)[:,None]+1e-12; n2/=np.linalg.norm(n2,axis=1)[:,None]+1e-12; return n1,n2
def prisma(p,z0,z1,m='yeso',b=.02,agudo=35,d=1.,tapa=True,lado=None,sin=()):
    """contorno en planta (sentido antihorario) levantado de z0 a z1; canto superior suave"""
    p=np.array(p,float); n=len(p); n1,n2=normales2(p); nm=n1+n2; nm/=np.linalg.norm(nm,axis=1)[:,None]; k=1/np.maximum(.5,(nm*n1).sum(1)); q=p-nm*(b*k)[:,None]; e=b*(1-.7071); pe=p-nm*(e*k)[:,None]; lado=lado or m
    if tapa:
        v,t=tri([q]); P=[(x,y,z1) for x,y in q]+[(x,y,z1-e) for x,y in pe]; N=[(0,0,1)]*n+[(a*.707,c*.707,.707) for a,c in nm]; pu=q+nm*(.785*b*k)[:,None]; T=[list(x) for x in t]
        if b>0:
            for i in range(n): j=(i+1)%n; T+= [[i,n+i,n+j],[i,n+j,j]]
        else: P=P[:n]; N=N[:n]; pu=pu[:0]
        carta(P,N,list(map(tuple,q))+list(map(tuple,pu)),T,m,d)
    i=0; sua=[(n1[j]*n2[j]).sum()>math.cos(agudo*RAD) for j in range(n)]; ini=next((j for j in range(n) if not sua[j]),0); tr=[]; act=[]
    for w in range(n):                                       # tramos continuos del costado, desenrollados
        j=(ini+w)%n; act.append(j)
        if not sua[(j+1)%n] or w==n-1: tr.append((act,0)); act=[]
        elif np.linalg.norm(np.diff(p[act+[(j+1)%n]],axis=0),axis=1).sum()>9: tr.append((act,1)); act=[]
    cont=[False]+[c==1 for _,c in tr]
    for ia,(a,cor) in enumerate(tr):
        if a[0] in sin: continue
        P=[];N=[];U=[];T=[]; l=0; vs=a+[(a[-1]+1)%n]
        for w,j in enumerate(vs):
            nn=nm[j] if sua[j] else (n2[j] if w==0 else n1[j] if w==len(vs)-1 else nm[j])
            if w: l+=np.linalg.norm(p[j]-p[vs[w-1]])
            x,y=p[j]; P+= [(x,y,z0),(x,y,z1-b)]; N+= [(*nn,0)]*2; U+= [(l,0),(l,z1-b-z0)]
            if b>0: P.append((*pe[j],z1-e)); N.append((nn[0]*.707,nn[1]*.707,.707)); U.append((l,z1-b-z0+.785*b))
        s=3 if b>0 else 2
        for w in range(len(vs)-1):
            for h in range(s-1): o=w*s+h; T+= [[o,o+s,o+s+1],[o,o+s+1,o+1]]
        carta(P,N,U,T,lado,d)
def pliegues(x0,x1,y,z0,z1,n,prof,m,orient='f'):
    """muro plisado: tiras alternas, una sola carta desenrollada. orient 'f' mira a -y en y fijo; 'i' mira a -x con x fijo (x0..x1 son y)"""
    P=[];N=[];U=[];T=[]; w=(x1-x0)/n; L=math.hypot(w,prof); l=0
    for i in range(n):
        a,b=x0+i*w,x0+(i+1)*w; ya,yb=(y,y-prof) if i%2==0 else (y-prof,y); nx,ny=(yb-ya)/L,-(b-a)/L; k=len(P)
        for (x,yy),uu in (((a,ya),l),((b,yb),l+L)):
            for z in (z0,z1):
                P.append((x,yy,z) if orient=='f' else (yy,-x,z)); N.append((nx,ny,0) if orient=='f' else (ny,-nx,0)); U.append((uu,z-z0))
        T+= [[k,k+2,k+3],[k,k+3,k+1]]; l+=L
    carta(P,N,U,T,m)
def plano(p,m,sube=1,d=1.):
    """cuatro puntos (antihorario visto de frente)"""
    p=np.array(p,float); n=np.cross(p[1]-p[0],p[3]-p[0]); n/=np.linalg.norm(n); a,b=np.linalg.norm(p[1]-p[0]),np.linalg.norm(p[3]-p[0]); carta(p,[n]*4,[(0,0),(a,0),(a,b),(0,b)],[0,1,2,0,2,3],m,d)
def base(bx=6.3,y0=-3.5,y1=7.0): prisma(rr(0,(y0+y1)/2,2*bx,y1-y0,.42,7),0,H,'base',.05,d=.72)
# ---------- piezas por vertice: se hacen con las herramientas de base.py y aqui se recogen
def v(o,m=None):
    if m: o['pal']=m
    VER.append(o); return o
def vcaja(x,y,z,a,b,c,m,bi=.012,rot=0,seg=1): return v(caja(x,y,z,a,b,c,'yeso',bi,seg,rot),m)
def vcil(x,y,z,r,h,m,b=.01,n=20,r2=None): 
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if b: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6],offset=b,segments=1,profile=.5,affect='EDGES')
    me=bpy.data.meshes.new('cil'); bm.to_mesh(me); bm.free(); o=obj('cil',me,'yeso'); o.location=(x,y,z+h/2); return v(suave(o,50),m)
def vbola(x,y,z,r,m,sub=2,e=(1,1,1),ruido=0,sem=0):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); rn=random.Random(sem)
    for w in bm.verts: w.co*=1+rn.uniform(-ruido,ruido)
    me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); o=obj('bola',me,'yeso'); o.location=(x,y,z); o.scale=(r*e[0],r*e[1],r*e[2]); return v(suave(o,180 if ruido<.05 else 60),m)
def vtubo(a,b,r,m,n=8):
    a,b=Vector(a),Vector(b); o=vcil(0,0,0,r,(b-a).length,m,0,n); o.location=(a+b)/2; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); return o
def vtoro(x,y,z,R,r,m,n=24,k=8,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=n,minor_segments=k); o=bpy.context.object; o.location=(x,y,z); o.rotation_euler=rot; return v(suave(o,180),m)
def vmalla(P,T,m,ang=180):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float,p)) for p in P],[],[tuple(map(int,t)) for t in T]); return v(suave(obj('m',me,'yeso'),ang),m)
def gente(k,x,y,z=H,rot=0,esc=1,m='yeso'):
    q,t=FIG[k]; me=bpy.data.meshes.new('fig'); me.from_pydata([tuple(a) for a in q],[],[tuple(int(b) for b in a) for a in t]); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.002); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o=obj('fig',me,'yeso'); o.location=(x,y,z); o.rotation_euler[2]=rot*RAD; o.scale=(esc,)*3; [setattr(p,'use_smooth',True) for p in me.polygons]; return v(o,m)
def vidrio(p,t=None): VID.append(dict(p=[[round(float(c),4) for c in a] for a in p],**({'t':t} if t else {})))
def vidrio_f(x0,x1,z0,z1,y): vidrio([(x0,y,z0),(x1,y,z0),(x0,y,z1),(x1,y,z1)])
def logo(k,x,y,z,w,h,rot,uv): LOG.append(dict(k=k,p=[round(a,4) for a in (x,y,z,w,h,rot*RAD)],uv=[round(a,5) for a in uv]))
def lampara(x,y,z,w,tam=.5,col=(1,.94,.87)): LAMP.append((x,y,z,w,tam,col))
# ---------- empaquetado
def empaca(T=1024,pad=3):
    R=[]
    for i,c in enumerate(C):
        a,b=c['U'].min(0),c['U'].max(0); w,h=(b-a)*c['d']; c['o']=a; c['g']=h>w; R.append((max(w,h),min(w,h),i))
    R.sort(key=lambda r:(-r[1],-r[0]))
    def prueba(s,pon):
        sky=[(0,0,T)]
        for w,h,i in R:
            w,h=int(math.ceil(w*s))+pad*2,int(math.ceil(h*s))+pad*2; mejor=None
            for gi in (0,1):
                a,b=(w,h) if not gi else (h,w)
                for j in range(len(sky)):
                    x=sky[j][0]
                    if x+a>T: break
                    y=0; q=j; r=a
                    while r>0: y=max(y,sky[q][1]); r-=sky[q][2]; q+=1
                    if y+b<=T and (mejor is None or (y+b,x)<mejor[:2]): mejor=(y+b,x,y,a,b,gi)
            if mejor is None: return False
            _,x,y,a,b,gi=mejor; n=[]
            for X,Y,W in sky:
                if X+W<=x or X>=x+a: n.append((X,Y,W)); continue
                if X<x: n.append((X,Y,x-X))
                if X+W>x+a: n.append((x+a,Y,X+W-x-a))
            n.append((x,y+b,a)); n.sort(); sky=n
            if pon: C[i]['q']=(x+pad,y+pad,C[i]['g']!=bool(gi))
        return True
    lo=10.
    for m in np.arange(12,120,.5):                           # no es monotona: se queda con la mayor escala que cabe
        if prueba(m,0): lo=float(m)
        elif m>lo+8: break
    prueba(lo,1); print('cartas',len(C),'px/m',round(lo,1))
    for c in C:
        x,y,g=c['q']; e=(c['U']-c['o'])*c['d']*lo; e=e[:,::-1] if g else e; c['uv']=(e+[x+.0,y+.0])/T     # v hacia abajo, como en el sitio
        c['uv']=np.clip(c['uv'],0,1)
# ---------- mallas de horneado
def mat_luz(n,emi=0,img=None):
    m=bpy.data.materials.new('L_'+n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); d=t.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(*[min(c,.86) for c in COL[n]],1)
    if emi: e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,.94,.87,1) if n in('luz','luzf') else (*COL[n],1); e.inputs[1].default_value=emi; a=t.nodes.new('ShaderNodeAddShader'); t.links.new(d.outputs[0],a.inputs[0]); t.links.new(e.outputs[0],a.inputs[1]); t.links.new(a.outputs[0],o.inputs[0])
    else: t.links.new(d.outputs[0],o.inputs[0])
    if img: i=t.nodes.new('ShaderNodeTexImage'); i.image=img; t.nodes.active=i
    return m
def malla(n,P,N,T,M,uv=None):
    me=bpy.data.meshes.new(n); me.from_pydata(P.tolist(),[],T.tolist()); me.update(); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o); us=sorted(set(M[T[:,0]])); me['pal']=[int(u) for u in us]
    for u in us: me.materials.append(None)
    me.polygons.foreach_set('material_index',np.searchsorted(us,M[T[:,0]]).astype(np.int32)); me.polygons.foreach_set('use_smooth',np.ones(len(T),bool)); me.normals_split_custom_set_from_vertices(N.tolist())
    if uv is not None: l=me.uv_layers.new(name='uv'); q=uv[T.reshape(-1)].copy(); q[:,1]=1-q[:,1]; l.data.foreach_set('uv',q.reshape(-1).astype(np.float32))
    return o
def recoge():
    """todas las piezas por vertice en una sola malla con vertices unicos por posicion, normal y material"""
    dg=bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update(); PP=[];NN=[];MM=[];TT=[]; b=0
    for o in VER:
        e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); W=np.array(o.matrix_world); R=np.linalg.inv(W[:3,:3]).T; co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)@W[:3,:3].T+W[:3,3]
        li=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',li); vi=np.empty(len(li),int); me.loop_triangles.foreach_get('vertices',vi); cn=np.empty(len(me.loops)*3); me.corner_normals.foreach_get('vector',cn); cn=(cn.reshape(-1,3)@R.T)[li]; cn/=np.linalg.norm(cn,axis=1)[:,None]+1e-12
        if np.linalg.det(W[:3,:3])<0: li=li.reshape(-1,3)[:,::-1].reshape(-1); vi=vi.reshape(-1,3)[:,::-1].reshape(-1); cn=cn.reshape(-1,3,3)[:,::-1].reshape(-1,3)
        PP.append(co[vi]); NN.append(cn); MM.append(np.full(len(vi),IP[o['pal']])); e.to_mesh_clear()
    P,N,M=np.concatenate(PP),np.concatenate(NN),np.concatenate(MM); k=np.concatenate([np.round(P*S_),np.round(N*24),M[:,None]],1).astype(int); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); T=inv.reshape(-1,3); P,N,M=P[i],N[i],M[i]
    ar=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1); T=T[ar>1e-9]
    for o in VER: bpy.data.objects.remove(o)
    print('por vertice',len(P),'tri',len(T)); assert len(P)<65000; return P,N,M,T
def junta():
    P=np.concatenate([c['P'] for c in C]); N=np.concatenate([c['N'] for c in C]); N/=np.linalg.norm(N,axis=1)[:,None]; U=np.concatenate([c['uv'] for c in C]); M=np.concatenate([np.full(len(c['P']),IP[c['m']]) for c in C]); T=[];b=0
    for c in C: T.append(c['T']+b); b+=len(c['P'])
    T=np.concatenate(T); f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); al=(f*N[T].mean(1)).sum(1); T[al<0]=T[al<0][:,::-1]; T=T[np.linalg.norm(f,axis=1)>1e-9]; print('mapa',len(P),'tri',len(T)); return P,N,M,T,U
EMI={'luz':9,'luzf':16,'led':5,'celeste':2.2,'menu':2.5}
def hornea(k,spp=(170,260),T=1024,losa=(-5,5,0,6.4),prueba=False):
    t0=time.time(); s=bpy.context.scene; empaca(T); mp=junta(); vr=recoge(); out={}
    im=bpy.data.images.new('m',T,T,float_buffer=True,alpha=False); gi=bpy.data.images.new('g',512,512,float_buffer=True,alpha=False)
    om=malla('mapa',*mp[:2],mp[3],mp[2],mp[4]); ov=malla('ver',*vr[:2],vr[3],vr[2]); og=malla('suelo',np.array([(-15,-13.3,0),(15,-13.3,0),(15,16.7,0),(-15,16.7,0)],float),np.array([(0,0,1)]*4,float),np.array([(0,1,2),(0,2,3)]),np.array([IP['base']]*4),np.array([(0,0),(1,0),(1,1),(0,1)],float))
    ov.data.color_attributes.new('luz','FLOAT_COLOR','POINT'); ov.data.color_attributes.active_color_index=0; ov.data.color_attributes.render_color_index=0
    s.cycles.use_adaptive_sampling=False; s.cycles.use_denoising=False; s.cycles.max_bounces=6; s.cycles.diffuse_bounces=5; s.cycles.sample_clamp_indirect=4; bk=s.render.bake; bk.margin=5; bk.margin_type='EXTEND'; bk.use_clear=True
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; sol=bpy.data.lights.new('sol','SUN'); sol.angle=9*RAD; sol.color=(1,.975,.94); so=bpy.data.objects.new('sol',sol); s.collection.objects.link(so); so.rotation_euler=Vector((-.497,.417,-.761)).to_track_quat('-Z','Y').to_euler()
    LS=[]
    for x,y,z,e,tam,col in LAMP: l=bpy.data.lights.new('l','AREA'); l.shape='DISK'; l.size=tam; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=(x,y,z); LS.append(o)
    for fase in ('A','B'):
        dia=fase=='A'; bg.inputs[0].default_value=(1,.995,.985,1); bg.inputs[1].default_value=.62 if dia else 0; so.hide_render=not dia; sol.energy=2.55
        for l in LS: l.hide_render=dia
        for o,img in ((om,im),(ov,None),(og,gi)):
            for i,p in enumerate(o.data['pal']): n=lee.PAL[p][0]; o.data.materials[i]=mat_luz(n,0 if dia else EMI.get(n,0),img)
        for o,nom,tg in ((om,'m','IMAGE_TEXTURES'),(ov,'v','VERTEX_COLORS'),(og,'g','IMAGE_TEXTURES')):
            t1=time.time(); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; s.cycles.samples=(spp[0] if nom!='v' else spp[1]*2) if not prueba else 24
            bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target=tg,margin=5,use_clear=True)
            if nom=='v': a=np.empty(len(vr[0])*4,np.float32); ov.data.color_attributes['luz'].data.foreach_get('color',a); out[fase+nom]=a.reshape(-1,4)[:,:3].copy()
            else: g=im if nom=='m' else gi; a=np.empty(g.size[0]*g.size[1]*4,np.float32); g.pixels.foreach_get(a); out[fase+nom]=a.reshape(g.size[1],g.size[0],4)[::-1,:,:3].copy()
            print(fase,nom,round(time.time()-t1,1),'s',out[fase+nom].mean((0,1) if nom!='v' else 0).round(3),flush=True)
    np.savez(f'/home/claude/bl/t/{k}_luz.npz',**out,mP=mp[0],mN=mp[1],mM=mp[2],mT=mp[3],mU=mp[4],vP=vr[0],vN=vr[1],vM=vr[2],vT=vr[3]); json.dump(dict(vid=VID,logos=LOG,losa=list(losa)),open(f'/home/claude/bl/t/{k}_extra.json','w')); print('total',round(time.time()-t0),'s')
