(() => {
'use strict';
const st = document.getElementById('st'), $ = (s, e = st) => e.querySelector(s), $$ = (s, e = st) => [...e.querySelectorAll(s)];
const WA = 'https://wa.me/34694126804?text=', V = (document.currentScript && document.currentScript.src.split('?')[1]) || '';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, estrecho = matchMedia('(max-width: 899px)');
let M = null, relieve = null;
/* version ligera solo con ahorro de datos, o en un celular con conexion 2G: en un computador esa estimacion falla a menudo */
const red = navigator.connection, ahorro = !!red && (red.saveData || (matchMedia('(pointer: coarse)').matches && /2g/.test(red.effectiveType || '')));

/* ---------- recorrido: la portada y una parada por cliente en un mismo encuadre. Un gesto, un cliente; la seccion siguiente llega despues del ultimo.
   La posicion de la pagina es la unica verdad: la escena, los textos y el indice salen de ella. */
const txt = $('.ini-texto'), cta = $('.ini-cta'), pin = $('.inicio .pin'), retrato = $('#retrato'), cli = $('.clientes'), ind = $('.indice'), fichas = $$('.clientes ol > li'), marcas = $$('[data-ir]'), sigue = $('#sigue'), sigueT = $('#sigue-t');
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), tramo = (a, b, v) => { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); }, UL = marcas.length;
const facil = u => u * u * (3 - 2 * u); /* viajes largos: salen y llegan despacio */
const OM = 7.4; /* rigidez del paso entre clientes, en 1/s: medio camino a los 0,23 s, el 95 % a los 0,64 s y el resto es aterrizaje */
const R = {
  y: 0, P: 1, fin: 7, sig: 8, H: 1, anim: null, cola: 0, previo: 0, fijo: 0,
  medir() { const en = this.y > 0 && this.y < this.sig + 2 && !this.anim ? this.cerca(this.y) : -1; this.H = pin.clientHeight; this.sig = $('#areas').getBoundingClientRect().top + scrollY; this.fin = this.sig - this.H; this.P = this.fin / UL; this.rotula(); if (this.anim && this.anim.res) this.anim.a = this.parada(this.anim.i); if (en > 0 && this.listo) this.pon(this.parada(en)); this.listo = 1; this.pinta(); },
  parada(i) { return i > UL ? this.sig : i * this.P; },
  cerca(y) { return y > this.fin ? (y - this.fin > this.H * .5 ? UL + 1 : UL) : Math.round(y / this.P); },
  /* cliente que toca a cada altura: 1 en la portada y en la primera parada, UL el hueco libre, UL+1 otra vez el primero para la seccion siguiente */
  g(y) { return y <= this.P ? 1 : y <= this.fin ? y / this.P : UL + lim((y - this.fin) / (this.sig - this.fin)); },
  pon(y) { this.y = y; scrollTo({ top: y, behavior: 'instant' }); },
  ve(y, dur, viaje) { const de = this.anim ? this.y : scrollY; if (Math.abs(y - de) < 1) return; let g0 = this.gv === undefined ? this.g(de) : this.gv, g1 = this.g(y); if (viaje) { if (y >= this.sig || y < this.P) while (g1 - g0 > UL / 2) g1 -= UL; while (g0 - g1 > UL / 2 && (y >= this.sig || y < this.P)) g1 += UL; }
    this.anim = { de, a: y, t: performance.now(), dur: quieto ? 1 : dur, viaje, g0, g1, i: this.cerca(y) }; this.y = de; freno(true); requestAnimationFrame(tic); },
  /* de un cliente al siguiente va un resorte: sale en el acto, aterriza suave y, si llega otro gesto en vuelo, cambia de destino sin frenar */
  vuela(n) { const y = this.parada(n), a = this.anim, t = performance.now(); if (quieto) { this.ve(y, 1); return; } if (a && a.res) { a.i = n; a.a = y; a.t = t; a.n++; return; } if (a) return;
    const de = scrollY; if (Math.abs(y - de) < 1) return; this.anim = { res: 1, de, a: y, v: 0, t, u: 0, i: n, n: 0, w: n > UL || de > this.fin + 1 ? OM * 1.12 : OM }; /* entrar y salir del recorrido es un tramo mas largo: un poco mas firme, para que dure lo mismo */ this.y = de; freno(true); requestAnimationFrame(tic); },
  /* en vuelo el destino nunca se adelanta mas de un cliente al que viene: se pasa por todos */
  paso(d) { const a = this.anim; if (a && !a.res) { this.cola = d; return; } const i = a ? a.i : this.cerca(scrollY); let n = lim(i + d, 0, UL + 1);
    if (a) { const c = this.y <= this.fin ? this.y / this.P : UL + (this.y - this.fin) / (this.sig - this.fin); n = d > 0 ? Math.min(n, Math.floor(c + .001) + 2) : Math.max(n, Math.ceil(c - .001) - 2); }
    if (n !== i) this.vuela(n); },
  lee() { const a = this.anim; if (!a) { this.gv = undefined; return { y: this.y, g: this.g(this.y), mueve: 0 }; } if (a.res) { this.gv = this.g(this.y); return { y: this.y, g: this.gv, mueve: 1, viaje: null }; } const k = facil(lim((performance.now() - a.t) / a.dur)); this.gv = a.viaje ? a.g0 + (a.g1 - a.g0) * k : this.g(this.y); return { y: this.y, g: this.gv, mueve: 1, viaje: a.viaje ? { de: a.de, a: a.a, k } : null }; },
  pinta() {
    const y = this.y, a = this.anim, i = lim(a ? a.i : this.cerca(y), 0, UL + 1), salta = a && a.viaje && (a.i === 0 || a.i > UL) ? 0 : 1, sale = 1 - tramo(this.fin + .02 * this.H, this.fin + .30 * this.H, y);
    opaca(txt, 1 - tramo(.06, .62, y / this.P)); opaca(cta, 1 - tramo(.06, .62, y / this.P)); opaca(cli, tramo(.45, 1, y / this.P) * sale * salta, 1); opaca(ind, sale);
    { const pg = y <= this.fin ? y / this.P : UL; for (let k = 0; k < UL; k++) { const e = marcas[k], v = lim(pg - k).toFixed(3); if (e._pr !== v) { e._pr = v; e.style.setProperty('--pr', v); } } }
    const c = lim(i, 1, UL), clave = `${c}${i > 0 ? 1 : 0}`; if (clave === this.fijo) return; this.fijo = clave;
    if (c - 1 !== this.ficha) { const de = this.ficha; cli.style.setProperty('--d', de === undefined || c - 1 > de ? 1 : -1); fichas.forEach((f, k) => { f.dataset.fuera = k === de ? 1 : 0; f.dataset.on = k === c - 1 ? 1 : 0; }); this.ficha = c - 1; }
    marcas.forEach((e, k) => { const s = k === c - 1; e.dataset.on = s ? 1 : 0; e.dataset.ya = k < c - 1 ? 1 : 0; s ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); });
    sigueT.textContent = i > 0 ? `${c} de ${UL}` : 'Nuestros clientes'; if (!M) { pasa(c % UL); R.nota(i > 0 ? c - 1 : -1); } if (estrecho.matches) { const u = $('.indice ul'), b = marcas[c - 1].parentElement; u.scrollTo({ left: b.offsetLeft - u.offsetLeft - (u.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }
  }
};
/* notas: tres rotulos en las esquinas que la maqueta deja libres. La escena lleva cada hilo desde su objeto; sin 3D quedan solo los rotulos */
const SVG = 'http://www.w3.org/2000/svg', obras = fichas.map(f => $('.obra', f));
R.notas = obras.map(o => { const s = document.createElementNS(SVG, 'svg'); s.setAttribute('class', 'hilos'); s.setAttribute('aria-hidden', 'true');
  const L = $$('li', o).map(e => { const g = document.createElementNS(SVG, 'g'), p = document.createElementNS(SVG, 'path'), c = document.createElementNS(SVG, 'circle'); p.setAttribute('pathLength', 1); c.setAttribute('r', 3.2); g.append(p, c); g.style.visibility = 'hidden'; s.append(g);
    const n = { e, s: e.dataset.s, d: (e.dataset.d || '0,0').split(',').map(Number), p: e.dataset.p.split(',').map(Number), x0: 0, x1: 0, y: 0, hilo(x, y) { y -= R.arriba; const f = v => v.toFixed(1); p.setAttribute('d', `M${f(x)} ${f(y)}V${n.y}H${n.s === 'ad' ? n.x1 : n.x0}`); c.setAttribute('cx', f(x)); c.setAttribute('cy', f(y)); if (g.style.visibility) g.style.visibility = ''; } }; return n; });
  o.after(s); return L; });
R.nota = i => obras.forEach((o, k) => { o.dataset.ve = k === i ? 1 : 0; });
R.rotula = () => {
  const w = document.documentElement.clientWidth, c = R.hueco(w, $('.escena').clientHeight, 1), { px, cx, cy } = c, g = Math.max(20, ind.offsetLeft), mini = !c.an && w < 600; R.arriba = cli.offsetTop; cli.dataset.mini = mini ? 1 : 0;
  /* y es la altura del hilo; el texto va debajo, y en pantallas estrechas las dos notas de arriba lo llevan encima, para que el hilo baje sin cruzarlo */
  const pon = (n, x0, x1, y, sobre) => { n.x0 = Math.round(x0); n.x1 = Math.round(x1); n.y = Math.round(y - R.arriba) + .5; const s = n.e.style; s.setProperty('--x', `${n.x0}px`); s.setProperty('--y', `${n.y - (sobre ? n.e.offsetHeight : 0)}px`); };
  for (const n of R.notas.flat()) {
    const der = n.s === 'ad', bajo = n.s === 'bi', W = c.an ? lim(5.3 * px, 190, 240) : 210; n.e.dataset.sobre = !c.an && !bajo ? 1 : 0;
    if (c.an) { const [dx, dy] = n.d, x = der ? cx + (6 + dx) * px : cx + (dx - (bajo ? 6.2 : 6.5)) * px, x0 = der ? x : Math.max(g, x - W), x1 = der ? Math.min(w - g, x + W) : x; n.e.style.setProperty('--w', `${Math.round(x1 - x0)}px`); pon(n, x0, x1, bajo ? Math.min(cy + (2.7 + dy) * px, c.y1 - n.e.offsetHeight - 2) : cy + (dy - 3.6) * px); }
    else { n.e.style.setProperty('--w', mini ? 'max-content' : `${W}px`); const a = n.e.offsetWidth, x0 = der ? Math.min(w - 20, cx + 8.4 * px) - a : Math.max(20, cx - 8.4 * px); pon(n, x0, x0 + a, bajo ? cy + 4.7 * px : cy + ((n.d[1] > 1 ? n.d[1] : 0) - (mini ? 3.75 : 3.9)) * px, !bajo); }
  }
  /* si en una pantalla muy baja las notas de arriba llegan a tocar el titular, esa ficha se queda sin notas */
  obras.forEach((o, k) => { const u = $('.tuyo-cta', fichas[k]) || $('.para', fichas[k]), pie = u.offsetTop + u.offsetHeight, techo = Math.min(...R.notas[k].filter(n => n.s !== 'bi').map(n => n.e.offsetTop)); o.dataset.cabe = techo >= pie - 5 ? 1 : 0; });
};
const opaca = (e, v, solo) => { v = v.toFixed(2); if (e._o !== v) { e._o = v; e.style.opacity = v; if (!solo) e.style.visibility = v === '0.00' ? 'hidden' : ''; } };
/* con barras de desplazamiento superpuestas se corta la inercia mientras dura el paso; con barra fija no, para que la pagina no salte de ancho */
const freno = b => { if (innerWidth === document.documentElement.clientWidth || document.documentElement.style.overflow) document.documentElement.style.overflow = b ? 'hidden' : ''; };
function tic(t) {
  const a = R.anim; if (!a) return; let fin;
  if (a.res) { /* amortiguado critico, integrado exacto: no depende de los cuadros por segundo */
    const dt = a.u ? Math.min(.25, Math.max(0, (t - a.u) / 1000)) : 1 / 60, w = a.w, d = R.y - a.a, e = Math.exp(-w * dt), q = (a.v + w * d) * dt, nd = (d + q) * e; a.u = t; a.v = (a.v - w * q) * e; fin = Math.abs(nd) < .5 && Math.abs(a.v) < 12; R.pon(fin ? a.a : a.a + nd);
  } else { const u = lim((t - a.t) / a.dur); R.pon(a.de + (a.a - a.de) * facil(u)); fin = u >= 1; }
  if (fin) { R.anim = null; R.y = a.a; R.previo = a.a; freno(false); R.llega = performance.now(); } R.pinta(); if (a.fin && fin) a.fin();
  if (R.anim) requestAnimationFrame(tic); else if (R.cola) { const d = R.cola; R.cola = 0; if (R.y < R.sig - 1 || d < 0) R.paso(d); }
}
const dentroDe = (y, d) => d > 0 ? y < R.sig - 2 : y > 1 && y < R.sig + 3;

/* rueda y trackpad: hay que distinguir un gesto nuevo de la inercia del anterior */
const W = { t: 0, med: 0, cad: 16, ac: 0, d: 0, ult: 0, vel: 0, tam: 0, igual: 0, firme: 0, nuevo: true, traga: 0 };
addEventListener('wheel', e => {
  if (e.ctrlKey || e.metaKey) return; const hz = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2, v = (hz ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), m = Math.abs(v), d = Math.sign(v), t = e.timeStamp; if (!d) return;
  const y = R.anim ? R.y : scrollY; if (hz && y > R.fin + 2) return; if (!R.anim && !dentroDe(y, d) && !(W.traga && t - W.t < 240)) { W.t = t; W.med = W.vel = W.tam = W.ult = m; W.d = d; W.traga = 0; return; }
  /* un gesto nuevo sube a la vez en tamaño y en velocidad; la inercia solo baja. Cada medida sola engaña: el navegador junta avisos cuando va cargado y los reparte a destiempo */
  /* en un equipo cargado los avisos llegan juntos y muy espaciados: una pausa solo es pausa si rompe el ritmo que traian */
  const dt = t - W.t, hueco = dt > Math.max(240, 2.4 * W.cad), vel = hueco ? m : m * 16 / lim(dt, 8, 140), wd = Math.abs(e.wheelDeltaY || 0); W.igual = !hueco && Math.abs(m - W.ult) < .5 && m >= 80 ? W.igual + 1 : 0;
  const muesca = e.deltaMode === 1 || (m >= 50 && wd >= 120 && wd % 120 === 0 && Math.abs(wd - 3 * m) > 1) || W.igual > 2, sube = !muesca && vel > W.med * 1.6 + 6 && m > W.tam * 1.6 + 6, gira = d !== W.d;
  if (hueco || gira) { W.ac = W.firme = 0; W.nuevo = true; } if (sube) W.nuevo = true; if (!hueco && vel >= W.vel && m >= W.ult && m > 3) W.firme++;
  W.cad = hueco && !R.anim ? 16 : Math.max(Math.min(dt, 400), W.cad * .7); W.t = t; W.d = d; W.ult = m; W.vel = vel; W.med = hueco ? vel : W.med * .7 + vel * .3; W.tam = hueco ? m : W.tam * .7 + m * .3; if (e.cancelable) e.preventDefault();
  if (R.anim) { const a = R.anim, ms = performance.now() - a.t; if (a.res) { /* con la escena en marcha el navegador junta avisos y parecen un gesto nuevo: la rueda guarda la misma espera de siempre; teclado, dedo y botones cambian el destino en el acto */ if ((ms > 550 && hueco) || (ms > (a.n ? 1000 : 550) && sube && vel > 30) || (muesca && ms > (a.n ? 1000 : 700))) R.paso(d); } else if (!a.viaje && ms > .55 * a.dur && (hueco || (muesca && ms > .7 * a.dur) || (sube && vel > 30))) R.cola = d; W.ac = W.firme = 0; W.nuevo = false; return; }
  if (!dentroDe(y, d)) { if (hueco || sube) W.traga = 0; return; }
  W.ac += v; if ((W.nuevo && Math.abs(W.ac) >= 6) || muesca || (Math.abs(W.ac) > 220 && W.firme > 5)) { W.ac = W.firme = 0; W.nuevo = false; W.traga = 1; R.paso(d); }
}, { passive: false });
/* dedo */
let tq = null; const inicio = $('#inicio');
inicio.addEventListener('touchstart', e => { tq = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, en: e.target.closest('.indice ul') } : null; }, { passive: true });
inicio.addEventListener('touchmove', e => { if (!tq || e.touches.length > 1) return; const dx = tq.x - e.touches[0].clientX, dy = tq.y - e.touches[0].clientY, vert = Math.abs(dy) > Math.abs(dx); if (e.cancelable && (vert || !tq.en)) e.preventDefault(); if (tq.ya || (!vert && tq.en)) return; if (vert ? Math.abs(dy) > 26 : Math.abs(dx) > 40) { tq.ya = 1; R.paso(Math.sign(vert ? dy : dx)); } }, { passive: false });
addEventListener('touchend', () => { tq = null; }, { passive: true });
/* teclado */
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return; const c = e.target.closest && e.target.closest('a,button,input,textarea,select'), enInd = c && c.dataset.ir; let d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] || 0;
  if (e.key === ' ' && !c) d = e.shiftKey ? -1 : 1; if (enInd && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) d = e.key === 'ArrowRight' ? 1 : -1; if (!d || !(R.anim || dentroDe(scrollY, d))) return;
  e.preventDefault(); if (e.repeat && R.anim) return; if (!R.anim || !R.anim.viaje) R.paso(d); if (enInd) { const i = lim((R.anim ? R.anim.i : R.cerca(scrollY)), 1, UL); marcas[i - 1].focus({ preventScroll: true }); }
});
/* lo que no es un gesto (barra lateral, inercia que sube desde abajo): la pagina se asienta en la parada mas cercana */
let tAs = 0; addEventListener('scroll', () => {
  if (R.anim) return; const y = scrollY, p = R.previo; R.previo = R.y = y; R.pinta(); clearTimeout(tAs);
  if (p >= R.sig - 2 && y < R.sig - 2 && p - y < R.H * .6) { W.traga = 1; R.vuela(UL); return; }
  if (y > 1 && y < R.sig - 2) tAs = setTimeout(() => { if (!R.anim && Math.abs(scrollY - R.parada(R.cerca(scrollY))) > 1.5) R.vuela(R.cerca(scrollY)); }, 220);
}, { passive: true });
marcas.forEach((e, k) => e.addEventListener('click', () => { const i = R.cerca(scrollY); R.ve(R.parada(k + 1), 900 + 260 * Math.min(3, Math.abs(k + 1 - i)), true); }));
sigue.addEventListener('click', () => R.paso(1));

