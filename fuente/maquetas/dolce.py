"""La Dolce Fina: la esquina en chaflan de Villanueva con Nunez de Balboa. Zocalo de granito, bajo de piedra almohadillada, ladrillo y balcon arriba, portal berenjena."""
from cosas import *
UV=json.load(open('/home/claude/taller/uv_nuevos.json')); s=limpia(); basicos(); figuras(); base(); Z=H+.012
# contorno exterior: chaflan entre (XI,YC) y (XC,0)
XI,XD,YF,YC,XC=-4.95,5.0,6.4,2.70,-2.25; G=.36; R2=math.sqrt(.5)
P0=[(XC,0),(XD,0),(XD,YF),(XI,YF),(XI,YC)]
def dentro(p,g):                                             # contorno metido g hacia adentro
    n1,n2=normales2(p); nm=n1+n2; nm/=np.linalg.norm(nm,axis=1)[:,None]; return [tuple(q) for q in np.array(p)-nm*(g/np.maximum(.4,(nm*n1).sum(1)))[:,None]]
PI=dentro(P0,G); a,b=PI[0],PI[-1]
v_,t_=tri([PI]); carta([(x,y,Z) for x,y in v_],[(0,0,1)]*len(v_),v_,t_,'crema',.8)
# ---------- tramos de fachada: (centro, rotacion, largo); el frente de cada tramo mira hacia afuera
F=dict(frente=((XC+XD)/2,0,0,XD-XC),chaflan=((XI+XC)/2,YC/2,-45,math.hypot(XC-XI,YC)),lado=(XI,(YC+YF)/2,-90,YF-YC))
def en(f,u,w=0): x,y,r,L=F[f]; c,s_=math.cos(r*RAD),math.sin(r*RAD); return x+u*c-w*s_,y+u*s_+w*c        # u a lo largo (izq a der), w hacia adentro
DZ={'chaflan':.005,'frente':.0025,'lado':0}
def bl(f,u,w,z,su,sw,sz,m,b=.02,sin='b',caras=None,d=1.): x,y=en(f,u,w); bloque(x,y,z+DZ[f],su,sw,sz,m,b,F[f][2],sin,d,caras)
def vb(f,u,w,z,su,sw,sz,m,b=.008): x,y=en(f,u,w); return vcaja(x,y,z,su,sw,sz,m,b,F[f][2])
def pilar(f,u,an,z0=H,z1=3.36,sin='bt'):
    """pilar de piedra almohadillada sobre zocalo de granito"""
    bl(f,u,G/2-.02,z0,an+.03,G+.04,.55,'granito',.022,sin); n=6; h=(z1-z0-.55)/n
    bl(f,u,G/2+.012,z0+.55,an-.024,G-.024,h*n,'piedra',0,'abt',d=.35)
    for i in range(n): bl(f,u,G/2,z0+.55+i*h,an,G,h,'piedra',.026,sin+('a' if i<n-1 else ''))
VA={'frente':[(-2.15,1.95),(.32,1.95),(2.62,1.55)],'chaflan':[(0,2.05)],'lado':[(-.08,2.10)]}   # huecos: (centro, ancho)
AL=3.02
for f,hs in VA.items():
    L=F[f][3]; e=-L/2
    for c,w in hs+[(L/2+.5,1)]:
        q=min(c-w/2,L/2); 
        if q-e>.05: pilar(f,(e+q)/2,q-e)
        e=c+w/2
    for c,w in hs: bl(f,c,G/2,AL,w,G,.34,'piedra',.014,sin='idat')
    bl(f,0,G/2-.05,3.36,L+(.0 if f=='chaflan' else .02),G+.12,.12,'piedra',.03,sin='bt'); bl(f,0,G/2-.02,3.48,L,G+.05,.16,'piedra',.02,sin='bt')
# ---------- primera planta: ladrillo cortado como maqueta de seccion
def ladrillo(f,u0,u1,z0,z1,sin='b'): bl(f,(u0+u1)/2,G/2+.01,z0,u1-u0,G-.04,z1-z0,'ladrillo',.008,sin,caras={'a':'yeso','t':'yeso'})
Lc,Lf,Ll=(F[f][3] for f in('chaflan','frente','lado')); z0=3.64; zb=4.34
ladrillo('frente',-Lf/2,Lf/2,z0,zb); ladrillo('lado',-Ll/2,Ll/2,z0,zb)
A1=5.60; vw=1.16
for q in(-1,1): ladrillo('chaflan',min(q*Lc/2,q*vw/2),max(q*Lc/2,q*vw/2),z0,A1)
ladrillo('chaflan',-vw/2,vw/2,5.34,A1); 
for q,f in ((-1,'lado'),(1,'frente')):                       # el ladrillo dobla la esquina y baja en escalones
    L=F[f][3]; 
    for i,(d0,d1,zt) in enumerate(((0,.95,5.60),(.95,1.45,5.18),(1.45,1.95,4.76))): u=(L/2-d1,L/2-d0) if q<0 else (-L/2+d0,-L/2+d1); ladrillo(f,*u,zb-.01,zt)
