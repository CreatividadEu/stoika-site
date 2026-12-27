"""gesto3d.py <carpeta> <puerto> <vueltas> : gestos de trackpad con la escena en marcha en esta maquina lenta. Cuenta pasos dobles y mide los cuadros."""
import sys,time,random,functools,http.server,threading; sys.path.insert(0,'/home/claude/taller'); from ver import *
from recorrido5 import gesto
async def main():
    d,p,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); s=http.server.ThreadingHTTPServer(('127.0.0.1',p),functools.partial(Q,directory=d)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as pw:
        for r in range(n):
            random.seed(r+1); b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=await b.new_context(viewport={'width':640,'height':480}); g=await c.new_page(); await g.add_init_script("Object.defineProperty(WheelEvent.prototype,'wheelDeltaY',{get(){return -3*this.deltaY}})")
            await g.goto(f'http://127.0.0.1:{p}/'); await g.wait_for_function("document.getElementById('st').classList.contains('montada')",timeout=90000); await g.evaluate("stoika.resto"); await g.wait_for_timeout(3000); await g.mouse.move(320,240)
            await g.evaluate("window.__q=[];(function f(t){__q.push(t);requestAnimationFrame(f)})(performance.now())"); L=[]; F=[]
            for v in (60,120,200,60,60,60,60,120):
                await g.evaluate("__q.length=0"); await gesto(g,v,lento=1); await g.wait_for_timeout(700); L.append(await g.evaluate("(()=>{const UL=document.querySelectorAll('[data-ir]').length,a=document.querySelector('#areas').getBoundingClientRect().top+scrollY,h=document.querySelector('.inicio .pin').clientHeight;return +(scrollY/((a-h)/UL)).toFixed(1)})()"))
                q=await g.evaluate("__q"); F+= [b-a for a,b in zip(q,q[1:])]
            F.sort(); print(d.split('/')[-2],'vuelta',r+1,L,'dobles',sum(1 for a,b in zip([0]+L,L) if b-a>1.5 and b<=9),'cuadro medio',round(sum(F)/len(F)),'p90',round(F[int(len(F)*.9)])); await b.close()
asyncio.run(main())
