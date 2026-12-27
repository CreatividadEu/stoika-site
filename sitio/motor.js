/* Maqueta · motor WebGL2. Sin dependencias.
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
window.Maqueta.PAL=[['yeso',0.8469,0.8388,0.8308,0,0],['base',0.8469,0.8388,0.8308,0,0],['gris',0.5841,0.5906,0.5972,0.35,0],['tinta',0.0185,0.0203,0.0242,0.5,0],['luz',0.9647,0.9387,0.8714,0,1],['roble',0.6867,0.4342,0.227,0.12,0],['ambar',0.9473,0.5089,0.006,0.6,0],['rosa',0.7605,0.3968,0.4179,0,0],['cobalto',0.0284,0.1221,0.624,0.08,0],['salvia',0.2747,0.4072,0.3372,0,0],['marino',0.0232,0.0467,0.117,0,0],['camel',0.5906,0.3564,0.1714,0,0],['lila',0.4072,0.3763,0.6514,0,0],['crema',0.8714,0.7991,0.6654,0,0],['celeste',0.3968,0.6308,0.8879,0,0.75],['rojo',0.7682,0.0152,0.0242,0.3,-0.42],['fresa',0.9131,0.3813,0.4621,0.25,0],['menta',0.3813,0.7157,0.5457,0.25,0],['choco',0.147,0.0545,0.0307,0.25,0],['vainilla',0.9301,0.807,0.4793,0.25,0],['mora',0.2664,0.0782,0.2232,0.25,0],['waffle',0.7157,0.3467,0.0953,0.1,0],['baldosin',0.8879,0.3916,0.4793,0.3,0],['mostaza',0.9047,0.4621,0.0232,0.3,0],['caja',0.6867,0.0203,0.0497,0.2,0],['laton',0.7157,0.402,0.0685,0.75,0],['galleta',0.4969,0.2086,0.0595,0.1,0],['menu',0.0782,0.2747,0.8879,0,0.9],['azul',0.0203,0.0409,0.3467,0.3,0],['verde',0.2122,0.402,0.0762,0.05,0],['naranja',0.855,0.2664,0.0284,0.2,0],['tomate',0.6939,0.0545,0.0284,0.2,0],['acero',0.6514,0.6724,0.6867,0.75,0],['teal',0.0052,0.2307,0.1946,0.3,0],['limon',0.9216,0.7605,0.0742,0.3,0],['carey',0.2623,0.0723,0.0168,0.6,0],['ml',1.0,0.7913,0.0,0.22,-0.72],['coche',0.0137,0.0685,0.2423,0.95,0],['cristal',0.0168,0.0203,0.0262,1,0],['senal',1.0,0.0685,0.0116,0.1,0],['luzf',1.0,1.0,1.0,0,1.35],['led',0.4851,0.4397,0.8388,0.3,0.95],['coral',0.8879,0.162,0.107,0.3,0],['fcobalto',0.0137,0.0284,0.552,0.12,0],['fucsia',0.855,0.0497,0.2918,0.1,0],['terracota',0.6939,0.1746,0.0561,0,0],['teja',0.624,0.1946,0.0762,0.2,0],['hoja',0.0908,0.2195,0.0685,0.05,0],['agave',0.159,0.3467,0.2384,0.1,0],['piedra',0.7758,0.6939,0.5647,0,0],['granito',0.4851,0.3864,0.3325,0.2,0],['ladrillo',0.4179,0.1022,0.0545,0,0],['uva',0.0953,0.0437,0.0865,0.25,0],['glicina',0.4342,0.305,0.6584,0.12,0],['cemento',0.4621,0.4397,0.402,0.1,0],['oliva',0.2582,0.147,0.0595,0.1,0],['pizarra',0.0194,0.0212,0.0242,0.2,0],['pino',0.7682,0.4072,0.0908,0.12,0],['musgo',0.2122,0.3467,0.0976,0.05,0],['hierro',0.0123,0.0116,0.0144,0.3,0]];
/* La red: 756 locales alrededor de la base vacia. */
(() => {
'use strict';
const { b64 } = window.Maqueta;
function piezas(m, R) {
  const { gl, H, FONDO, programa, buf, vao, at } = m, TONO = 'vec3 alb=vec3(.845,.843,.836);';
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
  return { red };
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
/* Guion de Stoika: la portada y una parada por cliente; al elegir un area la camara mira el mismo negocio
   desde la calle (marketing) o desde arriba (operaciones); mas abajo sube hasta la red. */
(() => {
'use strict';
const Q = window.Maqueta, { clamp, mix, smooth } = Q, RAD = Math.PI/180, CL = Q.CLIENTES, N = CL.length;
const D0 = [.960,.957,.948], D1 = [.902,.898,.888], N0 = [.047,.046,.049], N1 = [.030,.031,.036];
const BASE = { tx:0, ty:0, tz:2.6, d:30, yaw:0, pitch:2.2, fov:22, sx:0, sy:0, noche:0, redv:0, onda:-60, inte:.42, n0:230, n1:620, velo:0, vit:1, gx:1, rep:0, vec:1, foc:0, ori:0, con:0, lat:1 };
const PARAMS = Object.keys(BASE), CERO = [0, 0, 0, 0, 0];
const PSI = -33, CS = Math.cos(PSI*RAD), SN = Math.sin(PSI*RAD), PH = 20.6, PX = 20, GIRO = 9;
const lugar = (j, r) => [mix(j*PH*CS, j*PX, r), mix(j*PH*SN, 0, r)], mod = i => ((i%N)+N)%N;
const suave = u => u*u*u*(u*(u*6-15)+10), sale = u => 1-Math.pow(1-u, 4);
/* cada tienda enciende a su manera cuando la camara llega. o = donde nace la luz, s = hacia donde corre (una unidad = todo el local), v = locales por segundo,
   w = borde del frente, n = filas que prenden de golpe, rad = en circulo, amp y cola = la cresta que deja el frente, parp = cada fila parpadea como un tubo */
const FIRMA = {
  totto:      { o: [0, 0],        s: [0, 1/6.4],        v: 1.55, w: .30, amp: 2.0, cola: .20 },                    // de la puerta al fondo
  cremhelado: { o: [0, 3.2],      s: [1/7, 1/7],        v: 2.4,  w: .04, n: 1, rad: 1, amp: 1.8, cola: .5, parp: 1 }, // el letrero entero, con un parpadeo
  frida:      { o: [-5, 0],       s: [1/10, 0],         v: 1.15, w: .03, n: 8, amp: 2.3, cola: .11 },               // los globos, uno a uno
  sodexo:     { o: [0, 6.4],      s: [0, -1/6.4],       v: .95,  w: .03, n: 4, amp: 2.6, cola: .16, parp: 1 },       // filas de tubos, de la cocina a la puerta
  beiked:     { o: [0, 5.9],      s: [1/7.2, 1/7.2],    v: 1.25, w: .34, rad: 1, amp: 2.1, cola: .22 },             // el horno calienta la sala
  saju:       { o: [5, 0],        s: [-1/10, 0],        v: 1.35, w: .30, amp: 2.1, cola: .20 },                     // un barrido por la pared de gafas
  dolcefina:  { o: [-3.6, 1.35],  s: [1/9.6, 1/9.6],    v: 1.2,  w: .32, rad: 1, amp: 2.3, cola: .22 },             // desde la puerta de la esquina
  tucarro:    { o: [.05, 3.05],   s: [1/6.2, 1/6.2],    v: 3.2,  w: .25, rad: 1, amp: 0.9, cola: .2, flash: [.78, 1.95, 3.12], giro: { c: [.05, 3.05], r: 2.6, de: .45, dur: 3.9 } }   // sesion de fotos: la plataforma da la vuelta y disparan los flashes
};
for (const k in FIRMA) { const F = FIRMA[k]; F.fin = (1+F.w+5*F.cola)/F.v; if (F.flash) F.fin = Math.max(F.fin, F.flash[F.flash.length-1]+.7); if (F.giro) F.fin = Math.max(F.fin, F.giro.de+F.giro.dur+.05); }
const NADA = [0, 0, 0, 0], ABIERTA = [99, 1, 0, 0], LUZ = { tucarro: 'tucarro-2' };   // mapas de luz rehechos: nombre nuevo, porque los anteriores quedan 30 dias en la memoria del navegador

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
  const trae = async k => { const [d, i] = await Promise.all([J(url+k+'.json'), Q.imagen(url+(LUZ[k]||k)+'.jpg')]); if (vivo) { await X.pon1(k, d, i); llega[k] = performance.now(); sucio = true; } };
  await Promise.all([Promise.all([Q.imagen(url+'logos-2.webp'), Q.imagen(url+'suelo-2.jpg')]).then(([a, b]) => X.comunes(a, b)), trae(CL[inicio])]);
  const resto = (async () => {
    await Promise.all([trae(CL[2]), trae(CL[0])]); for (let i=3;i<N;i+=2) await Promise.all([trae(CL[i]), i+1 < N ? trae(CL[i+1]) : 0]);
    const [red, redI] = await Promise.all([J(url+'red.json'), Q.imagen(url+'red.jpg')]); m.tRed = m.tex(redI, { mip: 1 }); Z = Q.piezas(m, red); sucio = true;
  })().catch(e => console.error(e));

  /* ---------- estado vivo */
  let W = 1, H = 1, dpr = 1, esc = 1, enc, cA, cB, yy = {}, act = null, ult = 0, raf = 0;
  const S = { area: 0 }, V = { px: 0, py: 0, arr: 0, g: inicio, s: inicio, sel: 0, off: 0 }, AB = {}; let ahora = 0, t0 = 0, abierta0 = 0, gAnt = inicio, sinMov = false;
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
  /* estado del encendido de una tienda: cerrada mientras se acerca, enciende al aterrizar y queda abierta hasta que se aleja */
  function firma(k, q, p, ext) {
    const pre = 1-.7*p.foc, F = FIRMA[k], r = { pre, rampa: smooth(.35, 1, clamp(1-q)), gan: 1, prog: 1, enc: NADA, enp: ABIERTA, enq: [pre, 0, 1, 0], giro: null }; let seg = Infinity;
    if (ext.foto) seg = ext.firma ?? Infinity; else if (F && p.foc > .5 && p.rep < .04 && !sinMov) { const a = AB[k] || (AB[k] = { t: 0, fin: F.fin*1000 }); if (q > .66) a.t = 0; else if (!a.t && q < .085 && ahora > t0+900 && entra(k) >= 1) a.t = ahora; seg = a.t ? (ahora-a.t)/1000 : -1; }
    if (!F || seg >= F.fin) return r;
    if (seg < 0) { r.enp = [-9, .1, 0, 0]; r.prog = 0; return r; }
    const fr = -.04+F.v*seg; r.enc = [F.o[0], F.o[1], F.s[0], F.s[1]]; r.enp = [fr, F.w, F.n||0, F.rad||0]; r.enq = [pre, F.amp, F.cola, F.parp ? 1/F.v : 0]; r.prog = clamp(fr);
    if (F.flash) for (const td of F.flash) if (seg > td) r.gan += 2.0*Math.exp(-(seg-td)/.09);
    if (F.giro) { const u = clamp((seg-F.giro.de)/F.giro.dur), e = u*u*(3-2*u); r.giro = [F.giro.c[0], F.giro.c[1], F.giro.r*F.giro.r, e >= 1 ? 0 : -2*Math.PI*e]; }
    return r;
  }
  function clientes(p, ext) {
    const L = [], c = ext.g ?? rel(), jc = Math.round(c), j0 = p.rep < .04 ? jc-3 : ext.g === undefined ? lo : desde(c), lejos = p.rep*smooth(.4, 1, p.noche);
    for (let j=j0;j<=j0+6;j++) { const q = Math.abs(j-c), cae = j ? mix(1, smooth(-3, -2.2, j), lejos) : 1; if (q > 2.7 && p.rep < .04) continue; const k = CL[mod(j)], [x, y] = lugar(j, p.rep), f = clamp(1-q); let nb = (1-p.vec)*smooth(.30, .96, q); nb = 1-(1-nb)*(ext.foto ? 1 : entra(k));
      const fi = firma(k, q, p, ext); L.push({ k, x, y, marca: mix(1, smooth(.10, .95, f), p.foc)*cae, luz: cae*fi.gan, luzM: cae*fi.gan*mix(fi.pre, 1, fi.rampa*fi.prog), fir: fi, niebla: nb, trazo: mix(1, smooth(.30, 1, f), p.foc), lado: q > .8 ? 1 : 0 }); }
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

  /* notas: lo que hicimos, señalado sobre la maqueta. El rotulo es texto de la pagina; aqui solo se lleva su hilo hasta el objeto.
     punto: donde cae en pantalla un sitio de la tienda j, dado en metros desde su propio centro */
  const punto = (a, j=Math.round(rel())) => { const [x, y] = lugar(j, act ? act.rep : 0), q = m.proy([x+a[0], y+a[1], a[2]]); return [q[0]*W, q[1]*H]; };

  let notaOn = -1;
  function senala(p, y) {
    const c = rel(), j = Math.round(c), i = (mod(j)||N)-1, d = Math.abs(c-j), ve = p.rep < .02 && y > yy.paso*.9; if (d < .5 && ve) for (const n of guia.notas[i]) n.hilo(...punto(n.p, j));
    const on = ve && d < .085 && p.foc > .98 && entra(CL[mod(j)]) >= 1 ? i : -1; if (on !== notaOn) { notaOn = on; guia.nota(on); }
  }

  /* ---------- bucle */
  const cerca = (a, b, k) => a+(b-a)*k; let lento = 0, tono = null, vPrev = '';
  function cuadro(t) {
    if (!vivo) return; raf = requestAnimationFrame(cuadro); const real = (t-ult)/1000||.016, dt = Math.min(.05, real); ult = t; ahora = t; if (!t0) t0 = t; if (!abierta0 && t > t0+920) { abierta0 = 1; sucio = true; }
    const q = quieto(), gu = guia.lee(), y = gu.y; let mov = gu.mueve; sinMov = q; { const a = S.area-V.sel; if (Math.abs(a) > .0005) { V.sel = q ? S.area : clamp(V.sel+Math.sign(a)*Math.min(Math.abs(a), dt/1.25)); mov = 1; } }
    /* en un viaje largo la camara va directa de un encuadre al otro, sin recorrer lo que hay en medio */
    const ver = c => { if (q) return en(c, reposo(y)); if (!gu.viaje) return en(c, y); const a = en(c, gu.viaje.de), b = en(c, gu.viaje.a), r = {}; for (const p of PARAMS) r[p] = mix(a[p], b[p], gu.viaje.k); return r; };
    const A = ver(cA), B = ver(cB), u = suave(V.sel), des = {}; for (const p of PARAMS) des[p] = mix(A[p], B[p], u);
    if (!act) act = { ...des }; const k = q ? 1 : 1-Math.exp(-dt*(gu.mueve ? 20 : 9)); for (const p of PARAMS) { const a = des[p]-act[p]; if (Math.abs(a) > 1e-4*(1+Math.abs(des[p]))) { act[p] += a*k; mov = 1; } else act[p] = des[p]; }
    textos(y); if (arr.on !== 'desliza' && V.off) { V.off = Math.abs(V.off) < .001 ? 0 : V.off*Math.exp(-dt*5); mov = 1; }
    { const g = (q ? Math.round(gu.g) : gu.g)+V.off, s = Math.round((g-V.g)/N)*N; if (s) vuelta += s; if (g !== V.g) { V.g = g; mov = 1; } } if (act.rep < .002 && act.redv < .002) fija();
    /* la camara llega con un giro corto que se asienta despues: un seguidor lento va detras de la posicion */
    { const sal = V.g-gAnt; gAnt = V.g; if (Math.abs(sal) > .45) V.s += sal;   /* un salto de la pagina (barra, recarga, vuelta al anillo) no es un viaje: el seguidor salta con ella */
      let d = V.g-V.s; if (Math.abs(d) > .8) { d = Math.sign(d)*.8; V.s = V.g-d; } if (q || Math.abs(d) < .0012) V.s = V.g; else { V.s += d*(1-Math.exp(-dt*2.6)); mov = 1; } } for (const k in AB) if (AB[k].t && t-AB[k].t < AB[k].fin+40) mov = 1;
    for (const e of CL) if (llega[e] && t-llega[e] < 800) mov = 1;
    const par = q ? 0 : 1, gx = mx*par, gy = my*par; if (Math.abs(gx-V.px)+Math.abs(gy-V.py) > .0015) { V.px = cerca(V.px, gx, 1-Math.exp(-dt*4)); V.py = cerca(V.py, gy, 1-Math.exp(-dt*4)); mov = 1; } if (!arr.on && Math.abs(V.arr) > .02) { V.arr *= Math.exp(-dt*2.4); mov = 1; } if (arr.on) mov = 1;
    const vis = visible(y); if (raiz.dataset.escena !== (vis ? '1' : '0')) raiz.dataset.escena = vis ? '1' : '0';
    if (!vis) return; if (mov) ultMov = t; { const c = mov || t-ultMov < 160 ? 1 : 0; if (c !== corre) { corre = c; if (esc < 1) { dpr = densidad(); m.talla(W, H, dpr); sucio = true; } } }
    if (!mov && !sucio) return; sucio = false;
    const g = Math.abs(V.g-Math.round(V.g)), p = { ...act }, amp = act.redv > .4 ? .35 : act.vec < .5 ? .7 : .42, ex = { d: 1+.055*Math.sin(Math.PI*Math.min(.5, g))*act.foc, yaw: (V.px*4.6+V.arr)*amp+clamp(V.g-V.s, -.8, .8)*GIRO*act.foc*(1-clamp(act.rep*2)), pitch: -V.py*1.5*amp };
    m.dibujar(estado(p, ex)); etiqueta(p); senala(p, y);
    const os = p.noche > .5; if (os !== tono) { tono = os; raiz.dataset.tono = os ? 'noche' : 'dia'; } const vo = p.velo.toFixed(2); if (vo !== vPrev) { vPrev = vo; raiz.style.setProperty('--velo', vo); }
    if (mov && real > .042 && real < .5) { if (++lento > 20 && esc > .6) { esc *= .82; lento = 0; dpr = densidad(); m.talla(W, H, dpr); sucio = true; m.dibujar(estado(p, ex)); } } else lento = Math.max(0, lento-.5);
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
    foto(k, g, w, h, cambio={}) { const W1 = W, H1 = H; W = w; H = h; const im = m.foto(estado({ ...BASE, ...enc.inicio, vec: 0, foc: 0, ori: 0, sx: 0, sy: 0, ...(enc[k]||{}), ...cambio }, { foto: 1, g, firma: cambio.firma, yaw: cambio.gira||0 }), w, h), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0); W = W1; H = H1; sucio = true; return c; },
    area(i) { S.area = i; sucio = true; }, medir, resto, punto, estado: { V, S }
  };
}
Object.assign(Q, { montar });
})();
