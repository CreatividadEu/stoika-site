"""Arma index.html, copia el motor y las imagenes de los casos."""
import hashlib,shutil,json,glob,os
O='/home/claude/obra/'; D='/home/claude/sitio/'
C=[('marketing','kernel','Maíz Kernel','Una sola tienda que vende al consumidor, recibe pedidos de distribuidores y capta franquiciados.','https://maizkernel.co/','maizkernel.co','Maqueta de la tienda online de Maíz Kernel: la web es la fachada, con caramelo y crispetas que se salen de la pantalla'),
('marketing','luisa','Luisa Postres','Su tienda online, rediseñada de punta a punta para el consumidor y para los negocios.',None,None,'Maqueta de la tienda online de Luisa Postres: la web es la fachada, con una torta gigante, cajas y una furgoneta de reparto'),
('marketing','beiked','Beiked','El lanzamiento de su franquicia: video, página y un recorrido 3D por el local.','https://www.franquiciaslatam.com/beiked','Ver la página','Fachada del local de Beiked en el recorrido 3D'),
('marketing','makakooo','Makakooo','Su marca y su tienda en Shopify.','https://makakooo.shop/','makakooo.shop','Maqueta de la tienda online de Makakooo: cada producto es una vitrina y la gente sale con la sudadera puesta'),
('operaciones','totto','Totto','Los manuales de toda la operación de tienda y la plataforma donde el equipo los aprende.',None,None,'Plataforma de formación de Totto con el progreso y los manuales de un líder de tienda'),
('operaciones','sodexo','Sodexo','El plan de formación de toda la compañía y la plataforma que detecta el punto más débil de cada persona.',None,None,'Maqueta de un comedor de Sodexo vista desde arriba'),
('operaciones','tucarro','Mercado Libre','El modelo de negocio y la formación de los centros de fotografía de TuCarro.',None,None,'Maqueta de un centro de fotografía de TuCarro, de Mercado Libre'),
('operaciones','latam','Franquicias LATAM','La plataforma donde las marcas encuentran franquiciados. La construimos y la financió el BID.','https://www.franquiciaslatam.com/','franquiciaslatam.com','Portada de la plataforma Franquicias LATAM con sus reconocimientos')]
# recorrido: esta tabla manda en las fichas, en el indice y en las notas que señalan la maqueta.
# clave, nombre, que resolvimos (indice), logo (archivo, texto, ancho, alto, --k), quien es, donde esta su casa, titular, notas
# nota: sitio (ai arriba izquierda, ad arriba derecha, bi abajo izquierda; tras los dos puntos, cuanto se aparta en x,y), ancla en metros desde el centro de la tienda, titulo, detalle
R=[('totto','Totto','Manuales',('c-totto.svg','Totto',532,180,.98),'Mochilas y maletas, con más de 500 tiendas','Bogotá, Colombia','Una sola forma de operar todas sus tiendas.',
 [('ai','-2.76,6.2,3.68','13 manuales','De abrir la tienda a cerrar la caja.'),('ad','4,-.57,1.75','Asistente con IA','Responde las dudas de la tienda con los manuales.'),('bi','-4.19,-.1,1.71','Plataforma de formación','Cada cargo aprende lo suyo y se mide su avance.')]),
('cremhelado','Crem Helado','Franquicia',('c-crem-helado.webp','Crem Helado',551,423,1.40),'La marca de helados más vendida de Colombia','Bogotá, Colombia','De la nevera del barrio a la heladería propia.',
 [('ai','-2.17,4.06,3.3','Estrategia de franquicia','Quién puede abrir, dónde y en qué orden.'),('ad','2.69,.71,1.4','Números de la isla','Cuánto cuesta montarla y cuándo se recupera.'),('bi','-1.45,1.27,1.2','Manuales','Cómo se abre y cómo se opera cada día.')]),
('frida','Frida Kahlo Café','Concepto',('c-frida.svg','Frida Kahlo Café',1311,182,.64),'La empresa que gestiona la marca Frida Kahlo','Miami, USA','Un café que lleva a Frida a cualquier ciudad.',
 [('ai:-.4,0','-1.02,6.1,3.42','Concepto de negocio','Qué se come, qué se compra y cómo se siente.'),('ad','3.67,-.1,4.57','Modelo de negocio','Kiosco, centro comercial y local de calle.'),('bi','-2.86,-.1,1.63','Diseño del local','Plano, menú, uniformes y productos de la marca.')]),
('sodexo','Sodexo','Formación',('c-sodexo.svg','Sodexo',449,146,1.01),'Atiende a 80 millones de personas al día','París, Francia','Saber qué le falta aprender a cada empleado.',
 [('ai:-.9,0','1.43,6.2,2.32','Plataforma','Detecta el punto más débil de cada persona.'),('ad:1.5,0','3.13,4.8,1.9','Práctica y auditoría','Lo aprendido se aplica, se revisa y se califica.'),('bi','-2.87,5.01,1.2','Plan de formación','Qué debe saber cada cargo de la organización.')]),
('beiked','Beiked','Lanzamiento',('c-beiked.webp','Beiked',720,256,1.06),'Galletas rellenas, con 10 puntos de venta','Bogotá, Colombia','Una franquicia que se recorre antes de abrirla.',
 [('ai','-2.23,6.1,2.63','Estrategia','Quién puede abrir, en qué ciudad y con qué condiciones.'),('ad','2.04,.6,2.53','Modelo financiero','Inversión, ventas y margen del local de&nbsp;40&nbsp;m².'),('bi','-1.31,-1.59,1.3','Lanzamiento','Video, página y recorrido 3D.')]),
('saju','SAJÚ','Expansión',('c-saju.svg','SAJÚ',1277,717,1.22),'Gafas de plástico reciclado, en tres países','Bogotá, Colombia','Entrar a cada país con un socio local.',
 [('ai','-1.39,6.1,2.91','Franquicia máster','Un socio por país, con exclusividad.'),('ad','4.9,2.52,1.91','Modelo financiero','Los números de cada país, mes a mes.'),('bi','-4.15,-1.99,1.7','Búsqueda de socios','La página que los atrae y el tablero que les da seguimiento.')]),
('dolcefina','La Dolce Fina','Franquicia',('c-dolce-fina.svg','La Dolce Fina, gelato &amp; caffè',1311,239,.8),'Heladería ítalo-argentina, con siete locales','Madrid, España','El mismo gelato en cada local.',
 [('ai:-1.5,-.1','-4.18,1,4.58','Modelo financiero','Cuánto cuesta abrir y cuánto deja cada local.'),('ad','3.89,-.8,3','Formación','Para que el equipo nuevo sirva igual que el primero.'),('bi','-3.76,-.06,1.4','Manuales','Cómo se monta, se sirve y se cierra.')]),
('tucarro','Mercado Libre','Modelo<i> de negocio</i>',('c-mercado-libre.svg','Mercado Libre',539,138,.87),'El comercio en línea más grande de América Latina','Buenos Aires, Argentina','Una buena foto para cada carro en venta.',
 [('ai:-.3,0','-4.16,4.7,2.09','Formación','Cómo se toma la foto y cómo se maneja el centro de fotografía.'),('ad','4.38,-.3,4.21','Modelo de negocio','Cuánto cuesta abrir cada centro y cómo gana dinero.'),('bi:0,.4','-4.78,-2.6,1.59','Portal','Propusimos las funciones y Mercado Libre las construyó.')]),
('tuyo','El tuyo','El próximo',None,'Tu negocio','Donde estés','El próximo puede ser el tuyo.',
 [('ai:0,1.75','2.12,5.99,.3','Tu operación','Dónde se te van el tiempo y el dinero.'),('ad:0,1.75','1.28,-.86,1.75','Tu cliente','Quién te compra y por qué.'),('bi','-3.45,1.21,.3','Tus números','Cuánto te deja cada venta.')])]
