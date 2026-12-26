/* Maqueta · motor WebGL2 de franquicias.ai. Sin dependencias.
   Luz horneada en tres capas (dia, interior, rotulo) que se suman en vivo. */
(() => {
'use strict';
const RAD = Math.PI/180, clamp = (x, a=0, b=1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a+(b-a)*t;
const smooth = (a, b, x) => { x = clamp((x-a)/(b-a)); return x*x*(3-2*x); };

/* ---------- matrices (columna mayor) */
const mul = (a, b) => { const o = new Float32Array(16); for (let c=0;c<4;c++) for (let r=0;r<4;r++) o[c*4+r] = a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]; return o; };
const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm = a => { const l = Math.hypot(...a)||1; return [a[0]/l, a[1]/l, a[2]/l]; };
function camara(c, asp) {
  const y = c.yaw*RAD, p = c.pitch*RAD, eye = [c.t[0]+c.d*Math.sin(y)*Math.cos(p), c.t[1]-c.d*Math.cos(y)*Math.cos(p), c.t[2]+c.d*Math.sin(p)];
  const z = norm(sub(eye, c.t)), x = norm(cross([0,0,1], z)), u = cross(z, x);
  const V = new Float32Array([x[0],u[0],z[0],0, x[1],u[1],z[1],0, x[2],u[2],z[2],0, -dot(x,eye),-dot(u,eye),-dot(z,eye),1]);
  const f = 1/Math.tan(c.fov*RAD/2), n = Math.max(.5, c.d*.08), F = c.d*3+500;
  const P = new Float32Array([f/asp,0,0,0, 0,f,0,0, -(c.sx||0),-(c.sy||0),(F+n)/(n-F),-1, 0,0,2*F*n/(n-F),0]);
  return { VP: mul(P, V), eye };
}
const b64 = (s, T) => { const b = atob(s), a = new Uint8Array(b.length); for (let i=0;i<b.length;i++) a[i] = b.charCodeAt(i); return new T(a.buffer); };

/* ---------- sombreadores */
const H = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
const FONDO = `uniform vec3 uBg0,uBg1;uniform vec2 uRes;
vec3 fondo(){float t=gl_FragCoord.y/uRes.y;return mix(uBg0,uBg1,smoothstep(.0,1.,t));}
float gr(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
vec3 tono(vec3 c){vec3 h=max(c-.70,0.);c=min(c,vec3(.70))+h/(1.+h*1.75);return pow(max(c,0.),vec3(1./2.2))+gr(gl_FragCoord.xy)/255.;}`;
const SH = {
malla: [H+`layout(location=0) in vec4 aP;layout(location=1) in vec4 aE;
uniform mat4 uVP;uniform vec3 uPos;uniform float uLift[5],uS;uniform bool uVert;out vec4 vE;out vec3 vW;flat out int vG;
void main(){int g=int(aP.w+.5);vec3 p=aP.xyz/uS;vW=p;p.z+=uLift[g];p+=uPos;vE=aE;vG=g;gl_Position=uVP*vec4(p,1.);}`,
H+FONDO+`in vec4 vE;in vec3 vW;flat in int vG;uniform sampler2D uLA,uLB;uniform bool uVert;uniform vec3 uMx,uDia,uInt,uSig;uniform float uMix[5],uDim[5],uNiebla,uPlano,uLuz,uFr,uLimpio;uniform vec4 uGeo,uTinta;out vec4 o;
float raya(float x,float w){float d=.5-abs(fract(x)-.5);float f=fwidth(x);return (1.-smoothstep(w,w+f*1.2,d))*min(1.,w*2.4/max(f,1e-5)+.35);}
void main(){vec4 L;if(uVert){L=vE*vE*vec4(uMx,uMx.x);}else{L.rgb=texture(uLA,vE.xy).rgb;L.a=texture(uLB,vE.xy).r;L=L*L*vec4(uMx,uMx.x);}
float k=uMix[vG],A=mix(L.r,L.a,k);vec3 alb=vec3(.845,.843,.836);float fr=(vG==2&&vW.z>uGeo.w+.022)?uTinta.a:0.;alb=mix(alb,uTinta.rgb,fr);
if(vG==0&&vW.z>uGeo.z-.004){A=mix(A,1.05,uLimpio);vec2 q=vW.xy;float dentro=step(-uGeo.x*.5,q.x)*step(q.x,uGeo.x*.5)*step(0.,q.y)*step(q.y,uGeo.y);
 float ext=(raya(q.x/1.675,.0035)+raya((q.y+.02)/1.93,.0032))*(1.-dentro);alb*=1.-.13*clamp(ext,0.,1.);
 vec2 c=vec2((q.x+uGeo.x*.5)/uGeo.x*12.,q.y/uGeo.y*5.);float pl=max(raya(c.x,.006),raya(c.y,.006))*dentro;alb*=1.-.30*uPlano*pl;}
A=pow(A,1.42)*(1.-.075*smoothstep(-7.,8.,vW.x)-.045*(1.-smoothstep(-.5,5.,vW.z)));
vec3 c=alb*(A*uDia+(L.g*uInt*(1.-k)+L.b*uSig*(1.-fr))*uLuz)+uTinta.rgb*fr*uFr*uLuz*(.84+.16*smoothstep(uGeo.w,uGeo.w+1.4,vW.z))*mix(1.,.52,step(uGeo.x*.5-.035,abs(vW.x)));
vec3 f=fondo();float nb=clamp(uNiebla+uDim[vG],0.,1.);o=vec4(mix(tono(c),f,nb),1.);}`],
suelo: [H+`layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec3 uCen;uniform float uR;out vec2 vW;void main(){vW=uCen.xy+aP*uR;gl_Position=uVP*vec4(vW,0.,1.);}`,
H+FONDO+`in vec2 vW;uniform sampler2D uGA,uGB;uniform vec3 uGr,uDia,uInt,uSig,uAmb;uniform vec4 uCop[12];uniform int uN;uniform float uMixG,uSombra;out vec4 o;
void main(){float r=1.;float b=0.,s=0.;for(int i=0;i<uN;i++){vec2 q=(vW-uCop[i].xy-uGr.xy)/uGr.z+.5;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.)continue;
 float e=min(min(q.x,1.-q.x),min(q.y,1.-q.y));e=smoothstep(0.,.12,e);vec3 L=textureLod(uGA,q,0.).rgb;L=L*L*vec3(1.3,.35,.35);float a1=textureLod(uGB,q,0.).r;a1=a1*a1*1.3;
 float a=pow(min(mix(L.r,a1,uMixG)*1.014,1.),1.18);r*=mix(1.,a,e*uCop[i].w);float el=1.-smoothstep(.30,1.,length((q-.5)*2.));el*=el*(3.-2.*el);b+=L.g*el*uCop[i].w*uCop[i].z;s+=L.b*el*uCop[i].w*uCop[i].z;}
vec3 f=fondo();vec3 lin=pow(f,vec3(2.2));vec3 c=lin*mix(1.,r,uSombra)+(.8*b*uInt*(1.-uMixG)+.42*s*uSig);
vec3 h=pow(max(c,0.),vec3(1./2.2));o=vec4(h+gr(gl_FragCoord.xy)/255.,1.);}`],
fondo: [H+`layout(location=0) in vec2 aP;void main(){gl_Position=vec4(aP,1.,1.);}`, H+FONDO+`out vec4 o;void main(){o=vec4(fondo()+gr(gl_FragCoord.xy)/255.,1.);}`],
vidrio: [H+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;uniform mat4 uVP;uniform vec3 uPos;uniform float uL;out vec3 vW,vN,vQ;void main(){vec3 p=aP;vQ=p;p.z+=uL;p+=uPos;vW=p;vN=aN;gl_Position=uVP*vec4(p,1.);}`,
H+FONDO+`in vec3 vW,vN,vQ;uniform vec3 uEye;uniform float uNoche,uDimV;out vec4 o;
void main(){vec3 V=normalize(uEye-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float f=.035+.965*pow(1.-clamp(dot(N,V),0.,1.),5.);vec3 R=reflect(-V,N);
 float caja=smoothstep(.02,.10,R.z)*(1.-smoothstep(.55,.9,R.z));float d=vQ.x*.42+vQ.z*.62-R.x*3.2;float fr=fract(d*.19+.13);float br=smoothstep(.0,.012,fr)*(1.-smoothstep(.17,.185,fr))+.55*smoothstep(.215,.225,fr)*(1.-smoothstep(.25,.26,fr));
 float env=mix(.94+.06*caja,.05,uNoche);float a=min(f*1.15,mix(.42,.30,uNoche))+br*mix(.050,.016,uNoche);vec3 c=vec3(1.)*env;o=vec4(c*a,a)*(1.-uDimV);}`],
};
function programa(gl, [v, f]) {
  const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h; };
  const p = gl.createProgram(), a = mk(gl.VERTEX_SHADER, v), b = mk(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('maqueta: ' + (gl.getShaderInfoLog(a)||gl.getShaderInfoLog(b)||gl.getProgramInfoLog(p)));
  const u = {}; for (let i=0, n=gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i<n; i++) { const q = gl.getActiveUniform(p, i), k = q.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, q.name); }
  return { p, u };
}

function crear(canvas, op) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.guardar });
  if (!gl) return null;
  const P = {}; for (const k in SH) P[k] = programa(gl, SH[k]); let D = null, I = null, gMap, gVer, gVid;
  const buf = (d, t=gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const vao = fn => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const r = fn()||{}; gl.bindVertexArray(null); return { v, ...r }; };
  const at = (b, l, n, t, nz, st=0, of=0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nz, st, of); };
  const malla = (m, vert) => vao(() => { at(buf(b64(m.p, Int16Array)), 0, 4, gl.SHORT, false); vert ? at(buf(b64(m.e, Uint8Array)), 1, 4, gl.UNSIGNED_BYTE, true) : at(buf(b64(m.e, Uint16Array)), 1, 2, gl.UNSIGNED_SHORT, true); buf(b64(m.x, Uint16Array), gl.ELEMENT_ARRAY_BUFFER); return { r: m.r, n: m.i }; });
  const quad = vao(() => { at(buf(new Float32Array([-1,-1, 1,-1, -1,1, 1,1])), 0, 2, gl.FLOAT, false); });
  /* texturas */
  const tex = (src, o={}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
  const T = {};
  /* el local de quien visita: llega despues que los clientes */
  function local(datos, img) {
    D = datos; I = D.info; gMap = malla(D.map, 0); gVer = malla(D.ver, 1);
    const x0 = -I.W/2+I.T, x1 = I.W/2, zf = I.ZF, zs = I.ZS, yv = I.yv, pan = [];
    const pv = (a, b, z0, z1) => pan.push([[a,yv,z0],[b,yv,z0],[a,yv,z1],[b,yv,z1],[0,-1,0]]);
    pv(x0,-3.03,zf+.09,zs-.07); pv(-2.97,-1.08,zf+.09,zs-.07); pv(-.96,-.07,zf+.10,zf+2.23); pv(.07,.96,zf+.10,zf+2.23); pv(-1.02,1.02,zf+2.36,zs-.07); pv(1.08,2.97,zf+.09,zs-.07); pv(3.03,x1-.055,zf+.09,zs-.07);
    pan.push([[x1-.045,yv,zf+.09],[x1-.045,I.yG,zf+.09],[x1-.045,yv,zs-.07],[x1-.045,I.yG,zs-.07],[1,0,0]]);
    const vg = []; for (const [a,b,c,d,n] of pan) for (const q of [a,b,c,c,b,d]) vg.push(...q, ...n);
      gVid = vao(() => { const b = buf(new Float32Array(vg)); at(b, 0, 3, gl.FLOAT, false, 24, 0); at(b, 1, 3, gl.FLOAT, false, 24, 12); return { n: vg.length/6 }; });
    T.la = tex(img.luzA, { mip: 1 }); T.lb = tex(img.luzB, { mip: 1 }); T.ga = tex(img.sueloA); T.gb = tex(img.sueloB); return I;
  }
  /* ---------- cuadro */
  let W = 1, Hh = 1, cur = null;
  const lin = c => [c[0], c[1], c[2]];
  function talla(w, h, dpr) { const a = Math.max(2, Math.round(w*dpr)), b = Math.max(2, Math.round(h*dpr)); if (canvas.width !== a || canvas.height !== b) { canvas.width = a; canvas.height = b; } W = a; Hh = b; }
  function usar(p) { gl.useProgram(p.p); if (p.u.uBg0) { gl.uniform3fv(p.u.uBg0, S.bg0); gl.uniform3fv(p.u.uBg1, S.bg1); } if (p.u.uRes) gl.uniform2f(p.u.uRes, W, Hh); if (p.u.uVP) gl.uniformMatrix4fv(p.u.uVP, false, cur.VP); return p.u; }
  const pon = (u, i, t) => { gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  let S = null;
  let des = null;
  function dibujar(s) {
    S = s; const n = s.noche, lit = s.lit, asp = W/Hh; cur = camara(s.cam, asp);
    const dia = [mix(1, .040, n), mix(1, .047, n), mix(1, .064, n)].map(v => v*(s.exp||1)), inte = [1, .80, .57].map(v => v*mix(s.intDia??.40, 1.0, n)*(s.inte??1)), ti = s.tinta||[1, 1, 1, 0], sig = [0, 1, 2].map(i => mix([1, .86, .66][i]*.5, ti[i]*1.7+.10, ti[3])*lit*n*n);
    gl.viewport(0, 0, W, Hh); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE);
    let u = usar(P.fondo); gl.bindVertexArray(quad.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const cop = D ? s.copias||[] : [];
    if (cop.length && s.suelo !== 0) { u = usar(P.suelo); gl.uniform3f(u.uCen, s.cam.t[0], s.cam.t[1], 0); gl.uniform1f(u.uR, Math.max(60, s.cam.d*2.2)); pon(u.uGA, 0, T.ga); pon(u.uGB, 1, T.gb); gl.uniform3f(u.uGr, ...D.suelo); gl.uniform3fv(u.uInt, inte); gl.uniform3fv(u.uSig, sig); gl.uniform1i(u.uN, Math.min(12, cop.length)); const f = new Float32Array(48); cop.slice(0, 12).forEach((c, i) => f.set([c[0], c[1], c[5]??1, c[3]??1], i*4)); gl.uniform4fv(u.uCop, f); gl.uniform1f(u.uMixG, s.mix[0]); gl.uniform1f(u.uSombra, s.sombra??1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    if (cop.length) for (const [g, vert] of [[gMap, 0], [gVer, 1]]) {
      u = usar(P.malla); gl.uniform1i(u.uVert, vert); gl.uniform1f(u.uS, D.S); gl.uniform1fv(u.uLift, s.lift); gl.uniform1fv(u.uMix, s.mix); gl.uniform1fv(u.uDim, s.dim); gl.uniform3f(u.uMx, D.mx.A, D.mx.B, D.mx.C); gl.uniform3fv(u.uDia, dia); gl.uniform3fv(u.uInt, inte); gl.uniform3fv(u.uSig, sig); gl.uniform4f(u.uGeo, I.W, I.D, I.Z0, I.ZS); gl.uniform4f(u.uTinta, ti[0], ti[1], ti[2], ti[3]); gl.uniform1f(u.uFr, mix(0, 1.5, n)*lit); gl.uniform1f(u.uLimpio, (s.limpio||0)*.9); gl.uniform1f(u.uPlano, s.plano||0);
      pon(u.uLA, 0, T.la); pon(u.uLB, 1, T.lb); gl.bindVertexArray(g.v);
      for (const c of cop) { gl.uniform3f(u.uPos, c[0], c[1], c[2]||0); gl.uniform1f(u.uNiebla, c[4]||0); gl.uniform1f(u.uLuz, c[5]??1); for (let k=0;k<5;k++) if (s.dim[k] < .999 && g.r[k][1] > g.r[k][0]) gl.drawElements(gl.TRIANGLES, g.r[k][1]-g.r[k][0], gl.UNSIGNED_SHORT, g.r[k][0]*2); }
    }
    if (s.extra) s.extra(gl, cur, usar, pon, { dia, inte, sig });
    const L2 = s.lift[2], dv = s.dim[2]; gl.enable(gl.BLEND); gl.depthMask(false);
    /* vidrio */
    if (cop.length && dv < .99) { u = usar(P.vidrio); gl.bindVertexArray(gVid.v); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform3fv(u.uEye, cur.eye); gl.uniform1f(u.uNoche, n); gl.uniform1f(u.uL, L2);
    for (const c of cop) { gl.uniform1f(u.uDimV, clamp(dv+(c[4]||0))); gl.uniform3f(u.uPos, c[0], c[1], c[2]||0); gl.drawArrays(gl.TRIANGLES, 0, gVid.n); } }
    if (s.encima) s.encima(gl, cur, usar, pon, { dia, inte, sig });
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  function foto(s, w, h) {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); const W0 = W, H0 = Hh, fb = gl.createFramebuffer(), fr = gl.createFramebuffer(), rc = gl.createRenderbuffer(), rd = gl.createRenderbuffer(), rt = gl.createRenderbuffer(), ms = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
    W = w; Hh = h; dibujar(s); const vista = cur;
    gl.bindRenderbuffer(gl.RENDERBUFFER, rt); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fr); gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rt);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fr);
    const px = new Uint8Array(w*h*4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); [fb, fr].forEach(f => gl.deleteFramebuffer(f)); [rc, rd, rt].forEach(r => gl.deleteRenderbuffer(r)); W = W0; Hh = H0;
    const im = new ImageData(w, h); for (let y=0;y<h;y++) im.data.set(px.subarray((h-1-y)*w*4, (h-y)*w*4), y*w*4); for (let i=3;i<im.data.length;i+=4) im.data[i] = 255; im.vista = vista; return im;
  }
  function proy(p) { const m = cur.VP, x = m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12], y = m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13], w = m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15]; return [(x/w*.5+.5), (.5-y/w*.5), w]; }
  return { gl, canvas, talla, dibujar, foto, proy, local, get info() { return I; }, get tam() { return [W, Hh]; }, programa: s => programa(gl, s), buf, vao, at, tex, H, FONDO, quad, P };
}
const carga = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error('maqueta: ' + u); return r; };
async function imagen(u) { const b = await (await carga(u)).blob(); try { return await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (e) { return await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b); }); } }
window.Maqueta = { crear, imagen, carga, clamp, mix, smooth, b64 };
})();
/* paleta de las maquetas: nombre, color lineal, brillo, emision */
window.Maqueta.PAL=[['yeso',0.8469,0.8388,0.8308,0,0],['base',0.8469,0.8388,0.8308,0,0],['gris',0.5841,0.5906,0.5972,0.35,0],['tinta',0.0185,0.0203,0.0242,0.5,0],['luz',0.9647,0.9387,0.8714,0,1],['roble',0.6867,0.4342,0.227,0.12,0],['ambar',0.9473,0.5089,0.006,0.6,0],['rosa',0.7605,0.3968,0.4179,0,0],['cobalto',0.0284,0.1221,0.624,0.08,0],['salvia',0.2747,0.4072,0.3372,0,0],['marino',0.0232,0.0467,0.117,0,0],['camel',0.5906,0.3564,0.1714,0,0],['lila',0.4072,0.3763,0.6514,0,0],['crema',0.8714,0.7991,0.6654,0,0],['celeste',0.3968,0.6308,0.8879,0,0.75],['rojo',0.7682,0.0152,0.0242,0.3,-0.42],['fresa',0.9131,0.3813,0.4621,0.25,0],['menta',0.3813,0.7157,0.5457,0.25,0],['choco',0.147,0.0545,0.0307,0.25,0],['vainilla',0.9301,0.807,0.4793,0.25,0],['mora',0.2664,0.0782,0.2232,0.25,0],['waffle',0.7157,0.3467,0.0953,0.1,0],['baldosin',0.8879,0.3916,0.4793,0.3,0],['mostaza',0.9047,0.4621,0.0232,0.3,0],['caja',0.6867,0.0203,0.0497,0.2,0],['laton',0.7157,0.402,0.0685,0.75,0],['galleta',0.4969,0.2086,0.0595,0.1,0],['menu',0.0782,0.2747,0.8879,0,0.9],['azul',0.0203,0.0409,0.3467,0.3,0],['verde',0.2122,0.402,0.0762,0.05,0],['naranja',0.855,0.2664,0.0284,0.2,0],['tomate',0.6939,0.0545,0.0284,0.2,0],['acero',0.6514,0.6724,0.6867,0.75,0],['teal',0.0052,0.2307,0.1946,0.3,0],['limon',0.9216,0.7605,0.0742,0.3,0],['carey',0.2623,0.0723,0.0168,0.6,0],['ml',1.0,0.7913,0.0,0.22,-0.72],['coche',0.0137,0.0685,0.2423,0.95,0],['cristal',0.0168,0.0203,0.0262,1,0],['senal',1.0,0.0685,0.0116,0.1,0],['luzf',1.0,1.0,1.0,0,1.35],['led',0.4851,0.4397,0.8388,0.3,0.95],['coral',0.8879,0.162,0.107,0.3,0],['fcobalto',0.0137,0.0284,0.552,0.12,0],['fucsia',0.855,0.0497,0.2918,0.1,0],['terracota',0.6939,0.1746,0.0561,0,0],['teja',0.624,0.1946,0.0762,0.2,0],['hoja',0.0908,0.2195,0.0685,0.05,0],['agave',0.159,0.3467,0.2384,0.1,0],['piedra',0.7758,0.6939,0.5647,0,0],['granito',0.4851,0.3864,0.3325,0.2,0],['ladrillo',0.4179,0.1022,0.0545,0,0],['uva',0.0953,0.0437,0.0865,0.25,0],['glicina',0.4342,0.305,0.6584,0.12,0],['cemento',0.4621,0.4397,0.402,0.1,0],['oliva',0.2582,0.147,0.0595,0.1,0],['pizarra',0.0194,0.0212,0.0242,0.2,0],['pino',0.7682,0.4072,0.0908,0.12,0],['musgo',0.2122,0.3467,0.0976,0.05,0],['hierro',0.0123,0.0116,0.0144,0.3,0]];
/* Maqueta · piezas vivas: red de 750 modelos, barras de cinco anos, recorrido y figura que camina */
(() => {
'use strict';
const { b64, clamp, mix, smooth } = window.Maqueta;
function piezas(m, R, I) {
  const { gl, H, FONDO, programa, buf, vao, at } = m, TONO = 'vec3 alb=vec3(.845,.843,.836);';
  const W = I.W, D = I.D, Z0 = I.Z0, ZF = I.ZF;

  /* ---------- red */
  const NV = R.r.length, PX = 20, PY = 18, inst = Array.from({ length: NV }, () => []); let c = [];
  for (let i=-24;i<=24;i++) for (let j=-20;j<=24;j++) if ((i || j) && !(j === -1 && (i === 0 || i === -1))) c.push([i*PX, j*PY, Math.hypot(i*PX*.92, j*PY)]);
  c.sort((a, b) => a[2]-b[2]); c = c.slice(0, 756); let sd = 7; const rnd = () => (sd = (sd*16807)%2147483647)/2147483647;
  const pes = [5, 3, 4, 3, 3, 4, 3], tot = pes.reduce((a, b) => a+b); let prev = -1;
  for (const p of c) { let v; do { let r = rnd()*tot; v = 0; while ((r -= pes[v]) > 0) v++; } while (v === prev); prev = v; inst[v].push(p[0], p[1], rnd(), p[2]); }
  const eb = b64(R.x, Uint16Array), pb = buf(b64(R.p, Int16Array)), ub = buf(b64(R.e, Uint16Array)), xb = buf(eb, gl.ELEMENT_ARRAY_BUFFER);
  const vR = inst.map(a => { const ib = buf(new Float32Array(a)); return vao(() => { at(pb, 0, 4, gl.SHORT, false); at(ub, 1, 2, gl.UNSIGNED_SHORT, true); at(ib, 2, 4, gl.FLOAT, false); gl.vertexAttribDivisor(2, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, xb); return { n: a.length/4 }; }); });
  const VR = H+`layout(location=0) in vec4 aP;layout(location=1) in vec2 aE;layout(location=2) in vec4 aI;uniform mat4 uVP;uniform float uS,uOnda,uAlza,uNoche;uniform vec3 uEye,uFila;uniform vec4 uMalla;uniform vec2 uFog;out vec2 vE;out float vT,vOn,vF,vPul,vC;out vec3 vP;
void main(){vec3 p=aP.xyz/uS;vP=p;p.x=-p.x;vT=aP.w;vE=aE;float w=length(vec2((aI.x-uFila.z)*.92,aI.y)),d=w+aI.z*26.;vOn=smoothstep(uOnda+2.,uOnda-30.,d);float pu=(w-uOnda)/20.;vPul=exp(-pu*pu);p.xy+=aI.x/20.*uMalla.xy+aI.y/18.*uMalla.zw;p.z+=(aP.w>1.5?0.:1.)*(vPul*uAlza);
 float dd=distance(uEye,p);vF=smoothstep(uFog.x,uFog.y,dd);vC=length(aI.xy);vOn*=.50+.34*fract(aI.z*7.31);gl_Position=uVP*vec4(p,1.);if(abs(aI.y)<.5&&aI.x>uFila.x-1.&&aI.x<uFila.y+1.)gl_Position=vec4(2.,2.,2.,1.);}`;
  const pRed = programa([VR, H+FONDO+`in vec2 vE;in float vT,vOn,vF,vPul,vC;in vec3 vP;uniform sampler2D uL;uniform vec3 uDia,uVen;uniform float uNoche,uVis;out vec4 o;
void main(){float des=clamp((1.-uVis)*(1.+1.6*exp(-vC/46.)),0.,1.);if(gr(gl_FragCoord.xy)+.5<smoothstep(.06,.90,des))discard;${TONO}vec3 c;vec3 cal=vec3(1.,.77,.50);if(vT>.5){float g=smoothstep(0.,3.5,vP.z);c=mix(vec3(.30,.31,.32)+.10*g,vec3(.012,.014,.02),uNoche)+cal*(1.30*vOn*uNoche*(.62+.38*g)+.10*(1.-uNoche));}
 else{vec3 L=texture(uL,vE).rgb;L*=L;c=alb*(L.r*1.35*uDia+L.g*cal*.95*vOn*mix(.15,1.,uNoche));}
 o=vec4(mix(tono(c),fondo(),clamp(vF+des,0.,1.)),1.);}`]);
  const pTej = programa([VR, H+FONDO+`in vec2 vE;in float vT,vOn,vF,vPul,vC;in vec3 vP;uniform sampler2D uL;uniform vec3 uDia;uniform float uNoche,uVis;out vec4 o;
void main(){vec3 L=texture(uL,vE).rgb;L*=L;vec2 q=abs(vP.xy-vec2(1.4,1.8))/12.;float e=(1.-smoothstep(.72,1.,max(q.x,q.y)))*(1.-vF)*(1.-smoothstep(0.,.6,(1.-uVis)*(1.+1.6*exp(-vC/46.))));float r=mix(1.,min(L.r*1.35/1.05,1.),e*mix(1.,.6,uNoche));vec3 cal=vec3(1.,.77,.50);vec3 a=pow(L.g*cal*.30*vOn*uNoche*e+1e-5,vec3(1./2.2))*.55*e*vOn*uNoche;o=vec4(a,pow(r,1./2.2));}`]);
  function red(s, cur, usar, pon, luz) {
    if (!s.red || s.red.vis <= .002) return; const f = s.red;
    const com = u => { pon(u.uL, 3, m.tRed); gl.uniform1f(u.uS, R.S); gl.uniform1f(u.uOnda, f.onda); gl.uniform1f(u.uAlza, f.alza??2.2); gl.uniform1f(u.uNoche, s.noche); gl.uniform3fv(u.uEye, cur.eye); gl.uniform2f(u.uFog, f.niebla[0], f.niebla[1]); gl.uniform3fv(u.uDia, luz.dia); gl.uniform1f(u.uVis, f.vis); gl.uniform3f(u.uFila, ...f.fila); gl.uniform4f(u.uMalla, ...f.malla); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.SRC_ALPHA); gl.depthMask(false); com(usar(pTej)); vR.forEach((v, i) => { gl.bindVertexArray(v.v); gl.drawElementsInstanced(gl.TRIANGLES, R.r[i][3], gl.UNSIGNED_SHORT, R.r[i][2]*2, v.n); });
    gl.disable(gl.BLEND); gl.depthMask(true); com(usar(pRed)); vR.forEach((v, i) => { gl.bindVertexArray(v.v); gl.drawElementsInstanced(gl.TRIANGLES, R.r[i][1], gl.UNSIGNED_SHORT, R.r[i][0]*2, v.n); });
  }

  /* ---------- barras: 60 meses sobre la base */
  const NX = 12, NY = 5, CX = W/NX, CY = D/NY, K = .80, bd = new Float32Array(NX*NY*4), bb = gl.createBuffer();
  const cu = []; const cara = (n, p) => { for (const q of [0,1,2,2,1,3]) cu.push(...p[q], ...n); };
  cara([0,0,1], [[-.5,-.5,1],[.5,-.5,1],[-.5,.5,1],[.5,.5,1]]); cara([0,-1,0], [[-.5,-.5,0],[.5,-.5,0],[-.5,-.5,1],[.5,-.5,1]]); cara([1,0,0], [[.5,-.5,0],[.5,.5,0],[.5,-.5,1],[.5,.5,1]]); cara([-1,0,0], [[-.5,.5,0],[-.5,-.5,0],[-.5,.5,1],[-.5,-.5,1]]);
  const vB = vao(() => { const b = buf(new Float32Array(cu)); at(b, 0, 3, gl.FLOAT, false, 24, 0); at(b, 1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ARRAY_BUFFER, bb); gl.bufferData(gl.ARRAY_BUFFER, bd.byteLength, gl.DYNAMIC_DRAW); at(bb, 2, 4, gl.FLOAT, false); gl.vertexAttribDivisor(2, 1); });
  const SOM = `uniform float uH[60];uniform vec4 uGrid;const vec3 LU=vec3(-.4297,-.5406,.7277);
float alto(vec2 q){vec2 c=(q-uGrid.xy)/uGrid.zw;if(c.x<0.||c.y<0.||c.x>=12.||c.y>=5.)return 0.;vec2 f=abs(fract(c)-.5);if(f.x>${(K/2).toFixed(3)}||f.y>${(K/2).toFixed(3)})return 0.;return uH[int(c.y)*12+int(c.x)];}
float sombra(vec3 p,float j){float s=1.;float t=.02+.055*j;for(int i=0;i<76;i++){vec3 q=p+LU*t;if(q.z>3.9)break;float h=alto(q.xy);if(h>0.)s=min(s,clamp(.5+(q.z-h)/(t*.26+.05),0.,1.));if(s<.01)break;t+=.055;}return s;}`;
  const pBar = programa([H+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aI;uniform mat4 uVP;uniform vec4 uGrid;uniform float uZ;out vec3 vN,vP;out float vT,vA;flat out vec2 vC;void main(){vec2 c=uGrid.xy+(aI.xy+.5)*uGrid.zw;vC=aI.xy;vec3 p=vec3(c+aP.xy*uGrid.zw*${K},aP.z*max(aI.z,.0));vP=p;vN=aN;vT=aI.w;vA=aI.z;p.z+=uZ;gl_Position=uVP*vec4(p,1.);}`,
  H+FONDO+SOM+`in vec3 vN,vP;in float vT,vA;flat in vec2 vC;uniform float uDimB,uNiv;out vec4 o;
void main(){if(vA<.004)discard;vec3 N=normalize(vN);float k=max(dot(N,LU),0.);float s=k>0.?sombra(vP+N*.012,gr(gl_FragCoord.xy)+.5):0.;ivec2 c=ivec2(vC+.5);ivec2 v=c+ivec2(N.xy);float hn=0.;if(v.x>=0&&v.y>=0&&v.x<12&&v.y<5)hn=uH[v.y*12+v.x];
 float ao=N.z>.5?1.:mix(.42,1.,smoothstep(0.,max(hn,.35)*1.15,vP.z));float A=(.62*mix(.62,1.,step(.5,N.z))+(N.z>.5?0.:.24))*ao+.66*k*s;${TONO}
 vec3 bl=alb*A;vec3 na=vec3(1.,.105,.022)*(.42+.72*A);float w=fwidth(vP.z)+1e-4;float t=max(vT,smoothstep(uNiv-w,uNiv+w,vP.z-(N.z>.5?.004:0.)));vec3 col=mix(bl,na,clamp(t,0.,1.));o=vec4(mix(tono(col),fondo(),uDimB),1.);}`]);
  const pRec = programa([H+`layout(location=0) in vec2 aP;uniform mat4 uVP;uniform float uZ;out vec3 vP;void main(){vec2 q=vec2(1.2,${(D/2+.8).toFixed(2)})+aP*vec2(${(W/2+2.6).toFixed(2)},${(D/2+2.4).toFixed(2)});vP=vec3(q,0.);gl_Position=uVP*vec4(q,uZ,1.);}`,
  H+SOM+`in vec3 vP;uniform float uDimB;out vec4 o;void main(){float s=sombra(vP+vec3(0.,0.,.004),fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));vec2 c=(vP.xy-uGrid.xy)/uGrid.zw;float ao=1.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=floor(c)+vec2(float(i),float(j));if(b.x<0.||b.y<0.||b.x>=12.||b.y>=5.)continue;float h=uH[int(b.y)*12+int(b.x)];vec2 e=max(abs(c-b-.5)-${(K/2).toFixed(3)},0.)*uGrid.zw;ao*=1.-.42*smoothstep(0.,.5,h)*exp(-length(e)*5.5);}
 float r=mix(.60,1.,s)*ao;o=vec4(vec3(mix(pow(r,1./2.2),1.,uDimB)),1.);}`]);
  const hs = new Float32Array(60);
  function barras(s, cur, usar) {
    const b = s.barras; if (!b || b.vis <= .002) return; for (let i=0;i<60;i++) { const h = b.h[i]*b.vis; hs[i] = h; bd[i*4] = i%12; bd[i*4+1] = (i/12)|0; bd[i*4+2] = h; bd[i*4+3] = b.t[i]; }
    gl.bindBuffer(gl.ARRAY_BUFFER, bb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bd); const uni = u => { gl.uniform1fv(u.uH, hs); gl.uniform4f(u.uGrid, -W/2, 0, CX, CY); gl.uniform1f(u.uZ, Z0+.004); gl.uniform1f(u.uDimB, s.dim[0]); if (u.uNiv) gl.uniform1f(u.uNiv, b.nivel*b.vis); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.depthMask(false); uni(usar(pRec)); gl.bindVertexArray(m.quad.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); gl.depthMask(true);
    uni(usar(pBar)); gl.bindVertexArray(vB.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, 60);
  }

  /* ---------- recorrido: la rutina de apertura dibujada en el piso */
  const PT = [[0,-.55],[0,1.9],[2.02,1.9],[2.02,3.82],[-2.55,3.82],[-2.55,3.78],[2.02,3.82],[.5,3.82],[2.32,3.82],[2.32,1.62],[.32,1.62],[.32,.28]];
  const EST = [[-2.55,3.82],[2.02,3.82],[.5,3.82],[.5,3.82],[.32,.28]];
  function redondea(p, r) { const o = [p[0]]; for (let i=1;i<p.length-1;i++) { const a = p[i-1], b = p[i], c = p[i+1], l1 = Math.hypot(a[0]-b[0], a[1]-b[1]), l2 = Math.hypot(c[0]-b[0], c[1]-b[1]), q = Math.min(r, l1/2, l2/2); if (q < .02) { o.push(b); continue; } const s = [b[0]+(a[0]-b[0])/l1*q, b[1]+(a[1]-b[1])/l1*q], e = [b[0]+(c[0]-b[0])/l2*q, b[1]+(c[1]-b[1])/l2*q]; for (let k=0;k<=7;k++) { const t = k/7, u = 1-t; o.push([u*u*s[0]+2*u*t*b[0]+t*t*e[0], u*u*s[1]+2*u*t*b[1]+t*t*e[1]]); } } o.push(p[p.length-1]); return o; }
  /* tramos separados para que ida y vuelta no se pisen */
  const TR = [[[0,-.9],[0,1.86],[2.1,1.86],[2.1,3.90],[-2.55,3.90]], [[-2.55,3.90],[-2.55,3.74],[2.02,3.74]], [[2.02,3.74],[2.02,3.60],[.5,3.60]], [[.5,3.60],[.5,3.60]], [[.5,3.60],[1.94,3.60],[1.94,2.02],[.24,2.02],[.24,.30]]];
  let lin = [], cor = [0]; TR.forEach((t, i) => { const q = i === 3 ? [t[0]] : redondea(t, .34); for (const p of q) if (!lin.length || Math.hypot(p[0]-lin[lin.length-1][0], p[1]-lin[lin.length-1][1]) > .004) lin.push([...p]); cor.push(lin.length-1); });
  const acc = [0]; for (let i=1;i<lin.length;i++) acc.push(acc[i-1]+Math.hypot(lin[i][0]-lin[i-1][0], lin[i][1]-lin[i-1][1])); const LT = acc[acc.length-1], hitos = cor.map(i => acc[i]/LT);
  const rb = []; for (let i=0;i<lin.length;i++) { const a = lin[Math.max(0, i-1)], b = lin[Math.min(lin.length-1, i+1)], l = Math.hypot(b[0]-a[0], b[1]-a[1])||1, n = [-(b[1]-a[1])/l, (b[0]-a[0])/l]; for (const s of [-1, 1]) rb.push(lin[i][0]+n[0]*s*.075, lin[i][1]+n[1]*s*.075, acc[i], s); }
  const vL = vao(() => { at(buf(new Float32Array(rb)), 0, 4, gl.FLOAT, false); return { n: rb.length/4 }; });
  const pRut = programa([H+`layout(location=0) in vec4 aP;uniform mat4 uVP;uniform float uZ;out vec2 vL;void main(){vL=aP.zw;gl_Position=uVP*vec4(aP.xy,uZ,1.);}`, H+FONDO+`in vec2 vL;uniform float uAv,uVis;out vec4 o;void main(){if(vL.x>uAv)discard;float w=fwidth(vL.y);float a=1.-smoothstep(.56-w,.56+w,abs(vL.y));float c=smoothstep(uAv-1.3,uAv,vL.x);vec3 k=mix(vec3(1.,.29,.11),vec3(1.,.42,.22),c);a*=uVis;o=vec4(k*a,a);}`]);
  function punto(t) { const d = clamp(t)*LT; let i = 1; while (i < acc.length-1 && acc[i] < d) i++; const k = (d-acc[i-1])/Math.max(1e-6, acc[i]-acc[i-1]), a = lin[i-1], b = lin[i]; return [mix(a[0], b[0], k), mix(a[1], b[1], k), Math.atan2(b[0]-a[0], -(b[1]-a[1]))]; }
  /* figura */
  const C = R.cam, vC = vao(() => { at(buf(b64(C.p, Int16Array)), 0, 4, gl.SHORT, false); buf(b64(C.x, Uint16Array), gl.ELEMENT_ARRAY_BUFFER); return { n: C.i }; });
  const pFig = programa([H+`layout(location=0) in vec4 aP;uniform mat4 uVP;uniform vec4 uT;uniform float uS;out float vL;void main(){vec3 p=aP.xyz/uS;float c=cos(uT.w),s=sin(uT.w);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)+uT.xyz;float l=aP.w/255.;vL=l*l*1.35;gl_Position=uVP*vec4(p,1.);}`, H+FONDO+`in float vL;uniform vec3 uCol;uniform float uDimB;out vec4 o;void main(){o=vec4(mix(tono(uCol*vL),fondo(),uDimB),1.);}`]);
  const pBlob = programa([H+`layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec4 uT;out vec2 vP;void main(){vP=aP;gl_Position=uVP*vec4(uT.xy+vec2(.16,.20)+aP*vec2(.62,.62),uT.z,1.);}`, H+`in vec2 vP;uniform float uDimB;out vec4 o;void main(){float d=length(vP);float r=1.-.30*(1.-smoothstep(.05,1.,d))*(1.-uDimB);o=vec4(vec3(r),1.);}`]);
  let ang = 0;
  function ruta(s, cur, usar) {
    const r = s.ruta; if (!r || r.vis <= .002) return; const z = ZF+s.lift[1], dm = clamp(1-r.vis+s.dim[1]);
    if (r.linea !== 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); let u = usar(pRut); gl.uniform1f(u.uZ, z+.012); gl.uniform1f(u.uAv, r.p*LT); gl.bindVertexArray(vL.v); gl.depthFunc(gl.GREATER); gl.uniform1f(u.uVis, .20*(1-dm)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, vL.n); gl.depthFunc(gl.LEQUAL); gl.uniform1f(u.uVis, 1-dm); gl.drawArrays(gl.TRIANGLE_STRIP, 0, vL.n); gl.disable(gl.BLEND); gl.depthMask(true); }
    const q = punto(r.p); let da = q[2]-ang; da = Math.atan2(Math.sin(da), Math.cos(da)); ang += da*(r.salto ? 1 : .22);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.depthMask(false); let u = usar(pBlob); gl.uniform4f(u.uT, q[0], q[1], z+.008, 0); gl.uniform1f(u.uDimB, dm); gl.bindVertexArray(m.quad.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); gl.depthMask(true);
    u = usar(pFig); gl.uniform4f(u.uT, q[0], q[1], z+.01, ang); gl.uniform1f(u.uS, C.S); gl.uniform1f(u.uDimB, dm); gl.uniform3f(u.uCol, 1.0, .15, .038); gl.bindVertexArray(vC.v); gl.drawElements(gl.TRIANGLES, vC.n, gl.UNSIGNED_SHORT, 0); }
  return { red, barras, ruta, hitos, estaciones: EST, punto, largo: LT, rejilla: [CX, CY] };
}
window.Maqueta.piezas = piezas;
})();
/* Maqueta · vitrina: los seis clientes y la base vacia, en la misma escala y con la misma luz.
   La arquitectura es blanca; el color lo trae cada negocio y llega cuando llega el negocio. */