/* donde cabe la maqueta en la portada (h) y en el recorrido (c): lo usan la escena y el retrato que la precede */
R.hueco = (w, h, c) => {
  const hi = Math.min(h, pin.clientHeight), an = w / h > 1.08 && w >= 900, pie = c ? cli.offsetTop + cli.offsetHeight : cta.offsetTop + cta.offsetHeight, y1 = ind.offsetTop - (an ? 17 : c ? 26 : 42), y0 = Math.min(an ? pie + hi * .012 : pie + w * .02, y1 - 150);
  const ancho = c ? (an ? w * (w >= 1600 ? .50 : .56) : Math.min(w * (w < 640 ? 1.08 : .95), 1000)) : an ? w * (w >= 1600 ? .40 : w >= 1200 ? .44 : .52) : Math.min(w * 1.02, 640);
  return { an, y0, y1, px: Math.min(ancho / 16.3, (y1 - y0) / (c ? 8.9 : 9.4)), cx: w / 2, cy: (y0 + y1) / 2 };
};
function acomoda() {
  if (estrecho.matches) st.style.setProperty('--ctay', `${txt.offsetTop + txt.offsetHeight + 16}px`); else st.style.removeProperty('--ctay');
  const q = R.hueco(document.documentElement.clientWidth, $('.escena').clientHeight, 0); retrato.style.top = `${q.cy}px`; retrato.style.width = `${24 * q.px}px`; R.medir();
}
/* el retrato: hace de maqueta mientras carga la escena, y siempre si no hay 3D */
let foto = 1, tp = 0; function pasa(i) { if (i === foto) return; foto = i; clearTimeout(tp); retrato.style.opacity = 0; tp = setTimeout(() => { retrato.onload = () => { retrato.style.opacity = ''; }; retrato.src = `/m/r-${marcas[(i || UL) - 1].dataset.k}.webp`; }, quieto ? 0 : 240); }
R.y = R.previo = scrollY; st.classList.add('guiado');

