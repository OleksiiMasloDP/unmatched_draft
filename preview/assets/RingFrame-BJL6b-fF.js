import{E as e,H as t,L as n,O as r,l as i,o as a,pt as o,s,u as c,w as l}from"./runtime-core.esm-bundler-ByuyHpMn.js";import{$ as u,n as d}from"./index-CpoYg5NS.js";import{C as f,E as p,S as m,T as h,_ as g,a as _,b as v,c as y,d as b,f as x,g as S,h as C,i as w,l as T,m as E,o as D,p as O,r as k,s as A,u as j,v as M,w as N,x as P,y as ee}from"./three.module-BCloYXMY.js";import{t as te}from"./delaunator-DFp2kgIk.js";import{t as ne}from"./rough.esm-CSKSodPl.js";var re=class extends P{constructor(){super();let e=new k;e.deleteAttribute(`uv`);let t=new O({side:1}),n=new O,r=new M(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new j(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new j(e,n);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),this.add(a);let o=new j(e,n);o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),this.add(o);let s=new j(e,n);s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),this.add(s);let c=new j(e,n);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);let l=new j(e,n);l.position.set(2.291,-.756,-2.621),l.rotation.set(0,-.286,0),l.scale.set(1.546,1.552,1.496),this.add(l);let u=new j(e,n);u.position.set(-2.193,-.369,-5.547),u.rotation.set(0,.516,0),u.scale.set(3.875,3.487,2.986),this.add(u);let d=new j(e,F(50));d.position.set(-16.116,14.37,8.208),d.scale.set(.1,2.428,2.739),this.add(d);let f=new j(e,F(50));f.position.set(-16.109,18.021,-8.207),f.scale.set(.1,2.425,2.751),this.add(f);let p=new j(e,F(17));p.position.set(14.904,12.198,-1.832),p.scale.set(.15,4.265,6.331),this.add(p);let m=new j(e,F(43));m.position.set(-.462,8.89,14.52),m.scale.set(4.38,5.441,.088),this.add(m);let h=new j(e,F(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let g=new j(e,F(100));g.position.set(0,20,0),g.scale.set(1,.1,1),this.add(g)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function F(e){let t=new b;return t.color.setScalar(e),t}var I=`
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
const float PI = 3.14159265;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}
float band(float r, float a, float b, float soft) {
  return smoothstep(a - soft, a, r) * (1.0 - smoothstep(b, b + soft, r));
}
float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
const float RI = 0.76;
const float RO = 0.93;
`,ie=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,ae={fire:`
float fireN(float a, float r) {
  vec2 q = vec2(a * 3.0, r * 6.0 - uTime * 1.6);
  return fbm(q + fbm(q * 1.5 + uTime * 0.3));
}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float n = mix(fireN(a + 2.0 * PI, r), fireN(a, r), smoothstep(-PI, -PI + 1.4, a));
  float edge = RO + n * 0.15 - 0.02;
  float m = smoothstep(RI - 0.03, RI, r) * (1.0 - smoothstep(edge - 0.06, edge, r));
  float heat = clamp((edge - r) / (edge - RI) * 1.1, 0.0, 1.0) * (0.6 + n * 0.8);
  vec3 col = mix(uC1, uC2, smoothstep(0.1, 0.5, heat));
  col = mix(col, uC3, smoothstep(0.55, 0.95, heat));
  gl_FragColor = vec4(col * m, m);
}`,plasma:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float t = uTime * 0.6;
  float v = sin(a * 4.0 + t * 2.0) + sin(r * 18.0 - t * 3.0) + sin((p.x + p.y) * 6.0 + t);
  vec3 col = 0.5 + 0.5 * cos(uC1 + v * 1.3 + t);
  col = mix(col, uC2, 0.35 * uC3.x);
  col = mix(col, vec3(1.0), pow(max(0.0, sin(v * 2.0)), 12.0) * 0.6);
  float m = band(r, RI, RO, 0.03);
  float glow = exp(-pow((r - RO) * 9.0, 2.0)) * 0.5;
  gl_FragColor = vec4(col * (m + glow), max(m, glow));
}`,lightning:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float mid = (RI + RO) * 0.5;
  vec3 col = uC1 * band(r, RI + 0.03, RO - 0.03, 0.02) * 0.6;
  float glow = 0.0;
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float tick = floor(uTime * 9.0 + fk * 3.7);
    float centre = hash(vec2(tick, fk)) * 2.0 * PI - PI;
    float da = abs(mod(a - centre + PI, 2.0 * PI) - PI);
    float win = 1.0 - smoothstep(0.5, 1.3, da);
    vec2 dir = vec2(cos(a), sin(a));
    float jag = (fbm(dir * 6.0 + vec2(tick * 1.3, fk * 7.0)) - 0.5) * 0.22 + (noise(dir * 30.0 + tick) - 0.5) * 0.04;
    float d = abs(r - mid - jag);
    glow += win * (0.006 / (d + 0.005));
  }
  float rails = exp(-pow((r - RI) * 90.0, 2.0)) + exp(-pow((r - RO) * 90.0, 2.0));
  col += uC2 * glow * 0.7 + uC3 * pow(glow, 2.0) * 0.08 + uC2 * rails * 0.5;
  float alpha = clamp(max(band(r, RI, RO, 0.02) * 0.85, glow * 0.25 + rails * 0.6), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}`,runes:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float line = 0.0;
  line += exp(-pow((r - 0.775) * 160.0, 2.0));
  line += exp(-pow((r - 0.8) * 220.0, 2.0)) * 0.7;
  line += exp(-pow((r - 0.905) * 220.0, 2.0)) * 0.7;
  line += exp(-pow((r - 0.93) * 160.0, 2.0));
  float n = 28.0;
  float spin = uTime * 0.12;
  float u = (a + spin) / (2.0 * PI) * n;
  float cell = floor(u);
  vec2 q = vec2(fract(u), (r - 0.815) / 0.075);
  float glyph = 0.0;
  if (q.y > 0.0 && q.y < 1.0) {
    for (int s = 0; s < 3; s++) {
      float fs = float(s);
      vec2 a1 = vec2(hash(vec2(cell, fs)), hash(vec2(fs, cell + 3.0))) * vec2(0.6, 0.8) + vec2(0.2, 0.1);
      vec2 b1 = vec2(hash(vec2(cell + 7.0, fs)), hash(vec2(fs + 5.0, cell))) * vec2(0.6, 0.8) + vec2(0.2, 0.1);
      float d = segment(q * vec2(1.0, 1.3), a1 * vec2(1.0, 1.3), b1 * vec2(1.0, 1.3));
      glyph = max(glyph, smoothstep(0.08, 0.02, d));
    }
  }
  float ticks = 0.0;
  float tu = (a - spin * 2.0) / (2.0 * PI) * 120.0;
  ticks = smoothstep(0.35, 0.1, abs(fract(tu) - 0.5) * 2.0 - 0.55) * band(r, 0.755, 0.77, 0.004);
  float pulse = 0.75 + 0.25 * sin(uTime * 2.0 + a * 2.0);
  float v = clamp(line + glyph * pulse + ticks, 0.0, 1.5);
  vec3 col = mix(uC1, uC2, v) * v + uC3 * glyph * 0.3;
  float halo = band(r, 0.76, 0.945, 0.02) * 0.25;
  col += uC1 * halo * 0.4;
  gl_FragColor = vec4(col, clamp(v + halo, 0.0, 1.0));
}`},oe=`
uniform float uDark;
`,se=`
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  vec2 d = vec2(cos(a), sin(a));
`,ce=(e,t=``)=>`${oe}${t}
void main() {${se}${e}
}`,le={shards:ce(`
  float n = 16.0;
  float u = (a + r * 2.4) / (2.0 * PI) * n;
  float v = (a - r * 3.1) / (2.0 * PI) * n;
  float id = hash(vec2(floor(mod(u, n)), floor(mod(v, n))));
  float edge = min(abs(fract(u) - 0.5), abs(fract(v) - 0.5));
  float line = smoothstep(0.43, 0.5, 0.5 - edge + 0.0);
  line = smoothstep(0.08, 0.0, edge);
  float glint = pow(max(0.0, sin(uTime * 1.6 + id * 25.0)), 14.0);
  float m = band(r, RI, RO, 0.012);
  vec3 col = mix(uC1, uC2, id) + vec3(glint) * (1.0 - uDark * 0.6);
  col = mix(col, uC3, line * (0.5 + uDark * 0.5 * (0.6 + 0.4 * sin(uTime * 3.0))));
  gl_FragColor = vec4(col * m, m);`),moon:ce(`
  float m = band(r, RI + 0.06, RO - 0.06, 0.012) * 0.55;
  vec3 col = uC1 * m;
  float al = m;
  for (int k = 0; k < 8; k++) {
    float fk = float(k);
    float ang = fk / 8.0 * 2.0 * PI + uTime * 0.14;
    vec2 c = vec2(cos(ang), sin(ang)) * 0.845;
    float disc = 1.0 - smoothstep(0.075, 0.09, length(p - c));
    float phase = mix((fk - 3.5) / 3.5 * 0.17, 0.2, uDark);
    float cut = 1.0 - smoothstep(0.072, 0.09, length(p - c - vec2(phase, 0.0)));
    float lit = mix(disc * (1.0 - cut * step(0.02, abs(phase))), disc, uDark);
    float crater = fbm((p - c) * 40.0 + fk);
    col = mix(col, mix(uC2, uC3, crater), lit);
    col = mix(col, uC1 * 0.5, disc * (1.0 - lit));
    al = max(al, disc);
    float halo = exp(-pow(length(p - c) * 11.0, 2.0)) * uDark * 0.7;
    col += uC2 * halo * (1.0 - disc);
    al = max(al, halo * (0.7 + 0.3 * sin(uTime * 2.0)));
  }
  gl_FragColor = vec4(col * al, al);`),glitch:ce(`
  float row = floor(p.y * 22.0);
  float tick = floor(uTime * (6.0 + uDark * 8.0));
  float jump = step(0.86 - uDark * 0.2, hash(vec2(row, tick))) * (hash(vec2(tick, row)) - 0.5) * (0.08 + uDark * 0.1);
  vec2 s = vec2(0.018 + uDark * 0.02, 0.0);
  float rr = band(length(p + vec2(jump, 0.0) + s), RI, RO, 0.008);
  float gg = band(length(p + vec2(jump, 0.0)), RI, RO, 0.008);
  float bb = band(length(p + vec2(jump, 0.0) - s), RI, RO, 0.008);
  float scan = 0.8 + 0.2 * sin(p.y * 160.0 - uTime * 12.0);
  vec3 col = (uC1 * rr + uC2 * gg + uC3 * bb) * scan;
  float al = clamp(max(rr, max(gg, bb)), 0.0, 1.0);
  gl_FragColor = vec4(col, al);`)},ue=Math.PI*2,de=.86,fe=e=>{let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}},pe=(e=.22,t=15909723)=>new O({color:t,metalness:1,roughness:e}),me=(e,t,n,r=0)=>{let i=new j(new N(e,t,24,160),n);return i.position.z=r,i},he=(e,t,n,r)=>{let i=new T(e,t,n),a=new E;for(let e=0;e<n;e+=1)a.position.set(0,0,0),a.rotation.set(0,0,0),a.scale.set(1,1,1),r(a,e),a.updateMatrix(),i.setMatrixAt(e,a.matrix);return i},ge=(e,t,n,r=0)=>{e.position.set(Math.cos(t)*n,Math.sin(t)*n,r)},_e=(e,t,n)=>{let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=i.createImageData(e,t),o=new Float32Array(4096),s=fe(7);for(let e=0;e<o.length;e+=1)o[e]=s();let c=(e,t)=>o[(t%64+64)%64*64+(e%64+64)%64],l=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),l=c(n,r)+(c(n+1,r)-c(n,r))*o;return l+(c(n,r+1)+(c(n+1,r+1)-c(n,r+1))*o-l)*s},u=(e,t)=>{let n=0,r=.5;for(let i=0;i<5;i+=1)n+=r*l(e,t),e=e*2+5.3,t=t*2+1.7,r*=.5;return n};for(let r=0;r<t;r+=1)for(let i=0;i<e;i+=1){let[o,s,c]=n(i/e,r/t,u),l=(r*e+i)*4;a.data[l]=o,a.data[l+1]=s,a.data[l+2]=c,a.data[l+3]=255}i.putImageData(a,0,0);let d=new w(r);return d.colorSpace=v,d.wrapS=ee,d.wrapT=ee,d.anisotropy=4,d},ve=(e,t)=>{let n=new O({color:t.color??11187391,metalness:t.metalness??1,roughness:t.roughness??.32}),r=new N(.058,.019,14,40);if(e.add(he(r,n,40,(e,t)=>{let n=t/40*ue;ge(e,n,de),e.rotation.set(0,0,n+Math.PI/2),e.rotateX(t%2?Math.PI/2:.25),e.scale.set(1.55,1,1)})),t.lock){let t=new j(new k(.15,.13,.05),pe(.3,13214282));t.position.set(0,-.88,.05),e.add(t);let r=new j(new N(.045,.012,12,32,Math.PI),n);r.position.set(0,-.815,.05),e.add(r);let i=new j(new D(.012,.012,.02,16),new O({color:1118481}));i.rotation.x=Math.PI/2,i.position.set(0,-.885,.077),e.add(i)}},ye={white:(e,t,n,r)=>{let i=242-r*26;return[i-t*175+n*8,i-3-t*172-n*40,i-6-t*165-n*140]},nero:(e,t,n,r)=>{let i=22+r*18,a=t*200;return[i+a+n*210,i+a+n*160,i+4+a+n*60]},malachite:(e,t,n,r,i,a)=>{let o=((Math.sin((a*6+e*9+i*3)*Math.PI*2)+1)/2)**1.6;return[8+o*40,70+o*150,50+o*90]},lapis:(e,t,n,r,i,a,o)=>{let s=+(o(i*400,a*60)>.72),c=.4+r*.6;return[20*c+s*210+t*40,40*c+s*170+t*50,140*c+s*60+t*60]}},be={chain:ve,marble:(e,t)=>{let n=ye[t.palette||`white`],r=new x({map:_e(2048,192,(e,t,r)=>{let i=r(e*18,t*2.5),a=r(e*50+3,t*6+1),o=(1-Math.abs(Math.sin(e*34+t*3+i*10)))**5,s=(1-Math.abs(Math.sin(e*71-t*5+a*7+2)))**12,c=(1-Math.abs(Math.sin(e*11+i*7+1.3)))**60,l=r(e*8,t*1.5);return n(i,Math.min(1,o*.85+s*.6),c,l,e,t,r)}),roughness:.12,clearcoat:1,clearcoatRoughness:.05}),i=new j(new N(de,.095,48,240),r);i.scale.z=.8,e.add(i);let a=pe(.16,t.trim??15909723);e.add(me(de-.098,.018,a,.015)),e.add(me(.958,.018,a,.015));let o=new f(1,12,10);e.add(he(o,a,64,(e,t)=>{ge(e,t/64*ue,.958,.035),e.scale.setScalar(.011)}))}},xe=`
uniform float uDark;
const float E = 0.0045;
const float PX = 0.0045;
struct S { float h; float m; float c; };
float sdC(vec2 p, vec2 c, float r) { return length(p - c) - r; }
float sdR(vec2 p, vec2 c, float r, float w) { return abs(length(p - c) - r) - w; }
float sdS(vec2 p, vec2 a, vec2 b, float ra, float rb) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * t) - mix(ra, rb, t);
}
float sdLeaf(vec2 p, vec2 a, vec2 b, float w) {
  vec2 ba = b - a;
  float len = length(ba);
  vec2 u = ba / len;
  vec2 q = vec2(dot(p - a, u), dot(p - a, vec2(-u.y, u.x)));
  float t = clamp(q.x / len, 0.0, 1.0);
  float half_ = w * sin(PI * pow(t, 0.8));
  float end = max(-q.x, q.x - len);
  return max(abs(q.y) - half_, end);
}
float sdTri(vec2 p, vec2 a, vec2 b, vec2 c) {
  vec2 e0 = b - a, e1 = c - b, e2 = a - c;
  vec2 v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float o = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), o * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), o * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), o * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