for q in (-1,1): bl('chaflan',q*(vw/2+.09),-.02,z0,.20,.12,1.72,'piedra',.012,sin='bt')
bl('chaflan',0,-.03,5.36,vw+.58,.16,.17,'piedra',.02,sin='t'); bl('chaflan',0,.20,z0,vw,.10,1.72,'yeso',0,sin='bt')
for q in (-1,1): bl('chaflan',q*.27,.10,z0+.02,.50,.06,1.62,'piedra',.01,sin='bt'); bl('chaflan',q*.27,.064,z0+.42,.35,.02,1.08,'cristal',0,sin='bt')
bl('chaflan',0,-.34,z0-.02,2.05,.66,.11,'piedra',.02,sin='')  # balcon
for i in range(21): u=-.98+i*.098; x,y=en('chaflan',u,-.63); vtubo((x,y,z0+.09),(x,y,z0+.92),.0095,'hierro',4)
for q in (-1,1):
    for i in range(1,6): x,y=en('chaflan',q*.98,-.63+i*.105); vtubo((x,y,z0+.09),(x,y,z0+.92),.0095,'hierro',4)
for z in (z0+.14,z0+.80,z0+.92): vb('chaflan',0,-.63,z,2.0,.026,.024,'hierro',0); [vb('chaflan',q*.98,-.33,z,.026,.60,.024,'hierro',0) for q in(-1,1)]
# ---------- portal
wP=2.05; bl('chaflan',0,.10,2.30,wP,.10,.72,'uva',.012,sin='t'); logo('dolcefina',*en('chaflan',0,.036),2.665,1.72,1.72/5.48,-45,UV['dolce-fina'])
for q in (-1,1): bl('chaflan',q*(wP/2-.05),.12,H,.10,.14,2.02,'uva',.01,sin='b'); bl('chaflan',q*.60,.14,Z,.055,.08,2.0,'uva',.008,sin='b')
bl('chaflan',0,.14,2.22,wP,.10,.09,'uva',.008,sin='t')
for q in (-1,1): x0,y0=en('chaflan',q*.62,.14); x1,y1=en('chaflan',q*.97,.14); p,r_=((x1,y1),(x0,y0)) if q<0 else ((x0,y0),(x1,y1)); vidrio([(*p,.34),(*r_,.34),(*p,2.2),(*r_,2.2)])
x,y=en('chaflan',-.60,.14); vcaja(*rota(x,y,-45,.10,.46),Z,.055,.94,1.98,'uva',.01,-45-14)                        # hoja abierta
for q in (-1,1):                                             # pizarras
    vb('chaflan',q*1.42,-.05,1.02,.46,.06,.86,'oliva',.008); vb('chaflan',q*1.42,-.065,1.06,.38,.05,.78,'pizarra',0)
    for i in range(7): vb('chaflan',q*1.42-.02*(i%2),-.094,1.72-i*.092,.26-.06*(i%3),.008,.022,'crema',0)
# ---------- escaparates, toldos y vidrios
def toldo(f,c,w):
    x,y,r,_=F[f]; pr=.95; za,zb_=2.98,2.52; n=9; P=[];Q_=[];T=[]; pt=[(-.02+(-pr+.02)*i/4,za+(zb_-za)*i/4) for i in range(5)]+[(-pr,zb_-.17)]
    for i in range(n+1):
        u=c-w/2-.06+i*(w+.12)/n
        for ww,zz in pt: P.append((*en(f,u,ww),zz)); Q_.append((*en(f,u,ww+.012),zz-.012))
    for i in range(n):
        for j in range(5): o=i*6+j; T+= [[o,o+1,o+7],[o,o+7,o+6]]
    k=len(P); vmalla(P+Q_,T+[[a_+k,c_+k,b_+k] for a_,b_,c_ in T],'uva',30)
    for q in(-1,1): vtubo((*en(f,c+q*w/2,-.02),za-.42),(*en(f,c+q*w/2,-pr+.03),zb_),.011,'hierro',5)
