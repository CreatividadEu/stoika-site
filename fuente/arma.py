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
for a,b in (('__SIMBOLOS__',open(O+'simbolos.html').read()),('__MARCA__',open(O+'marca.txt').read()),('__LISTA__',lista),('__PANTALLAS__',pant),('__CLIENTES__',cli),('__ALIADOS__',ali),('__PRENSA__',pre),('__V__',v)): t=t.replace(a,b)
open(D+'index.html','w').write(t)
json.dump({'cleanUrls':True,'headers':[{'source':'/(.*)','headers':[{'key':'X-Content-Type-Options','value':'nosniff'},{'key':'Referrer-Policy','value':'strict-origin-when-cross-origin'},{'key':'X-Frame-Options','value':'SAMEORIGIN'}]},{'source':'/(fonts|m|img|logos)/(.*)','headers':[{'key':'Cache-Control','value':'public, max-age=2592000, stale-while-revalidate=86400'}]}]},open(D+'vercel.json','w'),indent=2)
print('v',v,len(t))