CORTO={'frida':'Frida Kahlo'}   # en el indice, para que el nombre no se parta en dos renglones
fichas=''; indice=''
for n,(k,nom,que,lg,quien,lugar,tit,notas) in enumerate(R):
    cab=f'<img src="/logos/{lg[0]}" alt="{lg[1]}" width="{lg[2]}" height="{lg[3]}" style="--k:{lg[4]:.2f}" decoding="async" draggable="false">' if lg else '<span class="tu-logo">Tu logo</span>'
    obra=''.join('<li data-s="%s"%s data-p="%s"><b>%s</b> <span>%s</span></li>'%(s.split(':')[0],' data-d="%s"'%s.split(':')[1] if ':' in s else '',p,a,d) for s,p,a,d in notas)
    cta='' if lg else '<p class="tuyo-cta"><a class="btn" href="https://wa.me/34694126804?text=Hola%2C%20Stoika.%20Quiero%20que%20mi%20negocio%20sea%20el%20pr%C3%B3ximo." target="_blank" rel="noopener">Cuéntanos por WhatsApp</a></p>'
    fichas+=f'<li data-on="{0 if n else 1}"><h3>{cab}</h3><p class="quien"><b>{quien}</b> <span>{lugar}</span></p><p class="para">{tit}</p>{cta}<ul class="obra">{obra}</ul></li>\n'
    indice+=f'<li><button type="button" data-ir="{(n+1)%len(R)}" data-k="{k}" data-n="{nom}" data-on="{0 if n else 1}"><b>{CORTO.get(k,nom)}</b><span>{que}</span></button></li>\n'