(() => {
'use strict';
const { clamp, mix, smooth } = window.Maqueta, PAL = window.Maqueta.PAL, NP = PAL.length, IX = k => PAL.findIndex(p => p[0] === k), RAD = Math.PI/180;
const ORDEN = ['tuyo', 'totto', 'cremhelado', 'frida', 'sodexo', 'beiked', 'saju', 'dolcefina', 'tucarro'], CELDA = { totto: 0, cremhelado: 1, beiked: 2, sodexo: 3, saju: 4, tucarro: 5, tuyo: 6, frida: 7, dolcefina: 8 }, S = 2000;

/* ---------- lectura: gzip + diferencias */
async function abre(o, map) {
  const t = atob(o.b), u = new Uint8Array(t.length); for (let i=0;i<t.length;i++) u[i] = t.charCodeAt(i);
  const d = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = o.n; let p = 0;
  const planos = (c, out, st) => { for (let k=0;k<c;k++) { let a = 0; for (let i=0;i<n;i++) { const z = d[p+i]|d[p+n+i]<<8|d[p+2*n+i]<<16; a += z&1 ? -((z+1)>>1) : z>>1; out[i*st+k] = a; } p += 3*n; } };
  const bytes = (c, out, st, of=0) => { for (let k=0;k<c;k++) { let a = 0; for (let i=0;i<n;i++) { a = (a+d[p+i])&255; out[i*st+k+of] = a; } p += n; } };
  const P = new Int16Array(n*4), N = new Uint8Array(n*4), M = new Uint8Array(n), X = new Uint16Array(o.i), r = { P, N: new Int8Array(N.buffer), X }; planos(3, P, 4); bytes(3, N, 4); bytes(1, M, 1); for (let i=0;i<n;i++) P[i*4+3] = M[i];
  if (map) { r.U = new Uint16Array(n*2); planos(2, r.U, 2); } else { r.A = new Uint8Array(n*4); r.B = new Uint8Array(n*4); bytes(3, r.A, 4); bytes(3, r.B, 4); }
  let h = 0; const m = o.i; for (let i=0;i<m;i++) { const z = d[p+i]|d[p+m+i]<<8; X[i] = h-z; if (!z) h++; } return r;
}

function vitrina(m) {
  const { gl, H, FONDO, programa, buf, vao, at, tex, quad, P: PG } = m, M = {}, T = {};
  const pal = new Float32Array(NP*4), emi = new Float32Array(NP); PAL.forEach((q, i) => { pal.set([q[1], q[2], q[3], q[4]], i*4); emi[i] = q[5]; });
  const pro = programa([H+`layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aE;layout(location=3) in vec4 aF;
uniform mat4 uVP;uniform vec3 uPos;uniform vec4 uGiro;uniform bool uVert;out vec3 vW,vN,vQ;out vec4 vE,vF;flat out int vK;
void main(){vec3 p=aP.xyz/${S.toFixed(1)},n=aN.xyz;int k=int(aP.w+.5);vW=p;
if(uGiro.w!=0.){vec2 d=p.xy-uGiro.xy;if(dot(d,d)<uGiro.z&&(uVert?(k!=${IX('yeso')}&&p.z<2.1):(p.z>.41&&p.z<.48))){float c=cos(uGiro.w),s=sin(uGiro.w);p.xy=uGiro.xy+vec2(c*d.x-s*d.y,s*d.x+c*d.y);n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);}}
vN=n;vE=aE;vF=aF;vK=k;vQ=p+uPos;gl_Position=uVP*vec4(vQ,1.);}`,
H+FONDO+`in vec3 vW,vN,vQ;in vec4 vE,vF;flat in int vK;uniform sampler2D uL;uniform bool uVert;uniform vec4 uPal[${NP}];uniform float uEmi[${NP}];uniform vec3 uEye,uDia,uInt;uniform float uMarca,uNoche,uLuz,uNiebla,uOrilla,uFund,uEnR;uniform vec4 uLosa,uEnc,uEnP,uEnQ;out vec4 o;
const vec3 LU=vec3(.2126,.7152,.0722),BL=vec3(.845,.843,.836);
float raya(float x,float w){float d=.5-abs(fract(x)-.5),f=fwidth(x);return (1.-smoothstep(w,w+f*1.2,d))*min(1.,w*2.4/max(f,1e-5)+.35);}
float azar(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* encendido: uEnc = origen y escala del recorrido del frente, uEnP = (frente, borde, filas, radial), uEnQ = (nivel apagado, cresta, cola, segundos por unidad si parpadea), uEnR = cercania */
float enc(){if(uEnP.x>50.)return mix(uEnQ.x,1.,uEnR);vec2 r=(vW.xy-uEnc.xy)*uEnc.zw;float s=uEnP.w>.5?length(r):r.x+r.y;if(uEnP.z>.5)s=(floor(s*uEnP.z)+.5)/uEnP.z;
float e=uEnP.x-s,on=smoothstep(0.,uEnP.y,e);if(uEnQ.w>0.){float tl=e*uEnQ.w,az=azar(vec2(floor(s*37.)+1.,5.));on*=(tl<.06||tl>.12+.10*az)?1.:.15;}
return mix(uEnQ.x,1.,on*uEnR)*(1.+uEnQ.y*on*exp(-max(e,0.)/uEnQ.z));}
void main(){float lz=uLuz*enc();vec3 A,B;if(uVert){A=vE.rgb;B=vF.rgb;}else{A=texture(uL,vec2(vE.x*.5,vE.y)).rgb;B=texture(uL,vec2(vE.x*.5+.5,vE.y)).rgb;}A*=A*1.5;B*=B*2.2;
vec4 pm=uPal[vK];float em=uEmi[vK];bool osc=vK==${IX('tinta')}||vK==${IX('cristal')},luz=vK==${IX('luz')}||vK==${IX('luzf')},yo=vK==${IX('senal')};float q=yo?1.:uMarca;
vec3 N=normalize(vN);
if(vK==${IX('baldosin')}){vec2 u=abs(N.z)>.6?vW.xy*vec2(9.,9.):vec2((abs(N.x)>abs(N.y)?vW.y:vW.x)*9.,vW.z*4.6);vec2 f=fwidth(u);float v=1.-smoothstep(.25,.75,max(f.x,f.y));float h=azar(floor(u)+floor(vec2(N.x*3.,N.y*5.)));vec2 g=min(fract(u),1.-fract(u));float j=1.-smoothstep(.02,.02+max(f.x,f.y)+.03,min(g.x,g.y*2.));pm.rgb*=mix(1.,.90+.20*h,v);pm.rgb=mix(pm.rgb,pm.rgb*1.16+.03,j*v*.6);}
if(vK==${IX('ladrillo')}||vK==${IX('teja')}){bool la=vK==${IX('ladrillo')};vec2 u=la?vec2((abs(N.x)*abs(N.y)>.2?(vW.x-vW.y)*.7071:abs(N.x)>abs(N.y)?vW.y:vW.x)*4.4,vW.z*13.):vW.xy*3.4;if(la)u.x+=.5*mod(floor(u.y),2.);vec2 f=fwidth(u);if(la)f.x=min(f.x,.5);float mf=max(f.x,f.y),v=1.-smoothstep(.30,.90,mf),h=azar(floor(u)+3.);vec2 g=min(fract(u),1.-fract(u));float an=la?.075:.022,j=1.-smoothstep(an,an+mf+.02,la?min(g.x*3.,g.y):min(g.x,g.y));pm.rgb*=mix(1.,.84+.32*h,v);pm.rgb=mix(pm.rgb,mix(pm.rgb*1.1,vec3(.66,.60,.52),la?.42:.5),j*v*(la?.55:.62));}
vec3 alb=mix(osc?vec3(.50,.505,.51):BL,pm.rgb,q);
if(vK==${IX('base')}&&N.z>.9){float d=step(uLosa.x,vW.x)*step(vW.x,uLosa.y)*step(uLosa.z,vW.y)*step(vW.y,uLosa.w);alb*=1.-.10*clamp(raya(vW.x/1.68,.0035)+raya((vW.y+.05)/1.75,.0032),0.,1.)*(1.-d);}
float l=dot(A,LU);A*=pow(max(l,1e-4),.42);float lA=dot(A,LU);A=mix(vec3(lA),A,.35+.65*q);B=mix(vec3(dot(B,LU)),B,q);
A*=1.-.05*smoothstep(7.,-8.,vW.x)-.045*(1.-smoothstep(-.5,5.,vW.z))-.085*smoothstep(-3.,6.,vW.x)*clamp(-N.y,0.,1.);
vec3 c=alb*(A*uDia+B*uInt*lz);
vec3 V=normalize(uEye-vQ);if(dot(N,V)<0.)N=-N;float nv=clamp(dot(N,V),0.,1.),br=pm.a*mix(.3,1.,q),F=.04+.96*pow(1.-nv,5.);vec3 R=reflect(-V,N);
float cie=mix(.34,.92,smoothstep(-.10,.75,R.z)),caja=smoothstep(.80,.95,dot(R,vec3(.497,-.417,.761)));vec3 env=(vec3(cie)+2.2*caja)*uDia*smoothstep(0.,.5,lA)+B*uInt*lz*(.55+1.1*smoothstep(.45,.8,R.z));
float ref=min(1.,F*br*1.35);c=c*(1.-ref)+env*ref;
if(em>0.){vec3 e=luz?mix(vec3(1.),vec3(1.,.93,.82),uNoche):mix(vec3(.8),pm.rgb,q);c+=e*em*mix(.22,1.12,uNoche)*lz;}else if(em<0.)c+=pm.rgb*(-em)*uNoche*lz*q*mix(.70,1.,clamp(-N.y,0.,1.));
if(yo)c+=pm.rgb*.55*uNoche;
if(uFund>.5&&gr(gl_FragCoord.xy)+.5<smoothstep(.10,.92,uNiebla))discard;float x=gl_FragCoord.x/uRes.x,or=uOrilla*(1.-smoothstep(.0,.20,min(x,1.-x)));o=vec4(mix(tono(c),fondo(),clamp(uNiebla+or,0.,1.)),1.);}`]);
  /* huella en el suelo: sombra que multiplica y luz que se suma */
  const huella = programa([H+`layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec3 uPos;uniform vec3 uG;out vec2 vU;void main(){vU=aP*.5+.5;gl_Position=uVP*vec4(uG.xy+aP*uG.z*.5+uPos.xy,0.,1.);}`,
H+FONDO+`in vec2 vU;uniform sampler2D uT;uniform vec2 uC;uniform vec3 uInt;uniform float uNoche,uLuz,uVis;out vec4 o;void main(){vec3 L=texture(uT,(uC+clamp(vU,.004,.996))*vec2(.2,.5)).rgb;L*=L;vec2 e=min(vU,1.-vU);float k=smoothstep(0.,.14,min(e.x,e.y))*uVis,el=1.-smoothstep(.22,.98,length((vU-.5)*2.));el*=el*(3.-2.*el);
float r=mix(1.,pow(min(L.r*1.3*1.012,1.),1.25),k*mix(1.,.7,uNoche));vec3 a=pow(L.g*.4*uInt*uLuz*uNoche*.62*el+1e-7,vec3(1./2.2))*smoothstep(0.,.03,L.g*el)*uVis;o=vec4(a,pow(r,1./2.2));}`]);
  const marca = programa([H+`layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec3 uPos;uniform vec4 uQ;uniform vec2 uT;uniform vec4 uUV;out vec2 vU;void main(){float c=cos(uQ.w),s=sin(uQ.w);vec2 d=aP*uT*.5;vU=mix(uUV.xy,uUV.zw,vec2(aP.x*.5+.5,.5-aP.y*.5));gl_Position=uVP*vec4(vec3(uQ.x+d.x*c,uQ.y+d.x*s,uQ.z+d.y)+uPos,1.);}`,
H+FONDO+`in vec2 vU;uniform sampler2D uL;uniform vec3 uDia,uInt;uniform float uNoche,uLuz,uVis,uNiebla,uOrilla,uInv,uAmb,uEmi;out vec4 o;void main(){vec4 t=texture(uL,vU,-.6);float a=t.a*uVis;if(a<.004)discard;vec3 c=pow(t.rgb,vec3(2.2));float l=dot(c,vec3(.2126,.7152,.0722)),cr=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),k=uInv*uNoche*(1.-smoothstep(.15,.40,l))*(1.-smoothstep(.04,.14,cr));
vec3 d=c*(uDia*1.0+uInt*uLuz*uAmb)+c*uEmi*uNoche*uLuz;d=mix(d,vec3(1.,.97,.92)*uLuz,k);float x=gl_FragCoord.x/uRes.x,or=uOrilla*(1.-smoothstep(.0,.20,min(x,1.-x)));o=vec4(mix(tono(d),fondo(),clamp(uNiebla+or,0.,1.))*a,a);}`]);
  const tinte = programa([H+`layout(location=0) in vec3 aP;uniform mat4 uVP;uniform vec3 uPos;void main(){gl_Position=uVP*vec4(aP+uPos,1.);}`, H+`uniform vec3 uC;out vec4 o;void main(){o=vec4(uC,1.);}`]);
  const LG = { totto: [1, 0, .9], saju: [1, 0, .9], sodexo: [0, .95, 0], mercadolibre: [0, .3, 0], beiked: [0, 0, 1.15], cremhelado: [0, .1, .95], frida: [0, .1, 1.05], dolcefina: [0, .1, 1.05] };

  /* ---------- plano de obra: la base vacia trae dibujado lo que viene */
  const LN = []; { const caj = (a, b, c, d) => LN.push([[a,c],[b,c],[b,d],[a,d],[a,c]]), cir = (x, y, r, a0=0, a1=360, n=30) => LN.push(Array.from({ length: n+1 }, (_, i) => { const t = (a0+(a1-a0)*i/n)*RAD; return [x+r*Math.cos(t), y+r*Math.sin(t)]; }));
    LN.push([[-1.05,0],[-5,0],[-5,6.4],[5,6.4],[5,0],[1.05,0]]); LN.push([[-1.05,.18],[-4.78,.18],[-4.78,6.18],[4.78,6.18],[4.78,.18],[1.05,.18]]); LN.push([[-1.05,0],[-1.05,.18]]); LN.push([[1.05,0],[1.05,.18]]);
    LN.push([[-1.05,.18],[-1.05,1.2]]); cir(-1.05, .18, 1.02, 90, 0, 18); LN.push([[1.05,.18],[1.05,1.2]]); cir(1.05, .18, 1.02, 90, 180, 18);
    LN.push([[-4.78,4.75],[2.55,4.75],[2.55,4.87],[-4.78,4.87]]); LN.push([[4.78,4.75],[3.55,4.75],[3.55,4.87],[4.78,4.87]]); LN.push([[2.55,4.87],[2.55,5.85]]); cir(2.55, 4.87, .98, 90, 0, 14);
    caj(-2.9, 1.5, 2.75, 3.4); caj(-3.3, 1.35, 4.15, 4.75); caj(1.62, 2.42, 4.0, 4.75); caj(-4.78, -4.44, 1.55, 4.35); caj(-4.6, 1.6, 5.75, 6.18);
    for (const [x, y] of [[-3.35,1.0],[3.5,1.05],[3.5,2.95]]) { cir(x, y, .40); cir(x-.6, y, .185, 0, 360, 16); cir(x+.6, y, .185, 0, 360, 16); } }
  const lv = [], li = []; let LT = 0; { let ac = 0; LN.forEach((L, q) => { let a = 0, pr = -1; L.forEach((p, i) => { const A = L[Math.max(0, i-1)], B = L[Math.min(L.length-1, i+1)]; let dx = B[0]-A[0], dy = B[1]-A[1], l = Math.hypot(dx, dy)||1, mi = 1; if (i && i < L.length-1) { const u = [p[0]-A[0], p[1]-A[1]], lu = Math.hypot(...u)||1; mi = 1/Math.max(.4, Math.abs((u[0]*dx+u[1]*dy)/lu/l)); } if (i) a += Math.hypot(p[0]-A[0], p[1]-A[1]); const k = lv.length/6; for (const s of [-1, 1]) lv.push(p[0], p[1], -dy/l*s*mi, dx/l*s*mi, a, q); if (pr >= 0) li.push(pr, pr+1, k, k, pr+1, k+1); pr = k; }); ac = Math.max(ac, a); }); LT = ac; }
  const vLin = vao(() => { const b = buf(new Float32Array(lv)); at(b, 0, 4, gl.FLOAT, false, 24, 0); at(b, 1, 2, gl.FLOAT, false, 24, 16); buf(new Uint16Array(li), gl.ELEMENT_ARRAY_BUFFER); return { n: li.length }; });
  const pLin = programa([H+`layout(location=0) in vec4 aP;layout(location=1) in vec2 aL;uniform mat4 uVP;uniform vec3 uPos;uniform float uG,uZ;out float vA;void main(){vA=aL.x;gl_Position=uVP*vec4(uPos+vec3(aP.xy+aP.zw*uG,uZ),1.);}`, H+FONDO+`in float vA;uniform float uAv,uVis,uNoche,uNiebla,uOrilla;out vec4 o;void main(){if(vA>uAv)discard;vec3 c=mix(vec3(1.,.29,.11),vec3(1.,.40,.20),uNoche);float x=gl_FragCoord.x/uRes.x,or=uOrilla*(1.-smoothstep(.0,.20,min(x,1.-x)));float a=uVis*(1.-clamp(uNiebla+or,0.,1.));o=vec4(c*a,a);}`]);
  /* contorno de la base, para encontrarla de lejos */
  const CO = []; { const bx = 6.7, y0 = -4.1, y1 = 7.5, r = .42, p = []; for (const [sx, sy, a0] of [[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]]) for (let i=0;i<=6;i++) { const a = (a0+90*i/6)*RAD; p.push([sx*(bx-r)+r*Math.cos(a), (sy > 0 ? y1-r : y0+r)+r*Math.sin(a), Math.cos(a), Math.sin(a)]); } p.push(p[0]); for (const q of p) for (const s of [0, 1]) CO.push(q[0], q[1], q[2]*s, q[3]*s, 0, 0); }
  const vCon = vao(() => { const b = buf(new Float32Array(CO)); at(b, 0, 4, gl.FLOAT, false, 24, 0); at(b, 1, 2, gl.FLOAT, false, 24, 16); return { n: CO.length/6 }; });

  /* ---------- carga */
  const mo = o => vao(() => { at(buf(o.P), 0, 4, gl.SHORT, false); at(buf(o.N), 1, 4, gl.BYTE, true); if (o.U) at(buf(o.U), 2, 2, gl.UNSIGNED_SHORT, true); else { at(buf(o.A), 2, 4, gl.UNSIGNED_BYTE, true); at(buf(o.B), 3, 4, gl.UNSIGNED_BYTE, true); } buf(o.X, gl.ELEMENT_ARRAY_BUFFER); return { n: o.X.length }; });
  async function pon1(k, datos, img) {
    const [a, b] = await Promise.all([abre(datos.map, 1), abre(datos.ver, 0)]), q = { k, map: mo(a), ver: mo(b), luz: tex(img, { mip: 1 }), losa: datos.losa, logos: datos.logos, ap: 0 };
    const v = [], v2 = []; for (const g of datos.vid) { const [a, b, c, d] = g.p, u = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], w = [c[0]-a[0], c[1]-a[1], c[2]-a[2]], n = [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]], l = Math.hypot(...n)||1; for (const p of [a, b, c, c, b, d]) (g.t ? v2 : v).push(...p, n[0]/l, n[1]/l, n[2]/l); if (g.t) q.tin = PAL[IX(g.t)]; }
    const vd = [...v, ...v2]; if (vd.length) q.vid = vao(() => { const b = buf(new Float32Array(vd)); at(b, 0, 3, gl.FLOAT, false, 24, 0); at(b, 1, 3, gl.FLOAT, false, 24, 12); return { n: vd.length/6, t0: v.length/6, tn: v2.length/6 }; });
    M[k] = q; return q;
  }
  const comunes = (logos, suelo) => { if (logos) T.lg = tex(logos, { mip: 1 }); if (suelo) T.su = tex(suelo); };

  /* ---------- dibujo. cada ejemplar: { k, x, y, marca, luz, niebla } y, si esta encendiendo, fir: { enc, enp, enq, rampa, giro } */
  const E0 = [0, 0, 0, 0], E1 = [99, 1, 0, 0], E2 = [1, 0, 1, 0];
  const vis = L => L.filter(e => M[e.k] && (e.niebla||0) < .995);
  function opaco(L, s, cur, usar, pon, z) {
    L = vis(L); if (!L.length) return; const or = s.orilla||0; let u;
    if (T.su) { u = usar(huella); gl.bindVertexArray(quad.v); pon(u.uT, 0, T.su); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.SRC_ALPHA); gl.depthMask(false); gl.uniform3f(u.uG, 0, 1.7, 30); gl.uniform3fv(u.uInt, z.inte); gl.uniform1f(u.uNoche, s.noche);
      for (const e of L) { const c = CELDA[e.k]; gl.uniform2f(u.uC, c%5, Math.floor(c/5)); gl.uniform3f(u.uPos, e.x, e.y, 0); gl.uniform1f(u.uLuz, e.luzM??e.luz??1); gl.uniform1f(u.uVis, e.huella ?? (s.funde ? 1-smooth(0, .7, e.niebla||0) : 1-(e.niebla||0))); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.depthMask(true); gl.disable(gl.BLEND); }
    u = usar(pro); gl.uniform4fv(u.uPal, pal); gl.uniform1fv(u.uEmi, emi); gl.uniform3fv(u.uEye, cur.eye); gl.uniform3fv(u.uDia, z.dia); gl.uniform3fv(u.uInt, z.inte); gl.uniform1f(u.uNoche, s.noche); gl.uniform1f(u.uOrilla, or); gl.uniform1f(u.uFund, s.funde ? 1 : 0);
    for (const e of L) { const q = M[e.k], f = e.fir; pon(u.uL, 0, q.luz); gl.uniform3f(u.uPos, e.x, e.y, 0); gl.uniform1f(u.uMarca, e.marca??1); gl.uniform1f(u.uLuz, e.luz??1); gl.uniform1f(u.uNiebla, e.niebla||0); gl.uniform4f(u.uLosa, ...q.losa);
      gl.uniform4fv(u.uEnc, f ? f.enc : E0); gl.uniform4fv(u.uEnP, f ? f.enp : E1); gl.uniform4fv(u.uEnQ, f ? f.enq : E2); gl.uniform1f(u.uEnR, f ? f.rampa : 1); gl.uniform4fv(u.uGiro, f && f.giro || E0);
      if (!e.sinBase) { gl.uniform1i(u.uVert, 0); gl.bindVertexArray(q.map.v); gl.drawElements(gl.TRIANGLES, q.map.n, gl.UNSIGNED_SHORT, 0); } if (e.k !== 'tuyo' || (s.figura??1) > .5) { gl.uniform1i(u.uVert, 1); gl.bindVertexArray(q.ver.v); gl.drawElements(gl.TRIANGLES, q.ver.n, gl.UNSIGNED_SHORT, 0); } }
  }
  function encima(L, s, cur, usar, pon, z, w, h) {
    L = vis(L); if (!L.length && !(s.plano2 > .01)) return; gl.enable(gl.BLEND); gl.depthMask(false); let u; const or = s.orilla||0;
    const tu = s.plano2 > .01 && s.tuyo; if (tu && !(tu.niebla > .98)) { const px = 2*s.cam.d*Math.tan(s.cam.fov*RAD/2)/h; u = usar(pLin); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform3f(u.uPos, tu.x, tu.y, 0); gl.uniform1f(u.uNoche, s.noche); gl.uniform1f(u.uNiebla, tu.niebla||0); gl.uniform1f(u.uOrilla, or); gl.uniform1f(u.uVis, s.plano2*mix(1, .85, s.noche)); gl.uniform1f(u.uZ, .3045); gl.uniform1f(u.uG, Math.max(.014, px*.62)); gl.uniform1f(u.uAv, (tu.trazo??1)*LT); gl.bindVertexArray(vLin.v); gl.drawElements(gl.TRIANGLES, vLin.n, gl.UNSIGNED_SHORT, 0);
      const c = s.contorno||0; if (c > .01) { gl.uniform1f(u.uAv, 1); gl.uniform1f(u.uVis, c); gl.uniform1f(u.uZ, .3045); gl.uniform1f(u.uG, Math.max(.10, px*2.4)); gl.bindVertexArray(vCon.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, vCon.n); } }
    if (T.lg) { u = usar(marca); gl.bindVertexArray(quad.v); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pon(u.uL, 0, T.lg); gl.uniform3fv(u.uDia, z.dia); gl.uniform3fv(u.uInt, z.inte); gl.uniform1f(u.uNoche, s.noche); gl.uniform1f(u.uOrilla, or);
      for (const e of L) { const v = (e.marca??1)*(e.marca??1)*(s.funde ? 1-smooth(.02, .6, e.niebla||0) : 1); if (v < .01) continue; for (const g of M[e.k].logos) { const [i, a, em] = LG[g.k]; gl.uniform3f(u.uPos, e.x, e.y, 0); gl.uniform4f(u.uQ, g.p[0], g.p[1], g.p[2], g.p[5]); gl.uniform2f(u.uT, g.p[3], g.p[4]); gl.uniform4f(u.uUV, ...g.uv); gl.uniform1f(u.uInv, i); gl.uniform1f(u.uAmb, a); gl.uniform1f(u.uEmi, em); gl.uniform1f(u.uLuz, e.luzM??e.luz??1); gl.uniform1f(u.uVis, v); gl.uniform1f(u.uNiebla, e.niebla||0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } } }
    const og = x => { const a = x/(w||1); return a; };
    for (const e of L) { const q = M[e.k]; if (!q.vid) continue; gl.bindVertexArray(q.vid.v); const nb = clamp((e.niebla||0)+(e.lado||0)*or);
      if (q.vid.tn) { u = usar(tinte); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.uniform3f(u.uPos, e.x, e.y, 0); const f = (e.marca??1)*(1-nb); gl.uniform3f(u.uC, ...[1, 2, 3].map(i => mix(1, Math.pow(q.tin[i], 1/2.2), f))); gl.drawArrays(gl.TRIANGLES, q.vid.t0, q.vid.tn); }
      u = usar(PG.vidrio); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform3fv(u.uEye, cur.eye); gl.uniform1f(u.uNoche, s.noche); gl.uniform1f(u.uL, 0); gl.uniform1f(u.uDimV, nb); gl.uniform3f(u.uPos, e.x, e.y, 0); gl.drawArrays(gl.TRIANGLES, 0, q.vid.n); }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  return { M, ORDEN, pon1, comunes, opaco, encima, largo: LT };
}
Object.assign(window.Maqueta, { vitrina, CLIENTES: ORDEN });
})();
/* Maqueta · guion: la portada se desliza de un cliente a otro; al bajar, la camara sube hasta la red,
   encuentra la base vacia y ahi se construye el local de quien visita */
