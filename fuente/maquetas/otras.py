# =================================================================== LUISA POSTRES
def anillo(cx,cy,R,n,r,z,m,esc=1):
    for i in range(n):
        a=2*math.pi*i/n; me=bpy.data.meshes.get('perla') or None
        if me is None: bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1); me=bpy.data.meshes.new('perla'); bm.to_mesh(me); bm.free(); [setattr(p,'use_smooth',True) for p in me.polygons]
        o=bpy.data.objects.new('perla',me); s.collection.objects.link(o); o.location=(cx+R*math.cos(a),cy+R*math.sin(a),z); o.scale=(r,r,r*esc); o.active_material=None
        if not me.materials: me.materials.append(mat(m))
        o.material_slots[0].link='OBJECT'; o.material_slots[0].material=mat(m)
def sector(R,h,a0,a1,z,m,b=.03,n=72,ond=0,sem=0):
    """rebanada de cilindro entre dos angulos, con el borde algo irregular"""
    q=random.Random(sem); f=[q.uniform(0,6.3) for _ in range(3)]; p=[] if a1-a0>359 else [(0,0)]
    for i in range(n+1 if a1-a0<359 else n): a=(a0+(a1-a0)*i/n)*RAD; k=R*(1+ond*(math.sin(7*a+f[0])+math.sin(13*a+f[1])*.6)); p.append((k*math.cos(a),k*math.sin(a)))
    return redondo(p,z,z+h,m,b)
def torta(cx,cy,z,R,a0,a1,capas=4,hb=.36,hc=.13,rot=0):
    P=[]; zz=z
    for i in range(capas):
        P.append(sector(R,hb,a0,a1,zz,'bizcocho',.05,ond=.006,sem=i)); zz+=hb-.01
        P.append(sector(R*1.015,hc,a0,a1,zz,'crema_l',.055,ond=.014,sem=i+9)); zz+=hc-.01
    for o in P: o.location=(cx,cy,0); o.rotation_euler[2]=rot*RAD
    return zz
def copo(x,y,z,r,m='crema_l'):
    """roseta de crema de manga"""
    pr=[(1,0),(1.06,.18),(.92,.42),(.70,.66),(.42,.90),(.14,1.12),(.0,1.2)]; bm=bmesh.new(); n=40; an=[]
    for k,(q,h) in enumerate(pr): an.append([bm.verts.new((r*q*(1+.10*math.cos(8*(2*math.pi*i/n)+k*.55))*math.cos(2*math.pi*i/n),r*q*(1+.10*math.cos(8*(2*math.pi*i/n)+k*.55))*math.sin(2*math.pi*i/n),r*h)) for i in range(n)])
    for a,b in zip(an,an[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); me=bpy.data.meshes.new('copo'); bm.to_mesh(me); bm.free(); o=obj('copo',me,m); o.location=(x,y,z); sb=o.modifiers.new('s','SUBSURF'); sb.levels=sb.render_levels=1; [setattr(p,'use_smooth',True) for p in me.polygons]; return o
def chispas(n,donde,zf,cols,l=.10,r=.020):
    M=[]
    for c in cols:
        bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=10,radius1=r,radius2=r,depth=l); bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6],offset=r*.7,segments=2,affect='EDGES'); me=bpy.data.meshes.new('ch'); bm.to_mesh(me); bm.free(); me.materials.append(mat('ch'+c,c,.35,.4)); [setattr(p,'use_smooth',True) for p in me.polygons]; M.append(me)
    for _ in range(n): x,y=donde(); o=bpy.data.objects.new('ch',rnd.choice(M)); s.collection.objects.link(o); o.location=(x,y,zf(x,y)+r); o.rotation_euler=(90*RAD+rnd.uniform(-.25,.25),0,rnd.uniform(0,6.3))
def plato(cx,cy,z,R,m='aqua'):
    cil(cx,cy,z,R*.62,.05,m,.02,96); o=cil(cx,cy,z+.045,R*.80,.07,m,.03,96,R); anillo(cx,cy,R*1.0,int(2*math.pi*R/.135),.082,z+.115,m); return z+.115
