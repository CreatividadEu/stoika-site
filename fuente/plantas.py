# plantas.py : vista desde arriba de cada maqueta, para ubicar luces y muebles
import sys; sys.path.insert(0,'/home/claude/taller'); from ver import *
import base64
async def main():
    sirve()
    async with async_playwright() as pw:
        b,g=await abre(pw,1000,700); await g.wait_for_function("document.getElementById('st').classList.contains('montada')",timeout=90000); await g.evaluate("stoika.resto"); await g.wait_for_timeout(900)
        for k in sys.argv[1:]:
            u=await g.evaluate("k=>stoika.foto('inicio',Maqueta.CLIENTES.indexOf(k),900,640,{fov:20,d:46,yaw:0,pitch:78,ty:3.2,tz:0,sx:0,sy:0,vec:0,foc:0,ori:0}).toDataURL('image/jpeg',.9)",k); open(f'/home/claude/shots/pl_{k}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        await b.close()
asyncio.run(main())
