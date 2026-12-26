(() => {
'use strict';
const st = document.getElementById('st'), $ = (s, e = st) => e.querySelector(s), $$ = (s, e = st) => [...e.querySelectorAll(s)];
const WA = 'https://wa.me/34694126804?text=', V = (document.currentScript && document.currentScript.src.split('?')[1]) || '';
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, estrecho = matchMedia('(max-width: 899px)');
let M = null;

/* ---------- portada: el retrato ocupa el sitio exacto de la maqueta mientras carga */
const txt = $('.ini-texto'), cta = $('.ini-cta'), pin = $('.inicio .pin'), retrato = $('#retrato');
function acomoda() {
  if (estrecho.matches) st.style.setProperty('--ctay', `${txt.offsetTop + txt.offsetHeight + 16}px`); else st.style.removeProperty('--ctay');
  const w = document.documentElement.clientWidth, h = $('.escena').clientHeight, hi = Math.min(h, pin.clientHeight), pie = cta.offsetTop + cta.offsetHeight;
  const an = w / h > 1.08 && w >= 900, y1 = $('.indice').offsetTop - (an ? 17 : 42), y0 = Math.min(an ? pie + hi * .012 : pie + w * .02, y1 - 150);
  const px = Math.min((an ? w * (w >= 1600 ? .40 : w >= 1200 ? .44 : .52) : Math.min(w * 1.02, 640)) / 16.3, (y1 - y0) / 9.4);
  retrato.style.top = `${(y0 + y1) / 2}px`; retrato.style.width = `${24 * px}px`;
}
acomoda(); addEventListener('resize', acomoda); if (document.fonts && document.fonts.ready) document.fonts.ready.then(acomoda);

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
function irArea(a, suave = true) { area(a); scrollTo({ top: $('#areas').getBoundingClientRect().top + scrollY + 2, behavior: suave && !quieto ? 'smooth' : 'instant' }); }
for (const e of $$('[data-area-ir]')) e.addEventListener('click', ev => { ev.preventDefault(); history.replaceState(null, '', `#${e.dataset.areaIr}`); irArea(e.dataset.areaIr); });

/* ---------- hechos */
const filas = $$('.h-lista li'), figs = $$('.h-pantalla figure'), n = filas.length, cuenta = $('#h-n'), hp = $('#h-pausa'); let act = 0, t0 = 0, dentro = false, sobre = false, pausado = quieto, prev = 0;
const carga = i => { const im = figs[(i + n) % n].querySelector('img'); if (im.dataset.src) { im.srcset = im.dataset.srcset || ''; im.src = im.dataset.src; delete im.dataset.src; } };
function caso(i, mano) {
  act = (i + n) % n; carga(act); if (dentro || mano) carga(act + 1); filas.forEach((f, k) => { const s = k === act; f.dataset.on = s ? 1 : 0; const b = $('button', f); s ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); b.setAttribute('aria-expanded', s); b.style.setProperty('--pr', s && pausado ? 1 : 0); });
  figs.forEach((f, k) => { f.dataset.on = k === act ? 1 : 0; f.setAttribute('aria-hidden', k !== act); }); cuenta.textContent = `${act + 1} / ${n}`; t0 = mano ? -5 : 0;
}
filas.forEach((f, i) => $('button', f).addEventListener('click', () => { caso(i, true); if (estrecho.matches) requestAnimationFrame(() => { const y = $('#marco').getBoundingClientRect(); if (y.top > 80) $('.h-cuerpo').scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }));
$('#h-ant').addEventListener('click', () => caso(act - 1, true)); $('#h-sig').addEventListener('click', () => caso(act + 1, true));
const pausaH = b => { pausado = b; hp.setAttribute('aria-pressed', b); hp.setAttribute('aria-label', b ? 'Seguir pasando' : 'Pausar'); $('button', filas[act]).style.setProperty('--pr', b ? 1 : 0); t0 = 0; };
hp.addEventListener('click', () => pausaH(!pausado));
$('.h-cuerpo').addEventListener('pointerenter', e => { sobre = e.pointerType === 'mouse'; }); $('.h-cuerpo').addEventListener('pointerleave', () => { sobre = false; });
let dx = null; const pant = $('.h-pantalla'); pant.addEventListener('pointerdown', e => { dx = e.clientX; }); addEventListener('pointerup', e => { if (dx !== null && Math.abs(e.clientX - dx) > 44) caso(act + (e.clientX < dx ? 1 : -1), true); dx = null; }); addEventListener('pointercancel', () => { dx = null; });
new IntersectionObserver(es => { dentro = es[0].isIntersecting; if (dentro) { carga(act); carga(act + 1); } }, { threshold: .15 }).observe($('.h-pantalla'));
const DURA = 7; setInterval(() => { const t = performance.now(), dt = Math.min(.3, (t - prev) / 1000); prev = t; if (!dentro || pausado || sobre || document.hidden) return; t0 += dt; $('button', filas[act]).style.setProperty('--pr', Math.max(0, t0 / DURA).toFixed(3)); if (t0 >= DURA) caso(act + 1); }, 60);
for (const e of $$('[data-hechos]')) e.addEventListener('click', () => caso(e.dataset.hechos === 'marketing' ? 0 : filas.findIndex(f => f.dataset.a === 'operaciones'), true));
pausaH(quieto); caso(0);

/* ---------- cierre: los numeros elegidos escriben el mensaje */
const nums = $$('.numeros button'), wa = $('#wa');
for (const b of nums) b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); const q = nums.filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.textContent.toLowerCase()), l = q.length > 1 ? `${q.slice(0, -1).join(', ')} y ${q[q.length - 1]}` : q[0];
  wa.href = WA + encodeURIComponent(!q.length ? 'Hola, Stoika. Quiero hablar de mi empresa.' : q.length === 1 ? `Hola, Stoika. El número que más me duele hoy: ${l}.` : `Hola, Stoika. Los números que más me duelen hoy: ${l}.`); });