def cajita(x,y,z,a,h,rot,franjas):
    """caja de postre con las franjas pastel de la marca"""
    e=bpy.data.objects.new('cj',None); s.collection.objects.link(e); P=[]; t=sum(f for _,f in franjas); zz=0
    for m,f in franjas: hh=h*f/t; P.append(caja(0,0,zz,a,a,hh+.001,m,.006,1)); zz+=hh
    P.append(caja(0,0,h-.02,a+.03,a+.03,.07,franjas[0][0],.015)); 
    for o in P: o.parent=e
    e.location=(x,y,z); e.rotation_euler[2]=rot*RAD; return e
def furgon(x,y,rot,m1,m2):
    e=bpy.data.objects.new('furgon',None); s.collection.objects.link(e); P=[]
    perf=[(-1.75,.30),(1.72,.30),(1.80,.72),(1.66,1.02),(1.22,1.20),(.78,1.86),(.62,1.93),(-1.66,1.93),(-1.75,1.84)]
    o=redondo([(a,b) for a,b in perf],-.78,.78,m1,.07,4); o.rotation_euler[0]=90*RAD; P.append(o)
    P.append(caja(-.02,0,.33,3.56,1.60,.36,m2,.05))
    for i,c in enumerate(('amar','rosa_l','lila')): P.append(caja(-.56,0,.735+i*.155,2.30,1.585,.115,c,.012))
    v=redondo([(1.17,1.17),(.80,1.74),(.36,1.74),(.36,1.17)],-.795,.795,'cristal_v',.03,2); v.rotation_euler[0]=90*RAD; P.append(v)
    pb=redondo([(-.60,0),(.60,0),(.54,.52),(-.54,.52)],0,.02,'cristal_v',.006,1); pb.rotation_euler=(56*RAD,0,90*RAD); pb.location=(1.245,0,1.215); P.append(pb)
    for a in (-1.08,1.10):
        for b in (-.72,.72): r_=cil(0,0,0,.33,.22,'tinta',.05,40); r_.rotation_euler[0]=90*RAD; r_.location=(a,b,.33); P.append(r_); k=cil(0,0,0,.17,.235,'yeso',.02,32); k.rotation_euler[0]=90*RAD; k.location=(a,b,.33); P.append(k)
    for b in (-.52,.52): f=cil(0,0,0,.10,.05,'luz_v',.02,24); f.rotation_euler[1]=90*RAD; f.location=(1.765,b,.80); P.append(f)
    for o in P: o.parent=e
    e.location=(x,y,H); e.rotation_euler[2]=rot*RAD; return e
