import{E as e,H as t,L as n,O as r,o as i,pt as a,s as o,u as s,w as c}from"./runtime-core.esm-bundler-ByuyHpMn.js";import{$ as l,n as u}from"./index-BEnIgqOy.js";import{C as d,E as f,S as p,T as m,_ as h,a as g,b as ee,c as te,d as ne,f as re,g as ie,h as ae,i as oe,l as se,m as ce,o as le,p as _,r as v,s as ue,u as y,v as de,w as b,x,y as S}from"./three.module-BCloYXMY.js";var fe=class extends x{constructor(){super();let e=new v;e.deleteAttribute(`uv`);let t=new _({side:1}),n=new _,r=new de(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new y(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new y(e,n);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),this.add(a);let o=new y(e,n);o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),this.add(o);let s=new y(e,n);s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),this.add(s);let c=new y(e,n);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);let l=new y(e,n);l.position.set(2.291,-.756,-2.621),l.rotation.set(0,-.286,0),l.scale.set(1.546,1.552,1.496),this.add(l);let u=new y(e,n);u.position.set(-2.193,-.369,-5.547),u.rotation.set(0,.516,0),u.scale.set(3.875,3.487,2.986),this.add(u);let d=new y(e,C(50));d.position.set(-16.116,14.37,8.208),d.scale.set(.1,2.428,2.739),this.add(d);let f=new y(e,C(50));f.position.set(-16.109,18.021,-8.207),f.scale.set(.1,2.425,2.751),this.add(f);let p=new y(e,C(17));p.position.set(14.904,12.198,-1.832),p.scale.set(.15,4.265,6.331),this.add(p);let m=new y(e,C(43));m.position.set(-.462,8.89,14.52),m.scale.set(4.38,5.441,.088),this.add(m);let h=new y(e,C(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let g=new y(e,C(100));g.position.set(0,20,0),g.scale.set(1,.1,1),this.add(g)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function C(e){let t=new ne;return t.color.setScalar(e),t}var w=`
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
`,T=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,E={fire:`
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
}`},D=`
uniform float uDark;
`,pe=`
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  vec2 d = vec2(cos(a), sin(a));
`,O=(e,t=``)=>`${D}${t}
void main() {${pe}${e}
}`,me={shards:O(`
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
  gl_FragColor = vec4(col * m, m);`),moon:O(`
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
  gl_FragColor = vec4(col * al, al);`),glitch:O(`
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
  gl_FragColor = vec4(col, al);`)},k=Math.PI*2,A=.86,he=e=>{let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}},j=(e=.22,t=15909723)=>new _({color:t,metalness:1,roughness:e}),M=(e,t,n,r=0)=>{let i=new y(new b(e,t,24,160),n);return i.position.z=r,i},N=(e,t,n,r)=>{let i=new se(e,t,n),a=new ce;for(let e=0;e<n;e+=1)a.position.set(0,0,0),a.rotation.set(0,0,0),a.scale.set(1,1,1),r(a,e),a.updateMatrix(),i.setMatrixAt(e,a.matrix);return i},P=(e,t,n,r=0)=>{e.position.set(Math.cos(t)*n,Math.sin(t)*n,r)},F=(e,t,n)=>{let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=i.createImageData(e,t),o=new Float32Array(4096),s=he(7);for(let e=0;e<o.length;e+=1)o[e]=s();let c=(e,t)=>o[(t%64+64)%64*64+(e%64+64)%64],l=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),l=c(n,r)+(c(n+1,r)-c(n,r))*o;return l+(c(n,r+1)+(c(n+1,r+1)-c(n,r+1))*o-l)*s},u=(e,t)=>{let n=0,r=.5;for(let i=0;i<5;i+=1)n+=r*l(e,t),e=e*2+5.3,t=t*2+1.7,r*=.5;return n};for(let r=0;r<t;r+=1)for(let i=0;i<e;i+=1){let[o,s,c]=n(i/e,r/t,u),l=(r*e+i)*4;a.data[l]=o,a.data[l+1]=s,a.data[l+2]=c,a.data[l+3]=255}i.putImageData(a,0,0);let d=new oe(r);return d.colorSpace=ee,d.wrapS=S,d.wrapT=S,d.anisotropy=4,d},I=(e,t)=>{let n=new _({color:t.color??11187391,metalness:t.metalness??1,roughness:t.roughness??.32}),r=new b(.058,.019,14,40);if(e.add(N(r,n,40,(e,t)=>{let n=t/40*k;P(e,n,A),e.rotation.set(0,0,n+Math.PI/2),e.rotateX(t%2?Math.PI/2:.25),e.scale.set(1.55,1,1)})),t.lock){let t=new y(new v(.15,.13,.05),j(.3,13214282));t.position.set(0,-.88,.05),e.add(t);let r=new y(new b(.045,.012,12,32,Math.PI),n);r.position.set(0,-.815,.05),e.add(r);let i=new y(new le(.012,.012,.02,16),new _({color:1118481}));i.rotation.x=Math.PI/2,i.position.set(0,-.885,.077),e.add(i)}},L={white:(e,t,n,r)=>{let i=242-r*26;return[i-t*175+n*8,i-3-t*172-n*40,i-6-t*165-n*140]},nero:(e,t,n,r)=>{let i=22+r*18,a=t*200;return[i+a+n*210,i+a+n*160,i+4+a+n*60]},malachite:(e,t,n,r,i,a)=>{let o=((Math.sin((a*6+e*9+i*3)*Math.PI*2)+1)/2)**1.6;return[8+o*40,70+o*150,50+o*90]},lapis:(e,t,n,r,i,a,o)=>{let s=+(o(i*400,a*60)>.72),c=.4+r*.6;return[20*c+s*210+t*40,40*c+s*170+t*50,140*c+s*60+t*60]}},R={chain:I,marble:(e,t)=>{let n=L[t.palette||`white`],r=new re({map:F(2048,192,(e,t,r)=>{let i=r(e*18,t*2.5),a=r(e*50+3,t*6+1),o=(1-Math.abs(Math.sin(e*34+t*3+i*10)))**5,s=(1-Math.abs(Math.sin(e*71-t*5+a*7+2)))**12,c=(1-Math.abs(Math.sin(e*11+i*7+1.3)))**60,l=r(e*8,t*1.5);return n(i,Math.min(1,o*.85+s*.6),c,l,e,t,r)}),roughness:.12,clearcoat:1,clearcoatRoughness:.05}),i=new y(new b(A,.095,48,240),r);i.scale.z=.8,e.add(i);let a=j(.16,t.trim??15909723);e.add(M(A-.098,.018,a,.015)),e.add(M(.958,.018,a,.015));let o=new d(1,12,10);e.add(N(o,a,64,(e,t)=>{P(e,t/64*k,.958,.035),e.scale.setScalar(.011)}))}},z=`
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
`,ge=`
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
  float hole = smoothstep(0.69, 0.7, length(p));
  gl_FragColor = vec4(col * limit * hole, clamp(al, 0.0, 1.0) * limit * hole);
}
`,B=(e,t)=>`${z}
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
${ge}`,_e={seraph:B(`
  vec2 q = vec2(abs(p.x), p.y);
  float flap = sin(uTime * (1.6 + uDark)) * 0.025;
  if (uDark < 0.5) {
    for (int k = 6; k >= 0; k--) {
      float f = float(k) / 6.0;
      vec2 root = vec2(0.66, -0.24 + f * 0.5);
      vec2 tip = vec2(0.99 - (1.0 - f) * 0.07, -0.44 + f * 1.06 + flap * f * 2.0);
      float d = sdLeaf(q, root, tip, 0.072);
      put(s, d, 0.035, 0.008 + f * 0.02, 0.0);
      cut(s, max(d, sdS(q, root, tip, 0.004, 0.001)), 0.012);
    }
    for (int k = 4; k >= 0; k--) {
      float f = float(k) / 4.0;
      vec2 root = vec2(0.6, -0.18 + f * 0.4);
      vec2 tip = vec2(0.87, -0.3 + f * 0.7 + flap);
      put(s, sdLeaf(q, root, tip, 0.05), 0.025, 0.05 + f * 0.01, 1.0);
    }
  } else {
    vec2 sh = vec2(0.6, 0.2);
    vec2 wr = vec2(0.8, 0.56 + flap);
    vec2 t1 = vec2(0.99, 0.8 + flap * 2.0);
    vec2 t2 = vec2(0.995, 0.26 + flap);
    vec2 t3 = vec2(0.97, -0.16);
    vec2 t4 = vec2(0.85, -0.52 - flap);
    vec2 lo = vec2(0.6, -0.34);
    float web = min(sdTri(q, wr, t1, t2), sdTri(q, wr, t2, t3));
    web = min(web, min(sdTri(q, wr, t3, t4), sdTri(q, wr, t4, lo)));
    web = min(web, sdTri(q, wr, lo, sh));
    web = max(web, -sdC(q, vec2(1.09, 0.54), 0.2));
    web = max(web, -sdC(q, vec2(1.11, 0.05), 0.17));
    web = max(web, -sdC(q, vec2(1.04, -0.38), 0.18));
    web = max(web, -sdC(q, vec2(0.72, -0.56), 0.14));
    put(s, web, 0.045, 0.0, 3.0);
    put(s, sdS(q, sh, wr, 0.045, 0.032), 0.035, 0.035, 0.0);
    put(s, sdS(q, wr, t1, 0.028, 0.004), 0.022, 0.03, 0.0);
    put(s, sdS(q, wr, t2, 0.026, 0.004), 0.02, 0.028, 0.0);
    put(s, sdS(q, wr, t3, 0.024, 0.004), 0.02, 0.028, 0.0);
    put(s, sdS(q, wr, t4, 0.022, 0.003), 0.018, 0.028, 0.0);
    put(s, sdS(q, wr, vec2(0.76, 0.76 + flap), 0.022, 0.002), 0.018, 0.05, 1.0);
    put(s, sdC(q, wr, 0.036), 0.036, 0.055, 2.0);
    put(s, sdS(q, vec2(0.16, 0.73), vec2(0.28, 0.9), 0.05, 0.028), 0.04, 0.03, 0.0);
    put(s, sdS(q, vec2(0.28, 0.9), vec2(0.46, 0.985), 0.028, 0.003), 0.022, 0.04, 0.0);
  }
  rails(s, p, 0.0);
  beads(s, p, 36.0, 0.725, 0.014, 1.0);
  if (uDark < 0.5) {
    put(s, sdR(vec2(p.x, (p.y - 0.855) * 2.6), vec2(0.0), 0.2, 0.05) / 1.8, 0.02, 0.05, 1.0);
  }
  vec2 g = vec2(p.x, p.y + 0.76);
  put(s, sdC(g, vec2(0.0), 0.085), 0.03, 0.05, 0.0);
  put(s, sdC(g, vec2(0.0), 0.055), 0.055, 0.08, 2.0);
`,`
  float v = sparks(p, 16.0, 0.12, 0.76, 0.99, 0.014);
  float rays = pow(abs(sin(a * 14.0 + uTime * 0.4)), 8.0) * smoothstep(1.0, 0.75, r) * step(0.72, r);
  if (uDark < 0.5) {
    vec3 c = uC3 * rays * 0.35 + vec3(1.0, 0.92, 0.65) * v;
    return vec4(c, clamp(rays * 0.3 + v, 0.0, 1.0));
  }
  float f = flame(p, 0.14, 2.0);
  vec3 c = uC3 * f * 0.9 + vec3(1.0, 0.4, 0.2) * v;
  return vec4(c, clamp(f * 0.75 + v, 0.0, 1.0));`),baroque:B(`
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
  return vec4(c + vec3(1.0, 0.85, 0.5) * v, clamp(drape * 0.92 + v, 0.0, 1.0));`),gothic:B(`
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
  return vec4(tint * lit * pane + vec3(v), clamp(pane + v, 0.0, 1.0));`),roses:B(`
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
  return vec4(c, clamp(al + mist * 0.7, 0.0, 1.0));`),clockwork:B(`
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
  return vec4(c, clamp(glow * 1.6 + v, 0.0, 1.0));`),serpents:B(`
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
  return vec4(c, clamp(f * 0.55 + v, 0.0, 1.0));`),widow:B(`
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
  return vec4(c, clamp(zap * 0.5 + veil + dew, 0.0, 1.0));`),eclipse:B(`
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
  return vec4(c, clamp(neb * 1.3 + v, 0.0, 1.0));`),elixir:B(`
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
  return vec4(c, clamp(tube + steam * 0.6, 0.0, 1.0));`),gaze:B(`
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
  return vec4(c, clamp(halo * 0.7 + f * 0.5 + v, 0.0, 1.0));`),morpho:B(`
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
  return vec4(c, clamp(glow + v, 0.0, 1.0));`),shackles:B(`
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
  return vec4(c, clamp(f * 0.6 + v, 0.0, 1.0));`)},V=512,H=null,U=null,W=null,G=null,K=new Map,q=new Map,J=new Set,Y=0,X=0,ve=performance.now(),ye=()=>{if(H)return!0;try{H=new f({alpha:!0,antialias:!0,premultipliedAlpha:!0})}catch{return H=null,!1}H.setSize(V,V,!1),H.setClearColor(0,0),H.toneMapping=4,H.toneMappingExposure=1.05,H.setScissorTest(!0),U=new ae(-1,1,1,-1,-5,5),U.position.z=2,W=new x,W.add(new y(new h(2,2)));let e=new ie(H);return G=e.fromScene(new fe,.04).texture,e.dispose(),!0},Z=e=>{if(Array.isArray(e))return new m(...e);let t=new g(e||`#ffffff`);return new m(t.r,t.g,t.b)},be=e=>{if(!K.has(e.id)){let[t,n,r]=e.c||[];K.set(e.id,new p({vertexShader:T,fragmentShader:w+(E[e.name]||me[e.name]||_e[e.name]),uniforms:{uTime:{value:0},uDark:{value:+!!e.dark},uC1:{value:Z(t)},uC2:{value:Z(n)},uC3:{value:Z(r)}},transparent:!0,toneMapped:!1}))}return K.get(e.id)},xe=e=>{if(!q.has(e.id)){let t=new x;t.environment=G,t.environmentIntensity=1.1;let n=new ue(16777215,1.6);t.add(n);let r=new te;t.add(r);let i=R[e.name](r,e.params||{});q.set(e.id,{scene:t,key:n,update:i})}return q.get(e.id)},Se=(e,t)=>{let{canvas:n,kind:r,def:i}=e,a=Math.min(V,n.width);H.setViewport(0,0,a,a),H.setScissor(0,0,a,a),H.clear();let o=t+e.offset;if(r===`shader`){let e=be(i);e.uniforms.uTime.value=o,W.children[0].material=e,H.render(W,U)}else{let{scene:e,key:t,update:n}=xe(i);n&&n(o);let r=o*.35;t.position.set(Math.cos(r)*2,Math.sin(r)*2,2.5),e.environmentRotation.set(.3*Math.sin(o*.2),o*.15,0),H.render(e,U)}let s=e.ctx;s.clearRect(0,0,n.width,n.height),s.drawImage(H.domElement,0,V-a,a,a,0,0,n.width,n.height)},Q=()=>{Y=J.size?requestAnimationFrame(Q):0;let e=(performance.now()-ve)/1e3;X+=1;for(let t of J)!t.visible||!t.canvas.isConnected||X%t.every||Se(t,e)},$=null,Ce=e=>{if(typeof IntersectionObserver>`u`){e.visible=!0;return}$||=new IntersectionObserver(e=>{for(let t of e){let e=[...J].find(e=>e.canvas===t.target);e&&(e.visible=t.isIntersecting)}}),$.observe(e.canvas)},we=(e,t)=>{if(!t||!ye())return()=>{};let n={canvas:e,kind:t.kind,def:t,every:e.width>300?1:t.kind===`shader`?2:3,ctx:e.getContext(`2d`),offset:Math.random()*10,visible:!1};return J.add(n),Ce(n),Y||=requestAnimationFrame(Q),()=>{J.delete(n),$?.unobserve(e)}},Te=[`src`],Ee=l({__name:`RingFrame`,props:{ring:{type:String,required:!0},size:{type:Number,default:140},image:{type:String,required:!0}},setup(l){let d=l,f=t(null),p=()=>{},m=i(()=>{let e=Math.round(d.size*(u[d.ring]?.avatar||.8));return{width:`${e}px`,height:`${e}px`}}),h=()=>{p();let e=f.value;if(!e)return;let t=Math.min(2,window.devicePixelRatio||1);e.width=Math.round(d.size*t),e.height=e.width,p=we(e,u[d.ring])};return e(h),n(()=>[d.ring,d.size],h),c(()=>p()),(e,t)=>(r(),s(`span`,{class:`rf`,style:a({width:`${l.size}px`,height:`${l.size}px`})},[o(`img`,{src:l.image,alt:``,class:`rf-img`,style:a(m.value)},null,12,Te),o(`canvas`,{ref_key:`canvas`,ref:f,class:`rf-canvas`},null,512)],4))}},[[`__scopeId`,`data-v-ee62ecbf`]]);export{Ee as default};