float spiral(vec2 p, vec2 c, float r0, float turns, float dir, float phase, float w) {
  vec2 q = p - c;
  float rho = length(q);
  float th = mod(atan(q.y, q.x) * dir + phase, 2.0 * PI);
  float d = 1.0;
  for (int k = 0; k < 3; k++) {
    float s = (th + 2.0 * PI * float(k)) / (turns * 2.0 * PI);
    if (s > 1.0) break;
    float r = r0 * (1.0 - s * 0.82);
    d = min(d, abs(rho - r) - w * (1.0 - s * 0.55));
  }
  return d;
}
vec2 polar(vec2 p, float n, float rot) {
  float a = atan(p.x, p.y) + rot;
  float step_ = 2.0 * PI / n;
  float la = mod(a + step_ * 0.5, step_) - step_ * 0.5;
  float r = length(p);
  return vec2(sin(la) * r, cos(la) * r);
}
float cellId(vec2 p, float n, float rot) {
  float a = atan(p.x, p.y) + rot;
  float step_ = 2.0 * PI / n;
  return mod(floor((a + step_ * 0.5) / step_), n);
}
void put(inout S s, float d, float bevel, float lift, float mat) {
  float cov = 1.0 - smoothstep(-PX, PX, d);
  if (cov <= 0.0) return;
  float t = clamp(-d / bevel, 0.0, 1.0);
  float h = lift + bevel * sqrt(max(0.0, 1.0 - (1.0 - t) * (1.0 - t)));
  if (h >= s.h || s.c < 0.5) { s.h = max(h, s.h); s.m = mat; }
  s.c = max(s.c, cov);
}
void cut(inout S s, float d, float depth) {
  s.h -= depth * (1.0 - smoothstep(-PX, PX * 2.0, d));
}
void rails(inout S s, vec2 p, float mat) {
  float r = length(p);
  put(s, abs(r - 0.725) - 0.024, 0.022, 0.0, mat);
  put(s, abs(r - 0.752) - 0.006, 0.006, 0.006, 1.0);
}
void beads(inout S s, vec2 p, float n, float rad, float size, float mat) {
  vec2 q = polar(p, n, 0.0);
  put(s, sdC(q, vec2(0.0, rad), size), size, 0.018, mat);
}
vec3 metal(vec3 base, vec3 n, vec3 light) {
  vec3 rf = reflect(vec3(0.0, 0.0, -1.0), n);
  float diff = max(dot(n, light), 0.0);
  float env = smoothstep(-0.7, 0.9, rf.y) * 0.55 + smoothstep(0.75, 1.0, sin(rf.x * 5.0 + rf.y * 3.0)) * 0.4;
  float spec = pow(max(dot(rf, light), 0.0), 24.0);
  float fres = pow(1.0 - n.z, 2.0);
  return base * (0.22 + 0.55 * diff + env) + vec3(1.0, 0.96, 0.9) * spec * 0.85 + base * fres * 0.5;
}
float sparks(vec2 p, float count, float speed, float rmin, float rmax, float size) {
  float v = 0.0;
  for (int k = 0; k < 22; k++) {
    float fk = float(k);
    if (fk >= count) break;
    float life = fract(hash(vec2(fk, 1.0)) + uTime * speed * (0.6 + hash(vec2(fk, 2.0))));
    float ang = hash(vec2(fk, 3.0)) * 2.0 * PI + uTime * speed * 0.8 * (mod(fk, 2.0) * 2.0 - 1.0);
    vec2 c = vec2(cos(ang), sin(ang)) * mix(rmin, rmax, life);
    float fade = sin(life * PI);
    vec2 q = p - c;
    float star = exp(-length(q) / size) + exp(-abs(q.x) / (size * 0.18)) * exp(-abs(q.y) / (size * 1.6)) * 0.5 + exp(-abs(q.y) / (size * 0.18)) * exp(-abs(q.x) / (size * 1.6)) * 0.5;
    v += star * fade;
  }
  return v;
}
float flame(vec2 p, float reach, float speed) {
  float r = length(p);
  float a = atan(p.x, p.y);
  vec2 d = vec2(cos(a), sin(a));
  float n = fbm(d * 3.0 + vec2(r * 7.0 - uTime * speed, uTime * 0.25) + fbm(d * 5.0 - uTime * 0.4));
  float edge = 0.86 + reach * smoothstep(0.25, 0.75, n);
  return smoothstep(0.7, 0.76, r) * (1.0 - smoothstep(edge - 0.07, edge + 0.01, r)) * (0.35 + n);
}
float vein(vec2 p, float seed, float speed) {
  float r = length(p);
  float a = atan(p.x, p.y);
  vec2 d = vec2(cos(a), sin(a));
  float tick = floor(uTime * speed + seed);
  float j = (fbm(d * 5.0 + vec2(tick * 1.7, seed * 9.0)) - 0.5) * 0.26;
  float gate = smoothstep(0.35, 0.65, noise(d * 2.5 + tick * 3.1 + seed));
  return 0.004 / (abs(r - 0.87 - j) + 0.004) * gate;
}
`,Se=`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  S s = design(p);
  vec4 back = effect(p);
  vec3 col = back.rgb;
  float al = back.a;
  if (s.c > 0.0) {
    S sx = design(p + vec2(E, 0.0));
    S sy = design(p + vec2(0.0, E));
    float hx = sx.c > 0.2 ? sx.h : 0.0;
    float hy = sy.c > 0.2 ? sy.h : 0.0;
    vec3 n = normalize(vec3((s.h - hx) / E, (s.h - hy) / E, 1.1));
    float t = uTime * 0.7;
    vec3 light = normalize(vec3(cos(t) * 0.7, sin(t) * 0.5 + 0.45, 0.65));
    vec3 c;
    if (s.m < 0.5) c = metal(uC1, n, light);
    else if (s.m < 1.5) c = metal(uC2, n, light);
    else if (s.m < 2.5) {
      float glint = pow(max(dot(reflect(vec3(0.0, 0.0, -1.0), n), light), 0.0), 12.0);
      float core = fbm(p * 22.0 + uTime * 0.5);
      c = uC3 * (0.55 + 0.6 * core + 0.35 * sin(uTime * 2.2)) + vec3(glint * 1.3);
    } else {
      float skin = smoothstep(0.25, 0.8, fbm(p * 11.0));
      vec3 base = mix(uC3 * 0.16, uC3 * 0.6, skin);
      float rim = pow(1.0 - n.z, 1.5);
      c = base * (0.45 + 0.75 * max(dot(n, light), 0.0)) + uC3 * rim * 0.7;
    }
    float sweep = pow(max(0.0, cos(atan(p.x, p.y) - uTime * 0.9)), 60.0);
    c += vec3(1.0, 0.95, 0.8) * sweep * 0.35;
    col = mix(col, c, s.c);
    al = mix(al, 1.0, s.c);
  }
  float limit = 1.0 - smoothstep(0.985, 1.0, max(abs(p.x), abs(p.y)));
  float hole = smoothstep(HOLE - 0.01, HOLE, length(p));
  gl_FragColor = vec4(col * limit * hole, clamp(al, 0.0, 1.0) * limit * hole);
}
`,L=(e,t,n=.7)=>`${xe}
const float HOLE = ${n.toFixed(3)};
S design(vec2 p) {
  S s = S(0.0, 0.0, 0.0);
${e}
  return s;
}
vec4 effect(vec2 p) {
  float r = length(p);
  float a = atan(p.x, p.y);
${t}
}
${Se}`,Ce={seraph:L(`
  p /= 0.8;
  rails(s, p, 0.0);
  beads(s, p, 36.0, 0.725, 0.014, 1.0);
  put(s, abs(length(p) - 0.775) - 0.012, 0.012, 0.004, 0.0);
  if (uDark < 0.5) {
    put(s, sdR(vec2(p.x, (p.y - 0.9) * 2.6), vec2(0.0), 0.24, 0.06) / 1.8, 0.024, 0.06, 1.0);
  } else {
    vec2 q = vec2(abs(p.x), p.y);
    put(s, sdS(q, vec2(0.17, 0.74), vec2(0.34, 0.95), 0.07, 0.04), 0.05, 0.03, 0.0);
    put(s, sdS(q, vec2(0.34, 0.95), vec2(0.6, 1.08), 0.04, 0.003), 0.03, 0.04, 0.0);
  }
  vec2 g = vec2(p.x, p.y + 0.76);
  put(s, sdC(g, vec2(0.0), 0.1), 0.03, 0.05, 0.0);
  put(s, sdC(g, vec2(0.0), 0.064), 0.064, 0.08, 2.0);
`,`
  float v = sparks(p, 10.0, 0.12, 0.6, 0.85, 0.01);
  vec3 tint = uDark < 0.5 ? vec3(1.0, 0.92, 0.65) : vec3(1.0, 0.4, 0.2);
  return vec4(tint * v, clamp(v, 0.0, 1.0));`,.56),seraphBack:L(`
  vec2 q = vec2(abs(p.x), p.y);
  float flap = sin(uTime * (1.6 + uDark)) * 0.5 + 0.5;
  vec2 sh = vec2(0.3, -0.06);
  float turn = (flap - 0.5) * 0.09;
  vec2 d0 = q - sh;
  q = sh + mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * d0;
  if (uDark < 0.5) {
    vec2 wr = vec2(0.66, 0.58);
    for (int k = 0; k < 11; k++) {
      float f = float(k) / 10.0;
      float ang = mix(1.2, -1.25, f);
      vec2 root = mix(wr, vec2(0.46, -0.02), f * f);
      vec2 tip = root + vec2(cos(ang), sin(ang)) * mix(0.38, 0.52, sin(f * PI));
      tip = min(tip, vec2(0.985, 0.975));
      float d = sdLeaf(q, root, tip, 0.092);
      put(s, d, 0.035, 0.004 + f * 0.012, 0.0);
      cut(s, max(d, sdS(q, root, tip, 0.005, 0.001)), 0.012);
    }
    for (int k = 0; k < 9; k++) {
      float f = float(k) / 8.0;
      vec2 root = mix(wr, vec2(0.32, 0.04), f);
      float ang = mix(0.5, -1.3, f);
      vec2 tip = root + vec2(cos(ang), sin(ang)) * 0.3;
      float d = sdLeaf(q, root, tip, 0.07);
      put(s, d, 0.03, 0.04 + f * 0.008, mod(float(k), 2.0));
      cut(s, max(d, sdS(q, root, tip, 0.004, 0.001)), 0.01);
    }
    for (int k = 0; k < 8; k++) {
      float f = float(k) / 7.0;
      vec2 root = mix(sh, wr, f);
      vec2 tip = root + vec2(0.16, 0.03 - f * 0.02);
      put(s, sdLeaf(q, root + vec2(-0.02, 0.03), tip, 0.056), 0.03, 0.065 + f * 0.006, 0.0);
    }
    put(s, sdLeaf(q, wr, vec2(0.86, 0.94), 0.06), 0.03, 0.07, 0.0);
  } else {
    vec2 wr = vec2(0.68, 0.64);
    vec2 t1 = vec2(0.965, 0.94);
    vec2 t2 = vec2(0.975, 0.28);
    vec2 t3 = vec2(0.9, -0.3);
    vec2 t4 = vec2(0.62, -0.74);
    vec2 lo = vec2(0.24, -0.4);
    float web = min(sdTri(q, wr, t1, t2), sdTri(q, wr, t2, t3));
    web = min(web, min(sdTri(q, wr, t3, t4), sdTri(q, wr, t4, lo)));
    web = min(web, sdTri(q, wr, lo, sh));
    web = max(web, -sdC(q, vec2(1.09, 0.64), 0.22));
    web = max(web, -sdC(q, vec2(1.1, -0.03), 0.21));
    web = max(web, -sdC(q, vec2(0.94, -0.62), 0.24));
    web = max(web, -sdC(q, vec2(0.38, -0.74), 0.2));
    put(s, web, 0.05, 0.0, 3.0);
    put(s, sdS(q, sh, wr, 0.07, 0.045), 0.05, 0.035, 0.0);
    put(s, sdS(q, wr, t1, 0.036, 0.004), 0.028, 0.03, 0.0);
    put(s, sdS(q, wr, t2, 0.034, 0.004), 0.026, 0.028, 0.0);
    put(s, sdS(q, wr, t3, 0.032, 0.004), 0.026, 0.028, 0.0);
    put(s, sdS(q, wr, t4, 0.03, 0.003), 0.024, 0.028, 0.0);
    put(s, sdS(q, wr, vec2(0.64, 0.9), 0.03, 0.002), 0.024, 0.05, 1.0);
    put(s, sdC(q, wr, 0.05), 0.05, 0.055, 2.0);
  }