/* ---------- cabecera: toma el tono de lo que tiene debajo */
const llanos = $$('[data-llano]'), tema = document.querySelector('meta[name=theme-color]'); let tcab = '';
function cab() { let c = null; for (const e of llanos) { const r = e.getBoundingClientRect(); if (r.top <= 36 && r.bottom > 36) c = e.dataset.llano; } c = c || st.dataset.tono; if (c !== tcab) { tcab = c; st.dataset.cab = c; tema.content = c === 'noche' ? '#0b0b0c' : '#e7e6e3'; } const b = scrollY > innerHeight * .5 ? '1' : '0'; if (st.dataset.baja !== b) st.dataset.baja = b; }
addEventListener('scroll', cab, { passive: true }); setInterval(cab, 250); cab();

/* ---------- la escena, y su version sin 3D */
let foto = 1, tp = 0; const pausa = $('#pausa');
function pasa(i) { foto = i; retrato.style.opacity = 0; setTimeout(() => { retrato.onload = () => { retrato.style.opacity = 1; }; retrato.src = `/m/r${i}.webp`; }, 320); for (const e of $$('[data-ir]')) { const s = +e.dataset.ir === i; e.dataset.on = s ? 1 : 0; s ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); e.style.setProperty('--pr', s ? 1 : 0); } clearTimeout(tp); if (!quieto) tp = setTimeout(function otra() { if (pausa.getAttribute('aria-pressed') === 'true' || scrollY > innerHeight * .4) tp = setTimeout(otra, 1200); else pasa((foto + 1) % 7); }, 4600); }
function sinEscena() { if (st.classList.contains('sin3d')) return; M = null; st.classList.remove('montada'); st.classList.add('sin3d'); for (const im of $$('.foto-area,.foto-red')) { im.src = im.dataset.src; im.hidden = false; } $('.red').dataset.llano = 'noche'; $('.areas').dataset.llano = 'dia'; llanos.push($('.red'), $('.areas')); st.dataset.tono = 'dia'; clearTimeout(tp); tp = setTimeout(() => pasa(2), quieto ? 1e9 : 3600); }
for (const e of $$('[data-ir]')) e.addEventListener('click', () => M ? M.ir(+e.dataset.ir) : pasa(+e.dataset.ir));
pausa.addEventListener('click', () => { const b = pausa.getAttribute('aria-pressed') !== 'true'; pausa.setAttribute('aria-pressed', b); pausa.setAttribute('aria-label', b ? 'Seguir pasando' : 'Pausar'); if (M) M.pausa(b); });
if (estrecho.matches) new MutationObserver(ms => { for (const m of ms) if (m.target.dataset.on === '1') { const u = $('.indice ul'), b = m.target.parentElement; u.scrollTo({ left: b.offsetLeft - (u.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } }).observe($('.indice ul'), { subtree: true, attributes: true, attributeFilter: ['data-on'] });

const ahorro = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')), fuerza = new URLSearchParams(location.search).get('3d');
if (ahorro || fuerza === '0') sinEscena(); else {
  const s = document.createElement('script'); s.src = `/motor.js?${V}`; s.onerror = sinEscena;
  s.onload = () => window.Maqueta.montar({ lienzo: $('#lienzo'), raiz: st, url: '/m/', cae: sinEscena }).then(m => { if (!m) { sinEscena(); return; } M = m; window.stoika = m; m.area(st.dataset.area === 'operaciones' ? 1 : 0); if (pausa.getAttribute('aria-pressed') === 'true') m.pausa(true); st.classList.add('montada'); m.medir(); const h = location.hash.slice(1); if ((h === 'marketing' || h === 'operaciones') && Math.abs($('#areas').getBoundingClientRect().top) < innerHeight) irArea(h, false); }).catch(e => { console.error(e); sinEscena(); });
  document.head.appendChild(s);
}
/* stoika.co/#marketing y stoika.co/#operaciones abren directamente su lado */
const h = location.hash.slice(1); if (h === 'marketing' || h === 'operaciones') { area(h); requestAnimationFrame(() => irArea(h, false)); }
})();