/* ---------- areas */
const tabs = $$('.elige button');
function area(a, foco) {
  if (a !== 'marketing' && a !== 'operaciones') return; st.dataset.area = a;
  for (const t of tabs) { const s = t.dataset.area === a; t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; if (s && foco) t.focus({ preventScroll: true }); }
  for (const p of $$('.paneles > div')) p.inert = p.id !== `p-${a}`;
  if (M) M.area(a === 'operaciones' ? 1 : 0);
}
for (const t of tabs) {
  t.addEventListener('click', () => area(t.dataset.area));
  t.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); area(t.dataset.area === 'marketing' ? 'operaciones' : 'marketing', true); } });
}
const viaja = (y, fin) => { const h = Math.abs(y - scrollY) / innerHeight; if (h < .01) { if (fin) fin(); return; } R.ve(y, 1100 + Math.min(700, h * 90), true); if (R.anim && fin) R.anim.fin = fin; };
function irArea(a, suave = true) { area(a); const y = $('#areas').getBoundingClientRect().top + scrollY; if (suave) viaja(y); else { R.pon(y); R.previo = y; R.pinta(); } }
for (const e of $$('[data-area-ir]')) e.addEventListener('click', ev => { ev.preventDefault(); history.replaceState(null, '', `#${e.dataset.areaIr}`); irArea(e.dataset.areaIr); });
/* los demas enlaces de la pagina tambien viajan de un tiron, sin pasar cliente por cliente */
for (const e of $$('a[href^="#"]:not([data-area-ir])')) e.addEventListener('click', ev => { const o = document.getElementById(e.hash.slice(1)); if (!o) return; ev.preventDefault(); history.pushState(null, '', e.hash); viaja(Math.round(o.getBoundingClientRect().top + scrollY), () => { o.tabIndex = -1; o.focus({ preventScroll: true }); }); });