`,`
  if (uDark < 0.5) {
    float glow = exp(-pow((r - 0.68) * 5.0, 2.0)) * (0.2 + 0.2 * pow(abs(sin(a * 12.0 + uTime * 0.3)), 6.0));
    float v = sparks(p, 16.0, 0.1, 0.65, 0.98, 0.012);
    return vec4(vec3(1.0, 0.93, 0.7) * (glow + v), clamp(glow + v, 0.0, 1.0));
  }
  float f = flame(p, 0.16, 2.0);
  float v = sparks(p, 18.0, 0.16, 0.65, 0.98, 0.012);
  return vec4(uC3 * f * 0.8 + vec3(1.0, 0.45, 0.2) * v, clamp(f * 0.6 + v, 0.0, 1.0));`,0),baroque:L(`
  vec2 q = polar(p, 8.0, 0.0);
  vec2 m = vec2(abs(q.x), q.y);
  rails(s, p, 0.0);
  put(s, spiral(m, vec2(0.13, 0.84), 0.095, 1.6, 1.0, 2.2, 0.022), 0.02, 0.012, 0.0);
  put(s, spiral(m, vec2(0.25, 0.815), 0.062, 1.4, -1.0, 1.0, 0.015), 0.014, 0.008, 1.0);
  put(s, sdLeaf(m, vec2(0.02, 0.76), vec2(0.17, 0.965), 0.032), 0.022, 0.016, 0.0);
  put(s, sdLeaf(m, vec2(0.0, 0.79), vec2(0.0, 0.995), 0.046), 0.03, 0.026, 1.0);
  cut(s, sdS(m, vec2(0.0, 0.81), vec2(0.0, 0.96), 0.005, 0.001), 0.02);
  put(s, sdC(m, vec2(0.0, 0.79), 0.05), 0.02, 0.04, 0.0);
  put(s, sdC(m, vec2(0.0, 0.79), 0.032), 0.032, 0.055, 2.0);
  beads(s, p, 64.0, 0.725, 0.01, 1.0);
`,`
  float v = sparks(p, 14.0, 0.14, 0.74, 0.99, 0.012);
  float drape = smoothstep(0.72, 0.76, r) * (1.0 - smoothstep(0.9, 0.93, r));
  float fold = 0.5 + 0.5 * sin(a * 48.0 + sin(r * 24.0 + uTime) * 1.2);
  vec3 c = uC3 * (0.12 + fold * 0.38) * drape;
  return vec4(c + vec3(1.0, 0.85, 0.5) * v, clamp(drape * 0.92 + v, 0.0, 1.0));`),gothic:L(`
  vec2 q = polar(p, 12.0, uDark * uTime * 0.05);
  vec2 m = vec2(abs(q.x), q.y);
  rails(s, p, 0.0);
  put(s, abs(length(p) - 0.935) - 0.016, 0.016, 0.004, 0.0);
  float arch = max(sdC(m, vec2(-0.085, 0.79), 0.205), sdC(m, vec2(0.085, 0.79), 0.205));
  arch = max(arch, 0.75 - m.y);
  put(s, abs(arch) - 0.011, 0.011, 0.014, 0.0);
  put(s, sdR(m, vec2(0.0, 0.855), 0.036, 0.008), 0.008, 0.02, 1.0);
  put(s, sdR(m, vec2(0.056, 0.8), 0.028, 0.007), 0.007, 0.02, 1.0);
  put(s, sdS(m, vec2(0.0, 0.89), vec2(0.0, 0.945), 0.008, 0.008), 0.008, 0.016, 0.0);
  put(s, sdLeaf(m, vec2(0.0, 0.935), vec2(0.0, 1.0), 0.026), 0.018, 0.03, 1.0);
  put(s, sdC(m, vec2(0.0, 0.855), 0.022), 0.022, 0.016, 2.0);
  vec2 k = polar(p, 12.0, PI / 12.0 + uDark * uTime * 0.05);
  put(s, sdS(k, vec2(0.0, 0.74), vec2(0.0, 0.94), 0.014, 0.01), 0.012, 0.022, 0.0);
  put(s, sdC(k, vec2(0.0, 0.94), 0.024), 0.024, 0.03, 1.0);
`,`
  float id = cellId(p, 24.0, uDark * uTime * 0.05);
  float pane = smoothstep(0.74, 0.76, r) * (1.0 - smoothstep(0.92, 0.94, r));
  vec3 tint = 0.5 + 0.5 * cos(vec3(0.0, 2.1, 4.2) + id * 1.3 + step(0.84, r) * 2.0);
  tint = mix(tint, mix(uC3, vec3(0.25, 0.05, 0.4), hash(vec2(id, step(0.84, r)))), 0.35 + uDark * 0.55);
  float lit = 0.55 + 0.45 * fbm(p * 9.0 + uTime * 0.25) + pow(max(0.0, cos(a - uTime * 0.6)), 8.0) * 0.6;
  float v = sparks(p, 8.0, 0.1, 0.9, 0.99, 0.012);
  return vec4(tint * lit * pane + vec3(v), clamp(pane + v, 0.0, 1.0));`),roses:L(`
  float r = length(p);
  float a = atan(p.x, p.y);
  rails(s, p, 1.0);
  float w1 = 0.825 + sin(a * 9.0) * 0.06;
  float w2 = 0.825 - sin(a * 9.0) * 0.06;
  put(s, abs(r - w1) - 0.017, 0.017, 0.012, 1.0);
  put(s, abs(r - w2) - 0.014, 0.014, 0.008, 1.0);
  vec2 t = polar(p, 36.0, 0.04);
  put(s, sdS(t, vec2(0.0, 0.87), vec2(0.028 + uDark * 0.014, 0.91 + uDark * 0.06), 0.014, 0.001), 0.01, 0.01, 1.0);
  vec2 l = polar(p, 9.0, PI / 9.0);
  vec2 lm = vec2(abs(l.x), l.y);
  if (uDark < 0.5) {
    put(s, sdLeaf(lm, vec2(0.02, 0.83), vec2(0.17, 0.955), 0.045), 0.02, 0.02, 3.0);
    cut(s, sdS(lm, vec2(0.02, 0.83), vec2(0.15, 0.94), 0.004, 0.001), 0.012);
  }
  vec2 q = polar(p, 5.0, PI);
  vec2 c = q - vec2(0.0, 0.825);
  float size = 0.125;
  float th = atan(c.y, c.x);
  float rho = length(c);
  for (int k = 0; k < 4; k++) {
    float fk = float(k);
    float rad = size * (1.0 - fk * 0.23);
    float petals = rad * (0.86 + 0.14 * abs(cos(th * 2.5 + fk * 1.9 + uTime * 0.15)));
    float d = rho - petals;
    put(s, d, rad * 0.35, 0.03 + fk * 0.025, 2.0);
    cut(s, abs(d + 0.006) - 0.004, 0.012);
  }
  cut(s, spiral(c, vec2(0.0), 0.04, 2.0, 1.0, 0.0, 0.006), 0.025);
`,`
  vec3 c = vec3(0.0);
  float al = 0.0;
  for (int k = 0; k < 16; k++) {
    float fk = float(k);
    float life = fract(hash(vec2(fk, 4.0)) + uTime * 0.09);
    vec2 o = vec2(hash(vec2(fk, 5.0)) * 2.0 - 1.0 + sin(uTime + fk) * 0.05, 1.0 - life * 2.0);
    vec2 q = p - o;
    float g = uTime * 1.5 + fk;
    q = mat2(cos(g), sin(g), -sin(g), cos(g)) * q;
    float petal = 1.0 - smoothstep(-0.004, 0.006, length(q * vec2(1.0, 1.9)) - 0.03);
    c = mix(c, uC3 * (0.8 + q.x * 8.0), petal);
    al = max(al, petal);
  }
  float mist = flame(p, 0.1, 0.5) * uDark;
  c += vec3(0.35, 0.02, 0.08) * mist * (1.0 - al);
  return vec4(c, clamp(al + mist * 0.7, 0.0, 1.0));`),clockwork:L(`
  float r = length(p);
  float a = atan(p.x, p.y);
  float spin = uTime * mix(0.25, -0.9, uDark);
  rails(s, p, 0.0);
  float teeth = smoothstep(-0.35, 0.35, sin((a + spin * 0.4) * 48.0));
  float outer = max(r - (0.93 + teeth * 0.035), 0.885 - r);
  put(s, outer, 0.018, 0.0, 1.0);
  vec2 sp = polar(p, 12.0, -spin * 0.4);
  put(s, sdS(sp, vec2(0.0, 0.75), vec2(0.0, 0.9), 0.012, 0.012), 0.012, 0.004, 0.0);
  for (int k = 0; k < 6; k++) {
    float fk = float(k);
    float ang = fk * PI / 3.0 + PI / 6.0;
    float big = mod(fk, 2.0);
    float rad = big > 0.5 ? 0.115 : 0.085;
    vec2 c = p - vec2(sin(ang), cos(ang)) * 0.835;
    float ga = atan(c.y, c.x) + spin * (big > 0.5 ? 2.0 : -2.7);
    float gr = length(c);
    float n = big > 0.5 ? 14.0 : 10.0;
    float g = gr - (rad + smoothstep(-0.4, 0.4, sin(ga * n)) * 0.022);
    g = max(g, -(max(gr - rad * 0.68, rad * 0.3 - gr) + smoothstep(0.75, 0.9, abs(cos(ga * 2.0))) * 0.2));
    put(s, g, 0.022, 0.03 + big * 0.012, big > 0.5 ? 0.0 : 1.0);
    put(s, gr - rad * 0.24, rad * 0.24, 0.06, 2.0);
  }
  beads(s, p, 24.0, 0.725, 0.012, 1.0);
`,`
  float v = sparks(p, uDark > 0.5 ? 22.0 : 8.0, 0.2 + uDark * 0.3, 0.76, 0.99, 0.012);
  float glow = band(r, 0.75, 0.9, 0.04) * (0.25 + 0.2 * fbm(p * 8.0 - uTime * 0.4));
  vec3 c = uC3 * glow + mix(vec3(1.0, 0.85, 0.5), vec3(1.0, 0.35, 0.15), uDark) * v;
  return vec4(c, clamp(glow * 1.6 + v, 0.0, 1.0));`),serpents:L(`
  float r = length(p);
  float a = atan(p.x, p.y);
  float spin = uTime * mix(0.22, -0.4, uDark);
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float t = mod(a - spin + fk * PI, 2.0 * PI) / (2.0 * PI);
    float wave = sin((a - spin) * 5.0 + fk * PI) * 0.055;
    float mid = 0.835 + wave;
    float w = 0.008 + 0.046 * smoothstep(0.0, 0.75, t) * step(t, 0.93);
    float body = abs(r - mid) - w;
    body = max(body, (t - 0.93) * 4.0);
    float lift = 0.012 + 0.022 * (0.5 + 0.5 * sin((a - spin) * 5.0 + fk * PI + 1.57));
    put(s, body, 0.03, lift, fk);
    if (t < 0.93) {
      float u = t * 74.0;
      float v = (r - mid) / max(w, 0.01);
      float sc = length(vec2(fract(u + abs(v) * 0.7) - 0.5, fract(v * 1.6) - 0.5)) - 0.42;
      cut(s, max(body + 0.008, abs(sc) * 0.012 - 0.002), 0.011);
    }
    float ha = spin - fk * PI + 2.0 * PI * 0.945;
    float hr = 0.835 + sin((ha - spin) * 5.0 + fk * PI) * 0.055;
    vec2 head = vec2(sin(ha), cos(ha)) * hr;
    vec2 dir = vec2(cos(ha), -sin(ha));
    vec2 side = vec2(-dir.y, dir.x);
    float hd = sdLeaf(p, head - dir * 0.09, head + dir * 0.15, 0.092);
    put(s, sdS(p, head + dir * 0.14, head + dir * 0.19, 0.006, 0.005), 0.005, 0.02, 2.0);
    put(s, sdS(p, head + dir * 0.19, head + dir * 0.225 + side * 0.028, 0.005, 0.002), 0.004, 0.02, 2.0);
    put(s, sdS(p, head + dir * 0.19, head + dir * 0.225 - side * 0.028, 0.005, 0.002), 0.004, 0.02, 2.0);
    put(s, hd, 0.055, 0.05, fk);
    cut(s, max(hd + 0.012, sdS(p, head, head + dir * 0.14, 0.003, 0.003)), 0.015);
    put(s, sdC(p, head + side * 0.04 + dir * 0.012, 0.019), 0.019, 0.1, 2.0);
    put(s, sdC(p, head - side * 0.04 + dir * 0.012, 0.019), 0.019, 0.1, 2.0);
  }
  put(s, abs(r - 0.725) - 0.018, 0.016, 0.0, 1.0);
