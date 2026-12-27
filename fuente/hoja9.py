"""hoja9.py W H movil salida.jpg [paradas] [ancho de cada una] [dpr] : todas las paradas en una hoja, ya en reposo"""
import sys; sys.path.insert(0,'/home/claude/taller'); from ver import *
from PIL import Image
import io
async def main():
    sirve(); W,H,mov,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]=='1',sys.argv[4]; ks=[int(x) for x in (sys.argv[5] if len(sys.argv)>5 else '1,2,3,4,5,6,7,8,9').split(',')]; an=int(sys.argv[6]) if len(sys.argv)>6 else 740; dpr=float(sys.argv[7]) if len(sys.argv)>7 else 1
    q=sys.argv[8] if len(sys.argv)>8 else ''
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--force-color-profile=srgb'])
        c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=dpr,is_mobile=mov,has_touch=mov); g=await c.new_page(); g.on('pageerror',lambda e: print('ERROR',str(e.stack or e)[:500])); g.on('console',lambda m: print('consola',m.type,m.text[:200]) if m.type=='error' else None)
        await g.goto('http://127.0.0.1:8123/'+q)
        if '3d=0' not in q: await g.wait_for_function("document.getElementById('st').classList.contains('montada')",timeout=90000); await g.evaluate("stoika.resto")
        await g.wait_for_timeout(1500); L=[]
        for k in ks:
            await g.evaluate("k=>{const UL=document.querySelectorAll('[data-ir]').length,a=document.querySelector('#areas').getBoundingClientRect().top+scrollY,h=document.querySelector('.inicio .pin').clientHeight;scrollTo({top:k>UL?a:k*(a-h)/UL,behavior:'instant'})}",k); await g.wait_for_timeout(2300 if k!=8 else 5200); im=Image.open(io.BytesIO(await g.screenshot())).convert('RGB'); L.append(im.resize((an,round(an*im.height/im.width)),Image.LANCZOS) if an!=im.width else im)
        print(await g.evaluate("[document.documentElement.scrollWidth,innerWidth]")); await b.close()
    n=len(L); cols=min(n,3) if not mov else min(n,5); w,h=L[0].size; f=-(-n//cols); T=Image.new('RGB',(w*cols+10*(cols-1),h*f+10*(f-1)),(120,120,120))
    for i,im in enumerate(L): T.paste(im,((i%cols)*(w+10),(i//cols)*(h+10)))
    T.save(out,quality=90); print(T.size)
asyncio.run(main())
