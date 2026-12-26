// Corre en Vercel: baja sitio/ de un commit fijo y pone las fuentes, que no viven en el repositorio.
import { execSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const COMMIT = '__COMMIT__';
const F = { 'alliance-no2-400.woff2': '6f09b226b69355ae35e67c644a26f879918deba9c9d084efecc361c3231847ef', 'alliance-no2-500.woff2': '517c59ec60ae4688a9ab32d4c96abd8cb6c25832dc74492c2becd58c31e5ab5a' };
execSync(`mkdir -p public t && curl -fsSL https://codeload.github.com/CreatividadEu/stoika-site/tar.gz/${COMMIT} | tar xz -C t --strip-components=1 && cp -r t/sitio/. public/ && rm -rf t`, { stdio: 'inherit' });
mkdirSync('public/fonts', { recursive: true });
const baja = async u => { try { const r = await fetch(u); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; } catch { return null; } }, sha = b => createHash('sha256').update(b).digest('hex');
const falta = new Map(Object.entries(F)), plan = {};
const prueba = b => { if (!b) return; const h = sha(b); for (const [n, s] of falta) if (s === h) { writeFileSync(`public/fonts/${n}`, b); falta.delete(n); console.log('fuente', n, b.length); } };
for (const n of Object.keys(F)) { const b = await baja(`https://stoika.co/fonts/${n}`); plan[n] = b; prueba(b); }
if (falta.size) { const web = 'https://franquicias.ai', h = String(await baja(web + '/') || ''), css = [...h.matchAll(/href="([^"]+\.css[^"]*)"/g)].map(m => m[1]), w = new Set([...h.matchAll(/["(]([^"()\s]+\.woff2)/g)].map(m => m[1]));
  for (const c of css) { const u = new URL(c, web).href; for (const m of String(await baja(u) || '').matchAll(/url\(["']?([^"')]+\.woff2)/g)) w.add(new URL(m[1], u).href); }
  for (const u of w) if (falta.size) prueba(await baja(new URL(u, web).href)); }
for (const n of falta.keys()) { if (!plan[n]) throw new Error('falta la fuente ' + n); writeFileSync(`public/fonts/${n}`, plan[n]); console.log('fuente de respaldo', n, plan[n].length); }
for (const f of ['index.html', 'app.js', 'motor.js', 'estilo.css', 'm/totto.json', 'fonts/alliance-no2-400.woff2', 'fonts/alliance-no2-500.woff2']) if (!existsSync('public/' + f)) throw new Error('falta ' + f);
console.log('listo', readdirSync('public').join(' '));