`,`
  float f = flame(p, 0.1, 1.2);
  float v = sparks(p, 12.0, 0.15, 0.76, 0.99, 0.013);
  vec3 c = uC3 * f * 0.55 + mix(vec3(1.0, 0.9, 0.6), uC3, uDark) * v;
  return vec4(c, clamp(f * 0.55 + v, 0.0, 1.0));`),widow:L(`
  vec2 q = polar(p, 16.0, 0.0);
  vec2 m = vec2(abs(q.x), q.y);
  rails(s, p, 0.0);
  put(s, sdS(m, vec2(0.0, 0.74), vec2(0.0, 0.995), 0.008, 0.002), 0.007, 0.01, 0.0);
  for (int k = 0; k < 4; k++) {
    float rad = 0.795 + float(k) * 0.056;
    float sag = rad - 0.032 * (m.x / (rad * 0.2));
    put(s, max(abs(m.y - sag) - 0.0048, m.x - rad * 0.2), 0.005, 0.006, 0.0);
  }
  beads(s, p, 16.0, 0.851, 0.011, 1.0);
  float walk = PI + sin(uTime * 0.4) * (0.35 + uDark * 1.6);
  vec2 c = vec2(sin(walk), cos(walk)) * (0.835 - uDark * 0.012);
  vec2 fwd = vec2(cos(walk), -sin(walk));
  vec2 out_ = vec2(sin(walk), cos(walk));
  vec2 l = p - c;
  vec2 b = vec2(abs(dot(l, out_)), dot(l, fwd));
  float k_ = 1.12 + uDark * 0.28;
  b /= k_;
  float step_ = sin(uTime * 6.0) * 0.006 * uDark;
  put(s, min(sdS(b, vec2(0.02, 0.035), vec2(0.09, 0.08 + step_), 0.014, 0.011), sdS(b, vec2(0.09, 0.08 + step_), vec2(0.12, 0.165), 0.011, 0.003)) * k_, 0.012, 0.05, 1.0);
  put(s, min(sdS(b, vec2(0.03, 0.015), vec2(0.115, 0.035 - step_), 0.014, 0.01), sdS(b, vec2(0.115, 0.035 - step_), vec2(0.165, 0.09), 0.01, 0.003)) * k_, 0.012, 0.05, 1.0);
  put(s, min(sdS(b, vec2(0.03, -0.01), vec2(0.115, -0.035 + step_), 0.014, 0.01), sdS(b, vec2(0.115, -0.035 + step_), vec2(0.165, -0.1), 0.01, 0.003)) * k_, 0.012, 0.05, 1.0);
  put(s, min(sdS(b, vec2(0.02, -0.03), vec2(0.085, -0.085 - step_), 0.014, 0.01), sdS(b, vec2(0.085, -0.085 - step_), vec2(0.115, -0.18), 0.01, 0.003)) * k_, 0.012, 0.05, 1.0);
  put(s, (length((b - vec2(0.0, -0.065)) * vec2(1.15, 0.9)) - 0.062) * k_, 0.06, 0.06, 3.0);
  put(s, sdC(b, vec2(0.0, 0.028), 0.038) * k_, 0.038, 0.07, 1.0);
  put(s, sdLeaf(b, vec2(0.0, -0.105), vec2(0.0, -0.025), 0.019) * k_, 0.012, 0.125, 2.0);
`,`
  float dew = sparks(p, 14.0, 0.07, 0.78, 0.98, 0.012);
  float zap = uDark > 0.5 ? vein(p, 1.0, 6.0) + vein(p, 2.3, 8.0) : 0.0;
  float veil = band(r, 0.73, 0.96, 0.03) * (0.15 + 0.35 * fbm(p * 5.0 + uTime * 0.2));
  vec3 c = uC3 * (zap * 0.6 + veil * uDark) + vec3(0.7, 0.8, 1.0) * veil * (1.0 - uDark) * 0.6 + vec3(1.0) * dew;
  return vec4(c, clamp(zap * 0.5 + veil + dew, 0.0, 1.0));`),eclipse:L(`
  float r = length(p);
  rails(s, p, 0.0);
  if (uDark < 0.5) {
    vec2 q = polar(p, 12.0, uTime * 0.08);
    put(s, sdLeaf(q, vec2(0.0, 0.74), vec2(0.0, 1.0), 0.062), 0.035, 0.015, 0.0);
    cut(s, sdS(q, vec2(0.0, 0.8), vec2(0.0, 0.97), 0.005, 0.001), 0.022);
    vec2 w = polar(p, 12.0, uTime * 0.08 + PI / 12.0);
    float x = w.x - sin((w.y - 0.76) * 38.0 + uTime * 2.0) * 0.016 * smoothstep(0.76, 0.93, w.y);
    put(s, sdS(vec2(x, w.y), vec2(0.0, 0.75), vec2(0.0, 0.935), 0.028, 0.002), 0.022, 0.01, 1.0);
    put(s, abs(r - 0.8) - 0.028, 0.026, 0.034, 0.0);
    beads(s, p, 24.0, 0.8, 0.017, 2.0);
  } else {
    put(s, abs(r - 0.835) - 0.075, 0.03, 0.0, 3.0);
    for (int k = 0; k < 8; k++) {
      float fk = float(k);
      float ang = fk * PI / 4.0 + uTime * 0.1;
      vec2 c = p - vec2(sin(ang), cos(ang)) * 0.842;
      float disc = length(c) - 0.082;
      put(s, abs(disc) - 0.009, 0.009, 0.04, 0.0);
      float ph = (fk - 3.5) / 3.5;
      float cutd = length(c - vec2(ph * 0.13, 0.0)) - 0.074;
      float lit = abs(ph) < 0.15 ? disc + 0.012 : max(disc + 0.012, -cutd);
      put(s, lit, 0.05, 0.035, 1.0);
      cut(s, max(lit, length(c - vec2(0.02, 0.018)) - 0.014), 0.012);
      cut(s, max(lit, length(c + vec2(0.012, 0.028)) - 0.01), 0.01);
    }
    beads(s, polar(p, 8.0, uTime * 0.1 + PI / 8.0), 1.0, 0.937, 0.024, 2.0);
    put(s, abs(r - 0.93) - 0.007, 0.007, 0.01, 0.0);
  }
`,`
  if (uDark < 0.5) {
    float f = flame(p, 0.12, 1.6);
    vec3 c = mix(uC3, vec3(1.0, 0.95, 0.7), clamp(f - 0.5, 0.0, 1.0)) * f;
    return vec4(c, clamp(f * 0.9, 0.0, 1.0));
  }
  float v = sparks(p, 22.0, 0.08, 0.74, 0.99, 0.011);
  float neb = band(r, 0.73, 0.97, 0.04) * fbm(p * 4.0 + vec2(uTime * 0.12, 0.0));
  vec3 c = uC3 * neb * 1.4 + vec3(0.85, 0.9, 1.0) * v;
  return vec4(c, clamp(neb * 1.3 + v, 0.0, 1.0));`),elixir:L(`
  rails(s, p, 0.0);
  put(s, abs(length(p) - 0.925) - 0.014, 0.014, 0.01, 0.0);
  vec2 q = polar(p, 6.0, 0.0);
  vec2 m = vec2(abs(q.x), q.y);
  put(s, max(abs(m.x - 0.0) - 0.048, abs(m.y - 0.835) - 0.115), 0.03, 0.02, 0.0);
  cut(s, max(m.x - 0.05, abs(abs(m.y - 0.835) - 0.07) - 0.008), 0.02);
  put(s, sdC(m, vec2(0.0, 0.835), 0.036), 0.036, 0.05, 2.0);
  put(s, sdR(m, vec2(0.0, 0.835), 0.042, 0.007), 0.007, 0.055, 1.0);
  put(s, spiral(m, vec2(0.105, 0.945), 0.045, 1.4, -1.0, 3.6, 0.012), 0.011, 0.016, 1.0);
  put(s, spiral(m, vec2(0.105, 0.765), 0.04, 1.3, 1.0, 2.6, 0.01), 0.01, 0.016, 1.0);
  beads(s, p, 48.0, 0.925, 0.012, 1.0);
`,`
  float tube = band(r, 0.762, 0.908, 0.005);
  float wave = fbm(vec2(a * 5.0 - uTime * (0.8 + uDark), r * 14.0)) ;
  vec3 liquid = mix(uC3 * 0.35, uC3, wave);
  float bub = 0.0;
  for (int k = 0; k < 20; k++) {
    float fk = float(k);
    float ang = fract(hash(vec2(fk, 2.0)) + uTime * (0.025 + uDark * 0.07) * (0.5 + hash(vec2(fk, 3.0)))) * 2.0 * PI;
    vec2 c = vec2(sin(ang), cos(ang)) * (0.785 + hash(vec2(fk, 4.0)) * 0.1 + sin(uTime * 3.0 + fk) * 0.008);
    float size = 0.01 + hash(vec2(fk, 5.0)) * 0.018;
    float d = length(p - c) - size;
    bub += (1.0 - smoothstep(0.0, 0.007, abs(d))) + (1.0 - smoothstep(0.0, 0.006, length(p - c - size * 0.35) - size * 0.2)) * 0.7;
  }
  float shine = exp(-pow((r - 0.885) * 90.0, 2.0)) * 0.7 + exp(-pow((r - 0.785) * 120.0, 2.0)) * 0.3;
  vec3 c = (liquid * (0.75 + 0.35 * sin((r - 0.76) * 21.0)) + vec3(bub * 0.75 + shine)) * tube;
  float steam = flame(p, 0.12, 0.9) * smoothstep(0.92, 0.95, r);
  c += uC3 * steam * (0.4 + uDark * 0.6);
  return vec4(c, clamp(tube + steam * 0.6, 0.0, 1.0));`),gaze:L(`
  rails(s, p, 0.0);
  put(s, abs(length(p) - 0.835) - 0.02, 0.02, 0.0, 1.0);
  vec2 q = polar(p, 7.0, 0.0);
  vec2 c = q - vec2(0.0, 0.84);
  float id = cellId(p, 7.0, 0.0);
  float blink = pow(max(0.0, sin(uTime * 0.9 + id * 2.4)), 30.0);
  float open_ = mix(0.066, 0.005, blink);
  float eye = max(length(c - vec2(0.0, 0.105 - open_)) - 0.105 , length(c + vec2(0.0, 0.105 - open_)) - 0.105);
  put(s, eye - 0.03, 0.028, 0.02, 0.0);
  put(s, abs(eye - 0.012) - 0.006, 0.006, 0.055, 1.0);
  put(s, eye, 0.03, 0.05, 3.0);
  float iris = max(length(c) - 0.046, eye + 0.004);
  put(s, iris, 0.04, 0.075, 2.0);
  float slit = max((length(c * vec2(mix(1.6, 4.2, uDark), 1.0)) - 0.03) * 0.4, iris);
  cut(s, slit, 0.06);
  vec2 k = polar(p, 7.0, PI / 7.0);
  vec2 km = vec2(abs(k.x), k.y);
  put(s, sdLeaf(km, vec2(0.0, 0.76), vec2(0.0, 0.99), 0.036), 0.024, 0.02, 0.0);
  put(s, spiral(km, vec2(0.07, 0.86), 0.05, 1.5, 1.0, 1.8, 0.013), 0.012, 0.012, 1.0);
