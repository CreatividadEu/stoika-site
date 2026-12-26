"""Retratos de respaldo m/r-<cliente>.webp (1200 x 900, 24 m de ancho), sacados del motor."""
import sys; sys.path.insert(0,'/home/claude/taller'); from ver import *
import base64,io; from PIL import Image
async def main():
    sirve()
    async with async_playwright() as pw:
        b,g=await abre(pw,1440,900); await g.wait_for_function("document.getElementById('st').classList.contains('montada')",timeout=90000); await g.evaluate("stoika.resto"); await g.wait_for_timeout(900)
        for k in sys.argv[1:]:
            u=await g.evaluate("k=>stoika.foto('inicio',Maqueta.CLIENTES.indexOf(k),2400,1800,{fov:20,d:9/Math.tan(Math.PI/18),sy:0,sx:0,vec:0,foc:0,ori:0}).toDataURL('image/png')",k); i=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((1200,900),Image.LANCZOS); i.save(f'/home/claude/{"shots/prueba-" if k=="totto" else "sitio/m/"}r-{k}.webp',quality=80,method=6)
        await b.close()
asyncio.run(main())
