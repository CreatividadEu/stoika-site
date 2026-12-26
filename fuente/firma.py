# firma.py <ancho> <d> <cliente:seg,seg,...> ... : tira de cuadros del encendido de cada tienda, en el encuadre del recorrido
import sys; sys.path.insert(0,'/home/claude/taller'); from ver import *
import base64,subprocess
async def main():
    sirve(); an=int(sys.argv[1]); d=sys.argv[2]
    async with async_playwright() as pw:
        b,g=await abre(pw,1000,700); await g.wait_for_function("document.getElementById('st').classList.contains('montada')",timeout=90000); await g.evaluate("stoika.resto"); await g.wait_for_timeout(900); filas=[]
        for a in sys.argv[3:]:
            k,ss=a.split(':'); fs=[]
            for n,s in enumerate(ss.split(',')):
                u=await g.evaluate("([k,s,w,d])=>stoika.foto('clientes',Maqueta.CLIENTES.indexOf(k),w,Math.round(w*.68),{foc:1,vec:1,ori:0,sx:0,sy:-.1,d:+d,firma:+s}).toDataURL('image/jpeg',.9)",[k,s,an,d]); f=f'/home/claude/shots/fi_{k}_{n}.jpg'; open(f,'wb').write(base64.b64decode(u.split(',')[1])); fs.append(f)
            subprocess.run(['convert',*fs,'+append',f'/home/claude/shots/fi_{k}.jpg']); filas.append(f'/home/claude/shots/fi_{k}.jpg')
        subprocess.run(['convert',*filas,'-append','/home/claude/shots/firmas.jpg']); await b.close()
asyncio.run(main())