`,`
  vec2 q = polar(p, 7.0, 0.0);
  float halo = exp(-pow(length(q - vec2(0.0, 0.84)) * 9.0, 2.0));
  float f = uDark > 0.5 ? flame(p, 0.13, 1.4) : 0.0;
  float v = sparks(p, 10.0, 0.1, 0.76, 0.99, 0.012);
  vec3 c = uC3 * (halo * 0.8 + f * 0.5) + vec3(1.0) * v * 0.7;
  return vec4(c, clamp(halo * 0.7 + f * 0.5 + v, 0.0, 1.0));`),morpho:L(`
  rails(s, p, 1.0);
  vec2 q = polar(p, 6.0, 0.0);
  float flap = 1.0 - abs(sin(uTime * (1.5 + uDark * 2.5) + cellId(p, 6.0, 0.0))) * 0.28;
  vec2 m = vec2(abs(q.x) / flap, q.y - 0.84) / 1.14;
  if (uDark < 0.5) {
    float top = sdLeaf(m, vec2(0.008, 0.0), vec2(0.17, 0.14), 0.075);
    float low = sdLeaf(m, vec2(0.008, -0.012), vec2(0.125, -0.105), 0.052);
    put(s, top, 0.016, 0.02, 2.0);
    put(s, low, 0.014, 0.018, 2.0);
    put(s, min(abs(top) - 0.006, abs(low) - 0.005), 0.006, 0.04, 0.0);
    cut(s, max(top, sdS(m, vec2(0.01, 0.0), vec2(0.15, 0.125), 0.003, 0.001)), 0.015);
    cut(s, max(top, sdS(m, vec2(0.01, 0.0), vec2(0.13, 0.07), 0.003, 0.001)), 0.015);
    put(s, sdC(m, vec2(0.11, 0.095), 0.015), 0.015, 0.04, 1.0);
  } else {
    float wing = sdLeaf(m, vec2(0.008, 0.0), vec2(0.2, 0.1), 0.105);
    wing = max(wing, -sdC(m, vec2(0.18, 0.02), 0.035));
    wing = max(wing, -sdC(m, vec2(0.12, -0.02), 0.032));
    wing = max(wing, -sdC(m, vec2(0.065, -0.035), 0.028));
    put(s, wing, 0.02, 0.02, 3.0);
    put(s, abs(wing) - 0.006, 0.006, 0.04, 1.0);
    put(s, sdC(m, vec2(0.105, 0.06), 0.022), 0.022, 0.045, 2.0);
    put(s, sdS(m, vec2(0.01, 0.01), vec2(0.185, 0.105), 0.01, 0.002), 0.009, 0.035, 0.0);
    put(s, sdLeaf(m, vec2(0.01, -0.01), vec2(0.12, -0.11), 0.045), 0.014, 0.018, 3.0);
  }
  put(s, sdS(vec2(q.x, q.y - 0.84), vec2(0.0, -0.07), vec2(0.0, 0.045), 0.009, 0.015), 0.015, 0.05, 0.0);
  put(s, sdS(vec2(abs(q.x), q.y - 0.84), vec2(0.006, 0.05), vec2(0.05, 0.125), 0.004, 0.002), 0.004, 0.05, 0.0);
  put(s, sdC(vec2(abs(q.x), q.y - 0.84), vec2(0.012, 0.045), 0.012), 0.012, 0.06, 1.0);
  vec2 k = polar(p, 6.0, PI / 6.0);
  put(s, sdC(k, vec2(0.0, 0.79), 0.038), 0.03, 0.02, 0.0);
  put(s, sdC(k, vec2(0.0, 0.79), 0.022), 0.022, 0.04, 2.0);
`,`
  float v = sparks(p, 22.0, 0.11, 0.75, 0.99, 0.012);
  float glow = band(r, 0.73, 0.93, 0.05) * (0.1 + 0.3 * fbm(p * 6.0 + uTime * 0.3));
  vec3 c = uC3 * (glow + v * 1.2) + vec3(v * 0.4);
  return vec4(c, clamp(glow + v, 0.0, 1.0));`),shackles:L(`
  float r = length(p);
  float spin = uTime * mix(0.12, 0.35, uDark);
  rails(s, p, 0.0);
  float gap = uDark * 0.02;
  vec2 q = polar(p, 12.0, spin);
  vec2 l = q - vec2(0.0, 0.85 + gap * sin(cellId(p, 12.0, spin) * 5.0 + uTime * 3.0));
  float link = abs(length(vec2(max(abs(l.x) - 0.07, 0.0), l.y)) - 0.052) - 0.018;
  if (uDark > 0.5 && mod(cellId(p, 12.0, spin), 3.0) < 0.5) link = max(link, 0.035 - abs(l.x));
  put(s, link, 0.018, 0.018, 1.0);
  vec2 k = polar(p, 12.0, spin + PI / 12.0);
  vec2 e = k - vec2(0.0, 0.85);
  put(s, sdS(e, vec2(-0.085, 0.0), vec2(0.085, 0.0), 0.019, 0.019), 0.019, 0.038, 0.0);
  vec2 g = p - vec2(0.0, -0.8);
  float body = max(abs(g.x) - 0.085, abs(g.y + 0.012) - 0.07) - 0.012;
  put(s, max(sdR(g, vec2(0.0, 0.06 + uDark * 0.03), 0.055, 0.017), 0.05 - g.y), 0.017, 0.06, 0.0);
  put(s, body, 0.04, 0.07, 0.0);
  put(s, sdC(g, vec2(0.0, 0.0), 0.026), 0.026, 0.11, 2.0);
  cut(s, sdS(g, vec2(0.0, -0.01), vec2(0.0, -0.055), 0.008, 0.012), 0.05);