for f,hs in VA.items():
    if f=='chaflan': continue
    for c,w in hs:
        for q in(-1,1): bl(f,c+q*(w/2-.035),.13,H,.07,.12,AL-H,'uva',.008,sin='ab')
        bl(f,c,.13,AL-.09,w-.14,.12,.09,'uva',.008,sin='id'); bl(f,c,.13,2.36,w-.14,.10,.06,'uva',.006,sin='id'); bl(f,c,.13,H,w-.14,.14,.34,'uva',.01,sin='idb')
        bl(f,c,.13,.64,.045,.08,1.74,'uva',.004,sin='ab')
        x0,y0=en(f,c-w/2+.07,.13); x1,y1=en(f,c+w/2-.07,.13); vidrio([(x0,y0,.64),(x1,y1,.64),(x0,y0,2.93),(x1,y1,2.93)]); toldo(f,c,w)
# ---------- interior: la vitrina de gelato se ve desde la esquina
bloque(4.98-G/2,3.2+G/2,H,G,6.4-G,3.34,'yeso',.02,sin='bdtf',caras={'i':'glicina'}); bloque((XI+XD)/2+G/2,YF-G/2,H,XD-XI-G,G,3.343,'yeso',.02,sin='bti',caras={'f':'glicina'})
for x_,y_,r_,L in ((.55,2.05,0,4.4),):
    bloque(x_,y_,Z-.01,L,.86,.98,'glicina',.03); bloque(x_,y_,Z+.97,L+.06,.92,.07,'yeso',.015); S=['fresa','menta','vainilla','choco','mora','limon','coral','galleta','crema','waffle','salvia']
    n=11
    for i in range(n):
        for j in (0,1): x=x_-L/2+.27+i*(L-.54)/(n-1); vcaja(x,y_-.19+j*.38,Z+1.03,.29,.33,.05,'acero',0); vbola(x,y_-.19+j*.38,Z+1.07,.145,S[(i*3+j*5)%11],2,(.95,1.08,.62),.10,i*7+j)
    x0,x1,y0,y1,zt=x_-L/2,x_+L/2,y_-.44,y_+.40,Z+1.42; vidrio([(x0,y0,Z+1.04),(x1,y0,Z+1.04),(x0,y0+.14,zt),(x1,y0+.14,zt)]); vidrio([(x0,y0+.14,zt),(x1,y0+.14,zt),(x0,y1,zt),(x1,y1,zt)])
