import sys,base64,io; sys.path.insert(0,'/home/claude/taller'); from ver import *
from PIL import Image
P='/home/claude/sitio/'
async def main():
    sirve()
    async with async_playwright() as pw:
        b,g=await abre(pw,1440,900)
        await g.wait_for_function("document.getElementById('st').classList.contains('montada')",timeout=60000); await g.evaluate("stoika.pausa(true)"); await g.evaluate("stoika.resto")
        async def f(k,i,w,h,c):
            u=await g.evaluate("([k,i,w,h,c])=>stoika.foto(k,i,w,h,c).toDataURL('image/png')",[k,i,w,h,c]); return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
        for n,k,i,c in (('sodexo','operaciones',4,{'sx':0,'sy':-.01,'yaw':-33,'pitch':38,'d':40.5,'tz':1.1}),('tucarro','marketing',6,{'sx':0,'sy':.02,'yaw':-27,'pitch':17,'d':32.5,'tz':2.05})):
            im=await f(k,i,3200,2000,c); im.resize((1600,1000),Image.LANCZOS).save(P+f'img/{n}-1600.webp',quality=84,method=6); im.resize((800,500),Image.LANCZOS).save(P+f'img/{n}-800.webp',quality=82,method=6)
        (await f('marketing',1,2400,2000,{'sx':0,'sy':0,'d':41})).resize((1200,1000),Image.LANCZOS).save(P+'m/area-marketing.webp',quality=82,method=6)
        (await f('operaciones',1,2400,2000,{'sx':0,'sy':0,'d':49})).resize((1200,1000),Image.LANCZOS).save(P+'m/area-operaciones.webp',quality=82,method=6)
        (await f('red2',0,2880,1800,{})).resize((1440,900),Image.LANCZOS).save(P+'m/red-foto.webp',quality=70,method=6)
        r=await f('inicio',1,2400,1260,{'d':47,'sy':-.42,'sx':.36,'pitch':25}); r.save('/home/claude/shots/og-base.png')
        await b.close()
asyncio.run(main())
