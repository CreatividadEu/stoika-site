"""Frida Kahlo Cafe: fachada cobalto, marcos rosa con reticula amarilla, muro plisado, mostrador central (modelo de local de su manual)."""
from cosas import *
UV=json.load(open('/home/claude/taller/uv_nuevos.json'))
s=limpia(); basicos(); figuras(); base(); Z=H+.012
# ---------- piso: terrazo con centro de barro
plano([(-4.99,.02,Z-.004),(4.8,.02,Z-.004),(4.8,6.2,Z-.004),(-4.99,6.2,Z-.004)],'crema',d=.8); plano([(-3.0,.36,Z),(3.0,.36,Z),(3.0,5.0,Z),(-3.0,5.0,Z)],'teja')
# ---------- fachada
A='fcobalto'; bloque(0,.17,3.12,10,.34,1.50,A,.03,sin=''); 
for x,w in ((-4.86,.28),(4.86,.28),(-1.06,.26),(1.06,.26)): bloque(x,.17,H,w,.34,2.83,A,.015,sin='ab')
for c in (-2.955,2.955):
    bloque(c,.17,H,3.53,.34,.54,A,.015,sin='bid'); L,R,B,T=c-1.765,c+1.765,.84,3.12; g=.19
    for x in (L+g/2,R-g/2): bloque(x,.03,B,g,.26,T-B,'fucsia',.02,sin='b')
    for z in (B,T-g): bloque(c,.03,z,R-L-2*g,.26,g,'fucsia',.02,sin='id')
    a,b,zz0,zz1=L+g,R-g,B+g,T-g
    for i in range(1,7): bloque(a+(b-a)*i/7,.04,zz0,.035,.05,zz1-zz0,'mostaza',0,sin='ab')
    for i in range(1,4): bloque(c,.04,zz0+(zz1-zz0)*i/4-.017,b-a,.044,.035,'mostaza',0,sin='id')
    vidrio_f(a,b,zz0,zz1,.075); bloque(c,.56,1.28,3.4,.40,.06,'roble',.012,sin='')            # barra de la ventana
    for i in range(3): x=c-1.05+i*1.05; banco(x,1.02,'tomate','tomate',alto=.70)
    for i in range(4): x=c-1.2+i*.8; vbola(x,.66,2.62,.155,'luzf',2); vtubo((x,.66,2.75),(x,.66,3.6),.008,'laton',5)
for x in (-.895,.895): bloque(x,.17,H,.075,.36,2.82,'mostaza',.01,sin='b')
bloque(0,.17,3.045,1.72,.36,.075,'mostaza',.01,sin='id'); bloque(.80,.86,Z,.055,1.02,2.68,'mostaza',.012,rot=8,sin='b')
bloque(-4.42,-.30,3.45,.07,.46,.58,'fucsia',.02,sin=''); vtubo((-4.42,-.30,4.02),(-4.42,0,4.02),.018,'fcobalto',6)
logo('frida',2.02,-.014,3.86,5.05,5.05/7.21,0,UV['frida'])
# ---------- muros: blancos por fuera, de color por dentro
bloque(0,6.31,H,10,.18,4.02,'yeso',.02,sin='bft'); pliegues(-4.96,4.8,6.21,Z-.004,4.22,38,.13,'fucsia'); bloque(4.9,3.28,H,.2,5.88,4.02,'yeso',.02,sin='bdt',caras={'i':'terracota'})
for i,y in enumerate((1.35,2.75,4.75,5.65)): 
    vcil(4.70,y,2.15,.085,.52,'terracota',.01,18); vcil(4.70,y,2.675,.06,.012,'luz',0,14); vcil(4.70,y,2.135,.06,.012,'luz',0,14)
for c in (3.38,4.22):                                         # el menu escrito en el muro
    for z,w in ((3.30,.62),(3.14,.50)): vcaja(4.788,c,z,.02,w,.085,'crema',0)
    for i in range(7): vcaja(4.79,c-.10+(.05 if i%3 else 0),2.92-i*.12,.014,.36-(.10 if i%3 else 0),.035,'crema',0); vcaja(4.79,c-.36,2.92-i*.12,.014,.08,.035,'mostaza',0)