lista=''; pant=''
for g,t in (('marketing','Marketing'),('operaciones','Operaciones')):
    lista+=f'<div class="h-grupo"><h3 id="g-{g}">{t}</h3><ul aria-labelledby="g-{g}">\n'
    for i,c in enumerate(C):
        if c[0]!=g: continue
        en=f'<a href="{c[4]}" target="_blank" rel="noopener">{c[5]}</a>' if c[4] else ''
        lista+=f'<li data-a="{g}" data-on="0"><button type="button" aria-expanded="false" aria-controls="c-{c[1]}">{c[2]}</button><div class="h-mas" id="c-{c[1]}"><div><p>{c[3]}</p>{en}</div></div></li>\n'
    lista+='</ul></div>\n'
for i,c in enumerate(C):
    m=c[1] in ('kernel','luisa','makakooo'); p=f'/img/{c[1]}'+('-m' if m else ''); a,b=(960,1920) if m else (800,1600); s=f'{p}-{a}.webp {a}w, {p}-{b}.webp {b}w'; z=f' data-z="/img/{c[1]}-z.webp"' if m or c[1] in ('sodexo','tucarro') else ''
    pant+=f'<figure data-on="0"{z}><img alt="{c[6]}" width="{b}" height="{b*5//8}" decoding="async" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" data-src="{p}-{b}.webp" data-srcset="{s}" sizes="(min-width:900px) 62vw, 100vw" draggable="false"></figure>\n'
V={'lg0':'0 0','lg1':'','lg2':'','lg3':'','lg4':'','lg5':'','lg6':'','lg7':'','lg8':''}
VB={'lg0':(269.51,69.03),'lg1':(224.62,73.07),'lg2':(266.25,89.99),'lg3':(198.29,93.24),'lg4':(264.18,73.91),'lg5':(271.29,54.42),'lg6':(207.98,78.41),'lg7':(958.53,712.18),'lg8':(638.49,358.60)}
def sv(i,n,h): w,a=VB[i]; return f'<li><svg role="img" aria-label="{n}" width="{w/a*h:.0f}" height="{h}" viewBox="0 0 {w} {a}" style="--h:{h}px"><use href="#{i}" width="100%" height="100%"/></svg></li>'
def im(f,n,h):
    from PIL import Image; w,a=Image.open(D+f'logos/{f}.webp').size; return f'<li><img src="/logos/{f}.webp" alt="{n}" width="{w}" height="{a}" loading="lazy" decoding="async" style="--h:{h}px"></li>'
vec=lambda f,n,w,a,h:f'<li><img src="/logos/{f}.svg" alt="{n}" width="{w}" height="{a}" loading="lazy" decoding="async" style="--h:{h}px"></li>'
cli=sv('lg2','Totto',42)+sv('lg0','Mercado Libre',38)+sv('lg1','Sodexo',40)+sv('lg5','Subway',30)+sv('lg4','Grupo Nutresa',38)+sv('lg6','Andrés Carne de Res',44)+sv('lg7','Crem Helado',60)+im('beiked','Beiked',46)+sv('lg8','SAJÚ',52)+vec('frida','Frida Kahlo Café',1311,182,28)+vec('dolce-fina','La Dolce Fina',1311,239,34)
ali=im('bid-es','Banco Interamericano de Desarrollo',54)+im('naciones-unidas','Naciones Unidas',50)+im('mintic','MinTIC, Ministerio de Tecnologías de la Información y las Comunicaciones de Colombia',50)+im('collision','Collision',28)
pre=im('la-republica','La República',29)+im('semana','Semana',32)+im('finanzas-personales','Finanzas Personales',46)+im('crunchbase','Crunchbase',27)
t=open(O+'pagina.html').read(); shutil.copy(O+'motor.js',D+'motor.js')
v=hashlib.sha1(b''.join(open(D+f,'rb').read() for f in ('motor.js','app.js','estilo.css'))).hexdigest()[:8]
for a,b in (('__FICHAS__',fichas),('__INDICE__',indice),('__SIMBOLOS__',open(O+'simbolos.html').read()),('__MARCA__',open(O+'marca.txt').read()),('__LISTA__',lista),('__PANTALLAS__',pant),('__CLIENTES__',cli),('__ALIADOS__',ali),('__PRENSA__',pre),('__V__',v)): t=t.replace(a,b)
open(D+'index.html','w').write(t)
json.dump({'cleanUrls':True,'headers':[{'source':'/(.*)','headers':[{'key':'X-Content-Type-Options','value':'nosniff'},{'key':'Referrer-Policy','value':'strict-origin-when-cross-origin'},{'key':'X-Frame-Options','value':'SAMEORIGIN'}]},{'source':'/(fonts|m|img|logos)/(.*)','headers':[{'key':'Cache-Control','value':'public, max-age=2592000, stale-while-revalidate=86400'}]}]},open(D+'vercel.json','w'),indent=2)
print('v',v,len(t))
