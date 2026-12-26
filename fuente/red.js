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
