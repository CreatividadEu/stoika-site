"""Las tiendas online como maquetas: la web es la fachada y el producto se sale de la pantalla."""
from base import *
import time
QUE=sys.argv[1]; FINAL=len(sys.argv)>2 and sys.argv[2]=='final'; TX='/home/claude/bl/tx/'
s=limpia(); basicos(); figuras(); rnd=random.Random(7)
X0=.35                                                       # la fachada va un poco a la derecha: a la izquierda se ve lo que hay detras
def pantalla(img,x,z,w,h,y=-.012,fuerza=1.0):
    me=bpy.data.meshes.new('pant'); me.from_pydata([(x-w/2,y,z),(x+w/2,y,z),(x+w/2,y,z+h),(x-w/2,y,z+h)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    m=bpy.data.materials.new('p'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(TX+img); t.interpolation='Cubic'; t.extension='EXTEND'
    n.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=fuerza; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Roughness'].default_value=.22; b.inputs['Specular IOR Level'].default_value=.22
    o=bpy.data.objects.new('pant',me); s.collection.objects.link(o); me.materials.append(m); return o
def texto(t,x,y,z,tam,m='tinta',alto=.02,peso='500',ancla='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.font=bpy.data.fonts.load(TX+f'a{peso}.ttf',check_existing=True); c.body=t; c.size=tam; c.extrude=alto; c.align_x=ancla; c.align_y='CENTER'; c.space_character=.97; c.materials.append(mat(m)); o=bpy.data.objects.new('t',c); s.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler[0]=90*RAD; return o
def frente(x,z,w,h,y0,y1,m='yeso',r=.12,b=.03):
    """placa vertical de esquinas redondas, de y0 (delante) a y1"""
    o=redondo(rr(0,0,w,h,min(r,w/2-.001,h/2-.001),8),0,y1-y0,m,b); o.rotation_euler[0]=90*RAD; o.location=(x,y1,z+h/2); return o
def navegador(w,h,z=H,dominio='',px=0,puntos=('#ff4a1c','#ffd24a','#7fc7a6'),barra=.62,g=.20,mb='yeso',cuerpo=True):
    """muro de yeso con forma de ventana de navegador; devuelve la z donde empieza la pantalla"""
    W=w+2*g; A=h+g+barra
    if cuerpo: caja(X0,.42,z,W-.012,.62,A-.012,mb,.05)
    zp=z+g
    for x in (X0-w/2-g/2,X0+w/2+g/2): caja(x,.05,z+.004,g,.36,A-.02,mb,.035)
    caja(X0,.052,z,W+.008,.37,g,mb,.035); caja(X0,.03,zp+h,W+.03,.42,barra+.01,mb,.05)
    for i,c in enumerate(puntos): o=cil(0,0,0,.092,.07,mat('pt'+c,c,.4,.5),.02); o.rotation_euler[0]=90*RAD; o.location=(X0-w/2+.12+i*.30,-.185,zp+h+barra/2)
    if dominio: frente(X0+px,zp+h+barra/2-.18,3.3,.36,-.23,-.12,'pildora',.18,.03); texto(dominio,X0+px,-.238,zp+h+barra/2+.005,.225,alto=.006)
    return zp
def cinta(x,y0,y1,an=.95,z=H,alto=.78):
    for dx in (-an/2,an/2): caja(x+dx,(y0+y1)/2,z+alto-.10,.07,y1-y0,.17,'yeso',.02)
    n=int((y1-y0)/.17)
    for i in range(n): o=cil(0,0,0,.052,an-.08,'acero',0,16); o.rotation_euler[1]=90*RAD; o.location=(x,y0+.1+i*(y1-y0-.2)/(n-1),z+alto)
    for y in (y0+.3,(y0+y1)/2,y1-.3):
        for dx in (-an/2,an/2): caja(x+dx,y,z,.07,.07,alto-.08,'yeso',.01)
    return z+alto+.055
def paquete(x,y,z,a,b,h,m,cinta_m=None,rot=0):
    o=caja(x,y,z,a,b,h,m,.018,2,rot)
    if cinta_m: t=caja(x,y,z,a*.22,b+.012,h+.008,cinta_m,.004,1,rot)
    return o
def carretilla(x,y,rot,cajas):
    e=bpy.data.objects.new('car',None); s.collection.objects.link(e); P=[]
    for dx in (-.24,.24): P.append(caja(dx,0,.10,.045,.045,1.25,'tinta',.012)); r=cil(0,0,0,.125,.07,'tinta',.02,28); r.rotation_euler[1]=90*RAD; r.location=(dx*1.28,.10,.125); P.append(r)
    P+= [caja(0,0,z,.48,.04,.045,'tinta',.01) for z in (.35,.75,1.30)]+[caja(0,-.24,.03,.56,.46,.035,'tinta',.01)]
    z=.07
    for a,b,h,m,c in cajas: P.append(caja(0,-.27,z,a,b,h,m,.018,2)); P.append(caja(0,-.27,z,a*.2,b+.012,h+.006,c,.004,1)); z+=h+.004
    for o in P: o.parent=e
    e.location=(x,y,H); e.rotation_euler=(-.16,0,rot*RAD); return e
def estante(x,y,an,fondo,niveles,paso,cajas,z=H):
    for dx in (-an/2,an/2):
        for dy in (-fondo/2,fondo/2): caja(x+dx,y+dy,z,.06,.06,niveles*paso+.35,'yeso',.01)
    for i in range(niveles):
        zz=z+.22+i*paso; caja(x,y,zz,an+.08,fondo+.08,.055,'yeso',.012); xx=x-an/2+.08
        while xx<x+an/2-.25:
            a=rnd.uniform(.34,.62); h=rnd.uniform(.26,paso-.24); a=min(a,x+an/2-.05-xx); paquete(xx+a/2,y+rnd.uniform(-.05,.05),zz+.055,a-.03,fondo*rnd.uniform(.66,.86),h,rnd.choice(cajas)); xx+=a+.02
def coloca(o,x,y,z,rot=(0,0,0),e=1): o.location=(x,y,z); o.rotation_euler=rot; o.scale=(e,)*3; return o
mat('pildora','#ffffff',.55,.4)

# =================================================================== MAIZ KERNEL
def palomita(i):
    r=random.Random(40+i); bm=bmesh.new(); c=[(0,0,0,.40)]
    for _ in range(r.randint(6,8)): a,t=r.uniform(0,2*math.pi),math.acos(r.uniform(-.75,1)); d=r.uniform(.34,.50); c.append((d*math.sin(t)*math.cos(a),d*math.sin(t)*math.sin(a),d*math.cos(t),r.uniform(.24,.36)))
    for x,y,z,q in c: bmesh.ops.create_icosphere(bm,subdivisions=3,radius=q,matrix=Matrix.Translation((x,y,z)))
    me=bpy.data.meshes.new('pal'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('pal',me); s.collection.objects.link(o)
    a=o.modifiers.new('r','REMESH'); a.mode='VOXEL'; a.voxel_size=.055; b=o.modifiers.new('s','SMOOTH'); b.iterations=3; b.factor=.5
    t=bpy.data.textures.new('n','CLOUDS'); t.noise_scale=.16; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.10; d.mid_level=.55
    bpy.context.view_layer.update(); me2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); [setattr(p,'use_smooth',True) for p in me2.polygons]; me2.materials.clear(); me2.materials.append(caramelo()); return me2
def caramelo():
    if 'caramelo' in MAT: return MAT['caramelo']
    m=mat('caramelo','#c77a22',.34,.5,0,0,.32); n=m.node_tree; b=n.nodes['Principled BSDF']; no=n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.6; no.inputs['Detail'].default_value=4; r=n.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.36; e[0].color=(*lin('#a8540f'),1); e[1].position=.66; e[1].color=(*lin('#f3d9a2'),1); k=r.color_ramp.elements.new(.5); k.color=(*lin('#d98f35'),1)
    co=n.nodes.new('ShaderNodeTexCoord'); oi=n.nodes.new('ShaderNodeObjectInfo'); v=n.nodes.new('ShaderNodeVectorMath'); n.links.new(co.outputs['Object'],v.inputs[0]); n.links.new(oi.outputs['Random'],v.inputs[1]); n.links.new(v.outputs[0],no.inputs['Vector']); n.links.new(no.outputs['Fac'],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Base Color']); return m
def monton(M,puntos,suelo_,rad,dentro=lambda x,y:True,rueda=34,tope=99):
    """cada palomita cae sobre las que ya hay"""
    G={}; q=.07; O=[]
    def alt(x,y,r):
        z=suelo_(x,y); n=int(r*.62/q)
        for i in range(-n,n+1):
            for j in range(-n,n+1):
                if i*i+j*j<=n*n: z=max(z,G.get((round(x/q)+i,round(y/q)+j),-9))
        return z
    for x,y in puntos:
        r=rad*rnd.uniform(.82,1.2); x,y,z=min(((a,b,alt(a,b,r)) for a,b in [(x,y)]+[(x+rnd.gauss(0,.42),y+rnd.gauss(0,.42)) for _ in range(rueda)] if dentro(a,b)),key=lambda q:q[2],default=(x,y,99))
        if z>tope or z<-1: continue
        o=bpy.data.objects.new('pal',rnd.choice(M)); s.collection.objects.link(o); coloca(o,x,y,z+r*.50,(rnd.uniform(0,6.3),rnd.uniform(0,6.3),rnd.uniform(0,6.3)),r*1.25); n=int(r*.8/q); O.append(o)
        for i in range(-n,n+1):
            for j in range(-n,n+1):
                d=(i*i+j*j)*q*q/(r*r*.64)
                if d<=1: k=(round(x/q)+i,round(y/q)+j); G[k]=max(G.get(k,-9),z+r*.50+r*.46*math.sqrt(1-d))
    return O
def chorreo(x0,x1,z,y,gotas,m,gr=.17):
    """salsa que cae por el borde: contorno con gotas, inflado"""
    p=[(x0,z+.10)]; xs=sorted(gotas); n=240; top=[]
    def largo(x): return max([.10+.05*math.sin(x*5.1)]+[l*math.exp(-abs((x-g)/w)**3.2) for g,l,w in xs])
    for i in range(n+1): x=x0+(x1-x0)*i/n; b=min(1,min(x-x0,x1-x)/.18); top.append((x,z-largo(x)*max(0,b)**.5))
    c=bpy.data.curves.new('ch','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; sp=c.splines.new('POLY'); q=list(top)+[(x1,z+.06),(x0,z+.06)]; sp.points.add(len(q)-1); [setattr(sp.points[i],'co',(a,b,0,1)) for i,(a,b) in enumerate(q)]; sp.use_cyclic_u=True; c.extrude=.012; c.bevel_depth=.088; c.bevel_resolution=7; c.offset=-.082
    o=bpy.data.objects.new('ch',c); s.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); o=obj('chorreo',me,m)
    a=o.modifiers.new('r','REMESH'); a.mode='VOXEL'; a.voxel_size=.022; b=o.modifiers.new('s','SMOOTH'); b.iterations=12; b.factor=.5; o.rotation_euler[0]=90*RAD; o.location=(0,y,0); bpy.context.view_layer.update(); o.data=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); [setattr(p_,'use_smooth',True) for p_ in o.data.polygons]; return o
def kernel():
    mat('morado','#4b2670',.5,.4); mat('naranja','#ff5a1c',.5,.4); mat('crema_k','#fdf3df',.6,.3); mat('salsa','#b35505',.14,.5)
    w,h=8.5,8.5*900/1440; zp=navegador(w,h,dominio='maizkernel.co',px=-1.15,puntos=('#ff5a1c','#ffb52e','#4b2670')); pantalla('kernel.png',X0,zp,w,h); alto=zp+h+.62
    M=[palomita(i) for i in range(6)]
    # caramelo que resbala desde el borde de arriba
    cx=X0+w/2+.2; caja(X0+2.52,.24,alto-.03,3.98,.90,.13,'salsa',.06,4); chorreo(X0+.55,cx+.03,alto+.02,-.14,[(X0+1.02,.46,.15),(X0+1.62,1.02,.17),(X0+2.22,.52,.15),(X0+2.86,1.42,.19),(X0+3.48,.66,.16),(X0+4.06,1.85,.20)],'salsa')
    monton(M,[(rnd.gauss(X0+2.75,.75),rnd.uniform(.05,.55)) for _ in range(64)],lambda x,y:alto+.09,.27,lambda x,y:X0+.75<x<cx-.10 and -.16<y<.70,40,alto+.80)
    # cubo gigante
    tx,ty,R0,R1,A=3.55,-1.95,.86,1.12,1.95; c=cil(tx,ty,H,R0,A,'morado',0,96,R1); r=cil(tx,ty,H+A-.10,R1+.035,.13,'crema_k',.05,96)
    for a in range(9):                                       # flores del cubo de la marca
        an=(a*40+12)*RAD; zz=H+(.55 if a%2 else 1.22); rr_=R0+(R1-R0)*(zz-H)/A+.004
        for k in range(5): b=k*72*RAD; f=cil(0,0,0,.128,.02,'lila_k',0,28); dx,dz=.150*math.cos(b+.3),.150*math.sin(b+.3); rp=R0+(R1-R0)*(zz+dz-H)/A+.006; aa=an+dx/rp; f.rotation_euler=(90*RAD-math.atan2(R1-R0,A)*0,0,aa+90*RAD); f.location=(tx+rp*math.cos(aa),ty+rp*math.sin(aa),zz+dz)
    pts=[]
    for _ in range(150): a=rnd.uniform(0,6.283); q=R1*.98*math.sqrt(rnd.random()); pts.append((tx+q*math.cos(a),ty+q*math.sin(a)))
    monton(M,pts,lambda x,y:H+A-.22+.72*(1-(math.hypot(x-tx,y-ty)/R1)**2),.26,lambda x,y:math.hypot(x-tx,y-ty)<R1*.95,40,H+A+.95)
    esp=[(tx+rnd.gauss(.35,1.35),ty+rnd.gauss(.25,.95)) for _ in range(120)]; esp=[p for p in esp if math.hypot(p[0]-tx,p[1]-ty)>R0+.22 and p[0]<5.55 and -3.05<p[1]<-.30 and not (p[0]<2.0 and p[1]<-2.0)]; monton(M,esp,lambda x,y:H,.24,lambda x,y:math.hypot(x-tx,y-ty)>R0+.2 and x<5.6 and -3.1<y<-.3 and not(x<2.3 and y>-2.1))
    # detras: estante y cinta; a la izquierda, el distribuidor
    C=['naranja','morado','crema_k','carton']; estante(-3.0,2.9,2.3,.75,4,.88,C); z=cinta(-4.75,-.9,4.0)
    for y,a,b,hh,m,t in ((-.45,.52,.46,.40,'naranja','crema_k'),(.55,.60,.50,.50,'morado','naranja'),(1.5,.46,.46,.34,'crema_k','naranja'),(2.6,.60,.52,.46,'naranja','crema_k')): paquete(-4.75,y,z,a,b,hh,m,t,rnd.uniform(-7,7))
    figura('beiked5',-3.95,-.55,rot=-75); carretilla(-4.05,-2.45,158,[(.56,.44,.42,'morado','naranja'),(.56,.44,.42,'naranja','crema_k'),(.50,.40,.36,'crema_k','naranja')]); figura('totto0',-3.62,-1.72,rot=-20)
    figura('saju0',1.45,-1.25,rot=190); figura('cremhelado3',2.02,-1.35,rot=186); figura('tucarro3',4.95,-2.45,rot=-70)
    plano(-1.15,-2.45); figura('beiked3',-.05,-2.15,rot=250); figura('totto7',-2.45,-2.25,rot=95)
def plano(x,y,w=1.9,h=1.05):
    """el mismo plano naranja de la base vacia: aqui va una franquicia"""
    L=[(-w/2,-h/2,w/2,-h/2),(w/2,-h/2,w/2,h/2),(w/2,h/2,-w/2,h/2),(-w/2,h/2,-w/2,-h/2),(-w/6,h/2,-w/6,0),(-w/2,0,-w*.28,0),(w*.18,-h/2,w*.18,-h*.12),(w*.18,h*.16,w*.18,h/2)]
    for a,b,c,d in L: caja(x+(a+c)/2,y+(b+d)/2,H-.004,abs(c-a)+.045,abs(d-b)+.045,.014,'senal',0)

# =================================================================== LUISA POSTRES
def luisa(): pass
def makakooo(): pass
exec(open('/home/claude/bl/otras.py').read()) if os.path.exists('/home/claude/bl/otras.py') else None
mat('lila_k','#9a7cc2',.5,.35)
ENC={'kernel':((.12,0,3.02),31.5),'luisa':((.12,0,2.55),30.2),'makakooo':((.12,0,2.18),29.6)}
{'kernel':kernel,'luisa':luisa,'makakooo':makakooo}[QUE]()
bl=losa(5.9,-3.45,4.7); suelo(s); luz(s)
W,Hh=(1920,1200) if FINAL else (1200,750)
camara(s,ENC[QUE][0],ENC[QUE][1],-23,15,20,w=W,h=Hh); ajusta(s,72 if FINAL else 8)
def profundidad(n):
    m=bpy.data.materials.new('prof'); m.use_nodes=True; g=m.node_tree; g.nodes.clear(); c=g.nodes.new('ShaderNodeCameraData'); e=g.nodes.new('ShaderNodeEmission'); o=g.nodes.new('ShaderNodeOutputMaterial'); k=g.nodes.new('ShaderNodeMapRange'); d=ENC[QUE][1] if QUE in ENC else n[1]; k.inputs['From Min'].default_value=d+8.5; k.inputs['From Max'].default_value=d-6.5; g.links.new(c.outputs['View Z Depth'],k.inputs['Value']); g.links.new(k.outputs['Result'],e.inputs['Color']); g.links.new(e.outputs[0],o.inputs[0])
    s.view_layers[0].material_override=m; [setattr(o,'is_shadow_catcher',False) for o in s.objects]; s.cycles.samples=6; s.cycles.use_denoising=False; s.render.resolution_x,s.render.resolution_y=960,600; s.view_settings.view_transform='Raw'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='BW'; s.render.image_settings.color_depth='16'; s.render.filepath=T+n[0]+'_z.png'; bpy.ops.render.render(write_still=True)
s.view_layers[0].use_pass_z=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; s.render.filepath=T+QUE+('' if FINAL else '_b')+'.png'
t=time.time(); bpy.ops.render.render(write_still=True); print('LISTO',QUE,round(time.time()-t),'s',len(s.objects),'objetos')
if FINAL: profundidad((QUE,0))
