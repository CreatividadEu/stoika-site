"""anclas.py : de un punto en pantalla (1106 x 835, en su parada) al sitio de la tienda en metros. Cada toma lleva el plano donde esta el objeto: x, y o z = valor."""
import sys; sys.path.insert(0,'/home/claude/taller'); from ver import *
import json, numpy as np
P=json.load(open(sys.argv[1]))
async def main():
    sirve()
    async with async_playwright() as pw:
        b,g=await abre(pw,*([int(v) for v in sys.argv[2:4]] or [1106,835])); await g.wait_for_function("document.getElementById('st').classList.contains('montada')",timeout=90000); await g.evaluate("stoika.resto"); await g.wait_for_timeout(1200)
        for k in P:
            await g.evaluate("k=>{const UL=document.querySelectorAll('[data-ir]').length,a=document.querySelector('#areas').getBoundingClientRect().top+scrollY,h=document.querySelector('.inicio .pin').clientHeight;scrollTo({top:k*(a-h)/UL,behavior:'instant'})}",int(k)); await g.wait_for_timeout(1700)
            for n,X,Y,eje,val in P[k]:
                uv=[(-4,-2),(4,-2),(4,3),(-4,3),(0,1),(2,2),(-3,0)]; f={'x':lambda u,v:[val,u+2,v+2.2],'y':lambda u,v:[u,val,v+2.2],'z':lambda u,v:[u,v+1,val]}[eje]
                pts=await g.evaluate("L=>L.map(a=>stoika.punto(a))",[f(u,v) for u,v in uv]); A=[]
                for (u,v),(x,y) in zip(uv,pts): A+= [[u,v,1,0,0,0,-x*u,-x*v,-x],[0,0,0,u,v,1,-y*u,-y*v,-y]]
                H=np.linalg.svd(np.array(A))[2][-1].reshape(3,3); q=np.linalg.inv(H)@np.array([X,Y,1]); q/=q[2]; r=f(*q[:2]); c=await g.evaluate("a=>stoika.punto(a)",[float(z) for z in r])
                print(k,n,(X,Y),[round(float(z),2) for z in r],'comprueba',[round(z) for z in c])
        await b.close()
asyncio.run(main())