/* ---------- hechos */
const filas = $$('.h-lista li'), figs = $$('.h-pantalla figure'), n = filas.length, cuenta = $('#h-n'), hp = $('#h-pausa'); let act = 0, t0 = 0, dentro = false, sobre = false, pausado = quieto, prev = 0;
const carga = i => { const im = figs[(i + n) % n].querySelector('img'); if (im.dataset.src) { im.srcset = im.dataset.srcset || ''; im.src = im.dataset.src; delete im.dataset.src; } };
function caso(i, mano) {
  act = (i + n) % n; carga(act); if (dentro || mano) carga(act + 1); filas.forEach((f, k) => { const s = k === act; f.dataset.on = s ? 1 : 0; const b = $('button', f); s ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); b.setAttribute('aria-expanded', s); b.style.setProperty('--pr', s && pausado ? 1 : 0); });
  figs.forEach((f, k) => { f.dataset.on = k === act ? 1 : 0; f.setAttribute('aria-hidden', k !== act); }); cuenta.textContent = `${act + 1} / ${n}`; t0 = mano ? -5 : 0; if (relieve && (dentro || mano)) relieve.pon(act);
}
filas.forEach((f, i) => $('button', f).addEventListener('click', () => { caso(i, true); if (estrecho.matches) requestAnimationFrame(() => { const y = $('#marco').getBoundingClientRect(); if (y.top > 80) $('.h-cuerpo').scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }));
$('#h-ant').addEventListener('click', () => caso(act - 1, true)); $('#h-sig').addEventListener('click', () => caso(act + 1, true));
const pausaH = b => { pausado = b; hp.setAttribute('aria-pressed', b); hp.setAttribute('aria-label', b ? 'Seguir pasando' : 'Pausar'); $('button', filas[act]).style.setProperty('--pr', b ? 1 : 0); t0 = 0; };
hp.addEventListener('click', () => pausaH(!pausado));
$('.h-cuerpo').addEventListener('pointerenter', e => { sobre = e.pointerType === 'mouse'; }); $('.h-cuerpo').addEventListener('pointerleave', () => { sobre = false; });
let dx = null; const pant = $('.h-pantalla'); pant.addEventListener('pointerdown', e => { dx = e.clientX; }); addEventListener('pointerup', e => { if (dx !== null && Math.abs(e.clientX - dx) > 44) caso(act + (e.clientX < dx ? 1 : -1), true); dx = null; }); addEventListener('pointercancel', () => { dx = null; });
new IntersectionObserver(es => { dentro = es[0].isIntersecting; if (dentro) { carga(act); carga(act + 1); if (relieve) relieve.pon(act); } }, { threshold: .15 }).observe($('.h-pantalla'));
const DURA = 7; setInterval(() => { const t = performance.now(), dt = Math.min(.3, (t - prev) / 1000); prev = t; if (!dentro || pausado || sobre || document.hidden) return; t0 += dt; $('button', filas[act]).style.setProperty('--pr', Math.max(0, t0 / DURA).toFixed(3)); if (t0 >= DURA) caso(act + 1); }, 60);
for (const e of $$('[data-hechos]')) e.addEventListener('click', () => caso(e.dataset.hechos === 'marketing' ? 0 : filas.findIndex(f => f.dataset.a === 'operaciones'), true));
pausaH(quieto); caso(0);

/* ---------- relieve: las maquetas de los casos responden al cursor y al scroll. Cada imagen trae su mapa de profundidad; en reposo es la foto exacta */
if (!quieto && !ahorro) relieve = (() => {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return null; cv.className = 'relieve'; cv.setAttribute('aria-hidden', 'true');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nout vec2 u;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;in vec2 u;uniform sampler2D uC,uZ;uniform vec2 uO;out vec4 o;float z(float h){return textureLod(uZ,u-uO*(h-.46),0.).r;}void main(){const float P=1./36.;float h=1.,a=1.,s=-1.;for(int i=0;i<37;i++){float d=z(h);if(d>=h&&d<h+.075){s=h;break;}a=h;h-=P;}if(s<0.){s=0.;for(int i=0;i<37;i++){float k=float(i)*P,d=z(k);if(d<=k+P){s=k;break;}}}else{float b=s;for(int i=0;i<5;i++){float m=(a+b)*.5;if(z(m)>=m)b=m;else a=m;}s=b;}o=vec4(texture(uC,u-uO*(s-.46),-.6).rgb,1.);}'));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p); const uO = gl.getUniformLocation(p, 'uO'); gl.uniform1i(gl.getUniformLocation(p, 'uC'), 0); gl.uniform1i(gl.getUniformLocation(p, 'uZ'), 1);
  const tex = (im, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
  const listo = im => im.complete && im.naturalWidth > 1 && !im.src.startsWith('data:') ? Promise.resolve(im) : new Promise((si, no) => { im.addEventListener('load', () => listo(im).then(si), { once: true }); im.addEventListener('error', no, { once: true }); });
  const T = []; let k = -1, on = false, raf = 0, t0 = 0, mx = 0, my = 0, x = 0, y = 0, ult = 0; pant.appendChild(cv);
  function talla() { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(pant.clientWidth * d), h = Math.round(pant.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } }
  function pinta(t) {
    raf = 0; if (!on || k < 0) return; const dt = Math.min(.05, (t - ult) / 1000 || .016); ult = t; const r = pant.getBoundingClientRect(), s = lim((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -.8, .8), e = (t - t0) / 2600, giro = e < 1 ? Math.sin(e * 6.283) * (1 - e) * (1 - e) * 1.5 : 0;
    const dx = lim(mx + giro + (estrecho.matches ? s * 1.6 : s * .5), -1.4, 1.4), dy = lim(my * .7 - s * 1.2, -1.2, 1.2), q = 1 - Math.exp(-dt * 6); x += (dx - x) * q; y += (dy - y) * q;
    gl.uniform2f(uO, x * .027, y * .018); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (dentro && (e < 1 || Math.abs(dx - x) + Math.abs(dy - y) > .002)) raf = requestAnimationFrame(pinta);
  }
  const pide = () => { if (!raf && on && dentro) { ult = performance.now(); raf = requestAnimationFrame(pinta); } };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !dentro) return; const r = pant.getBoundingClientRect(); mx = lim((e.clientX - r.left - r.width / 2) / innerWidth * 1.7, -1, 1); my = lim((e.clientY - r.top - r.height / 2) / innerHeight * 1.7, -1, 1); pide(); }, { passive: true });
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', () => { talla(); pide(); }); cv.addEventListener('webglcontextlost', () => { on = false; cv.dataset.on = 0; });
  return { pide, async pon(i) {
    on = false; cv.dataset.on = 0; const f = figs[i], m = f.dataset.z, a = k = i; if (!m) return;
    try { if (!T[i]) { const z = new Image(); z.src = m; const [c] = await Promise.all([listo(f.querySelector('img')), listo(z)]); T[i] = [tex(c, 1), tex(z)]; } await new Promise(ok => setTimeout(ok, 420)); } catch { return; }
    if (k !== a) return; talla(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[i][0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[i][1]); gl.activeTexture(gl.TEXTURE0); x = y = 0; on = true; t0 = performance.now(); ult = t0; pinta(t0); cv.dataset.on = 1; pide();
  } };
})();

/* ---------- cierre: los numeros elegidos escriben el mensaje */
const nums = $$('.numeros button'), wa = $('#wa');
for (const b of nums) b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); const q = nums.filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.textContent.toLowerCase()), l = q.length > 1 ? `${q.slice(0, -1).join(', ')} y ${q[q.length - 1]}` : q[0];
  wa.href = WA + encodeURIComponent(!q.length ? 'Hola, Stoika. Quiero hablar de mi empresa.' : q.length === 1 ? `Hola, Stoika. El número que más me duele hoy: ${l}.` : `Hola, Stoika. Los números que más me duelen hoy: ${l}.`); });

