"""Atlas de logos (m/logos-2.webp) y sombras del suelo (m/suelo-2.jpg, 5 x 2 celdas) con los dos clientes nuevos."""
import json,os,sys,asyncio,numpy as np; from PIL import Image
from playwright.async_api import async_playwright
V=json.load(open('/home/claude/taller/logos_nuevos.json')); M='/home/claude/sitio/m/'; O='/home/claude/obra/base_atlas/'; os.makedirs(O,exist_ok=True)
for f in ('logos.webp','suelo.jpg'):
    if os.path.exists(M+f) and not os.path.exists(O+f): os.rename(M+f,O+f)
R={'frida':(604,628,936,'#ff5fae'),'dolce-fina':(940,792,1096,'#bda3e2')}
async def main():
    a=Image.open(O+'logos.webp').convert('RGBA'); uv={}
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await b.new_page()
        for k,(x,y,w,c) in R.items():
            v,d=V[k]; W,H=map(float,v.split()[2:]); h=round(w*H/W); await g.set_viewport_size({'width':w,'height':h}); await g.set_content(f'<style>body{{margin:0}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="{v}" width="{w}" height="{h}" fill="{c}" fill-rule="evenodd" style="display:block"><path d="{d}"/></svg>'); p=f'/tmp/lg/{k}.png'; await g.screenshot(path=p,omit_background=True)
            i=Image.open(p).convert('RGBA'); q=np.asarray(i).copy(); q[...,:3]=[int(c[j:j+2],16) for j in (1,3,5)]; assert np.asarray(a.crop((x-6,y-6,x+w+6,y+h+6)))[...,3].max()==0,k; a.paste(Image.fromarray(q),(x,y)); uv[k]=[(x-1)/2048,(y-1)/1024,(x+w+1)/2048,(y+h+1)/1024]
        await b.close()
    a.save(M+'logos-2.webp',quality=92,method=6,exact=True); json.dump(uv,open('/home/claude/taller/uv_nuevos.json','w')); print(uv)
    s=Image.open(O+'suelo.jpg').convert('RGB'); n=Image.new('RGB',(2560,1024),(226,0,0))
    for c in range(7): n.paste(s.crop((c%4*512,c//4*512,c%4*512+512,c//4*512+512)),(c%5*512,c//5*512))
    for c,k in ((7,'frida'),(8,'dolcefina')):
        p=f'/home/claude/bl/t/{k}_suelo.png'
        if os.path.exists(p): n.paste(Image.open(p),(c%5*512,c//5*512))
    n.save(M+'suelo-2.jpg',quality=92,subsampling=0); 
asyncio.run(main())