(() => {
'use strict';
const Q = window.Maqueta, { clamp, mix, smooth } = Q, RAD = Math.PI/180, CL = Q.CLIENTES, N = CL.length;
const D0 = [.960,.957,.948], D1 = [.902,.898,.888], N0 = [.047,.046,.049], N1 = [.030,.031,.036];
const BASE = { tx:0, ty:0, tz:2.6, d:30, yaw:0, pitch:2.2, fov:22, sx:0, sy:0, noche:0, l1:0, l2:0, l3:0, mx:0, d0:0, d1:0, d2:0, d3:0, d4:0, plano:0, barras:0, ruta:0, redv:0, onda:-60, lit:1, inte:.42, n0:230, n1:620, cop:1, paso:14.4, reparto:0, velo:0, som:1,
  vit:0, gx:0, rep:0, vec:1, foc:0, ori:0, fig:0, pla:0, con:0, tin:0, nf:1 };
const PARAMS = Object.keys(BASE);
const PSI = -33, CS = Math.cos(PSI*RAD), SN = Math.sin(PSI*RAD), PH = 20.6, PX = 20;          // fila de la portada, paralela a la pantalla; luego, celdas de la red
const lugar = (j, r) => [mix(j*PH*CS, j*PX, r), mix(j*PH*SN, 0, r)], mod = i => ((i%N)+N)%N;
const RED5 = [[0, 0], [-17, 0], [-34, 0], [-8.5, 27], [-25.5, 27]];
const PLAZA = [[0, 0], [16, 0], [8, 21], [-8, 21], [24, 21], [0, 42], [16, 42], [-16, 42], [32, 42]];
const sitio = (i, p) => { const a = RED5[i] || [-i*p.paso, 0]; return [mix(-i*p.paso, a[0], p.reparto), mix(0, a[1], p.reparto)]; };
const NIVEL = 1.15, OFF = [4.4, 10.4, 15.2], LOCAL = { W: 10, D: 6.4, Z0: .3, ZF: .42 };

/* encuadres de reposo: todo depende de la proporcion de la ventana */
function encuadres(w, h, hi=h) {
  const a = w/h, an = a > 1.08 && w >= 900, zc = h <= 530 ? .74 : h <= 612 ? .84 : h <= 680 ? .9 : w >= 1760 && h >= 940 ? 1.14 : w >= 1600 && h >= 880 ? 1.1 : 1, est = an ? clamp(((Math.min(64, .044*w)+Math.min(452, .4*w)*zc)/w-.353)/.09) : 0, dW = (m, f, v) => m/(2*Math.tan(v*RAD/2)*a*f), dH = (m, f, v) => m/(2*Math.tan(v*RAD/2)*f), mx = Math.max, E = {}, tp = an ? 1 : clamp((.54-60/h)/.469, .78, 1.06), tb = an ? 0 : 60/h-.071;             // en vertical la escena vive entre la cabecera y la hoja
  /* el modelo del centro: ancho de base 16.3 m, alto 10 m con su letrero */
  const deja = (fov, ancho, y0, y1, H=h) => { const px = Math.min(ancho/16.3, (y1-y0)/10.1); return { d: h/(2*Math.tan(fov*RAD/2)*px), sy: 1-(y0+y1)/h }; };
  { const fov = 20, r = hi/h; let q;
    if (an) q = deja(fov, w*(w >= 1600 ? .40 : w >= 1200 ? .44 : .52), hi*(h < 640 ? .425 : .385), hi*(h < 640 ? .86 : .868));
    else { const y0 = .118*h+mx(126, w*.34), y1 = hi-178; q = deja(fov, Math.min(w*.99, 620), y0, mx(y0+120, y1)); }
    E.inicio = { ty: 1.75, tz: 1.8, fov, yaw: PSI, pitch: 25, ...q, cop: 0, vit: 1, gx: 1, foc: 1, ori: an ? 1 : .0, fig: 1, pla: 1, inte: .42, onda: -40 }; }
  const cl = { cop: 0, vit: 1, gx: 1, fig: 1, pla: 1 };
  E.medio = { ...cl, ty: 4, tz: 1.5, d: E.inicio.d*2.3, fov: 22, yaw: -29, pitch: 27, sy: an ? -.10 : 0, noche: .86, rep: .62, ori: 0, foc: .35, redv: 1, onda: -8, n0: 110, n1: 400, velo: .45, con: .3 };
  E.red = { ...cl, ty: 9, tz: 0, d: an ? 176 : 236, fov: an ? 27 : 36, yaw: -23, pitch: 31, sy: an ? -.05 : -.03, noche: 1, rep: 1, redv: 1, onda: 26, velo: 1, con: 1 };
  E.red2 = { ...E.red, yaw: -15, onda: 470 };
  E.vuelta = { ty: 1.2, tz: 1.4, d: an ? 50 : dW(15.5, .92, 24), fov: 24, yaw: 20, pitch: 21, sx: an ? .31 : 0, sy: an ? -.12 : -.16, noche: 0, rep: 1, vit: 0, redv: 0, onda: 470, n0: 60, n1: 160, cop: 1, fig: 1, pla: 1, con: 0, mx: 1, l1: 46, l2: 50, l3: 54 };
  E.sola = { ...E.vuelta, d: E.vuelta.d*1.62, yaw: 2, pitch: 24, sx: E.vuelta.sx*.5, sy: an ? .02 : -.05, noche: .985, con: .8, n0: 110, n1: 400 };
  { const fov = 26, alto = an ? .80 : .575, d = mx(dH(23.5, alto, fov), dW(15.5, an ? .46 : .92, fov)); E.pila = { ty: 1.5, tz: 9.6, d, fov, yaw: 32, pitch: 21, sx: an ? mix(.30, .385, est) : .10, sy: an ? -.075 : -.265, l1: OFF[0], l2: OFF[1], l3: OFF[2], mx: 1, fig: 1, pla: 1 }; }
  const sx = an ? mix(.355, .435, est) : 0, luz = { mx: 1 };
  { const fov = 22; E.f1 = { ...luz, tx: .3, ty: 2.2, tz: an ? 1.5 : 1.2, d: mx(dW(16.4, an ? mix(.60, .50, est) : 1.02, fov), dH(9.6, an ? .74 : .40*tp*tp, fov)), fov, yaw: 28, pitch: 30, sx, sy: an ? -.10 : .44-tb*2.2, l1: 8.6, l2: 15, l3: 20, d1: .30, plano: 1, barras: 1, fig: 1 }; }
  { const fov = 22; E.f2 = { ...luz, ty: 2.7, tz: OFF[0]+1.2, d: mx(dW(12.6, an ? mix(.56, .50, est) : 1.0, fov), dH(8.4, an ? .74 : .38*tp, fov)), fov, yaw: 19, pitch: 45, sx, sy: an ? -.02 : .46-tb, l1: OFF[0], l2: 15, l3: 20, d2: 1, d3: 1, d0: .34, d4: .34, ruta: 1 }; }
  { const fov = 22; E.f3 = { ...luz, ty: .6, tz: OFF[1]+2.6, d: mx(dW(11.2, an ? mix(.54, .49, est) : .96, fov), dH(6.4, an ? .52 : .34*tp, fov)), fov, yaw: 17, pitch: 7, sx, sy: an ? .26 : .52-tb*1.5, l1: OFF[0], l2: OFF[1], l3: 17.5, d1: .90, d0: 1, d4: 1, d3: .45, mx: 1, inte: .6, som: 0, tin: 1 }; }
  { const fov = 24; E.f4 = { ty: 1, tz: 2.5, d: mx(dW(14.6, an ? mix(.53, .50, est) : 1.02, fov), dH(7.4, an ? .58 : .34*tp, fov)), fov, yaw: 31, pitch: 13, sx: an ? sx+.05 : 0, sy: an ? -.06 : .44-tb, mx: 0, inte: .75, tin: 1 }; E.f4a = { ...E.f4, l3: 3.4, mx: .35 }; }
  { const fov = 25; E.formar = { tx: -17, ty: 13, tz: 1, d: mx(dW(56, an ? mix(.60, .52, est) : 1, fov), dH(33, an ? .76 : .36*tp, fov)), fov, yaw: 25, pitch: 32, sx: an ? mix(.365, .45, est) : 0, sy: an ? -.03 : .40-tb, noche: .93, cop: 5, paso: 15.4, reparto: 1, n0: 1e4, n1: 2e4, tin: 1 }; }
  { const fov = 33; E.cierre = { tx: an ? .2 : .4, ty: .4, tz: 2.9, d: an ? mx(26, dW(16, .56, fov)) : dW(13, 1.0, fov), fov, yaw: 40, pitch: 4.6, sx: an ? .19 : .0, sy: an ? -.34 : -.30, noche: .97, cop: 9, paso: 18.5, reparto: 0, tin: 1 }; }
  { const fov = 20, q = an ? deja(fov, w*.54, h*.16, h*.84) : deja(fov, w*.94, h < 700 ? 62 : 74, h*(h < 700 ? .33 : .40)), f = { ty: 1.75, tz: 1.8, fov, yaw: PSI, pitch: 24, ...q, sx: an ? .36 : 0, cop: 0, vit: 1, gx: 1, vec: 0, inte: .5, fig: 1, pla: 1 }; E.flujo = f;
    const pl = (n, x, y, k) => ({ ...f, nf: n, tx: x, ty: y, d: f.d*k, pitch: 27 }); E.flujo3 = pl(3, 5.5, 10, 2.05); E.flujo6 = pl(6, 7, 18, 2.75); E.flujo9 = pl(9, 8, 24, 3.3); }
  for (const k in E) E[k] = { ...BASE, ...E[k] };
  return { E, an };
}
/* camino de camara: cada clave nace en una seccion */
function claves(E, y, vh, max) {
  const c = [], K = (at, e, o) => c.push({ at, e: { ...e, ...(o||{}) } }), t = y, V = E.vuelta, P = E.pila;
  K(0, E.inicio); K(.04*vh, E.inicio); K(t.red-.50*vh, E.medio); K(t.red-.02*vh, E.red); K(t.red+t.hred-1.30*vh, E.red2); K(t.red+t.hred-1.06*vh, E.red2, { onda: 520 }); K(t.obra-.50*vh, E.sola);
  /* la base se queda sola y los pisos bajan uno a uno */
  const a = t.obra-.13*vh, b = t.obra+(t.hobra-vh)*1.0, m = u => mix(a, b, u);
  K(a, V); K(m(.30), P, { l2: V.l2, l3: V.l3 }); K(m(.55), P, { l3: V.l3 }); K(m(.80), P); K(b, P);
  const f = (k, e) => { const a = t[k], b = Math.max(a+.12*vh, a+t['h'+k]-vh); K(a-.10*vh, e); K(b, e); };
  f('f1', E.f1); f('f2', E.f2); f('f3', E.f3);
  { const a = t.f4, b = a+t.hf4-vh; K(a-.12*vh, E.f4a); K(mix(a, b, .55), E.f4); K(b+1.1*vh, E.f4, { yaw: 40 }); }
  K(t.formar-1.2*vh, E.formar, { yaw: 34 }); K(t.formar-.15*vh, E.formar); K(t.formar+Math.max(.1*vh, t.hformar-vh), E.formar); K(t.cierre-.95*vh, E.formar, { yaw: 22 }); K(t.cierre-.10*vh, E.cierre); { const b = t.cierre+Math.max(.05*vh, t.hcierre-vh); K(b, E.cierre, { yaw: 37.5 }); if (max > b+2) K(max, E.cierre, { yaw: 36.5, sy: E.cierre.sy+2*(max-b)/vh*(E.cierre.sx ? .8 : .92) }); }
  for (let i=1;i<c.length;i++) if (c[i].at <= c[i-1].at) c[i].at = c[i-1].at+1; return c;
}
function en(c, y) { if (y <= c[0].at) return { ...c[0].e }; for (let i=1;i<c.length;i++) if (y < c[i].at) { const a = c[i-1], b = c[i], u = (y-a.at)/(b.at-a.at), k = u*u*u*(u*(u*6-15)+10), o = {}; for (const p of PARAMS) o[p] = mix(a.e[p], b.e[p], k); return o; } return { ...c[c.length-1].e }; }
const suave = u => u*u*u*(u*(u*6-15)+10), sale = u => 1-Math.pow(1-u, 4), aLin = h => { const n = parseInt(h.slice(1), 16); return [n>>16&255, n>>8&255, n&255].map(v => { v /= 255; return v > .04045 ? Math.pow((v+.055)/1.055, 2.4) : v/12.92; }); };

async function montar(o) {
  const { lienzo, raiz, url } = o, quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches; let vivo = true;
  const J = async u => (await Q.carga(u)).json(), m = Q.crear(lienzo, {}); if (!m || typeof DecompressionStream === 'undefined') return null;
  const X = Q.vitrina(m), llega = {}, marcaT = k => { llega[k] = performance.now(); };
  const trae = async k => { const [d, i] = await Promise.all([J(url.cli[k][0]), Q.imagen(url.cli[k][1])]); if (vivo) { await X.pon1(k, d, i); marcaT(k); sucio = true; } };
  const com = Promise.all([Q.imagen(url.logos), Q.imagen(url.csuelo)]).then(([a, b]) => X.comunes(a, b));
  let sucio = true, Z = null, I = null, listo = false; const inicio = 1;                       // se entra por el primer cliente
  await Promise.all([com, trae(CL[inicio])]); if (!vivo) return null;
  /* el resto llega en orden de aparicion, sin frenar la primera vista */
  const resto = (async () => {
    await Promise.all([trae(CL[0]), trae(CL[2])]); const [red, redI] = await Promise.all([J(url.red), Q.imagen(url.redI)]); if (!vivo) return; m.tRed = m.tex(redI, { mip: 1 }); Z = Q.piezas(m, red, LOCAL); Z_ok();
    await trae(CL[3]); const [datos, luzA, luzB, sueloA, sueloB] = await Promise.all([J(url.datos), Q.imagen(url.luzA), Q.imagen(url.luzB), Q.imagen(url.sueloA), Q.imagen(url.sueloB)]); if (!vivo) return; I = m.local(datos, { luzA, luzB, sueloA, sueloB }); sucio = true; kit();
    await Promise.all([trae(CL[4]), trae(CL[5])]); await trae(CL[6]); listo = true; if (plano) fotos();
  })().catch(e => console.error(e));

  /* ---------- estado vivo */
  let W = 1, H = 1, dpr = 1, esc = 1, enc, cl, yy = {}, plano = false, act = null, ult = 0, raf = 0;
  const S = { flujo: null, cuentas: { inv: 90000, neto: 3250 }, ruta: 0, luces: [1, .0, .10, 1, .05], tinta: [1, .0685, .0103], pausa: false, sobre: false };
  const V = { h: new Float32Array(60), t: new Float32Array(60), ruta: 0, luces: [...S.luces], px: 0, py: 0, arr: 0, tinta: [...S.tinta], g: inicio, limpia: 0, salida: 0 };
  const G = { de: inicio, a: inicio, t: -1, dur: 1900, f: suave, prox: 0, tacto: 0, act: null };
  const Tx = Object.fromEntries(['ini-texto', 'ini-cta', 'indice', 'red-t', 'red-b', 'obra-t', 'cie-t'].map(k => [k, raiz.querySelector('.'+k)])); let yOp = null;
  const op = (el, v) => { if (el && el._op !== (v = v.toFixed(2))) { el._op = v; el.style.opacity = v; el.style.visibility = v === '0.00' ? 'hidden' : ''; } };
  /* cada titular se disuelve antes de soltarse, sin pasar por debajo de la cabecera */
  function textos(y) { if (y === yOp) return; yOp = y; const fin = k => yy[k]+yy['h'+k]-H, rb = 1-smooth(fin('red')-.30*H, fin('red'), y); op(Tx['ini-texto'], 1-smooth(.05, .34, y/H)); op(Tx['ini-cta'], 1-smooth(.05, .34, y/H)); op(Tx.indice, 1-smooth(.02, .22, y/H)); op(Tx['red-t'], Math.min(rb, smooth(yy.red-.42*H, yy.red-.08*H, y))); op(Tx['red-b'], Math.min(rb, smooth(yy.red-.30*H, yy.red+.02*H, y))); op(Tx['obra-t'], smooth(yy.obra-(W > 899 ? .40 : .20)*H, yy.obra-(W > 899 ? .12 : .0)*H, y)*(1-smooth(fin('obra')-.10*H, fin('obra')+.11*H, y))); op(Tx['cie-t'], smooth(yy.cierre-.40*H, yy.cierre-.08*H, y)*(1-smooth(fin('cierre')+.01*H, fin('cierre')+.13*H, y))); }
  let mx = 0, my = 0, baja = 0;
  const densidad = () => { const d = Math.min(devicePixelRatio||1, 2), lim = 5.3e6; return (W*H*d*d > lim ? Math.sqrt(lim/(W*H)) : d)*esc; };

  function medir() {
    W = raiz.clientWidth || innerWidth; plano = innerHeight > 2600; raiz.classList.toggle('plano', plano); H = plano ? 900 : lienzo.parentElement.clientHeight || innerHeight; const ini = raiz.querySelector('.inicio .pin');
    const { E, an } = encuadres(W, H, plano || !ini ? H : Math.min(H, ini.clientHeight)); enc = E; raiz.classList.toggle('ancho', an); const top0 = raiz.getBoundingClientRect().top; yy = {};
    for (const e of raiz.querySelectorAll('[data-esc]')) { const r = e.getBoundingClientRect(), k = e.dataset.esc; yy[k] = r.top-top0; yy['h'+k] = r.height; }
    cl = claves(E, yy, H, raiz.scrollHeight-(plano ? H : innerHeight)); dpr = densidad(); if (!plano) m.talla(W, H, dpr); sucio = true;
    yOp = null; if (plano) { for (const el of Object.values(Tx)) op(el, 1); if (listo) fotos(); }
  }
  /* alturas de los 60 meses: blanco hasta recuperar, naranja lo que se gana */
  function meta60() { const h = new Float32Array(60), t = new Float32Array(60), { inv, neto } = S.cuentas; let be = -1; for (let i=0;i<60;i++) { const r = neto > 0 ? neto*(i+1)/inv : .02; if (be < 0 && r >= 1) be = i; h[i] = Math.max(.03, r <= 1 ? r*NIVEL : NIVEL+1.60*(1-Math.exp(-(r-1)/1.25))); t[i] = be === i ? 1 : 0; } return { h, t, be }; }
  let M60 = meta60(); V.h.set(M60.h); V.t.set(M60.t);

  /* ---------- la vitrina: que cliente ocupa cada sitio, cuanto color y cuanta luz */
  /* 0 es siempre la base vacia. la vuelta y el arranque de la fila solo se eligen en la portada: al subir no salta nada */
  let vuelta = 0, lo = -3; const desde = c => { const j = Math.round(c); return clamp(-3, j-5, j-1); };
  const fija = () => { vuelta = N*Math.round(V.g/N); lo = desde(V.g-vuelta); }, rel = () => V.g-vuelta;
  /* al subir, la camara deja al cliente y se centra en la base vacia */
  const centro = (c, p) => c*(1-smooth(0, 1, p.rep));
  const entra = k => X.M[k] ? smooth(0, 700, performance.now()-(llega[k]||0)) : 0;
  function clientes(p, ext) {
    const L = [], c = ext.g ?? rel(), F = S.flujo && !ext.foto;
    if (F && p.nf > 1.02) { const j = Math.round(c), k = CL[mod(j)], [bx, by] = lugar(j, p.rep), n = Math.ceil(p.nf-.001); for (let i=0;i<Math.min(9, n);i++) { const ap = clamp(p.nf-i); L.push({ k, x: bx+PLAZA[i][0], y: by+PLAZA[i][1], marca: 1-V.limpia, luz: 1, niebla: 1-smooth(0, 1, ap), trazo: 1 }); } return L; }
    if (p.vit < .004) return L; const jc = Math.round(c), j0 = p.rep < .04 ? jc-3 : ext.g === undefined ? lo : desde(c), lejos = p.rep*smooth(.4, 1, p.noche);
    for (let j=j0;j<=j0+6;j++) { const q = Math.abs(j-c), cae = j ? mix(1, smooth(-3, -2.2, j), lejos) : 1; if (q > 2.7 && p.rep < .04) continue; const k = CL[mod(j)], [x, y] = lugar(j, p.rep), f = clamp(1-q); let nb = 1-p.vit; nb = Math.max(nb, (1-p.vec)*smooth(.30, .96, q)); nb = 1-(1-nb)*(ext.foto ? 1 : entra(k));
      L.push({ k, x, y, marca: mix(1, smooth(.10, .95, f), p.foc)*(1-V.limpia)*cae, luz: mix(1, mix(.30, 1, smooth(.35, 1, f)), p.foc)*cae, niebla: nb, trazo: mix(1, smooth(.30, 1, f), p.foc), lado: q > .8 ? 1 : 0 }); }
    return L;
  }
  function estado(p, ext={}) {
    const n = clamp(p.noche), k = smooth(0, 1, n), bg0 = D0.map((v, i) => mix(v, N0[i], k)), bg1 = D1.map((v, i) => mix(v, N1[i], k));
    const hay = p.cop > .5, cop = []; if (hay) { const nC = Math.max(1, Math.ceil(p.cop-.001)); for (let i=0;i<Math.min(9, nC);i++) { const ap = i ? clamp(p.cop-i) : 1, lz = p.reparto > .001 ? mix(1, V.luces[i]??1, p.reparto) : 1; const [cx, cy] = sitio(i, p); cop.push([cx, cy, 0, ap, 1-smooth(0, 1, ap), lz]); } }
    const L = clientes(p, ext); if (hay) for (const e of L) if (e.k === 'tuyo') { e.sinBase = 1; e.niebla = 1; } const limpio = hay ? smooth(9, 36, p.l1) : 0; if (hay && p.fig > .5) L.push({ k: 'tuyo', x: 0, y: 0, marca: 1, luz: 1, niebla: 0, sinBase: 1, trazo: 1, huella: limpio });
    const c = ext.g ?? rel(), cc = centro(c, p), j0 = ext.g === undefined ? lo : desde(c), [ox, oy] = lugar(cc, p.rep), tuyo = L.find(e => e.k === 'tuyo' && e.niebla < .98);
    const igual = p.gx > .5 ? 1+.063*suave(clamp(1-Math.abs(c)))*(1-clamp(p.rep*2)) : 1;             // la base vacia es un poco mas ancha que las demas
    const s = { cam: { t: [p.tx+ox*p.gx, p.ty+oy*p.gx, p.tz], d: p.d*igual*(ext.d||1), yaw: p.yaw+(ext.yaw||0), pitch: clamp(p.pitch+(ext.pitch||0), .4, 80), fov: p.fov, sx: p.sx, sy: p.sy }, noche: n, lit: p.lit*(ext.lit??1), intDia: p.inte, limpio, sombra: p.som*(1-limpio), lift: [0, p.l1, p.l2, p.l3, 0], mix: Array(5).fill(p.mx), dim: [p.d0, p.d1, p.d2, p.d3, p.d4], bg0, bg1, plano: p.plano, copias: cop, tinta: [...V.tinta, p.tin], orilla: p.ori, figura: p.fig, plano2: p.pla, contorno: p.con, tuyo, funde: p.gx < .999 && p.redv > .001 || p.vit < .999,
      barras: { vis: p.barras, h: ext.h||V.h, t: ext.t||V.t, nivel: NIVEL }, ruta: { vis: p.ruta, p: ext.ruta??V.ruta, salto: ext.salto }, red: { vis: p.redv, onda: p.onda, alza: 2.4, niebla: [p.n0, p.n1], fila: [j0*PX, (j0+6)*PX, cc*PX], malla: [...lugar(1, p.rep), -Math.sin(PSI*RAD*(1-p.rep))*18, Math.cos(PSI*RAD*(1-p.rep))*18] } };
    s.extra = (g, cur, usar, pon, luz) => { X.opaco(L, s, cur, usar, pon, luz); if (Z) { Z.red(s, cur, usar, pon, luz); Z.barras(s, cur, usar); Z.ruta(s, cur, usar); } };
    s.encima = (g, cur, usar, pon, luz) => X.encima(L, s, cur, usar, pon, luz, m.tam[0], m.tam[1]); return s;
  }

  /* ---------- etiquetas ancladas a la maqueta */
  const ets = [...raiz.querySelectorAll('[data-et]')].map(el => ({ el, k: el.dataset.et, on: null }));
  const ZF = LOCAL.ZF, X0 = -LOCAL.W/2, ZR = 5.27; let R = [LOCAL.W/12, LOCAL.D/5]; const Z_ok = () => { R = Z.rejilla; };
  const ancla = (k, p) => { const [a, b] = k.split('-'), i = +b;
    if (a === 'capa') { const on = (1-smooth(0, .22, p.barras))*(1-smooth(0, .22, p.ruta))*(1-smooth(.2, .7, p.noche))*(p.cop > .5 && p.cop < 1.5 ? 1 : 0)*(p.tin > .1 ? 0 : 1), pos = [[-6.3, -4.0, .3], [-5, -.0, ZF+p.l1], [-5, -1.7, ZR-.6+p.l2], [-5, -1.7, ZR+.2+p.l3]][i-1], l = [0, p.l1, p.l2, p.l3][i-1], of = [0, ...OFF][i-1], d = [0, p.d1, p.d2, p.d3][i-1]; return [pos, on*smooth(1.2, .3, Math.abs(l-of))*(1-smooth(.05, .4, d))*(i === 1 ? smooth(16, 8, p.l1) : 1)]; }
    if (a === 'tuya') return [[0, 6.8, .3], p.con*p.vit*smooth(.85, 1, p.con)];
    if (a === 'ano') return [[X0-.2, (i-.5)*R[1], LOCAL.Z0+V.h[(i-1)*12]], p.barras*smooth(.6, 1, p.barras)];
    if (a === 'mes') { const q = M60.be; return q < 0 ? [[0,0,0], 0] : [[X0+(q%12+.5)*R[0], (Math.floor(q/12)+.5)*R[1], LOCAL.Z0+V.h[q]+.1], smooth(.8, 1, p.barras)]; }
    if (a === 'fin') return [[X0+11.5*R[0], 4.5*R[1], LOCAL.Z0+V.h[59]+.1], M60.be >= 0 && M60.be < 50 ? smooth(.8, 1, p.barras) : 0];
    if (a === 'paso') { if (!Z) return [[0,0,0], 0]; const e = Z.estaciones[i-1], al = [1.72, 2.25, 1.75, 1.75, .1][i-1]; return [[e[0], e[1]+(i === 1 ? .6 : i === 2 ? .5 : 0), ZF+p.l1+al], smooth(.8, 1, p.ruta)*(V.ruta >= Z.hitos[i]-.012 ? 1 : 0)]; }
    if (a === 'local') return [[...sitio(i-1, p).map((v, j) => j ? v-4.3 : v), 0], p.reparto*smooth(.9, 1, p.reparto)*(p.cop > 4.5 && p.cop < 5.6 ? 1 : 0)];
    return [[0,0,0], 0]; };
  function etiquetas(p, dy=0, solo=null) { for (const e of ets) { if (solo && !solo.includes(e.k.split('-')[0])) continue; let [q, on] = ancla(e.k, p); if (on > .01) { const v = m.proy(q); const x = v[0]*W, y = v[1]*H; if (e.k === 'mes-1') { const z = m.proy([q[0], LOCAL.D-.6, LOCAL.Z0+Math.max(V.h[59], V.h[48])+.15]); e.el.style.setProperty('--h', Math.max(18, y-z[1]*H+25).toFixed(0)+'px'); } if (x < -40 || x > W+40 || y < 0 || y > H) on = 0; else e.el.style.transform = `translate3d(${x.toFixed(1)}px,${(y+dy).toFixed(1)}px,0)`; } const vz = on > .5 ? 1 : 0; if (vz !== e.on || solo) { e.on = vz; e.el.dataset.on = vz; } } }

  /* ---------- fotos fijas: lienzo del editor, piezas de marketing, sin movimiento */
  function foto(cv, p, w, h, ext) { const r = Math.min(2, devicePixelRatio||1)*.75+.25, im = m.foto(estado(p, { foto: 1, ...ext }), w*r, h*r); cv.width = im.width; cv.height = im.height; cv.getContext('2d').putImageData(im, 0, 0); return im; }
  function fotos() { const rz = raiz.getBoundingClientRect(), z = rz.width/raiz.offsetWidth||1, top0 = rz.top, M = meta60(); V.h.set(M.h); V.t.set(M.t); V.ruta = 1; V.luces = [...S.luces]; V.tinta = [...S.tinta];
    for (const cv of raiz.querySelectorAll('canvas[data-foto]')) { const k = cv.dataset.foto, p = { red: enc.red2, obra: enc.pila }[k]||enc[k]; if (!p) continue; const w = cv.clientWidth, h = cv.clientHeight; if (w < 10 || h < 10) continue; const W1 = W, H1 = H; W = w; H = h; foto(cv, p, w, h, { salto: 1, lit: 1, g: inicio }); const dy = (cv.getBoundingClientRect().top-top0)/z; etiquetas(p, dy, { obra: ['capa'], f1: ['ano', 'mes', 'fin'], f2: ['paso'], formar: ['local'], red: ['tuya'] }[k]||['nada']); W = W1; H = H1; } pinta(inicio, 0); }
  let tKit = 0;
  function kit() { clearTimeout(tKit); tKit = setTimeout(() => { if (!vivo || !I) return; const b = { ...enc.f4, sx: 0, fov: 22, tz: 2.7, ty: 0, tin: 1 }, vistas = { portada: { ...b, yaw: 24, pitch: 9, sy: -.02, noche: 0, inte: .6 }, web: { ...b, yaw: 0, pitch: 2.4, sy: .04, noche: 0, inte: .6 }, anuncio: { ...b, yaw: -4, pitch: 2, sy: -.30, noche: 1 } }, vt = V.tinta; V.tinta = [...S.tinta];
    for (const cv of raiz.querySelectorAll('canvas[data-kit]')) { const p = { ...vistas[cv.dataset.kit] }, w = cv.clientWidth||200, h = cv.clientHeight||200, a = w/h; p.d = Math.max(12.4/(2*Math.tan(11*RAD)*a*.98), 6.2/(2*Math.tan(11*RAD)*.8)); foto(cv, p, w, h, { salto: 1 }); } V.tinta = vt; sucio = true; }, 90); }

  /* ---------- deslizar: un cliente cada vez */
  const REPOSO = 3400; let ficha = null, prP = '';
  function pinta(i, pr) { const k = mod(Math.round(i)); if (G.act !== k || !ficha || !ficha.isConnected) { G.act = k; prP = ''; raiz.dataset.cliente = CL[k]; for (const e of raiz.querySelectorAll('[data-ir]')) { const s = +e.dataset.ir === k; e.dataset.on = s ? 1 : 0; s ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); if (s) ficha = e; else e.style.removeProperty('--pr'); } } const v = pr.toFixed(3); if (ficha && v !== prP) { prP = v; ficha.style.setProperty('--pr', v); } }
  function ve(i, dur=1900, f=suave) { G.de = V.g; G.a = i; G.t = performance.now(); G.dur = quieto() ? 1 : dur; G.f = f; sucio = true; }
  const cercano = k => { const b = Math.round(G.a); let d = mod(k-b); if (d > N/2) d -= N; return b+d; };
  function pide(k) { G.tacto = performance.now(); const d = cercano(k), n = Math.abs(d-V.g); ve(d, 1300+280*Math.min(3, n), suave); }
  function paso(t, arriba) {
    if (arr.on === 'desliza') { pinta(V.g, 0); return true; }
    if (G.t >= 0) { const u = clamp((t-G.t)/G.dur); V.g = mix(G.de, G.a, G.f(u)); pinta(G.a, 0); if (u >= 1) { V.g = G.a; G.t = -1; G.prox = t+(t-G.tacto < G.dur+400 ? 7000 : REPOSO); G.ini = t; } return true; }
    if (!arriba || S.flujo || quieto() || S.pausa) { G.prox = Math.max(G.prox, t+900); G.ini = t; pinta(V.g, S.pausa || quieto() ? 1 : 0); return false; }
    if (S.sobre) { G.prox += Math.min(100, t-(G.tv||t)); G.ini += Math.min(100, t-(G.tv||t)); }
    pinta(V.g, clamp((t-G.ini)/Math.max(1, G.prox-G.ini))); if (t >= G.prox) { const s = Math.round(V.g)+1; if (X.M[CL[mod(s)]]) ve(s); else G.prox = t+400; } return false;
  }

  /* ---------- bucle */
  const cerca = (a, b, k) => a+(b-a)*k; let lento = 0, tono = null, nPrev = '', vPrev = '';
  function cuadro(t) {
    if (!vivo) return; raf = requestAnimationFrame(cuadro); if (plano) return; const dt = Math.min(.05, (t-ult)/1000||.016); ult = t;
    const y = scrollY-(raiz.offsetTop||0), q = quieto(); let des = S.flujo ? enc['flujo'+(S.flujo.cop > 1 ? S.flujo.cop : '')] : en(cl, q ? reposo(y) : y);
    if (!act) act = { ...des }; const k = q ? 1 : 1-Math.exp(-dt*(S.flujo || V.salida > 0 ? 3.6 : 9)); let mov = 0; for (const p of PARAMS) { const a = des[p]-act[p]; if (Math.abs(a) > 1e-4*(1+Math.abs(des[p]))) { act[p] += a*k; mov = 1; } else act[p] = des[p]; } V.salida = Math.max(0, V.salida-dt);
    textos(y); const arriba = y < H*.30; if (paso(t, arriba)) mov = 1; G.tv = t; if (act.rep < .002 && act.redv < .002) fija();
    const lm = S.flujo && S.flujo.limpia ? 1 : 0; if (Math.abs(lm-V.limpia) > .003) { V.limpia = q ? lm : cerca(V.limpia, lm, 1-Math.exp(-dt*4.2)); mov = 1; } else V.limpia = lm;
    for (const e of CL) if (llega[e] && t-llega[e] < 800) mov = 1;
    /* puntero */
    const par = q ? 0 : 1, gx = mx*par, gy = my*par; if (Math.abs(gx-V.px)+Math.abs(gy-V.py) > .0015) { V.px = cerca(V.px, gx, 1-Math.exp(-dt*4)); V.py = cerca(V.py, gy, 1-Math.exp(-dt*4)); mov = 1; } if (!arr.on && Math.abs(V.arr) > .02) { V.arr *= Math.exp(-dt*2.4); mov = 1; } if (arr.on) mov = 1;
    /* barras, recorrido, luces de la red, color */
    if (act.barras > .01) for (let i=0;i<60;i++) { const a = M60.h[i]-V.h[i]; if (Math.abs(a) > .0008) { V.h[i] = q ? M60.h[i] : V.h[i]+a*(1-Math.exp(-dt*(11-i*.09))); mov = 1; } const b = M60.t[i]-V.t[i]; if (Math.abs(b) > .004) { V.t[i] += b*(q ? 1 : 1-Math.exp(-dt*12)); mov = 1; } else V.t[i] = M60.t[i]; }
    if (Z) { const a = S.ruta-V.ruta, v = dt/(Z.largo/3.4); if (Math.abs(a) > 1e-4) { V.ruta = q ? S.ruta : V.ruta + Math.sign(a)*Math.min(Math.abs(a), a > 0 ? v : v*9); mov = 1; } }
    for (let i=0;i<5;i++) { const a = S.luces[i]-V.luces[i]; if (Math.abs(a) > .002) { V.luces[i] = q ? S.luces[i] : cerca(V.luces[i], S.luces[i], 1-Math.exp(-dt*5)); mov = 1; } }
    for (let i=0;i<3;i++) { const a = S.tinta[i]-V.tinta[i]; if (Math.abs(a) > .002) { V.tinta[i] = q ? S.tinta[i] : cerca(V.tinta[i], S.tinta[i], 1-Math.exp(-dt*7)); mov = 1; } else V.tinta[i] = S.tinta[i]; }
    const vis = visible(y); if (raiz.dataset.escena !== (vis ? '1' : '0')) raiz.dataset.escena = vis ? '1' : '0';
    if (!vis) return; if (baja) { baja = 0; dpr = densidad(); m.talla(W, H, dpr); sucio = true; }              // cambiar el tamano borra el lienzo: se redibuja en este mismo cuadro
    if (!mov && !sucio) return; sucio = false;
    const g = Math.abs(V.g-Math.round(V.g)), p = { ...act }, amp = act.gx > .5 ? .42 : act.redv > .4 ? .35 : 1;
    m.dibujar(estado(p, { d: 1+.055*Math.sin(Math.PI*Math.min(.5, g))*act.foc, yaw: (V.px*4.6+V.arr)*amp, pitch: -V.py*1.5*amp }));
    etiquetas(p);
    const os = p.noche > .5; if (os !== tono) { tono = os; raiz.dataset.tono = os ? 'noche' : 'dia'; } const nv = p.noche.toFixed(2); if (nv !== nPrev) { nPrev = nv; raiz.style.setProperty('--n', nv); } const vo = p.velo.toFixed(2); if (vo !== vPrev) { vPrev = vo; raiz.style.setProperty('--velo', vo); }
    /* si cuesta, baja la resolucion */
    if (mov && dt > .030) { if (++lento > 24 && esc > .55) { esc *= .82; lento = 0; baja = 1; } } else lento = Math.max(0, lento-.5);
  }
  function reposo(y) { let b = 0, d = 1e9; for (const [k, f] of [['inicio', 0], ['red', .4], ['obra', .9], ['f1', .3], ['f2', .3], ['f3', .3], ['f4', .9], ['formar', .3], ['cierre', .2]]) { const at = yy[k]+Math.max(0, yy['h'+k]-H)*f; if (Math.abs(at-y) < d) { d = Math.abs(at-y); b = at; } } return b; }
  function visible(y) { if (S.flujo) return true; for (const k of ['inicio', 'red', 'obra', 'f1', 'f2', 'f3', 'f4', 'formar', 'cierre']) if (y+H > yy[k]-2 && y < yy[k]+yy['h'+k]+2) return true; return false; }
  /* arrastrar: en la portada desliza; en el resto, gira la maqueta */
  const arr = { on: false, x: 0, a: 0, v: 0, tx: 0, lx: 0 }, porPx = () => 1/(PH*H/(2*enc.inicio.d*Math.tan(enc.inicio.fov*RAD/2)));
  const pm = e => { if (e.pointerType === 'mouse') { mx = e.clientX/innerWidth*2-1; my = e.clientY/innerHeight*2-1; } if (!arr.on) return; const dx = e.clientX-arr.x;
    if (arr.on === 'desliza') { const t = performance.now(), d = Math.max(8, t-arr.tx); arr.v = .6*arr.v+.4*(e.clientX-arr.lx)/d; arr.lx = e.clientX; arr.tx = t; if (Math.abs(dx) > 4) arr.mov = 1; V.g = arr.a-dx*porPx()*1.12; } else V.arr = clamp(arr.a-dx*.14, -70, 70); };
  const pd = e => { if (e.button || !(e.target.matches && e.target.matches('.esc,.pin,.flujo,canvas'))) return; if (!visible(scrollY)) return; arr.x = arr.lx = e.clientX; arr.tx = performance.now(); arr.v = 0; arr.mov = 0; if (scrollY < H*.3 && !S.flujo) { arr.on = 'desliza'; arr.a = V.g; G.t = -1; G.tacto = arr.tx; } else if (!S.flujo) { arr.on = 'gira'; arr.a = V.arr; } raiz.classList.add('gira'); };
  const pu = e => { if (arr.on === 'desliza') { arr.on = false; G.tacto = performance.now(); if (!arr.mov && e.type === 'pointerup') { const x = e.clientX/W; ve(Math.round(V.g)+(x < .3 ? -1 : x > .7 ? 1 : 0), 1500); } else { let a = Math.round(V.g-arr.v*150*porPx()); const b = Math.round(arr.a); if (a === b && Math.abs(V.g-arr.a) > .16) a = b+Math.sign(V.g-arr.a); ve(clamp(a, b-2, b+2), 1000, sale); } } arr.on = false; raiz.classList.remove('gira'); };
  const kd = e => { if (S.flujo || e.altKey || e.metaKey || e.ctrlKey) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); G.tacto = performance.now(); ve(Math.round(G.a)+(e.key === 'ArrowRight' ? 1 : -1), 1400); pinta(G.a, 0); if (ficha) ficha.focus({ preventScroll: true }); } };
  /* el gesto lateral del panel tactil tambien desliza */
  let rx = 0, rt = 0; const wh = e => { if (S.flujo || scrollY > H*.3 || Math.abs(e.deltaX) < Math.abs(e.deltaY)*1.2) return; e.preventDefault(); const t = performance.now(); if (t-rt < 750) return; if (t-rt > 1400 && Math.abs(rx) < 2) rx = 0; rx += e.deltaX; if (Math.abs(rx) > 36) { G.tacto = rt = t; ve(Math.round(G.a)+Math.sign(rx), 1400); rx = 0; } };
  raiz.addEventListener('wheel', wh, { passive: false });
  const re = () => { medir(); kit(); }, ind = Tx.indice, so = e => { S.sobre = e.type === 'pointerenter' && e.pointerType === 'mouse'; };
  addEventListener('pointermove', pm, { passive: true }); addEventListener('pointerdown', pd, { passive: true }); addEventListener('pointerup', pu, { passive: true }); addEventListener('pointercancel', pu, { passive: true }); addEventListener('resize', re); if (ind) { ind.addEventListener('keydown', kd); ind.addEventListener('pointerenter', so); ind.addEventListener('pointerleave', so); }
  const ob = new ResizeObserver(() => { clearTimeout(ob.t); ob.t = setTimeout(medir, 60); }); ob.observe(raiz);
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); raiz.dataset.escena = '0'; });

  medir(); llega[CL[inicio]] = -1e4;                                                             // el retrato ya esta en la misma pose: el relevo no se nota
  G.ini = performance.now(); G.prox = G.ini+(quieto() ? 1e12 : REPOSO+700); raf = requestAnimationFrame(t => { ult = t; cuadro(t); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (vivo) medir(); });
  const api = {
    /* retrato de un cliente, para el primer instante y para cuando no hay 3D: 24 x 18 m alrededor de su centro */
    retrato(k, w, h) { const e = enc.inicio, p = { ...e, vec: 0, ori: 0, sy: 0, sx: 0, fov: 2*Math.atan(9/e.d)/RAD }, W1 = W, H1 = H; W = w; H = h; const im = m.foto(estado(p, { foto: 1, g: k }), w, h), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0); W = W1; H = H1; sucio = true; return c; },
    ir(k) { pide(k); }, pausa(b) { S.pausa = b; if (!b) { G.ini = performance.now(); G.prox = G.ini+1200; } sucio = true; }, quieto,
    tinta(h) { S.tinta = aLin(h); sucio = true; kit(); if (plano && listo) { clearTimeout(ob.f); ob.f = setTimeout(fotos, 160); } },
    cuentas(inv, neto) { S.cuentas = { inv, neto }; M60 = meta60(); sucio = true; if (plano && listo) { clearTimeout(ob.f); ob.f = setTimeout(fotos, 120); } return M60.be; },
    ruta(i) { S.ruta = i <= 0 || !Z ? 0 : Z.hitos[Math.min(5, i)]; sucio = true; }, rutaYa(i) { if (Z) S.ruta = V.ruta = Z.hitos[i]; sucio = true; }, get tRuta() { return Z ? Z.largo/3.4 : 6; }, get hitos() { return Z ? Z.hitos : [0, .2, .4, .6, .7, 1]; },
    luces(a) { S.luces = a; sucio = true; if (plano && listo) { clearTimeout(ob.f); ob.f = setTimeout(fotos, 120); } },
    flujo(f) { if (!f) V.salida = 1.4; S.flujo = f; if (f && f.k !== undefined && f.k !== null) pide(f.k); sucio = true; }, medir, resto, get plano() { return plano; },
    soltar() { vivo = false; cancelAnimationFrame(raf); ob.disconnect(); removeEventListener('pointermove', pm); removeEventListener('pointerdown', pd); removeEventListener('pointerup', pu); removeEventListener('pointercancel', pu); removeEventListener('resize', re); raiz.removeEventListener('wheel', wh); }
  };
  return api;
}
Object.assign(Q, { montar, encuadres });
})();
