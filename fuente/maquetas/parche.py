"""La punta de la sombrilla queda dentro del mastil y sale negra: toma la luz de sus esquinas."""
import numpy as np
p='/home/claude/bl/t/dolcefina_luz.npz'; z=dict(np.load(p)); P=z['vP']; T=z['vT']; pu=np.where((np.hypot(P[:,0]-3.95,P[:,1]+2.18)<.004)&(P[:,2]>2.80)&(P[:,2]<2.845))[0]; n=0
for i in pu:
    v=[j for t in T[(T==i).any(1)] for j in t if j not in pu and z['vM'][j]==z['vM'][i] and np.hypot(P[j,0]-3.95,P[j,1]+2.18)>.5]
    if v: z['Av'][i]=z['Av'][v].mean(0); z['Bv'][i]=z['Bv'][v].mean(0); n+=1
np.savez(p,**z); print('parche',n)
"""Celosia de Frida: las paredes de los agujeros se hornearon mirando hacia dentro del bloque; reciben la luz media de la celosia."""
p='/home/claude/bl/t/frida_luz.npz'; z=dict(np.load(p)); P=z['vP']; q=(np.abs(np.abs(P[:,1]-5.02)-.07)<.004)&(P[:,0]>-4.74)&(P[:,0]<-2.96)&(P[:,2]>.33)&(P[:,2]<2.04)&(z['vN'][:,1].__abs__()<.2); r=np.random.default_rng(1)
f=.75+.25*np.clip(-(z['vN'][q][:,2]),-1,1); z['Av'][q]=(np.array([.30,.27,.24])[None]*f[:,None]); z['Bv'][q]=(np.array([.46,.40,.34])[None]*f[:,None]); np.savez(p,**z); print('celosia',q.sum())