def luisa():
    mat('rosa_l','#f3a9b6',.55,.35); mat('coral','#ee5d5a',.5,.4); mat('amar','#ffcd57',.5,.4); mat('navy','#1f3a5f',.45,.45); mat('aqua','#a7dcdc',.30,.5,0,0,.4); mat('lila','#c9b4e6',.5,.35); mat('crema_l','#fbf0db',.42,.45,0,0,.15); mat('bizcocho','#e6bd84',.9,.12); mat('cristal_v','#2a3038',.08,.6,0,0,.6); mat('luz_v','#fff3d6',.3,.5)
    w,h=8.5,8.5*895/1432; zp=navegador(w,h,puntos=('#ee5d5a','#ffcd57','#a7dcdc'),mb='rosa_l',dominio='Luisa Postres'); pantalla('luisa.png',X0,zp,w,h); alto=zp+h+.62
    # la torta de la foto, en grande y con su porcion servida
    tx,ty,R=3.45,-1.95,1.06; z=plato(tx,ty,H,1.52); a0,a1=-52,262; zt=torta(tx,ty,z,R,a0,a1)
    for i in range(11): a=(a0+16+i*(a1-a0-30)/10)*RAD; copo(tx+R*.80*math.cos(a),ty+R*.80*math.sin(a),zt-.03,.185)
    for i in range(5): a=(a0+30+i*(a1-a0-60)/4)*RAD; copo(tx+R*.38*math.cos(a),ty+R*.38*math.sin(a),zt-.03,.17)
    col=('#ee5d5a','#ffcd57','#7fcfcf','#c9b4e6','#f3a9b6','#1f3a5f')
    def en(): 
        a=rnd.uniform(a0+4,a1-4)*RAD; q=R*.96*math.sqrt(rnd.random()); return tx+q*math.cos(a),ty+q*math.sin(a)
    def alt(x,y):
        d=9; 
        for i in range(11): a=(a0+16+i*(a1-a0-30)/10)*RAD; d=min(d,math.hypot(x-tx-R*.80*math.cos(a),y-ty-R*.80*math.sin(a))/.185)
        for i in range(5): a=(a0+30+i*(a1-a0-60)/4)*RAD; d=min(d,math.hypot(x-tx-R*.38*math.cos(a),y-ty-R*.38*math.sin(a))/.17)
        return zt-.03+.2*max(0,1.08-d)
    chispas(150,en,alt,col)
    px,py=1.12,-2.62; zp2=plato(px,py,H,.74,'rosa_l'); cz=torta(px-.52,py-.12,zp2,R*.98,-23,23,4,.36,.13,14); copo(px+.05,py+.03,cz-.03,.17); copo(px+.33,py+.10,cz-.03,.17)
    chispas(46,lambda:(rnd.uniform(1.6,5.4),rnd.uniform(-3.2,-.6)),lambda x,y:H if math.hypot(x-tx,y-ty)>1.62 else -5,col)
    # franja «cake» corrida: listones de color al pie de la fachada
    fr=[('lila',1),('rosa_l',.8),('amar',.7),('aqua',1)]; fr2=[('aqua',1),('amar',.7),('rosa_l',1)]; fr3=[('coral',1),('crema_l',.6),('lila',1)]
    furgon(-4.45,-1.55,-68,'crema_l','coral'); figura('tucarro4',-2.60,-2.05,rot=-75); cajita(-2.90,-2.12,H+.92,.42,.30,12,fr)
    estante(-3.0,2.9,2.3,.75,4,.88,['rosa_l','lila','aqua','amar','coral'])
    for x,y,z_,a,hh,ro,f in ((-1.55,-2.75,H,.62,.46,14,fr),(-1.52,-2.72,H+.52,.52,.40,-9,fr2),(-.85,-2.95,H,.54,.42,-18,fr3)): cajita(x,y,z_,a,hh,ro,f)
    figura('saju4',-.35,-1.85,rot=-38); cajita(-.28,-2.12,H+.90,.34,.24,-38,fr2)
    figura('cremhelado4',2.02,-3.02,rot=100); figura('beiked7',.25,-2.95,rot=70); figura('totto4',5.15,-3.05,rot=160)

# =================================================================== MAKAKOOO
def sudadera(k,x,y,rot,m='cielo',cap=True,pant=None,z=H):
    P=[(m,.88,1.475)]
    if pant: P.append((pant,.10,.88))
    f=figura(k,x,y,z,rot,1,P)
    if cap: c=bpy.data.objects.new('cap',bpy.data.meshes['perla_c'] if 'perla_c' in bpy.data.meshes else perla_c()); s.collection.objects.link(c); a=rot*RAD; c.location=(x-.055*math.sin(a),y+.055*math.cos(a),z+1.455); c.scale=(.112,.082,.072); c.rotation_euler[2]=a
    return f