`,`
  float f = flame(p, uDark > 0.5 ? 0.16 : 0.07, 1.0 + uDark);
  float v = sparks(p, uDark > 0.5 ? 20.0 : 8.0, 0.16, 0.76, 0.99, 0.012);
  vec3 c = uC3 * f * 0.8 + mix(vec3(0.8, 0.9, 1.0), vec3(1.0, 0.55, 0.2), uDark) * v;
  return vec4(c, clamp(f * 0.6 + v, 0.0, 1.0));`)},{PI:we}=Math,Te=we+1e-4,Ee=.5,De=[1,1];function Oe(e,t,n,r=e=>e){return e*r(.5-t*(.5-n))}var{min:ke}=Math;function Ae(e,t,n){let r=ke(1,t/n);return ke(1,e+(ke(1,1-r)-e)*(r*.275))}function je(e){return[-e[0],-e[1]]}function R(e,t){return[e[0]+t[0],e[1]+t[1]]}function Me(e,t,n){return e[0]=t[0]+n[0],e[1]=t[1]+n[1],e}function z(e,t){return[e[0]-t[0],e[1]-t[1]]}function Ne(e,t,n){return e[0]=t[0]-n[0],e[1]=t[1]-n[1],e}function B(e,t){return[e[0]*t,e[1]*t]}function Pe(e,t,n){return e[0]=t[0]*n,e[1]=t[1]*n,e}function Fe(e,t){return[e[0]/t,e[1]/t]}function Ie(e){return[e[1],-e[0]]}function Le(e,t){let n=t[0];return e[0]=t[1],e[1]=-n,e}function Re(e,t){return e[0]*t[0]+e[1]*t[1]}function ze(e,t){return e[0]===t[0]&&e[1]===t[1]}function Be(e){return Math.hypot(e[0],e[1])}function Ve(e,t){let n=e[0]-t[0],r=e[1]-t[1];return n*n+r*r}function He(e){return Fe(e,Be(e))}function Ue(e,t){return Math.hypot(e[1]-t[1],e[0]-t[0])}function We(e,t,n){let r=Math.sin(n),i=Math.cos(n),a=e[0]-t[0],o=e[1]-t[1],s=a*i-o*r,c=a*r+o*i;return[s+t[0],c+t[1]]}function Ge(e,t,n,r){let i=Math.sin(r),a=Math.cos(r),o=t[0]-n[0],s=t[1]-n[1],c=o*a-s*i,l=o*i+s*a;return e[0]=c+n[0],e[1]=l+n[1],e}function Ke(e,t,n){return R(e,B(z(t,e),n))}function qe(e,t,n,r){let i=n[0]-t[0],a=n[1]-t[1];return e[0]=t[0]+i*r,e[1]=t[1]+a*r,e}function Je(e,t,n){return R(e,B(t,n))}var V=[0,0],H=[0,0],U=[0,0];function Ye(e,t){let n=Je(e,He(Ie(z(e,R(e,[1,1])))),-t),r=[],i=1/13;for(let t=i;t<=1;t+=i)r.push(We(n,e,Te*2*t));return r}function Xe(e,t,n){let r=[],i=1/n;for(let n=i;n<=1;n+=i)r.push(We(t,e,Te*n));return r}function Ze(e,t,n){let r=z(t,n),i=B(r,.5),a=B(r,.51);return[z(e,i),z(e,a),R(e,a),R(e,i)]}function Qe(e,t,n,r){let i=[],a=Je(e,t,n),o=1/r;for(let t=o;t<1;t+=o)i.push(We(a,e,Te*3*t));return i}function $e(e,t,n){return[R(e,B(t,n)),R(e,B(t,n*.99)),z(e,B(t,n*.99)),z(e,B(t,n))]}function et(e,t,n){return e===!1||e===void 0?0:e===!0?Math.max(t,n):e}function tt(e,t,n){return e.slice(0,10).reduce((e,r)=>{let i=r.pressure;return t&&(i=Ae(e,r.distance,n)),(e+i)/2},e[0].pressure)}function nt(e,t={}){let{size:n=16,smoothing:r=.5,thinning:i=.5,simulatePressure:a=!0,easing:o=e=>e,start:s={},end:c={},last:l=!1}=t,{cap:u=!0,easing:d=e=>e*(2-e)}=s,{cap:f=!0,easing:p=e=>--e*e*e+1}=c;if(e.length===0||n<=0)return[];let m=e[e.length-1].runningLength,h=et(s.taper,n,m),g=et(c.taper,n,m),_=(n*r)**2,v=[],y=[],b=tt(e,a,n),x=Oe(n,i,e[e.length-1].pressure,o),S,C=e[0].vector,w=e[0].point,T=w,E=w,D=T,O=!1;for(let t=0;t<e.length;t++){let{pressure:r}=e[t],{point:s,vector:c,distance:l,runningLength:u}=e[t],f=t===e.length-1;if(!f&&m-u<3)continue;i?(a&&(r=Ae(b,l,n)),x=Oe(n,i,r,o)):x=n/2,S===void 0&&(S=x);let k=u<h?d(u/h):1,A=m-u<g?p((m-u)/g):1;x=Math.max(.01,x*Math.min(k,A));let j=(f?e[t]:e[t+1]).vector,M=f?1:Re(c,j),N=Re(c,C)<0&&!O,P=M!==null&&M<0;if(N||P){Le(V,C),Pe(V,V,x);for(let e=0;e<=1;e+=.07692307692307693)Ne(H,s,V),Ge(H,H,s,Te*e),E=[H[0],H[1]],v.push(E),Me(U,s,V),Ge(U,U,s,Te*-e),D=[U[0],U[1]],y.push(D);w=E,T=D,P&&(O=!0);continue}if(O=!1,f){Le(V,c),Pe(V,V,x),v.push(z(s,V)),y.push(R(s,V));continue}qe(V,j,c,M),Le(V,V),Pe(V,V,x),Ne(H,s,V),E=[H[0],H[1]],(t<=1||Ve(w,E)>_)&&(v.push(E),w=E),Me(U,s,V),D=[U[0],U[1]],(t<=1||Ve(T,D)>_)&&(y.push(D),T=D),b=r,C=c}let k=[e[0].point[0],e[0].point[1]],A=e.length>1?[e[e.length-1].point[0],e[e.length-1].point[1]]:R(e[0].point,[1,1]),j=[],M=[];if(e.length===1){if(!(h||g)||l)return Ye(k,S||x)}else{h||g&&e.length===1||(u?j.push(...Xe(k,y[0],13)):j.push(...Ze(k,v[0],y[0])));let t=Ie(je(e[e.length-1].vector));g||h&&e.length===1?M.push(A):f?M.push(...Qe(A,t,x,29)):M.push(...$e(A,t,x))}return v.concat(M,y.reverse(),j)}var rt=[0,0];function it(e){return e!=null&&e>=0}function at(e,t={}){let{streamline:n=.5,size:r=16,last:i=!1}=t;if(e.length===0)return[];let a=.15+(1-n)*.85,o=Array.isArray(e[0])?e:e.map(({x:e,y:t,pressure:n=Ee})=>[e,t,n]);if(o.length===2){let e=o[1];o=o.slice(0,-1);for(let t=1;t<5;t++)o.push(Ke(o[0],e,t/4))}o.length===1&&(o=[...o,[...R(o[0],De),...o[0].slice(2)]]);let s=[{point:[o[0][0],o[0][1]],pressure:it(o[0][2])?o[0][2]:.25,vector:[...De],distance:0,runningLength:0}],c=!1,l=0,u=s[0],d=o.length-1;for(let e=1;e<o.length;e++){let t=i&&e===d?[o[e][0],o[e][1]]:Ke(u.point,o[e],a);if(ze(u.point,t))continue;let n=Ue(t,u.point);if(l+=n,e<d&&!c){if(l<r)continue;c=!0}Ne(rt,u.point,t),u={point:t,pressure:it(o[e][2])?o[e][2]:Ee,vector:He(rt),distance:n,runningLength:l},s.push(u)}return s[0].vector=s[1]?.vector||[0,0],s}function ot(e,t={}){return nt(at(e,t),t)}var st=ot,ct=Math.sqrt(3),lt=Math.sqrt(5);.5*(ct-1),(3-ct)/6;var ut=1/3,W=1/6;(lt-1)/4,(5-lt)/20;var dt=e=>Math.floor(e)|0,ft=new Float64Array([1,1,0,-1,1,0,1,-1,0,-1,-1,0,1,0,1,-1,0,1,1,0,-1,-1,0,-1,0,1,1,0,-1,1,0,1,-1,0,-1,-1]);function pt(e=Math.random){let t=mt(e),n=new Float64Array(t).map(e=>ft[e%12*3]),r=new Float64Array(t).map(e=>ft[e%12*3+1]),i=new Float64Array(t).map(e=>ft[e%12*3+2]);return function(e,a,o){let s,c,l,u,d=(e+a+o)*ut,f=dt(e+d),p=dt(a+d),m=dt(o+d),h=(f+p+m)*W,g=f-h,_=p-h,v=m-h,y=e-g,b=a-_,x=o-v,S,C,w,T,E,D;y>=b?b>=x?(S=1,C=0,w=0,T=1,E=1,D=0):y>=x?(S=1,C=0,w=0,T=1,E=0,D=1):(S=0,C=0,w=1,T=1,E=0,D=1):b<x?(S=0,C=0,w=1,T=0,E=1,D=1):y<x?(S=0,C=1,w=0,T=0,E=1,D=1):(S=0,C=1,w=0,T=1,E=1,D=0);let O=y-S+W,k=b-C+W,A=x-w+W,j=y-T+2*W,M=b-E+2*W,N=x-D+2*W,P=y-1+3*W,ee=b-1+3*W,te=x-1+3*W,ne=f&255,re=p&255,F=m&255,I=.6-y*y-b*b-x*x;if(I<0)s=0;else{let e=ne+t[re+t[F]];I*=I,s=I*I*(n[e]*y+r[e]*b+i[e]*x)}let ie=.6-O*O-k*k-A*A;if(ie<0)c=0;else{let e=ne+S+t[re+C+t[F+w]];ie*=ie,c=ie*ie*(n[e]*O+r[e]*k+i[e]*A)}let ae=.6-j*j-M*M-N*N;if(ae<0)l=0;else{let e=ne+T+t[re+E+t[F+D]];ae*=ae,l=ae*ae*(n[e]*j+r[e]*M+i[e]*N)}let oe=.6-P*P-ee*ee-te*te;if(oe<0)u=0;else{let e=ne+1+t[re+1+t[F+1]];oe*=oe,u=oe*oe*(n[e]*P+r[e]*ee+i[e]*te)}return 32*(s+c+l+u)}}function mt(e){let t=new Uint8Array(512);for(let e=0;e<512/2;e++)t[e]=e;for(let n=0;n<512/2-1;n++){let r=n+~~(e()*(256-n)),i=t[n];t[n]=t[r],t[r]=i}for(let e=256;e<512;e++)t[e]=t[e-256];return t}var ht=Math.PI,gt=2*ht,G=1e-6,_t=gt-G;function vt(e){this._+=e[0];for(let t=1,n=e.length;t<n;++t)this._+=arguments[t]+e[t]}function yt(e){let t=Math.floor(e);if(!(t>=0))throw Error(`invalid digits: ${e}`);if(t>15)return vt;let n=10**t;return function(e){this._+=e[0];for(let t=1,r=e.length;t<r;++t)this._+=Math.round(arguments[t]*n)/n+e[t]}}function bt(e,t,n,r){return e===n&&t===r}function xt(e){let t=Math.floor(e);if(!(t<=15))return bt;let n=10**t,r=function(e){return Math.round(e*n)};return function(e,t,n,i){return r(e)===r(n)&&r(t)===r(i)}}var St=class{constructor(e){this._x0=this._y0=this._x1=this._y1=null,this._=``,this._append=e==null?vt:yt(e),this._equal=e==null?bt:xt(e)}moveTo(e,t){this._append`M${this._x0=this._x1=+e},${this._y0=this._y1=+t}`}closePath(){this._x1!==null&&(this._x1=this._x0,this._y1=this._y0,this._append`Z`)}lineTo(e,t){this._append`L${this._x1=+e},${this._y1=+t}`}quadraticCurveTo(e,t,n,r){this._append`Q${+e},${+t},${this._x1=+n},${this._y1=+r}`}bezierCurveTo(e,t,n,r,i,a){this._append`C${+e},${+t},${+n},${+r},${this._x1=+i},${this._y1=+a}`}arcTo(e,t,n,r,i){if(e=+e,t=+t,n=+n,r=+r,i=+i,i<0)throw Error(`negative radius: ${i}`);let a=this._x1,o=this._y1,s=n-e,c=r-t,l=a-e,u=o-t,d=l*l+u*u;if(this._x1===null)this._append`M${this._x1=e},${this._y1=t}`;else if(d>G)if(!(Math.abs(u*s-c*l)>G)||!i)this._append`L${this._x1=e},${this._y1=t}`;else{let f=n-a,p=r-o,m=s*s+c*c,h=f*f+p*p,g=Math.sqrt(m),_=Math.sqrt(d),v=i*Math.tan((ht-Math.acos((m+d-h)/(2*g*_)))/2),y=v/_,b=v/g;Math.abs(y-1)>G&&this._append`L${e+y*l},${t+y*u}`,this._append`A${i},${i},0,0,${+(u*f>l*p)},${this._x1=e+b*s},${this._y1=t+b*c}`}}arc(e,t,n,r,i,a){if(e=+e,t=+t,n=+n,a=!!a,n<0)throw Error(`negative radius: ${n}`);let o=n*Math.cos(r),s=n*Math.sin(r),c=e+o,l=t+s,u=1^a,d=a?r-i:i-r;if(this._x1===null?this._append`M${c},${l}`:(Math.abs(this._x1-c)>G||Math.abs(this._y1-l)>G)&&this._append`L${c},${l}`,n){if(d<0&&(d=d%gt+gt),d>_t)this._append`A${n},${n},0,1,${u},${e-o},${t-s}A${n},${n},0,1,${u},${this._x1=c},${this._y1=l}`;else if(d>G){let a=e+n*Math.cos(i),o=t+n*Math.sin(i);if(d>=ht&&this._equal(c,l,a,o)){d/=2;let i=r+d;this._append`A${n},${n},0,${+(d>=ht)},${u},${e+n*Math.cos(i)},${t+n*Math.sin(i)}`}this._append`A${n},${n},0,${+(d>=ht)},${u},${this._x1=a},${this._y1=o}`}}}rect(e,t,n,r){this._append`M${this._x0=this._x1=+e},${this._y0=this._y1=+t}h${n=+n}v${+r}h${-n}Z`}toString(){return this._}};function Ct(){return new St}Ct.prototype=St.prototype;function K(e){return function(){return e}}var wt=Math.cos,Tt=Math.sin,Et=Math.sqrt,Dt=1e-12,Ot=Math.PI;Ot/2;var kt=2*Ot;function At(e){let t=3;return e.digits=function(n){if(!arguments.length)return t;if(n==null)t=null;else{let e=Math.floor(n);if(!(e>=0))throw RangeError(`invalid digits: ${n}`);t=e}return e},()=>new St(t)}Array.prototype.slice;function jt(e){return typeof e==`object`&&`length`in e?e:Array.from(e)}function Mt(e){this._context=e}Mt.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:this._context.lineTo(e,t);break}}};function Nt(e){return new Mt(e)}function Pt(e){return e[0]}function Ft(e){return e[1]}function It(e,t){var n=K(!0),r=null,i=Nt,a=null,o=At(s);e=typeof e==`function`?e:e===void 0?Pt:K(e),t=typeof t==`function`?t:t===void 0?Ft:K(t);function s(s){var c,l=(s=jt(s)).length,u,d=!1,f;for(r??(a=i(f=o())),c=0;c<=l;++c)!(c<l&&n(u=s[c],c,s))===d&&((d=!d)?a.lineStart():a.lineEnd()),d&&a.point(+e(u,c,s),+t(u,c,s));if(f)return a=null,f+``||null}return s.x=function(t){return arguments.length?(e=typeof t==`function`?t:K(+t),s):e},s.y=function(e){return arguments.length?(t=typeof e==`function`?e:K(+e),s):t},s.defined=function(e){return arguments.length?(n=typeof e==`function`?e:K(!!e),s):n},s.curve=function(e){return arguments.length?(i=e,r!=null&&(a=i(r)),s):i},s.context=function(e){return arguments.length?(e==null?r=a=null:a=i(r=e),s):r},s}function Lt(e,t,n){var r=null,i=K(!0),a=null,o=Nt,s=null,c=At(l);e=typeof e==`function`?e:e===void 0?Pt:K(+e),t=typeof t==`function`?t:K(t===void 0?0:+t),n=typeof n==`function`?n:n===void 0?Ft:K(+n);function l(l){var u,d,f,p=(l=jt(l)).length,m,h=!1,g,_=Array(p),v=Array(p);for(a??(s=o(g=c())),u=0;u<=p;++u){if(!(u<p&&i(m=l[u],u,l))===h)if(h=!h)d=u,s.areaStart(),s.lineStart();else{for(s.lineEnd(),s.lineStart(),f=u-1;f>=d;--f)s.point(_[f],v[f]);s.lineEnd(),s.areaEnd()}h&&(_[u]=+e(m,u,l),v[u]=+t(m,u,l),s.point(r?+r(m,u,l):_[u],n?+n(m,u,l):v[u]))}if(g)return s=null,g+``||null}function u(){return It().defined(i).curve(o).context(a)}return l.x=function(t){return arguments.length?(e=typeof t==`function`?t:K(+t),r=null,l):e},l.x0=function(t){return arguments.length?(e=typeof t==`function`?t:K(+t),l):e},l.x1=function(e){return arguments.length?(r=e==null?null:typeof e==`function`?e:K(+e),l):r},l.y=function(e){return arguments.length?(t=typeof e==`function`?e:K(+e),n=null,l):t},l.y0=function(e){return arguments.length?(t=typeof e==`function`?e:K(+e),l):t},l.y1=function(e){return arguments.length?(n=e==null?null:typeof e==`function`?e:K(+e),l):n},l.lineX0=l.lineY0=function(){return u().x(e).y(t)},l.lineY1=function(){return u().x(e).y(n)},l.lineX1=function(){return u().x(r).y(t)},l.defined=function(e){return arguments.length?(i=typeof e==`function`?e:K(!!e),l):i},l.curve=function(e){return arguments.length?(o=e,a!=null&&(s=o(a)),l):o},l.context=function(e){return arguments.length?(e==null?a=s=null:s=o(a=e),l):a},l}var Rt=Bt(Nt);function zt(e){this._curve=e}zt.prototype={areaStart:function(){this._curve.areaStart()},areaEnd:function(){this._curve.areaEnd()},lineStart:function(){this._curve.lineStart()},lineEnd:function(){this._curve.lineEnd()},point:function(e,t){this._curve.point(t*Math.sin(e),t*-Math.cos(e))}};function Bt(e){function t(t){return new zt(e(t))}return t._curve=e,t}function Vt(e){var t=e.curve;return e.angle=e.x,delete e.x,e.radius=e.y,delete e.y,e.curve=function(e){return arguments.length?t(Bt(e)):t()._curve},e}function Ht(){return Vt(It().curve(Rt))}function Ut(){var e=Lt().curve(Rt),t=e.curve,n=e.lineX0,r=e.lineX1,i=e.lineY0,a=e.lineY1;return e.angle=e.x,delete e.x,e.startAngle=e.x0,delete e.x0,e.endAngle=e.x1,delete e.x1,e.radius=e.y,delete e.y,e.innerRadius=e.y0,delete e.y0,e.outerRadius=e.y1,delete e.y1,e.lineStartAngle=function(){return Vt(n())},delete e.lineX0,e.lineEndAngle=function(){return Vt(r())},delete e.lineX1,e.lineInnerRadius=function(){return Vt(i())},delete e.lineY0,e.lineOuterRadius=function(){return Vt(a())},delete e.lineY1,e.curve=function(e){return arguments.length?t(Bt(e)):t()._curve},e}Et(3),Et(1/3)*2;var Wt=Tt(Ot/10)/Tt(7*Ot/10);Tt(kt/10)*Wt,-wt(kt/10)*Wt,Et(3),Et(3),Et(3)/2,(1/Et(12)/2+1)*3;function q(){}function Gt(e,t,n){e._context.bezierCurveTo((2*e._x0+e._x1)/3,(2*e._y0+e._y1)/3,(e._x0+2*e._x1)/3,(e._y0+2*e._y1)/3,(e._x0+4*e._x1+t)/6,(e._y0+4*e._y1+n)/6)}function Kt(e){this._context=e}Kt.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){switch(this._point){case 3:Gt(this,this._x1,this._y1);case 2:this._context.lineTo(this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,this._context.lineTo((5*this._x0+this._x1)/6,(5*this._y0+this._y1)/6);default:Gt(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function qt(e){this._context=e}qt.prototype={areaStart:q,areaEnd:q,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._y0=this._y1=this._y2=this._y3=this._y4=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:this._context.moveTo(this._x2,this._y2),this._context.closePath();break;case 2:this._context.moveTo((this._x2+2*this._x3)/3,(this._y2+2*this._y3)/3),this._context.lineTo((this._x3+2*this._x2)/3,(this._y3+2*this._y2)/3),this._context.closePath();break;case 3:this.point(this._x2,this._y2),this.point(this._x3,this._y3),this.point(this._x4,this._y4);break}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x2=e,this._y2=t;break;case 1:this._point=2,this._x3=e,this._y3=t;break;case 2:this._point=3,this._x4=e,this._y4=t,this._context.moveTo((this._x0+4*this._x1+e)/6,(this._y0+4*this._y1+t)/6);break;default:Gt(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Jt(e){this._context=e}Jt.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3;var n=(this._x0+4*this._x1+e)/6,r=(this._y0+4*this._y1+t)/6;this._line?this._context.lineTo(n,r):this._context.moveTo(n,r);break;case 3:this._point=4;default:Gt(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Yt(e,t){this._basis=new Kt(e),this._beta=t}Yt.prototype={lineStart:function(){this._x=[],this._y=[],this._basis.lineStart()},lineEnd:function(){var e=this._x,t=this._y,n=e.length-1;if(n>0)for(var r=e[0],i=t[0],a=e[n]-r,o=t[n]-i,s=-1,c;++s<=n;)c=s/n,this._basis.point(this._beta*e[s]+(1-this._beta)*(r+c*a),this._beta*t[s]+(1-this._beta)*(i+c*o));this._x=this._y=null,this._basis.lineEnd()},point:function(e,t){this._x.push(+e),this._y.push(+t)}},(function e(t){function n(e){return t===1?new Kt(e):new Yt(e,t)}return n.beta=function(t){return e(+t)},n})(.85);function Xt(e,t,n){e._context.bezierCurveTo(e._x1+e._k*(e._x2-e._x0),e._y1+e._k*(e._y2-e._y0),e._x2+e._k*(e._x1-t),e._y2+e._k*(e._y1-n),e._x2,e._y2)}function Zt(e,t){this._context=e,this._k=(1-t)/6}Zt.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:Xt(this,this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2,this._x1=e,this._y1=t;break;case 2:this._point=3;default:Xt(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}},(function e(t){function n(e){return new Zt(e,t)}return n.tension=function(t){return e(+t)},n})(0);function Qt(e,t){this._context=e,this._k=(1-t)/6}Qt.prototype={areaStart:q,areaEnd:q,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:this._context.moveTo(this._x3,this._y3),this._context.closePath();break;case 2:this._context.lineTo(this._x3,this._y3),this._context.closePath();break;case 3:this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:Xt(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}},(function e(t){function n(e){return new Qt(e,t)}return n.tension=function(t){return e(+t)},n})(0);function $t(e,t){this._context=e,this._k=(1-t)/6}$t.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:Xt(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}},(function e(t){function n(e){return new $t(e,t)}return n.tension=function(t){return e(+t)},n})(0);function en(e,t,n){var r=e._x1,i=e._y1,a=e._x2,o=e._y2;if(e._l01_a>Dt){var s=2*e._l01_2a+3*e._l01_a*e._l12_a+e._l12_2a,c=3*e._l01_a*(e._l01_a+e._l12_a);r=(r*s-e._x0*e._l12_2a+e._x2*e._l01_2a)/c,i=(i*s-e._y0*e._l12_2a+e._y2*e._l01_2a)/c}if(e._l23_a>Dt){var l=2*e._l23_2a+3*e._l23_a*e._l12_a+e._l12_2a,u=3*e._l23_a*(e._l23_a+e._l12_a);a=(a*l+e._x1*e._l23_2a-t*e._l12_2a)/u,o=(o*l+e._y1*e._l23_2a-n*e._l12_2a)/u}e._context.bezierCurveTo(r,i,a,o,e._x2,e._y2)}function tn(e,t){this._context=e,this._alpha=t}tn.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:this.point(this._x2,this._y2);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=(n*n+r*r)**+this._alpha)}switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3;default:en(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}},(function e(t){function n(e){return t?new tn(e,t):new Zt(e,0)}return n.alpha=function(t){return e(+t)},n})(.5);function nn(e,t){this._context=e,this._alpha=t}nn.prototype={areaStart:q,areaEnd:q,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 1:this._context.moveTo(this._x3,this._y3),this._context.closePath();break;case 2:this._context.lineTo(this._x3,this._y3),this._context.closePath();break;case 3:this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=(n*n+r*r)**+this._alpha)}switch(this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:en(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var rn=(function e(t){function n(e){return t?new nn(e,t):new Qt(e,0)}return n.alpha=function(t){return e(+t)},n})(.5);function an(e,t){this._context=e,this._alpha=t}an.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=(n*n+r*r)**+this._alpha)}switch(this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:en(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}},(function e(t){function n(e){return t?new an(e,t):new $t(e,0)}return n.alpha=function(t){return e(+t)},n})(.5);function on(e){this._context=e}on.prototype={areaStart:q,areaEnd:q,lineStart:function(){this._point=0},lineEnd:function(){this._point&&this._context.closePath()},point:function(e,t){e=+e,t=+t,this._point?this._context.lineTo(e,t):(this._point=1,this._context.moveTo(e,t))}};function sn(e){return e<0?-1:1}function cn(e,t,n){var r=e._x1-e._x0,i=t-e._x1,a=(e._y1-e._y0)/(r||i<0&&-0),o=(n-e._y1)/(i||r<0&&-0),s=(a*i+o*r)/(r+i);return(sn(a)+sn(o))*Math.min(Math.abs(a),Math.abs(o),.5*Math.abs(s))||0}function ln(e,t){var n=e._x1-e._x0;return n?(3*(e._y1-e._y0)/n-t)/2:t}function un(e,t,n){var r=e._x0,i=e._y0,a=e._x1,o=e._y1,s=(a-r)/3;e._context.bezierCurveTo(r+s,i+s*t,a-s,o-s*n,a,o)}function dn(e){this._context=e}dn.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=this._t0=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x1,this._y1);break;case 3:un(this,this._t0,ln(this,this._t0));break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){var n=NaN;if(e=+e,t=+t,!(e===this._x1&&t===this._y1)){switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,un(this,ln(this,n=cn(this,e,t)),n);break;default:un(this,this._t0,n=cn(this,e,t));break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t,this._t0=n}}};function fn(e){this._context=new pn(e)}(fn.prototype=Object.create(dn.prototype)).point=function(e,t){dn.prototype.point.call(this,t,e)};function pn(e){this._context=e}pn.prototype={moveTo:function(e,t){this._context.moveTo(t,e)},closePath:function(){this._context.closePath()},lineTo:function(e,t){this._context.lineTo(t,e)},bezierCurveTo:function(e,t,n,r,i,a){this._context.bezierCurveTo(t,e,r,n,a,i)}};function mn(e){this._context=e}mn.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=[],this._y=[]},lineEnd:function(){var e=this._x,t=this._y,n=e.length;if(n)if(this._line?this._context.lineTo(e[0],t[0]):this._context.moveTo(e[0],t[0]),n===2)this._context.lineTo(e[1],t[1]);else for(var r=hn(e),i=hn(t),a=0,o=1;o<n;++a,++o)this._context.bezierCurveTo(r[0][a],i[0][a],r[1][a],i[1][a],e[o],t[o]);(this._line||this._line!==0&&n===1)&&this._context.closePath(),this._line=1-this._line,this._x=this._y=null},point:function(e,t){this._x.push(+e),this._y.push(+t)}};function hn(e){var t,n=e.length-1,r,i=Array(n),a=Array(n),o=Array(n);for(i[0]=0,a[0]=2,o[0]=e[0]+2*e[1],t=1;t<n-1;++t)i[t]=1,a[t]=4,o[t]=4*e[t]+2*e[t+1];for(i[n-1]=2,a[n-1]=7,o[n-1]=8*e[n-1]+e[n],t=1;t<n;++t)r=i[t]/a[t-1],a[t]-=r,o[t]-=r*o[t-1];for(i[n-1]=o[n-1]/a[n-1],t=n-2;t>=0;--t)i[t]=(o[t]-i[t+1])/a[t];for(a[n-1]=(e[n]+i[n-1])/2,t=0;t<n-1;++t)a[t]=2*e[t+1]-i[t+1];return[i,a]}function gn(e,t){this._context=e,this._t=t}gn.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=this._y=NaN,this._point=0},lineEnd:function(){0<this._t&&this._t<1&&this._point===2&&this._context.lineTo(this._x,this._y),(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line>=0&&(this._t=1-this._t,this._line=1-this._line)},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:if(this._t<=0)this._context.lineTo(this._x,t),this._context.lineTo(e,t);else{var n=this._x*(1-this._t)+e*this._t;this._context.lineTo(n,this._y),this._context.lineTo(n,t)}break}this._x=e,this._y=t}};var J=Math.PI*2,_n=e=>()=>(e=e*16807%2147483647,e/2147483647),Y=pt(_n(7)),X=(e,t)=>[Math.sin(e)*t,-Math.cos(e)*t],vn=(e,t,n,r,i)=>{e.beginPath(),e.arc(t,n,r,0,J),e.fillStyle=i,e.fill()},Z=(e,t,n,r)=>{e.beginPath(),e.arc(0,0,t,0,J),e.lineWidth=n,e.strokeStyle=r,e.stroke()},yn=(e,t,n,r,i)=>{let a=e.createRadialGradient(t,n,0,t,n,r);a.addColorStop(0,i),a.addColorStop(1,`rgba(0,0,0,0)`),vn(e,t,n,r,a)},bn=(e,t,n,r,i)=>{e.beginPath();for(let i=0;i<8;i++){let a=i%2?r*.18:r,[o,s]=X(i*J/8,a);e.lineTo(t+o,n+s)}e.fillStyle=i,e.fill()},xn=(e,t,n)=>{let r=e.createConicGradient(t,0,0),i=[...n,...n,n[0]];return i.forEach((e,t)=>r.addColorStop(t/(i.length-1),e)),r},Sn=(e,t,n=!0)=>st(e,{size:t,thinning:.75,smoothing:.6,streamline:.4,simulatePressure:!1,start:{taper:n?160:0},end:{taper:n?220:0}}),Cn=(e,t,n)=>{if(t.length){e.beginPath(),e.moveTo(...t[0]);for(let n=1;n<t.length;n++)e.lineTo(...t[n]);e.closePath(),e.fillStyle=n,e.fill()}},wn=(e,t,n)=>{let r=xn(e,t*.4,n?[`#2a0006`,`#e0132f`,`#5a0010`,`#ff5a6a`,`#1a0004`]:[`#7a5312`,`#ffe7a3`,`#c8922f`,`#fff6d6`,`#8a6018`]),i=n?`#0b0710`:`#fffdf4`;Z(e,742,22,n?`rgba(20,8,14,0.9)`:`rgba(255,244,214,0.85)`),[{r:815,from:0,len:5.4,size:105,speed:.22,fill:r},{r:855,from:2.6,len:4.2,size:66,speed:-.15,fill:r},{r:790,from:4.1,len:3.4,size:34,speed:.34,fill:i},{r:905,from:1.2,len:2.2,size:30,speed:.28,fill:i}].forEach((r,i)=>{let a=[];for(let e=0;e<=90;e++){let o=e/90,s=r.from+o*r.len+t*r.speed,c=Y(Math.cos(s)*1.6,Math.sin(s)*1.6,i*3),[l,u]=X(s,r.r+c*(n?75:42)+o*25);a.push([l,u,.25+.75*Math.sin(o*Math.PI)**.6])}if(Cn(e,Sn(a,r.size),r.fill),i<2){let t=a.map(([e,t,n])=>[e*1.035,t*1.035,n*.6]);e.globalAlpha=.6,Cn(e,Sn(t.slice(20),r.size*.16),r.fill),e.globalAlpha=1}});let a=_n(n?91:33);for(let r=0;r<70;r++){let[i,o]=X(a()*J+t*(n?.08:.16),760+a()*225),s=4+a()**3*(n?34:18),c=.6+.4*Math.sin(t*2+r);if(n){let n=s*(1+Math.max(0,Math.sin(t*.7+r))*2.4);e.beginPath(),e.ellipse(i,o+(n-s)/2,s*.7,n,0,0,J),e.fillStyle=r%3?`#8e0718`:`#16060c`,e.fill()}else bn(e,i,o,s*1.8*c,r%4?`#ffe9ad`:`#ffffff`)}},Tn=(e,t,n)=>{let r=n?[`#ff1440`,`#7a14ff`,`#ff5a1a`,`#b0005a`]:[`#3dffd0`,`#4aa8ff`,`#c9a8ff`,`#f4fffb`];Z(e,748,30,n?`rgba(30,0,20,0.85)`:`rgba(10,60,90,0.75)`),e.globalCompositeOperation=`lighter`;let i=n?.55:.22,a=n?2.6:1.5;for(let o=0;o<26;o++){let s=760+o%7*26,c=[];for(let e=0;e<120;e++){let r=e/120*J,l=Y(Math.cos(r)*a+o*.13,Math.sin(r)*a,t*i+o*.07),u=n?Math.max(0,Y(r*7,o,t*1.2))*90*(o%3==0):0;c.push([r,Math.max(735,Math.min(990,s+l*105+u))])}e.beginPath(),Ht().curve(rn).context(e)(c),e.strokeStyle=r[o%r.length],e.globalAlpha=.14+o%4*.07,e.lineWidth=o%5?5:20,e.stroke()}e.globalAlpha=1;for(let n=0;n<40;n++){let i=n*2.4+t*(.1+n%5*.03),a=780+Y(n,t*.3,0)*60+n%6*30,[o,s]=X(i,Math.min(975,a));yn(e,o,s,14+n%3*9,r[(n+1)%r.length])}e.globalCompositeOperation=`source-over`,Z(e,732,9,n?`#ff2a55`:`#d8fff4`)},En=(()=>{let e=_n(1234),t=[];for(let n=0;n<36;n++){let r=n/36*J;t.push(X(r,718)),t.push(X(r+.06+e()*.05,790+e()*40));let i=n%3==0;t.push(X(r+e()*.04,i?920+e()*75:855))}let n=te.from(t).triangles,r=[];for(let i=0;i<n.length;i+=3){let a=[t[n[i]],t[n[i+1]],t[n[i+2]]],o=(a[0][0]+a[1][0]+a[2][0])/3,s=(a[0][1]+a[1][1]+a[2][1])/3,c=Math.hypot(o,s),l=Math.max(...a.map((e,t)=>Math.hypot(e[0]-a[(t+1)%3][0],e[1]-a[(t+1)%3][1])));c<730||l>300||r.push({v:a,a:Math.atan2(o,-s),tilt:e()*J,tone:e()})}return r})(),Dn=(e,t,n)=>{for(let r of En){let i=Math.max(0,Math.cos(r.tilt+t*.9+r.a)),a=Math.max(0,Math.cos(r.a-t*1.1))**30,o=n?5+r.tone*9+i*20+a*35:42+r.tone*22+i*22+a*30,s=n?270+r.tone*60:190+r.tone*35;e.beginPath(),e.moveTo(...r.v[0]),e.lineTo(...r.v[1]),e.lineTo(...r.v[2]),e.closePath(),e.fillStyle=`hsl(${s} ${n?35:85}% ${Math.min(96,o)}%)`,e.fill(),e.lineJoin=`round`,e.lineWidth=n?5:3,e.strokeStyle=n?`rgba(255,${Math.round(60+i*90)},20,${.35+.65*Math.max(0,Math.sin(t*1.5+r.tilt))})`:`rgba(255,255,255,0.8)`,e.stroke()}Z(e,728,12,n?`#ff5a1f`:`#eefaff`),e.globalCompositeOperation=`lighter`;for(let r=0;r<14;r++){let i=(t*.25+r*.173)%1,[a,o]=X(r*2.39,760+r*53%220-(n?0:i*20)),s=Math.sin(i*Math.PI)*60;n?yn(e,a,o-i*90,s*.5,`#ff7a2a`):bn(e,a,o,s,`#ffffff`)}e.globalCompositeOperation=`source-over`},Q=ne.generator(),On=new Map,kn=(e,t)=>{let n=`${e}-${t}`;if(On.has(n))return On.get(n);let r=e?`#ff2436`:`#ffdf8a`,i=e?`#8a0f22`:`#c8953a`,a={seed:t,stroke:r,strokeWidth:7,roughness:1.1,bowing:1},o=[Q.circle(0,0,1960,{...a,strokeWidth:10}),Q.circle(0,0,1860,{...a,stroke:i}),Q.circle(0,0,1510,a),Q.circle(0,0,1458,{...a,stroke:i})],s=e?7:6,c=e?3:2;for(let t=0;t<s;t++){let[n,l]=X(t*J/s,930),[u,d]=X((t+c)*J/s,930);o.push(Q.line(n,l,u,d,{...a,stroke:i,strokeWidth:5})),o.push(Q.circle(n,l,120,{...a,fill:e?`#2a0008`:`#4a3208`,fillStyle:`solid`})),o.push(Q.circle(n,l,46,{...a,fill:r,fillStyle:`solid`}))}return On.set(n,o),o},An=(()=>{let e=_n(777);return Array.from({length:24},()=>Array.from({length:3},()=>[[Math.round(e()*2)-1,Math.round(e()*2)-1],[Math.round(e()*2)-1,Math.round(e()*2)-1]]))})(),jn=(e,t,n)=>{let r=ne.canvas(e.canvas);e.beginPath(),e.arc(0,0,985,0,J),e.arc(0,0,725,0,J,!0),e.fillStyle=n?`rgba(28,2,8,0.88)`:`rgba(54,36,10,0.82)`,e.fill();let i=1+Math.floor(t*(n?9:3))%4;e.save(),e.rotate(t*(n?-.12:.05));for(let e of kn(n,i))r.draw(e);e.restore(),e.save(),e.rotate(-t*(n?-.2:.09)),e.lineCap=`round`,e.lineWidth=10,An.forEach((r,i)=>{let a=.45+.55*Math.max(0,Math.sin(t*(n?5:1.5)-i*.6));e.save(),e.rotate(i*J/An.length),e.translate(0,-840),e.strokeStyle=n?`rgba(255,120,110,${a})`:`rgba(255,246,205,${a})`,e.beginPath();for(let[[t,n],[i,a]]of r)e.moveTo(t*24,n*36),e.lineTo(i*24,a*36);e.stroke(),e.restore()}),e.restore()},Mn=(e,t,n)=>{let r=n?[[`#12060a`,`#6a0a1c`,`#c1122f`],[`#050407`,`#2a2230`,`#6a5a78`],[`#3a0010`,`#e0203a`,`#ff8a8a`]]:[[`#b9c4da`,`#ffffff`,`#e6ecf8`],[`#a8761c`,`#ffd66a`,`#fff0bd`],[`#7aa8d8`,`#cfe6ff`,`#ffffff`]];Z(e,740,22,n?`#1a0a10`:`#f6e6bd`);let i=n?.9:.45;r.forEach((r,a)=>{let o=[];for(let e=0;e<100;e++){let r=e/100*J,s=850+Math.sin(r*3+t*i+a*J/3)*(n?85:70),c=Math.sin(r*4-t*i*1.4+a*2),l=8+Math.abs(c)*48,u=n?Y(r*14,a,t*.5)*16:0;o.push({a:r,inner:s-l,outer:s+l+u,twist:c})}let s=Ut().angle(e=>e.a).innerRadius(e=>e.inner).outerRadius(e=>e.outer).curve(rn).context(e);e.beginPath(),s(o);let c=e.createConicGradient(t*.3+a*2,0,0);for(let e=0;e<=8;e++)c.addColorStop(e/8,r[[0,1,2,1][e%4]]);e.fillStyle=c,e.globalAlpha=.93,e.fill(`evenodd`),e.globalAlpha=1,e.beginPath(),Ht().angle(e=>e.a).radius(e=>e.outer-7).curve(rn).context(e)(o),e.lineWidth=5,e.strokeStyle=r[2],e.stroke()});for(let r=0;r<12;r++){let[i,a]=X(r*J/12-t*.1,960);bn(e,i,a,12+Math.max(0,Math.sin(t*2+r*1.9))*30,n?`#ff4a5a`:`#ffffff`)}},Nn=e=>{let t=(t,n)=>Math.exp(-(((e-t)/n)**2));return t(.3,.035)*.2-t(.43,.012)*.25+t(.47,.016)-t(.52,.014)*.45+t(.68,.05)*.28},Pn={ink:wn,aurora:Tn,crystal:Dn,grimoire:jn,silk:Mn,pulse:(e,t,n)=>{let r=n?`#ff2440`:`#3dffb0`;e.beginPath(),e.arc(0,0,980,0,J),e.arc(0,0,725,0,J,!0),e.fillStyle=n?`rgba(34,2,10,0.92)`:`rgba(3,30,28,0.9)`,e.fill();for(let t=770;t<960;t+=60)Z(e,t,3,n?`#4a0a18`:`#0d5a4a`);e.lineWidth=3,e.beginPath();for(let t=0;t<48;t++)e.moveTo(...X(t*J/48,728)),e.lineTo(...X(t*J/48,975));e.stroke();let i=n?9:4,a=t*(n?.42:.2)%1,o=[];for(let e=0;e<=360;e++){let r=e/360,a=r*i%1,s=n?Y(r*40,Math.floor(t*8),0)*.16+(Y(Math.floor(r*i),Math.floor(t*2),3)*.5+.2)*Nn(a):0;o.push([r*J,825+(Nn(a)+s)*135])}e.lineJoin=`round`,e.lineCap=`round`;for(let t=0;t<360;t++){let n=.16+.84*(1-(a-t/360+1)%1)**2;e.beginPath(),e.moveTo(...X(...o[t])),e.lineTo(...X(...o[t+1])),e.globalAlpha=n*.3,e.strokeStyle=r,e.lineWidth=42,e.stroke(),e.globalAlpha=n,e.lineWidth=13,e.stroke()}e.globalAlpha=1;let[s,c]=X(...o[Math.floor(a*360)]);yn(e,s,c,85,r),vn(e,s,c,20,`#ffffff`);let l=xn(e,t*.5,n?[`#1a1216`,`#8a6a72`,`#2a1a20`]:[`#5a7a80`,`#f4ffff`,`#8aa8b0`]);Z(e,732,24,l),Z(e,976,28,l)}},Fn=512,$=null,In=null,Ln=null,Rn=null,zn=new Map,Bn=new Map,Vn=new Set,Hn=0,Un=0,Wn=performance.now(),Gn=()=>{if($)return!0;try{$=new p({alpha:!0,antialias:!0,premultipliedAlpha:!0})}catch{return $=null,!1}$.setSize(Fn,Fn,!1),$.setClearColor(0,0),$.toneMapping=4,$.toneMappingExposure=1.05,$.setScissorTest(!0),In=new C(-1,1,1,-1,-5,5),In.position.z=2,Ln=new P,Ln.add(new j(new g(2,2)));let e=new S($);return Rn=e.fromScene(new re,.04).texture,e.dispose(),!0},Kn=e=>{if(Array.isArray(e))return new h(...e);let t=new _(e||`#ffffff`);return new h(t.r,t.g,t.b)},qn=e=>{if(!zn.has(e.id)){let[t,n,r]=e.c||[];zn.set(e.id,new m({vertexShader:ie,fragmentShader:I+(ae[e.name]||le[e.name]||Ce[e.name]),uniforms:{uTime:{value:0},uDark:{value:+!!e.dark},uC1:{value:Kn(t)},uC2:{value:Kn(n)},uC3:{value:Kn(r)}},transparent:!0,toneMapped:!1}))}return zn.get(e.id)},Jn=e=>{if(!Bn.has(e.id)){let t=new P;t.environment=Rn,t.environmentIntensity=1.1;let n=new A(16777215,1.6);t.add(n);let r=new y;t.add(r);let i=be[e.name](r,e.params||{});Bn.set(e.id,{scene:t,key:n,update:i})}return Bn.get(e.id)},Yn=({canvas:e,ctx:t,def:n,offset:r},i)=>{let a=e.width/2;t.setTransform(1,0,0,1,0,0),t.clearRect(0,0,e.width,e.height),t.setTransform(a/1e3,0,0,a/1e3,a,a),Pn[n.name](t,i+r,!!n.dark),t.globalCompositeOperation=`destination-out`,t.beginPath(),t.arc(0,0,716,0,Math.PI*2),t.fill(),t.globalCompositeOperation=`source-over`},Xn=(e,t)=>{let{canvas:n,kind:r,def:i}=e;if(r===`canvas`){Yn(e,t);return}let a=Math.min(Fn,n.width);$.setViewport(0,0,a,a),$.setScissor(0,0,a,a),$.clear();let o=t+e.offset;if(r===`shader`){let e=qn(i);e.uniforms.uTime.value=o,Ln.children[0].material=e,$.render(Ln,In)}else{let{scene:e,key:t,update:n}=Jn(i);n&&n(o);let r=o*.35;t.position.set(Math.cos(r)*2,Math.sin(r)*2,2.5),e.environmentRotation.set(.3*Math.sin(o*.2),o*.15,0),$.render(e,In)}let s=e.ctx;s.clearRect(0,0,n.width,n.height),s.drawImage($.domElement,0,Fn-a,a,a,0,0,n.width,n.height)},Zn=()=>{Hn=Vn.size?requestAnimationFrame(Zn):0;let e=(performance.now()-Wn)/1e3;Un+=1;for(let t of Vn)!t.visible||!t.canvas.isConnected||Un%t.every||Xn(t,e)},Qn=null,$n=e=>{if(typeof IntersectionObserver>`u`){e.visible=!0;return}Qn||=new IntersectionObserver(e=>{for(let t of e){let e=[...Vn].find(e=>e.canvas===t.target);e&&(e.visible=t.isIntersecting)}}),Qn.observe(e.canvas)},er=(e,t)=>{if(!t||!Gn())return()=>{};let n={canvas:e,kind:t.kind,def:t,every:e.width>300?1:t.kind===`shader`?2:3,ctx:e.getContext(`2d`),offset:Math.random()*10,visible:!1};return Vn.add(n),$n(n),Hn||=requestAnimationFrame(Zn),()=>{Vn.delete(n),Qn?.unobserve(e)}},tr=[`src`],nr=u({__name:`RingFrame`,props:{ring:{type:String,required:!0},size:{type:Number,default:140},image:{type:String,required:!0}},setup(u){let f=u,p=t(null),m=t(null),h=[],g=()=>{h.forEach(e=>e()),h=[]},_=a(()=>d[f.ring]?.back),v=a(()=>{let e=Math.round(f.size*(d[f.ring]?.avatar||.8));return{width:`${e}px`,height:`${e}px`}}),y=(e,t)=>{if(!e)return;let n=Math.min(2,window.devicePixelRatio||1);e.width=Math.round(f.size*n),e.height=e.width,h.push(er(e,t))},b=()=>{g(),y(p.value,d[f.ring]),y(m.value,_.value)};return e(b),n(()=>[f.ring,f.size],b,{flush:`post`}),l(()=>g()),(e,t)=>(r(),c(`span`,{class:`rf`,style:o({width:`${u.size}px`,height:`${u.size}px`})},[_.value?(r(),c(`canvas`,{key:0,ref_key:`back`,ref:m,class:`rf-canvas`},null,512)):i(``,!0),s(`img`,{src:u.image,alt:``,class:`rf-img`,style:o(v.value)},null,12,tr),s(`canvas`,{ref_key:`canvas`,ref:p,class:`rf-canvas`},null,512)],4))}},[[`__scopeId`,`data-v-f4689f39`]]);export{nr as default};