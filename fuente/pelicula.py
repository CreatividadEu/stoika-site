# pelicula.py <ancho> <alto> <movil> <parada> <teclas "ms:dir,..."> <cuadros "ms,ms,..."> [recorte x,y,w,h] [columnas]
# Pelicula exacta de un paso del recorrido: el reloj de la pagina se lleva a mano (1/60 s por cuadro), tambien el de las transiciones de CSS,
# asi cada cuadro muestra lo que se veria en ese instante en un equipo que va a 60 cuadros por segundo, por lenta que sea esta maquina.
import sys,subprocess; sys.path.insert(0,'/home/claude/taller'); from ver import *
RELOJ="""(() => { const real = performance.now.bind(performance), rAF = requestAnimationFrame.bind(window), q = [], vistas = new WeakSet(); let id = 0; const V = window.__vt = { on: false, t: 0 };
  performance.now = () => V.on ? V.t : real(); window.requestAnimationFrame = f => { if (!V.on) return rAF(f); q.push([++id, f]); return id; }; const cAF = cancelAnimationFrame.bind(window); window.cancelAnimationFrame = i => { const k = q.findIndex(e => e[0] === i); if (k >= 0) q.splice(k, 1); else cAF(i); };
  V.arranca = () => { V.t = real(); V.on = true; for (const a of document.getAnimations()) { vistas.add(a); a.pause(); } };
  V.paso = ms => { V.t += ms; for (const a of document.getAnimations()) { if (!vistas.has(a)) { vistas.add(a); a.pause(); a.currentTime = 0; } else a.currentTime = (a.currentTime || 0) + ms; } for (const [, f] of q.splice(0)) f(V.t); for (const a of document.getAnimations()) if (!vistas.has(a)) { vistas.add(a); a.pause(); a.currentTime = 0; } return V.t; }; })()"""
async def main():
    sirve(); w,h,mov,par=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]=='1',int(sys.argv[4]); teclas=[(int(a.split(':')[0]),int(a.split(':')[1])) for a in sys.argv[5].split(',')]; ms=[int(x) for x in sys.argv[6].split(',')]
    rec=[int(x) for x in sys.argv[7].split(',')] if len(sys.argv)>7 and sys.argv[7]!='-' else None; col=int(sys.argv[8]) if len(sys.argv)>8 else 3
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--force-color-profile=srgb'])
        c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=mov,has_touch=mov); g=await c.new_page(); await g.add_init_script(RELOJ); g.on('pageerror',lambda e: print('ERROR',str(e)[:300])); await g.goto('http://127.0.0.1:8123/')
        await g.wait_for_function("document.getElementById('st').classList.contains('montada')",timeout=90000); await g.evaluate("stoika.resto"); await g.wait_for_timeout(1500)
        if par: await g.evaluate(f"document.querySelector('[data-ir=\"{par%9}\"]').click()"); await g.wait_for_timeout(7000)
        await g.evaluate("document.activeElement.blur()"); await g.evaluate("__vt.arranca()"); t=0; fs=[]; pend=sorted(teclas); cu=sorted(ms)
        for n in range(int(max(ms)/16.667)+3):
            while pend and pend[0][0]<=t: await g.keyboard.press('ArrowDown' if pend.pop(0)[1]>0 else 'ArrowUp')
            await g.evaluate("__vt.paso(16.667)"); t+=16.667
            while cu and cu[0]<=t:
                m=cu.pop(0); f=f'/home/claude/shots/pe_{len(fs)}.png'; await g.screenshot(path=f,clip={'x':rec[0],'y':rec[1],'width':rec[2],'height':rec[3]} if rec else None); fs.append(f)
        subprocess.run(['montage',*fs,'-tile',f'{col}x','-geometry','+4+4','-background','#444','/home/claude/shots/pelicula.jpg']); print('cuadros',len(fs)); await b.close()
asyncio.run(main())