bloque(.6,5.86,Z-.01,6.6,.34,.96,'uva',.015,sin='bt'); bloque(.6,5.84,Z+.95,6.7,.40,.05,'oliva',.01,sin='bt')
for z in (1.86,2.34,2.82):
    bloque(.6,5.90,z,6.6,.26,.045,'oliva',.008,sin='t')
    for i in range(26):
        x=-2.55+i*.252
        if (i*7+int(z*10))%9==0: continue
        if (i//4)%2: vcil(x,5.88,z+.045,.075,.17,'glicina',0,10,.092)
        else: vcil(x,5.88,z+.045,.05,.24 if i%2 else .20,('yeso','crema','waffle')[(i+int(z*7))%3],0,10,.062)
bloque(-3.05,4.2,Z-.01,.62,2.2,1.0,'uva',.02); bloque(-3.05,4.2,Z+.99,.70,2.26,.05,'oliva',.012); vcaja(-3.05,4.55,Z+1.04,.46,.62,.42,'acero',.03,seg=2); vcaja(-3.05,4.55,Z+1.46,.48,.64,.05,'glicina',.012); vcaja(-3.0,3.62,Z+1.04,.22,.28,.24,'tinta',.01)
for i in range(4): x=-1.2+i*1.2; vbola(x,2.05,2.72,.13,'luzf',2); vtubo((x,2.05,2.85),(x,2.05,3.34),.008,'laton',5)
for x in (-1.6,1.6): bloque(x,3.2,3.14,.10,5.7,.16,'yeso',.01,sin='')

for x,y in ((3.55,4.35),(2.1,4.35)):
    mesa(x,y,.36,'yeso','hierro'); [banco(x+dx,y+dy,'glicina','hierro',alto=.46) for dx,dy in((-.55,.05),(.55,-.05))]
gente('totto2',-.35,2.95,Z,0); gente('tucarro3',1.75,3.0,Z,10); gente('cremhelado4',-2.05,1.62,Z,70); gente('beiked7',-1.78,1.05,Z,120)
# ---------- terraza: jardinera de granito en arco, bojes, sombrilla y mesas
def arco(cx,cy,r0,r1,a0,a1,n=18): t=np.linspace(a0,a1,n)*RAD; return [(cx+r1*math.cos(q),cy+r1*math.sin(q)) for q in t]+[(cx+r0*math.cos(q),cy+r0*math.sin(q)) for q in t[::-1]]
CX,CY=-1.9,2.2
for a0,a1,m in ((211,229,2),(241,268,3)):
    prisma(arco(CX,CY,4.52,5.08,a0,a1),H,H+.36,'granito',.03,agudo=30); prisma(arco(CX,CY,4.61,4.99,a0+1,a1-1),H+.33,H+.375,'choco',0,lado='choco')
    for i in range(m): t=(a0+(i+.5)*(a1-a0)/m)*RAD; r=.43+.03*((i*5)%3); boj(CX+4.80*math.cos(t),CY+4.80*math.sin(t),H+.36+r*.74,r,'hoja' if i%2 else 'musgo',.94,int(a0)+i)
def mesita(x,y,g=()):
    mesa(x,y,.33,'oliva','hierro',H,.74)
    for r_,k in g:
        sx,sy=rota(x,y,r_,0,.62)
        for dx in(-.17,.17): p=lambda dy,z:(*rota(sx,sy,r_,dx,dy),z); vtubo(p(-.19,H),p(.20,H+.88),.012,'oliva',4); vtubo(p(.22,H),p(-.19,H+.46),.012,'oliva',4)
        for i in range(4): vcaja(*rota(sx,sy,r_,0,-.15+i*.1),H+.45,.38,.075,.018,'oliva',0,r_)
        for i in range(2): vcaja(*rota(sx,sy,r_,0,.19),H+.66+i*.12,.36,.018,.085,'oliva',0,r_)
        if k: gente(k,*rota(sx,sy,r_,0,-.02),H,r_)
sx,sy=3.95,-2.18
mesita(1.45,-1.75,((180,None),(0,'cremhelado0'))); mesita(3.45,-2.35,((95,'saju2'),(-85,None))); mesita(4.95,-1.75,((20,None),(200,'cremhelado1')))
taza(1.36,-1.70,H+.74,'glicina',.055,.07); vbola(1.36,-1.70,H+.83,.05,'fresa',1); taza(3.50,-2.30,H+.74,'glicina',.055,.07); vbola(3.50,-2.30,H+.83,.05,'vainilla',1); taza(3.35,-2.46,H+.74,'yeso',.04,.05)
vcil(sx,sy,H,.26,.07,'granito',.012,20); vtubo((sx,sy,H),(sx,sy,2.86),.026,'hierro',8)
q=1.22; P=[(sx+a_*q,sy+b_*q,2.36) for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1))]+[(sx,sy,2.84)]; T=[[0,1,4],[1,2,4],[2,3,4],[3,0,4]]; P2=P[:4]+[(a_,b_,c_-.14) for a_,b_,c_ in P[:4]]; T2=[]
for i in range(4): j=(i+1)%4; T2+= [[i+4,j+4,j],[i+4,j,i]]
vmalla(P+[(a_,b_,c_-.014) for a_,b_,c_ in P],T+[[a_+5,c_+5,b_+5] for a_,b_,c_ in T],'uva',20); vmalla(P2,T2,'uva',20)
# arbol de la acera
tx,ty=5.55,4.9
def arbol(x,y,al,R,se): vtubo((x,y,H),(x+.06,y,al-.2),.085,'oliva',8); [vtubo((x+.05,y,al-.8),(x+dx,y+dy,al+.15),.04,'oliva',6) for dx,dy in((.45,.1),(-.4,.2),(0,-.45))]; [boj(x+dx*R,y+dy*R,al+dz*R,R*q,'hoja' if i%2 else 'musgo',.92,se+i) for i,(dx,dy,dz,q) in enumerate(((0,0,.75,.82),(.52,.05,.38,.55),(-.50,.12,.42,.58),(.05,-.50,.36,.54),(.06,.50,.40,.55),(.12,-.05,1.28,.52)))]
arbol(-5.72,5.6,2.75,1.0,3)
# ---------- gente con helado
def conhelado(k,x,y,rot,sab,l=1): gente(k,x,y,H,rot); a_,b_,c_=mano(k,x,y,H,rot,l); cono(a_,b_,c_+.01,sab,'glicina',1.25)
conhelado('cremhelado5',-3.05,-.85,30,'fresa'); conhelado('tucarro0',-2.45,-1.35,-140,'menta'); gente('cremhelado3',-2.05,-.72,H,-60); conhelado('totto0',.15,-2.75,78,'coral'); gente('saju4',.62,-.72,H,-95); conhelado('totto5',.55,-3.0,78,'vainilla')
for x,y in ((-1.4,2.6),(1.4,2.6),(3.4,2.6),(-1.4,4.7),(1.4,4.7),(3.4,4.7),(-3.6,4.2)): lampara(x,y,3.10,34)
lampara(*en('chaflan',0,-.12),2.98,9,.3); 
for c,w in VA['frente']: lampara(c+(XC+XD)/2,-.45,2.42,6,.3)
hornea('dolcefina',losa=(-5,5,0,6.4),prueba='prueba' in sys.argv)