def perla_c():
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1); me=bpy.data.meshes.new('perla_c'); bm.to_mesh(me); bm.free(); [setattr(p,'use_smooth',True) for p in me.polygons]; me.materials.append(mat('cielo')); return me
def camiseta(x,y,z,al,rot,m='cielo',estampa=None):
    """camiseta gigante colgada: contorno, relleno y pliegues"""
    p=[(-.22,1.0),(-.13,.945),(0,.925),(.13,.945),(.22,1.0),(.36,.965),(.66,.70),(.50,.545),(.375,.64),(.385,.02),(.0,.0),(-.385,.02),(-.375,.64),(-.50,.545),(-.66,.70),(-.36,.965)]
    c=bpy.data.curves.new('cm','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; sp=c.splines.new('POLY'); sp.points.add(len(p)-1); [setattr(sp.points[i],'co',(a,b,0,1)) for i,(a,b) in enumerate(p)]; sp.use_cyclic_u=True; c.extrude=.035; c.bevel_depth=.028; c.bevel_resolution=4
    o=bpy.data.objects.new('cm',c); s.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    o=obj('camiseta',me,m); r_=o.modifiers.new('r','REMESH'); r_.mode='VOXEL'; r_.voxel_size=.011; q=o.modifiers.new('s','SMOOTH'); q.iterations=8
    t=bpy.data.textures.new('pl','CLOUDS'); t.noise_scale=.34; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.055; d.mid_level=.5; d.texture_coords='LOCAL'; o.scale=(al,al,al); o.rotation_euler=(90*RAD,0,rot*RAD); o.location=(x,y,z); 
    bpy.context.view_layer.update(); me2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me2; [setattr(p_,'use_smooth',True) for p_ in me2.polygons]
    if estampa:                                              # el estampado sale de la foto del producto
        uv=me2.uv_layers.new(); co=me2.vertices
        for l in me2.loops: v=co[l.vertex_index].co; uv.data[l.index].uv=((v.x-estampa[1])/estampa[3]+.5,(v.y-estampa[2])/estampa[4]+.5)
        m2=mat(m).copy(); me2.materials.clear(); me2.materials.append(m2); n=m2.node_tree; b=n.nodes['Principled BSDF']; ti=n.nodes.new('ShaderNodeTexImage'); ti.image=bpy.data.images.load(TX+estampa[0]); ti.extension='CLIP'; mx=n.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs['A'].default_value=b.inputs['Base Color'].default_value; n.links.new(ti.outputs['Color'],mx.inputs['B']); n.links.new(ti.outputs['Alpha'],mx.inputs['Factor']); n.links.new(mx.outputs['Result'],b.inputs['Base Color'])
    return o
def perchero(x,y,an,n,ms,rot=0,z=H,al=1.62):
    e=bpy.data.objects.new('per',None); s.collection.objects.link(e); P=[]
    for dx in (-an/2,an/2): P+= [caja(dx,0,0,.045,.045,al,'tinta',.01),caja(dx,0,0,.05,.62,.04,'tinta',.01)]
    P.append(caja(0,0,al-.02,an+.05,.045,.045,'tinta',.012))
    for i in range(n):
        dx=-an/2+.12+i*(an-.24)/(n-1); h=rnd.uniform(.78,.86); o=redondo([(-.25,0),(.25,0),(.27,h-.16),(.09,h),(-.09,h),(-.27,h-.16)],-.030,.030,rnd.choice(ms),.024,3); o.rotation_euler=(90*RAD,0,90*RAD+rnd.uniform(-.12,.12)); o.location=(dx,0,al-.10-h); P.append(o)
    for o in P: o.parent=e
    e.location=(x,y,z); e.rotation_euler[2]=rot*RAD; return e
def makakooo():
    mat('cielo','#b2d4ea',.85,.15); mat('hielo','#dcebf3',.7,.25); mat('denim','#5b6f8c',.8,.2); mat('gris_m','#b9c0c7',.7,.25)
    # tres vitrinas: son las tres fichas de producto de la web
    a,h=2.86,2.86*677/490; sep=.26; W=3*a+2*sep; zp=H+.34; barra=.62; A=.34+h+.24+barra; caja(X0,.62,H,W+.508,.62,A-.012,'yeso',.05)
    xs=[X0+(i-1)*(a+sep) for i in range(3)]
    for x in [X0-W/2-.13,X0+W/2+.13]: caja(x,.13,H+.004,.26,.66,A-.02,'yeso',.035)
    for x in (X0-(a+sep)/2,X0+(a+sep)/2): caja(x,.13,H,sep,.62,A-barra,'yeso',.035)
    caja(X0,.132,H,W+.528,.67,.34,'yeso',.035); caja(X0,.11,zp+h,W+.55,.72,.25+barra,'yeso',.05)
    for i,x in enumerate(xs): pantalla(f'mk{i+1}.png',x,zp,a,h,y=.30)
    zb=zp+h+.24+barra/2-.06
    for i,c in enumerate(('#a9d3ee','#5b6f8c','#0b0b0c')): o=cil(0,0,0,.092,.07,mat('pt'+c,c,.4,.5),.02); o.rotation_euler[0]=90*RAD; o.location=(X0-W/2+.14+i*.30,-.262,zb)
    frente(X0,zb-.18,3.3,.36,-.31,-.20,'pildora',.18,.03); texto('makakooo.shop',X0,-.318,zb+.005,.225,alto=.006)
    # la camiseta sale de la vitrina, en grande
    tx,ty=4.05,-1.75; al=2.50; camiseta(tx,ty,H+.86,al,14,'cielo',('tee_a.png',.0,.63,.80,.80*410/290))
    for dx in (-1.46,1.46): c=math.cos(14*RAD)*dx; d=math.sin(14*RAD)*dx; caja(tx+c,ty+d+.02,H,.07,.07,3.72,'tinta',.015,rot=14); caja(tx+c,ty+d+.02,H,.08,.95,.06,'tinta',.015,rot=14)
    caja(tx,ty+.02,H+3.66,3.04,.07,.07,'tinta',.015,rot=14)
    g=bpy.data.curves.new('g','CURVE'); g.dimensions='3D'; g.bevel_depth=.028; g.bevel_resolution=4; sp=g.splines.new('POLY'); q=[(-.62,3.02),(-.05,3.34),(0,3.42),(.0,3.58),(.09,3.70),(.17,3.62)]; sp.points.add(len(q)-1); [setattr(sp.points[i],'co',(u,0,v,1)) for i,(u,v) in enumerate(q)]; sp=g.splines.new('POLY'); q=[(.62,3.02),(.05,3.34),(0,3.42)]; sp.points.add(2); [setattr(sp.points[i],'co',(u,0,v,1)) for i,(u,v) in enumerate(q)]; go=bpy.data.objects.new('g',g); s.collection.objects.link(go); g.materials.append(mat('acero')); go.location=(tx,ty+.02,H); go.rotation_euler[2]=14*RAD
    # quien ya la lleva puesta sale a la calle
    sudadera('totto0',-1.25,-2.35,-14,pant='denim'); sudadera('saju5',.25,-1.75,18); sudadera('beiked6',-.40,-3.0,8); sudadera('tucarro2',1.30,-2.55,-6,pant='denim'); figura('cremhelado3',5.40,-3.0,rot=130); figura('saju6',2.45,-3.0,rot=150)
    # detras y a la izquierda: percheros y pedidos listos
    perchero(-3.75,-1.35,1.9,13,['cielo','cielo','hielo','cielo','gris_m'],62); figura('beiked5',-2.95,-1.55,rot=70)
    estante(-3.0,2.9,2.3,.75,4,.88,['cielo','hielo','carton','gris_m']); z=cinta(-5.0,.2,4.0)
    for y,aa,b,hh,m in ((.7,.52,.46,.30,'hielo'),(1.6,.60,.50,.36,'cielo'),(2.6,.50,.46,.30,'carton')): paquete(-5.0,y,z,aa,b,hh,m,'tinta' if m!='carton' else 'cielo',rnd.uniform(-7,7))
    for x,y,zz,aa,b,hh,m,ro in ((-4.55,-2.75,H,.66,.50,.34,'cielo',18),(-4.52,-2.72,H+.345,.60,.46,.30,'hielo',6),(-3.72,-3.0,H,.50,.42,.30,'carton',-14)): paquete(x,y,zz,aa,b,hh,m,'tinta' if m!='carton' else 'cielo',ro)