/* ---------- cabecera: toma el tono de lo que tiene debajo */
const llanos = $$('[data-llano]'), tema = document.querySelector('meta[name=theme-color]'); let tcab = '';
function cab() { let c = null; for (const e of llanos) { const r = e.getBoundingClientRect(); if (r.top <= 36 && r.bottom > 36) c = e.dataset.llano; } c = c || st.dataset.tono; if (c !== tcab) { tcab = c; st.dataset.cab = c; tema.content = c === 'noche' ? '#0b0b0c' : '#e7e6e3'; } const b = scrollY > R.sig + 10 ? '1' : '0'; if (st.dataset.baja !== b) st.dataset.baja = b; }
addEventListener('scroll', cab, { passive: true }); setInterval(cab, 250); cab();

/* ---------- la escena, y su version sin 3D */
function sinEscena() { if (st.classList.contains('sin3d')) return; M = null; st.classList.remove('montada'); st.classList.add('sin3d'); for (const im of $$('.foto-area,.foto-red')) { im.src = im.dataset.src; im.hidden = false; } $('.red').dataset.llano = 'noche'; $('.areas').dataset.llano = 'dia'; llanos.push($('.red'), $('.areas')); st.dataset.tono = 'dia'; R.fijo = 0; acomoda(); }

acomoda(); addEventListener('resize', acomoda); if (document.fonts && document.fonts.ready) document.fonts.ready.then(acomoda); addEventListener('load', acomoda);
/* ---------- WhatsApp: una pieza naranja de la maqueta que mira al cursor y se mece con el scroll. El mensaje sale segun lo que se este viendo */
(() => {
  const b = $('#flota'), cara = $('i', b), N = 33; let a = 0, v = 0, meta = 0, raf = 0, ult = 0, yy = scrollY, f = -1, sp = document.createElement('img');
  const pinta = t => { raf = 0; const dt = Math.min(.033, (t - ult) / 1000 || .016); ult = t; v += ((meta - a) * 46 - v * 5.2) * dt; a += v * dt; const n = Math.round(lim((a + 48) / 96) * (N - 1)); if (n !== f) { f = n; cara.style.backgroundPosition = `${(n % 11) * 10}% ${Math.floor(n / 11) * 50}%`; } if (Math.abs(meta - a) > .4 || Math.abs(v) > 2) raf = requestAnimationFrame(pinta); };
  const mueve = () => { if (!raf) { ult = performance.now(); raf = requestAnimationFrame(pinta); } };
  sp.onload = () => { cara.style.backgroundImage = `url(${sp.src})`; pinta(performance.now()); b.dataset.on = 1; if (!quieto) { v = 330; mueve(); } }; const trae = () => { sp.src = '/img/wa.webp?v=1'; }; document.readyState === 'complete' ? trae() : addEventListener('load', trae);
  if (!quieto) {
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = b.getBoundingClientRect(); meta = lim((e.clientX - r.left - r.width / 2) / (innerWidth * .62), -1, 1) * 34; mueve(); }, { passive: true });
    addEventListener('scroll', () => { const d = scrollY - yy; yy = scrollY; v = lim(v + d * 1.5, -260, 260); mueve(); }, { passive: true });
    setInterval(() => { if (!document.hidden && !raf) { v = v < 0 ? 170 : -170; mueve(); } }, 7000);
  }
  const H = 'Hola, Stoika. ', dice = () => {
    const y = scrollY, m = innerHeight / 2, ve = q => { const r = $(q).getBoundingClientRect(); return r.top < m && r.bottom > m; };
    if (y < R.P * .5) return `${H}Quiero hablar de mi empresa.`; if (y < R.sig - R.H * .5) { const c = R.cerca(y); return c >= UL ? `${H}Quiero que mi negocio sea el próximo.` : `${H}Vi lo que hicieron con ${marcas[c - 1].dataset.n} y quiero hablar de mi empresa.`; }
    if (ve('.areas')) return H + (st.dataset.area === 'operaciones' ? 'Quiero operar mejor.' : 'Quiero vender más.'); if (ve('.hechos')) return `${H}Vi lo que hicieron con ${$('button', filas[act]).textContent} y quiero hablar de mi empresa.`; if (ve('.cierre')) return decodeURIComponent(wa.href.split('text=')[1]); return `${H}Quiero hablar de mi empresa.`;
  }, escribe = () => { b.href = WA + encodeURIComponent(dice()); };
  for (const e of ['pointerdown', 'focus', 'click']) b.addEventListener(e, escribe);
  new IntersectionObserver(es => { b.dataset.aparta = es[0].isIntersecting ? 1 : 0; }, { rootMargin: '-35% 0px -35% 0px' }).observe($('.cierre'));
  new IntersectionObserver(es => { b.dataset.sube = es[0].isIntersecting ? 1 : 0; }, { rootMargin: '-45% 0px -45% 0px' }).observe($('.areas')); /* en el celular cede el sitio al boton del cierre */
})();

const fuerza = new URLSearchParams(location.search).get('3d');
if (ahorro || fuerza === '0') sinEscena(); else {
  const s = document.createElement('script'); s.src = `/motor.js?${V}`; s.onerror = sinEscena;
  s.onload = () => window.Maqueta.montar({ lienzo: $('#lienzo'), raiz: st, url: '/m/', guia: R, cae: sinEscena }).then(m => { if (!m) { sinEscena(); return; } M = m; window.stoika = m; m.area(st.dataset.area === 'operaciones' ? 1 : 0); st.classList.add('montada'); m.medir(); }).catch(e => { console.error(e); sinEscena(); });
  document.head.appendChild(s);
}
/* stoika.co/#marketing y stoika.co/#operaciones abren directamente su lado */
const h = location.hash.slice(1); if (h === 'marketing' || h === 'operaciones') { area(h); requestAnimationFrame(() => irArea(h, false)); }
})();