bloque(4.40,3.70,Z-.01,.62,4.3,.36,'roble',.015,sin='bd'); bloque(4.40,3.70,Z+.35,.66,4.34,.13,'cobalto',.045,sin='bd'); bloque(4.70,3.70,Z+.48,.16,4.34,.50,'cobalto',.045,sin='bd')
for y in (2.15,3.45,4.95): mesa(3.70,y,.37,'yeso','roble')
for y in (2.15,3.45,4.95): banco(3.02,y+.05,'roble','roble',alto=.46)
taza(3.62,3.38,Z+.74,'cobalto'); taza(3.80,3.56,Z+.74,'fucsia'); taza(3.68,2.10,Z+.74,'mostaza')
# ---------- techo: vigas de roble y claraboya redonda
for x in (-3.9,-2.35,-.8,.8,2.35,3.9): bloque(x,3.27,3.86,.11,5.9,.21,'pino',.012,sin='')
# ---------- mostrador central y gradas de producto
G='cemento'
bloque(.1,2.96,Z-.01,3.7,.56,1.0,G,.02); bloque(-1.5,3.86,Z-.01,.50,1.24,1.0,G,.02,sin='bf'); bloque(1.7,3.86,Z-.01,.50,1.24,1.0,G,.02,sin='bf')
bloque(.1,2.96,Z+.99,3.8,.64,.05,'crema',.014); bloque(-1.5,3.88,Z+.99,.58,1.20,.05,'crema',.014,sin='bf'); bloque(1.7,3.88,Z+.99,.58,1.20,.05,'crema',.014,sin='bf')
for i in range(3): bloque(.1,2.66-(2-i)*.155,Z-.01+i*.30,2.9,.02+(3-i)*.31,.30,'mostaza',.014,sin='bt')
B=['fucsia','cobalto','tomate','verde','naranja','limon','celeste']
B[-1]='menta'
for i in range(3):
    y=2.66-(2-i)*.155-(.01+(3-i)*.155)+.13; z=Z-.01+(i+1)*.30; n=17
    for j in range(n):
        x=.1-1.33+j*2.66/(n-1); m=B[(j//(3 if i==1 else 2)+i*2)%7]
        if i==1: vcil(x,y,z,.050,.12,m,.0,10,.056)
        else: vcaja(x,y,z,.125,.085,.19 if i==0 else .22,m,.0,rnd.uniform(-5,5))
for j in range(8):                                            # vitrina con reposteria
    x=-1.35+j*.225; m=('galleta','choco','fresa','waffle','vainilla','mora','galleta','menta')[j]
    for y in (2.86,3.04): vcil(x,y,Z+1.055,.072,.055,m,.012,10) if j%3 else vcaja(x,y,Z+1.055,.14,.11,.06,m,.012)
    vcil(x,2.95,Z+1.22,.066,.05,m,.012,10)
bloque(-.56,2.95,Z+1.20,1.86,.34,.018,'cristal',0,sin='') if 0 else None
a,b=-1.52,.36; vidrio([(a,2.74,Z+1.04),(b,2.74,Z+1.04),(a,2.74,Z+1.40),(b,2.74,Z+1.40)]); vidrio([(a,2.74,Z+1.40),(b,2.74,Z+1.40),(a,3.16,Z+1.40),(b,3.16,Z+1.40)]); vidrio([(a,3.16,Z+1.04),(a,2.74,Z+1.04),(a,3.16,Z+1.40),(a,2.74,Z+1.40)])
vcaja(.92,2.96,Z+1.04,.30,.22,.03,'tinta',.006); vcaja(.92,2.93,Z+1.06,.30,.03,.24,'tinta',.008); vcaja(.92,2.948,Z+1.075,.26,.012,.20,'menu',0)
vcaja(1.70,3.55,Z+1.04,.42,.62,.40,'acero',.03,seg=2); vcaja(1.70,3.55,Z+1.44,.44,.64,.05,'fcobalto',.014); 
for y in (3.40,3.70): vcil(1.52,y,Z+1.15,.03,.06,'tinta',0,8)
for i in range(6): taza(1.60+.10*(i%3),3.42+.14*(i//3),Z+1.49,'yeso',.036,.06)
for i in range(5): vcil(1.62+(i%2)*.14,4.02+(i//2)*.13,Z+1.04,.045,.17,B[i],.008,12)
gente('totto2',-.55,3.75,Z,0); gente('tucarro0',.98,3.72,Z,8)
# ---------- mesas amarillas a la izquierda
for y in (1.95,3.55):
    vcaja(-4.0,y,Z+.70,.66,.66,.056,'terracota',0); [vtubo((-4.0+a*.33,y+b*.33,Z),(-4.0+a*.33,y+b*.33,Z+.70),.016,'mostaza',6) for a in(-1,1) for b in(-1,1)]; [vcaja(-4.0+a*.352,y,Z+.69,.036,.74,.066,'mostaza',0) for a in(-1,1)]; [vcaja(-4.0,y+a*.352,Z+.69,.66,.036,.066,'mostaza',0) for a in(-1,1)]
for y,r in ((1.32,180),(2.58,0),(2.92,180),(4.18,0)): silla(-4.0,y,r,'mostaza')
taza(-3.92,1.82,Z+.745,'cobalto'); taza(-4.12,3.66,Z+.745,'fucsia'); taza(-3.88,3.40,Z+.745,'verde')
# ---------- fondo: celosia, plantas, cuadro con el patron de la marca
def celosia(x0,x1,z0,z1,y,nx,nz,r,esp,m):
    ho=[[(x0+(i+.5)*(x1-x0)/nx+r*math.cos(t),z0+(j+.5)*(z1-z0)/nz+r*math.sin(t)) for t in np.linspace(0,2*math.pi,13)[:-1]] for i in range(nx) for j in range(nz)]; q,t=tri([[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]]+ho)
    for yy,n in ((y-esp/2,-1),(y+esp/2,1)): carta([(a,yy,b) for a,b in q],[(0,n,0)]*len(q),q,t,m)
    P=[];T=[]
    for h in [a[::-1] for a in ho]+[[(x0,z0),(x0,z1),(x1,z1),(x1,z0)][::-1]]:
        k=len(P); n=len(h); P+= [(a,y-esp/2,b) for a,b in h]+[(a,y+esp/2,b) for a,b in h]
        for i in range(n): j=(i+1)%n; T+= [[k+i,k+n+i,k+n+j],[k+i,k+n+j,k+j]]
    vmalla(P,T,m,40)
celosia(-4.75,-2.95,Z,2.05,5.02,6,6,.10,.14,'crema')
for x,y,r,al,se in ((-4.5,5.62,.62,.95,1),(-3.6,5.70,.52,.80,2),(-2.75,5.62,.60,1.0,3)): maceta(x,y,Z,.21,.40,'terracota'); agave(x,y,Z+.38,r,al,'verde' if se==2 else 'agave',16,se)
X0,X1,Y,Z0,Z1=-1.75,1.55,6.02,1.95,3.72
bloque((X0+X1)/2,Y,Z0,X1-X0,.10,Z1-Z0,'cobalto',0,sin='bt'); [bloque(x,Y-.02,Z0-.06,.12,.16,Z1-Z0+.12,'mostaza',.012,sin='') for x in (X0,X1)]; [bloque((X0+X1)/2,Y-.02,z-.06,X1-X0-.12,.16,.12,'mostaza',.012,sin='') for z in (Z0,Z1)]
P={};nx,nz=14,8; w,h=(X1-X0-.16)/nx,(Z1-Z0-.16)/nz; pin=['mostaza','fucsia','verde','naranja','menta','crema']
for i in range(nx):
    for j in range(nz):
        d=abs(i-(nx-1)/2)/((nx-1)/2)+abs(j-(nz-1)/2)/((nz-1)/2)
        if d>1.62: continue
        x=X0+.08+i*w; z=Z0+.08+j*h; m=pin[int(abs(i-6.5)+abs(j//2-1.5)*2)%6]; up=j%2==1; e=.010; t=[(x+e,z+e/2),(x+w-e,z+e/2),(x+w/2,z+h-e)] if up else [(x+e,z+h-e/2),(x+w/2,z+e),(x+w-e,z+h-e/2)]
        P.setdefault(m,[]).append(t)
for m,L in P.items(): q=[(a,Y-.062,b) for t in L for a,b in t]; vmalla(q,np.arange(len(q)).reshape(-1,3),m,20)
bloque(3.55,6.02,Z-.01,.98,.10,2.36,'cobalto',.012,sin='bt'); bloque(3.55,5.98,Z-.01,.80,.10,2.26,'roble',.01,sin='bt'); vcil(3.26,5.90,1.36,.03,.05,'laton',0,10)
# ---------- gente
gente('beiked0',-4.0,1.36,Z,180); gente('cremhelado1',-4.0,4.12,Z,0); gente('saju2',4.24,3.40,Z,-90); gente('cremhelado0',4.24,4.95,Z,-90)
gente('totto7',-2.25,2.95,Z,90); gente('beiked3',2.42,2.62,Z,-115); gente('saju4',.02,-1.15,H,180); 
gente('totto0',-2.75,-2.35,H,62); gente('cremhelado5',3.15,-1.75,H,40); gente('tucarro3',3.75,-1.42,H,-60); gente('cremhelado3',4.95,-2.55,H,-75); gente('saju5',5.45,-2.35,H,-80)
bolsa('totto0',-2.75,-2.35,H,62,1,'fucsia'); bolsa('saju4',.02,-1.15,H,180,-1,'mostaza'); taza(*mano('cremhelado5',3.15,-1.75,H,40,1,-.05),'cobalto',.04,.10); bolsa('saju5',5.45,-2.35,H,-80,1,'cobalto')
for x in (-4.55,4.45): maceta(x,-.52,H,.25,.44,'fcobalto' if x<0 else 'fucsia'); agave(x,-.52,H+.42,.56,.92,'agave',16,7+int(x))
for x,y in ((-2.0,1.9),(-2.0,4.4),(2.4,1.9),(2.4,4.4),(0,5.4),(-4.2,2.8)): lampara(x,y,3.82,46)
for x in (-3,3): lampara(x,-.10,3.10,10,.3)
hornea('frida',prueba='prueba' in sys.argv)
