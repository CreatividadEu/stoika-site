/* Guion de Stoika: la portada y siete paradas, una por cliente; al elegir un area la camara mira el mismo negocio
   desde la calle (marketing) o desde arriba (operaciones); mas abajo sube hasta la red. */
(() => {
'use strict';
const Q = window.Maqueta, { clamp, mix, smooth } = Q, RAD = Math.PI/180, CL = Q.CLIENTES, N = CL.length;
const D0 = [.960,.957,.948], D1 = [.902,.898,.888], N0 = [.047,.046,.049], N1 = [.030,.031,.036];
const BASE = { tx:0, ty:0, tz:2.6, d:30, yaw:0, pitch:2.2, fov:22, sx:0, sy:0, noche:0, redv:0, onda:-60, inte:.42, n0:230, n1:620, velo:0, vit:1, gx:1, rep:0, vec:1, foc:0, ori:0, con:0, lat:1 };
const PARAMS = Object.keys(BASE), CERO = [0, 0, 0, 0, 0];
const PSI = -33, CS = Math.cos(PSI*RAD), SN = Math.sin(PSI*RAD), PH = 20.6, PX = 20;
const lugar = (j, r) => [mix(j*PH*CS, j*PX, r), mix(j*PH*SN, 0, r)], mod = i => ((i%N)+N)%N;
const suave = u => u*u*u*(u*(u*6-15)+10), sale = u => 1-Math.pow(1-u, 4);

/* encuadres de reposo */
function encuadres(w, h, H, C, col, alto) {
  const a = w/h, an = H.an, E = {}, tan = v => Math.tan(v*RAD/2);
  /* una caja en pantalla (x0..x1, y0..y1) para algo de wm x hm metros */
  const cabe = (fov, x0, x1, y0, y1, wm, hm) => { const px = Math.min((x1-x0)/wm, (y1-y0)/hm); return { fov, d: h/(2*tan(fov)*px), sx: (x0+x1)/w-1, sy: 1-(y0+y1)/h }; };
  { const fov = 20; E.inicio = { ty: 1.75, tz: 1.8, fov, yaw: PSI, pitch: 25, d: h/(2*tan(fov)*H.px), sy: 1-2*H.cy/h, foc: 1, ori: an ? 1 : 0, onda: -40 }; }
  { const fov = 20; E.clientes = { ty: 1.9, tz: 1.8, fov, yaw: PSI, pitch: 19, d: h/(2*tan(fov)*C.px), sy: 1-2*C.cy/h, foc: 1, ori: an ? 1 : 0, onda: -40 }; }
  const zx0 = an ? Math.max(col+w*.03, w*.45) : 8, zx1 = an ? w*1.012 : w-8, ar = an ? { a: h*.13, b: h*.90 } : { a: 64, b: Math.max(210, alto-10) };
  E.marketing = { ...cabe(19, zx0, zx1, ar.a, ar.b, an ? 13.9 : 13, an ? 9 : 7), ty: 1.2, tz: 2.35, yaw: -15, pitch: 6.5, vec: 0, foc: 0, inte: .75 };
  E.operaciones = { ...cabe(19, zx0, zx1, ar.a, ar.b, 17.4, 14.6), ty: 1.9, tz: 1.2, yaw: -31, pitch: 61, vec: 0, foc: 0, inte: .5 };
  E.medio = { ty: 4, tz: 1.5, d: E.inicio.d*2.3, fov: 22, yaw: -29, pitch: 27, sy: an ? -.10 : 0, noche: .9, rep: .62, foc: .35, redv: 1, onda: -8, n0: 110, n1: 400, velo: .45, con: .3 };
  E.red = { ty: 9, tz: 0, d: an ? 176 : 236, fov: an ? 27 : 36, yaw: -23, pitch: 31, sy: an ? -.05 : h < 720 ? -.16 : -.03, noche: 1, rep: 1, redv: 1, onda: 26, velo: 1, con: 1 };
  E.red2 = { ...E.red, yaw: -14, onda: 470 };
  for (const k in E) E[k] = { ...BASE, ...E[k] };
  return { E, an, H };
}
function claves(E, t, vh, area) {
  const c = [], K = (at, e, l) => c.push({ at, e, l }); K(0, E.inicio); K(t.paso, E.clientes, 1); K(t.fin, E.clientes); K(t.areas, E[area], 1); K(t.areas+t.hareas-vh, E[area]); K(t.areas+t.hareas-.35*vh, E[area]);
  K(t.red-.85*vh, E.medio); K(t.red-.02*vh, E.red); K(t.red+t.hred-1.05*vh, E.red2); K(t.red+t.hred, E.red2);
  for (let i=1;i<c.length;i++) if (c[i].at <= c[i-1].at) c[i].at = c[i-1].at+1; return c;
}
function en(c, y) { if (y <= c[0].at) return { ...c[0].e }; for (let i=1;i<c.length;i++) if (y < c[i].at) { const a = c[i-1], b = c[i], q = (y-a.at)/(b.at-a.at), k = b.l ? q : suave(q), o = {}; for (const p of PARAMS) o[p] = mix(a.e[p], b.e[p], k); return o; } return { ...c[c.length-1].e }; }

async function montar(o) {
  const { lienzo, raiz, url, guia } = o, quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches; let vivo = true;
  const J = async u => (await Q.carga(u)).json(), m = Q.crear(lienzo, {}); if (!m || typeof DecompressionStream === 'undefined') return null;
  const X = Q.vitrina(m), llega = {}; let sucio = true, Z = null; const inicio = 1;
  const trae = async k => { const [d, i] = await Promise.all([J(url+k+'.json'), Q.imagen(url+k+'.jpg')]); if (vivo) { await X.pon1(k, d, i); llega[k] = performance.now(); sucio = true; } };
  await Promise.all([Promise.all([Q.imagen(url+'logos.webp'), Q.imagen(url+'suelo.jpg')]).then(([a, b]) => X.comunes(a, b)), trae(CL[inicio])]);
  const resto = (async () => {
    await Promise.all([trae(CL[2]), trae(CL[3])]); await Promise.all([trae(CL[4]), trae(CL[5])]); await Promise.all([trae(CL[6]), trae(CL[0])]);
    const [red, redI] = await Promise.all([J(url+'red.json'), Q.imagen(url+'red.jpg')]); m.tRed = m.tex(redI, { mip: 1 }); Z = Q.piezas(m, red); sucio = true;
  })().catch(e => console.error(e));

  /* ---------- estado vivo */
  let W = 1, H = 1, dpr = 1, esc = 1, enc, cA, cB, yy = {}, act = null, ult = 0, raf = 0;
  const S = { area: 0 }, V = { px: 0, py: 0, arr: 0, g: inicio, sel: 0, off: 0 };
  const $ = s => raiz.querySelector(s), T = { are: $('.areas .hoja'), red: $('.red-t') };
  const op = (el, v) => { if (el && el._op !== (v = v.toFixed(2))) { el._op = v; el.style.opacity = v; el.style.visibility = v === '0.00' ? 'hidden' : ''; } };
  let yOp = null; const fin = k => yy[k]+yy['h'+k]-H;
  function textos(y) { if (y === yOp) return; yOp = y; op(T.are, smooth(yy.areas-.46*H, yy.areas-.12*H, y)); op(T.red, smooth(yy.red-.42*H, yy.red-.08*H, y)); }
  let mx = 0, my = 0, corre = 0, ultMov = 0;
  /* quieta se dibuja una sola vez y siempre al maximo de la pantalla; en movimiento cede puntos solo si el equipo no llega a 24 cuadros por segundo.
     Un navegador a 30 (ahorro de energia de Chrome) no es un equipo lento: ahi no se toca nada */
  const densidad = () => { const d = Math.min(devicePixelRatio||1, 2), lim = 14.8e6; return (W*H*d*d > lim ? Math.sqrt(lim/(W*H)) : d)*(corre ? esc : 1); };
  function medir() {
    W = document.documentElement.clientWidth; H = lienzo.parentElement.clientHeight || innerHeight; const top0 = raiz.getBoundingClientRect().top, col = $('.areas .hoja');
    const r = encuadres(W, H, guia.hueco(W, H, 0), guia.hueco(W, H, 1), col.offsetLeft+col.offsetWidth, col.offsetTop); enc = r.E; yy = {};
    for (const e of raiz.querySelectorAll('[data-esc]')) { const q = e.getBoundingClientRect(), k = e.dataset.esc; yy[k] = q.top-top0; yy['h'+k] = q.height; }
    guia.medir(); yy.paso = guia.P; yy.fin = guia.fin; cA = claves(enc, yy, H, 'marketing'); cB = claves(enc, yy, H, 'operaciones'); dpr = densidad(); m.talla(W, H, dpr); sucio = true; yOp = null;
  }

  /* ---------- la vitrina */
  let vuelta = 0, lo = -3; const desde = c => { const j = Math.round(c); return clamp(-3, j-5, j-1); }, fija = () => { vuelta = N*Math.round(V.g/N); lo = desde(V.g-vuelta); }, rel = () => V.g-vuelta;
  const centro = (c, p) => c*(1-smooth(0, 1, p.rep)), entra = k => X.M[k] ? smooth(0, 700, performance.now()-(llega[k]||0)) : 0;
  function clientes(p, ext) {
    const L = [], c = ext.g ?? rel(), jc = Math.round(c), j0 = p.rep < .04 ? jc-3 : ext.g === undefined ? lo : desde(c), lejos = p.rep*smooth(.4, 1, p.noche);
    for (let j=j0;j<=j0+6;j++) { const q = Math.abs(j-c), cae = j ? mix(1, smooth(-3, -2.2, j), lejos) : 1; if (q > 2.7 && p.rep < .04) continue; const k = CL[mod(j)], [x, y] = lugar(j, p.rep), f = clamp(1-q); let nb = (1-p.vec)*smooth(.30, .96, q); nb = 1-(1-nb)*(ext.foto ? 1 : entra(k));
      L.push({ k, x, y, marca: mix(1, smooth(.10, .95, f), p.foc)*cae, luz: mix(1, mix(.30, 1, smooth(.35, 1, f)), p.foc)*cae, niebla: nb, trazo: mix(1, smooth(.30, 1, f), p.foc), lado: q > .8 ? 1 : 0 }); }
    return L;
  }
  function estado(p, ext={}) {
    const n = clamp(p.noche), k = smooth(0, 1, n), L = clientes(p, ext), c = ext.g ?? rel(), cc = centro(c, p), j0 = ext.g === undefined ? lo : desde(c), [ox, oy] = lugar(cc, p.rep), tuyo = L.find(e => e.k === 'tuyo' && e.niebla < .98);
    const igual = 1+.063*suave(clamp(1-Math.abs(c)))*(1-clamp(p.rep*2));
    const s = { cam: { t: [p.tx+ox, p.ty+oy, p.tz], d: p.d*igual*(ext.d||1), yaw: p.yaw+(ext.yaw||0), pitch: clamp(p.pitch+(ext.pitch||0), .4, 80), fov: p.fov, sx: p.sx, sy: p.sy }, noche: n, lift: CERO, dim: CERO, intDia: p.inte, bg0: D0.map((v, i) => mix(v, N0[i], k)), bg1: D1.map((v, i) => mix(v, N1[i], k)), orilla: p.ori, figura: 1, plano2: 1, contorno: p.con, tuyo, funde: p.redv > .001,
      red: { vis: p.redv, onda: p.onda, alza: 2.4, niebla: [p.n0, p.n1], fila: [j0*PX, (j0+6)*PX, cc*PX], malla: [...lugar(1, p.rep), -Math.sin(PSI*RAD*(1-p.rep))*18, Math.cos(PSI*RAD*(1-p.rep))*18] } };
    s.extra = (g, cur, usar, pon, luz) => { X.opaco(L, s, cur, usar, pon, luz); if (Z) Z.red(s, cur, usar, pon, luz); };
    s.encima = (g, cur, usar, pon, luz) => X.encima(L, s, cur, usar, pon, luz, m.tam[0], m.tam[1]); return s;
  }
  const tuya = $('[data-et]'); let tuyaOn = null;
  function etiqueta(p) { if (!tuya) return; const v = p.con*smooth(.85, 1, p.con), on = v > .5 ? 1 : 0; if (on) { const q = m.proy([0, 6.8, .3]); tuya.style.transform = `translate3d(${(q[0]*W).toFixed(1)}px,${(q[1]*H).toFixed(1)}px,0)`; } if (on !== tuyaOn) { tuyaOn = on; tuya.dataset.on = on; } }

  /* ---------- bucle */
  const cerca = (a, b, k) => a+(b-a)*k; let lento = 0, tono = null, vPrev = '';
  function cuadro(t) {
    if (!vivo) return; raf = requestAnimationFrame(cuadro); const real = (t-ult)/1000||.016, dt = Math.min(.05, real); ult = t;
    const q = quieto(), gu = guia.lee(), y = gu.y; let mov = gu.mueve; { const a = S.area-V.sel; if (Math.abs(a) > .0005) { V.sel = q ? S.area : clamp(V.sel+Math.sign(a)*Math.min(Math.abs(a), dt/1.25)); mov = 1; } }
    /* en un viaje largo la camara va directa de un encuadre al otro, sin recorrer lo que hay en medio */
    const ver = c => { if (q) return en(c, reposo(y)); if (!gu.viaje) return en(c, y); const a = en(c, gu.viaje.de), b = en(c, gu.viaje.a), r = {}; for (const p of PARAMS) r[p] = mix(a[p], b[p], gu.viaje.k); return r; };
    const A = ver(cA), B = ver(cB), u = suave(V.sel), des = {}; for (const p of PARAMS) des[p] = mix(A[p], B[p], u);
    if (!act) act = { ...des }; const k = q ? 1 : 1-Math.exp(-dt*(gu.mueve ? 20 : 9)); for (const p of PARAMS) { const a = des[p]-act[p]; if (Math.abs(a) > 1e-4*(1+Math.abs(des[p]))) { act[p] += a*k; mov = 1; } else act[p] = des[p]; }
    textos(y); if (arr.on !== 'desliza' && V.off) { V.off = Math.abs(V.off) < .001 ? 0 : V.off*Math.exp(-dt*5); mov = 1; }
    { const g = (q ? Math.round(gu.g) : gu.g)+V.off, s = Math.round((g-V.g)/N)*N; if (s) vuelta += s; if (g !== V.g) { V.g = g; mov = 1; } } if (act.rep < .002 && act.redv < .002) fija();
    for (const e of CL) if (llega[e] && t-llega[e] < 800) mov = 1;
    const par = q ? 0 : 1, gx = mx*par, gy = my*par; if (Math.abs(gx-V.px)+Math.abs(gy-V.py) > .0015) { V.px = cerca(V.px, gx, 1-Math.exp(-dt*4)); V.py = cerca(V.py, gy, 1-Math.exp(-dt*4)); mov = 1; } if (!arr.on && Math.abs(V.arr) > .02) { V.arr *= Math.exp(-dt*2.4); mov = 1; } if (arr.on) mov = 1;
    const vis = visible(y); if (raiz.dataset.escena !== (vis ? '1' : '0')) raiz.dataset.escena = vis ? '1' : '0';
    if (!vis) return; if (mov) ultMov = t; { const c = mov || t-ultMov < 160 ? 1 : 0; if (c !== corre) { corre = c; if (esc < 1) { dpr = densidad(); m.talla(W, H, dpr); sucio = true; } } }
    if (!mov && !sucio) return; sucio = false;
    const g = Math.abs(V.g-Math.round(V.g)), p = { ...act }, amp = act.redv > .4 ? .35 : act.vec < .5 ? .7 : .42;
    m.dibujar(estado(p, { d: 1+.055*Math.sin(Math.PI*Math.min(.5, g))*act.foc, yaw: (V.px*4.6+V.arr)*amp, pitch: -V.py*1.5*amp })); etiqueta(p);
    const os = p.noche > .5; if (os !== tono) { tono = os; raiz.dataset.tono = os ? 'noche' : 'dia'; } const vo = p.velo.toFixed(2); if (vo !== vPrev) { vPrev = vo; raiz.style.setProperty('--velo', vo); }
    if (mov && real > .042 && real < .5) { if (++lento > 20 && esc > .6) { esc *= .82; lento = 0; dpr = densidad(); m.talla(W, H, dpr); sucio = true; m.dibujar(estado(p, { d: 1+.055*Math.sin(Math.PI*Math.min(.5, g))*act.foc, yaw: (V.px*4.6+V.arr)*amp, pitch: -V.py*1.5*amp })); } } else lento = Math.max(0, lento-.5);
  }
  function reposo(y) { let b = 0, d = 1e9; for (const at of [0, yy.paso, yy.fin, yy.areas, yy.areas+yy.hareas-H, yy.red+Math.max(0, yy.hred-H)*.5]) { if (Math.abs(at-y) < d) { d = Math.abs(at-y); b = at; } } return b; }
  function visible(y) { for (const k of ['inicio', 'areas', 'red']) if (y+H > yy[k]-2 && y < yy[k]+yy['h'+k]+2) return true; return false; }
  /* arrastrar: en el recorrido pasa de cliente; en el resto, gira la maqueta */
  const arr = { on: false, x: 0, a: 0 }, porPx = () => 1/(PH*H/(2*enc.clientes.d*Math.tan(enc.clientes.fov*RAD/2)));
  const pm = e => { if (e.pointerType === 'mouse') { mx = e.clientX/innerWidth*2-1; my = e.clientY/innerHeight*2-1; } if (!arr.on) return; const dx = e.clientX-arr.x;
    if (arr.on === 'desliza') { const g = guia.g(scrollY), tope = scrollY < 2 || (dx > 0 && g < 1.5) || (dx < 0 && g > N-.5); V.off = clamp(-dx*porPx()*(tope ? .12 : .8), -.6, .6); sucio = true; } else V.arr = clamp(arr.a-dx*.14, -70, 70); };
  const pd = e => { if (e.button || e.pointerType !== 'mouse' && scrollY < yy.fin+2 || !(e.target.matches && e.target.matches('.esc,.pin,canvas'))) return; if (!visible(scrollY) || guia.anim) return; arr.x = e.clientX; if (scrollY < yy.fin+2) arr.on = 'desliza'; else { arr.on = 'gira'; arr.a = V.arr; } raiz.classList.add('gira'); };
  const pu = e => { if (arr.on === 'desliza' && e.type === 'pointerup') { const dx = e.clientX-arr.x, x = e.clientX/W; if (Math.abs(dx) > 40) guia.paso(-Math.sign(dx)); else if (Math.abs(dx) < 5 && (x < .3 || x > .7)) guia.paso(x < .3 ? -1 : 1); } arr.on = false; raiz.classList.remove('gira'); };
  addEventListener('pointermove', pm, { passive: true }); addEventListener('pointerdown', pd, { passive: true }); addEventListener('pointerup', pu, { passive: true }); addEventListener('pointercancel', pu, { passive: true });
  let hv = innerHeight, wv = innerWidth; addEventListener('resize', () => { if (innerWidth === wv && Math.abs(innerHeight-hv) < 120 && matchMedia('(pointer: coarse)').matches) return; hv = innerHeight; wv = innerWidth; medir(); });
  let tO = 0; new ResizeObserver(() => { clearTimeout(tO); tO = setTimeout(medir, 80); }).observe(raiz);
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); vivo = false; raiz.dataset.escena = '0'; if (o.cae) o.cae(); });

  medir(); llega[CL[inicio]] = -1e4; raf = requestAnimationFrame(t => { ult = t; cuadro(t); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => vivo && medir());
  return {
    foto(k, g, w, h, cambio={}) { const W1 = W, H1 = H; W = w; H = h; const im = m.foto(estado({ ...BASE, ...enc.inicio, vec: 0, foc: 0, ori: 0, sx: 0, sy: 0, ...(enc[k]||{}), ...cambio }, { foto: 1, g }), w, h), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0); W = W1; H = H1; sucio = true; return c; },
    area(i) { S.area = i; sucio = true; }, medir, resto, estado: { V, S }
  };
}
Object.assign(Q, { montar });
})();
