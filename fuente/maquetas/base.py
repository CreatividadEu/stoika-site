"""Taller de maquetas en Blender: mismas figuras, base, luz y camara que las maquetas de la portada."""
import bpy,bmesh,math,sys,os,numpy as np,random
from mathutils import Vector,Matrix,Euler
sys.path.insert(0,'/home/claude/bl'); import lee
RAD=math.pi/180; T='/home/claude/bl/t/'; os.makedirs(T,exist_ok=True); H=.30
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.render.threads_mode='AUTO'; return s
def lin(h): h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (0,2,4))
MAT={}
def mat(n,c=None,rug=.62,esp=.35,metal=0,emi=0,cap=0):
    if n in MAT: return MAT[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=lin(c) if isinstance(c,str) else c
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rug; b.inputs['Specular IOR Level'].default_value=esp; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=cap; b.inputs['Coat Roughness'].default_value=.12
    if emi: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=emi
    MAT[n]=m; return m
def basicos(): 
    MAT.clear(); mat('yeso',(.80,.795,.785),.72,.25); mat('base',(.80,.795,.785),.78,.2); mat('tinta',(.020,.021,.024),.35,.5); mat('acero',(.55,.56,.57),.28,.5,1); mat('senal',lin('#ff4a1c'),.5); mat('carton',lin('#d9b48a'),.8,.2)
def obj(n,me,m=None,col=None):
    o=bpy.data.objects.new(n,me); (col or bpy.context.scene.collection).objects.link(o)
    if m is not None: me.materials.clear(); [me.materials.append(mat(x) if isinstance(x,str) else x) for x in (m if isinstance(m,(list,tuple)) else [m])]
    return o
def suave(o,ang=40):
    for p in o.data.polygons: p.use_smooth=True
    md=o.modifiers.new('ang','EDGE_SPLIT'); md.split_angle=ang*RAD; md.use_edge_sharp=False; return o
def caja(x,y,z,sx,sy,sz,m='yeso',b=.03,seg=3,rot=0):
    """caja por su centro en planta y su base en z"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    if b>0: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(b,.49*min(sx,sy,sz)),segments=seg,profile=.5,affect='EDGES')
    me=bpy.data.meshes.new('caja'); bm.to_mesh(me); bm.free(); o=obj('caja',me,m); o.location=(x,y,z+sz/2); o.rotation_euler[2]=rot*RAD; return suave(o,50)
def redondo(pts,z0,z1,m='yeso',b=.03,seg=3):
    """prisma de contorno cualquiera con cantos suaves"""
    bm=bmesh.new(); v=[bm.verts.new((x,y,z0)) for x,y in pts]; f=bm.faces.new(v); bm.faces.ensure_lookup_table()
    if f.normal.z>0: f.normal_flip()
    r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,z1-z0),verts=[e for e in r['geom'] if isinstance(e,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if b: 
        ed=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6]; bmesh.ops.bevel(bm,geom=ed,offset=b,segments=seg,profile=.5,affect='EDGES')
    me=bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); return suave(obj('p',me,m),50)
def rr(cx,cy,w,h,r,n=10):
    p=[]
    for sx,sy,a0 in ((1,-1,-90),(1,1,0),(-1,1,90),(-1,-1,180)):
        for i in range(n+1): a=(a0+90*i/n)*RAD; p.append((cx+sx*(w/2-r)+r*math.cos(a),cy+sy*(h/2-r)+r*math.sin(a)))
    return p
def cil(x,y,z,r,h,m='yeso',b=.02,n=48,r2=None):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if b: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6],offset=b,segments=3,profile=.5,affect='EDGES')
    me=bpy.data.meshes.new('cil'); bm.to_mesh(me); bm.free(); o=obj('cil',me,m); o.location=(x,y,z+h/2); return suave(o,50)
def losa(bx=6.3,y0=-3.5,y1=7.0): return redondo(rr(0,(y0+y1)/2,2*bx,y1-y0,.42,12),0,H,'base',.05,4)
# ---------- figuras: las de las maquetas del sitio
FIG={}
def figuras():
    FIG.clear()
    for k in ('totto','cremhelado','beiked','saju','tucarro'):
        P,M,X=lee.modelo(k)[1]; i=0
        for t in lee.piezas(P,M,X):
            v,inv=np.unique(t,return_inverse=True); q=P[v]; s=np.ptp(q,0)
            if len(t) in range(600,640) and 1.0<s[2]<2.1 and max(s[:2])<1.1 and lee.PAL[M[v[0]]][0]=='yeso': FIG[f'{k}{i}']=(q-[(q[:,0].min()+q[:,0].max())/2,(q[:,1].min()+q[:,1].max())/2,q[:,2].min()],inv.reshape(-1,3)); i+=1
    for k,(q,tr) in FIG.items():   # todas miran a -y con rot=0
        z=q[:,2]; pie=q[z<.055,:2].mean(0); tob=q[(z>.14)&(z<.40),:2].mean(0); d=pie-tob; g=-math.pi/2-math.atan2(d[1],d[0]); c,s_=math.cos(g),math.sin(g); q[:,:2]=q[:,:2]@np.array([[c,s_],[-s_,c]])
    return FIG
def figura(k,x,y,z=H,rot=0,esc=1,pinta=None):
    """pinta: lista de (material, z0, z1, solo_torso) en metros de la figura"""
    q,tr=FIG[k]; me=bpy.data.meshes.new('fig'); me.from_pydata([tuple(a) for a in q],[],[tuple(int(b) for b in a) for a in tr]); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.002); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o=obj('fig_'+k,me,'yeso'); o.location=(x,y,z); o.rotation_euler[2]=rot*RAD; o.scale=(esc,)*3
    sb=o.modifiers.new('s','SUBSURF'); sb.levels=2; sb.render_levels=2
    if pinta:                                                # se subdivide antes de pintar, para que el borde de la ropa salga limpio
        sb.levels=3; bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me
        for j,(mm,z0,z1) in enumerate(pinta):
            me.materials.append(mat(mm)); 
            for f in me.polygons:
                if z0<=f.center.z<=z1: f.material_index=j+1
    for p in me.polygons: p.use_smooth=True
    return o
# ---------- camara y luz de la portada
def camara(s,t,d,yaw,pitch,fov=20,sx=0,sy=0,w=1920,h=1200):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; y,p=yaw*RAD,pitch*RAD
    eye=Vector((t[0]+d*math.sin(y)*math.cos(p),t[1]-d*math.cos(y)*math.cos(p),t[2]+d*math.sin(p))); o.location=eye; o.rotation_euler=(Vector(t)-eye).to_track_quat('-Z','Y').to_euler(); c.sensor_fit='VERTICAL'; c.angle=fov*RAD; c.shift_x=-sx/2; c.shift_y=-sy/2; c.clip_end=500
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; return o
def luz(s,sol=2.55,cielo=.62):
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.995,.985,1); w.node_tree.nodes['Background'].inputs[1].default_value=cielo
    l=bpy.data.lights.new('sol','SUN'); l.energy=sol; l.angle=9*RAD; l.color=(1,.975,.94); o=bpy.data.objects.new('sol',l); s.collection.objects.link(o); o.rotation_euler=Vector((-.497,.417,-.761)).to_track_quat('-Z','Y').to_euler()
    # caja de luz que solo se ve en los reflejos: da brillo al caramelo, los platos y los vidrios
    a=bpy.data.lights.new('caja','AREA'); a.shape='RECTANGLE'; a.size=7; a.size_y=4; a.energy=3300; b=bpy.data.objects.new('caja',a); s.collection.objects.link(b); d=Vector((.36,-.66,.66)).normalized(); b.location=d*17+Vector((0,0,3)); b.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); b.visible_diffuse=False; b.visible_shadow=False if hasattr(b,'visible_shadow') else None
    return o
def suelo(s):
    me=bpy.data.meshes.new('suelo'); me.from_pydata([(-90,-90,0),(90,-90,0),(90,90,0),(-90,90,0)],[],[(0,1,2,3)]); o=obj('suelo',me,'base'); o.is_shadow_catcher=True; return o
def ajusta(s,spp=64):
    c=s.cycles; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.max_bounces=6; c.diffuse_bounces=4; c.glossy_bounces=3; c.transmission_bounces=4; c.caustics_reflective=c.caustics_refractive=False
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.film_transparent=True; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'
