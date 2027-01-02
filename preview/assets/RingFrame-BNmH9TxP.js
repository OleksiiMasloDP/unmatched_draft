import{E as e,H as t,L as n,O as r,o as i,pt as a,s as o,u as s,w as c}from"./runtime-core.esm-bundler-ByuyHpMn.js";import{$ as l,n as u}from"./index-CgUTJIPg.js";import{C as d,E as f,S as p,T as m,_ as h,a as g,b as ee,c as te,d as ne,f as re,g as ie,h as ae,i as oe,l as se,m as ce,o as le,p as _,r as v,s as ue,u as y,v as de,w as b,x,y as S}from"./three.module-BCloYXMY.js";var C=class extends x{constructor(){super();let e=new v;e.deleteAttribute(`uv`);let t=new _({side:1}),n=new _,r=new de(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new y(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new y(e,n);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),this.add(a);let o=new y(e,n);o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),this.add(o);let s=new y(e,n);s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),this.add(s);let c=new y(e,n);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);let l=new y(e,n);l.position.set(2.291,-.756,-2.621),l.rotation.set(0,-.286,0),l.scale.set(1.546,1.552,1.496),this.add(l);let u=new y(e,n);u.position.set(-2.193,-.369,-5.547),u.rotation.set(0,.516,0),u.scale.set(3.875,3.487,2.986),this.add(u);let d=new y(e,w(50));d.position.set(-16.116,14.37,8.208),d.scale.set(.1,2.428,2.739),this.add(d);let f=new y(e,w(50));f.position.set(-16.109,18.021,-8.207),f.scale.set(.1,2.425,2.751),this.add(f);let p=new y(e,w(17));p.position.set(14.904,12.198,-1.832),p.scale.set(.15,4.265,6.331),this.add(p);let m=new y(e,w(43));m.position.set(-.462,8.89,14.52),m.scale.set(4.38,5.441,.088),this.add(m);let h=new y(e,w(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let g=new y(e,w(100));g.position.set(0,20,0),g.scale.set(1,.1,1),this.add(g)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function w(e){let t=new ne;return t.color.setScalar(e),t}var T=`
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
`,E=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,D={fire:`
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
}`},O=`
uniform float uDark;
`,fe=`
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  vec2 d = vec2(cos(a), sin(a));
`,k=(e,t=``)=>`${O}${t}
void main() {${fe}${e}
}`,pe={fog:k(`
  float s = uTime * (0.25 + uDark * 0.35);
  float n = fbm(d * 2.2 + vec2(r * 5.0 - s, s * 0.7) + fbm(d * 3.0 - s));
  float m = band(r, RI - 0.01, RO + n * 0.08 - 0.03, 0.04 + uDark * 0.02);
  float v = smoothstep(0.25, 0.75, n);
  vec3 col = mix(uC1, uC2, v) + uC3 * pow(v, 4.0);
  float al = m * (0.55 + v * 0.45);
  gl_FragColor = vec4(col * al, al);`),shards:k(`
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
  gl_FragColor = vec4(col * m, m);`),moon:k(`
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
  gl_FragColor = vec4(col * al, al);`),shadow:k(`
  float s = uTime * 0.5;
  float n = fbm(d * 3.5 + vec2(s * 0.4, -s * 0.3));
  float reach = RO - 0.02 + pow(max(0.0, sin(a * 11.0 + n * 6.0 + s)), 3.0) * (0.04 + uDark * 0.09);
  float m = band(r, RI, reach, 0.02);
  float rim = exp(-pow((r - RI - 0.012) * 55.0, 2.0));
  vec3 col = mix(uC1, uC2, smoothstep(0.35, 0.75, n)) + uC3 * rim;
  float al = max(m, rim);
  gl_FragColor = vec4(col * al, al);`),lamp:k(`
  float m = band(r, RI, RO, 0.012);
  float bar = smoothstep(0.86, 0.98, abs(sin(a * 6.0)));
  float rails = exp(-pow((r - RI - 0.01) * 90.0, 2.0)) + exp(-pow((r - RO + 0.01) * 90.0, 2.0));
  float flick = 0.75 + 0.25 * noise(vec2(uTime * (3.0 + uDark * 9.0), floor(a * 2.0)));
  flick *= 1.0 - uDark * 0.6 * step(0.72, noise(vec2(uTime * 7.0, 3.0)));
  float light = pow(max(0.0, cos(a * 6.0)), 10.0) * band(r, 0.79, 0.9, 0.05) * flick;
  vec3 col = uC1 * (0.35 + fbm(p * 12.0) * 0.4) + uC2 * (bar * 0.6 + rails) + uC3 * light * 1.4;
  float al = clamp(max(m, rails), 0.0, 1.0);
  gl_FragColor = vec4(col * al, al);`),flask:k(`
  float wave = sin(a * 3.0 + uTime * 2.0) * 0.012 + sin(a * 7.0 - uTime * 3.0) * 0.007 * (1.0 + uDark * 2.0);
  float m = band(r, RI, RO, 0.012);
  float fill = 1.0 - smoothstep(-0.02, 0.02, p.y - (0.15 + uDark * 0.75) - wave * 4.0);
  vec3 col = mix(uC1 * 0.35, uC2, fill);
  float bubbles = 0.0;
  for (int k = 0; k < 14; k++) {
    float fk = float(k);
    float y = fract(hash(vec2(fk, 2.0)) + uTime * (0.08 + uDark * 0.2) * (0.5 + hash(vec2(fk, 5.0)))) * 2.0 - 1.0;
    float x = sqrt(max(0.0, 0.72 - y * y)) * (mod(fk, 2.0) < 1.0 ? 1.0 : -1.0);
    x += (hash(vec2(fk, 7.0)) - 0.5) * 0.12;
    float size = 0.015 + hash(vec2(fk, 9.0)) * 0.022;
    float q = length(p - vec2(x, y));
    bubbles += smoothstep(size, size - 0.008, q) * smoothstep(size - 0.016, size - 0.008, q);
  }
  col += uC3 * bubbles * fill;
  col += uC3 * exp(-pow((r - RO + 0.015) * 80.0, 2.0)) * 0.5;
  gl_FragColor = vec4(col * m, m);`),pelt:k(`
  float n = noise(d * 38.0 + r * 3.0);
  float reach = RO - 0.04 + n * 0.1;
  float m = band(r, RI, reach, 0.018);
  float strand = noise(vec2(a * 70.0 + r * 14.0, r * 9.0));
  vec3 col = mix(uC1, uC2, strand);
  float claws = 0.0;
  for (int k = 0; k < 3; k++) {
    float off = float(k) * 0.075 - 0.075;
    claws = max(claws, smoothstep(0.022, 0.006, segment(p, vec2(0.42 + off, 0.86), vec2(0.86 + off, 0.42))));
    claws = max(claws, smoothstep(0.022, 0.006, segment(p, vec2(-0.86 + off, -0.42), vec2(-0.42 + off, -0.86))));
  }
  claws *= uDark * band(r, RI, 0.99, 0.02);
  col = mix(col, uC3, claws);
  float al = max(m, claws);
  gl_FragColor = vec4(col * al, al);`),curtain:k(`
  float fold = sin(a * 26.0 + sin(r * 20.0 + uTime) * 0.8);
  float reach = RO + 0.02 * abs(sin(a * 13.0));
  float m = band(r, RI, reach, 0.012);
  vec3 col = mix(uC1, uC2, fold * 0.5 + 0.5);
  float trim = exp(-pow((r - RI - 0.012) * 80.0, 2.0));
  float spot = pow(max(0.0, cos(a - uTime * (0.9 - uDark * 1.8))), 24.0);
  col += uC3 * (trim + spot * 0.55);
  gl_FragColor = vec4(col * max(m, trim), max(m, trim));`),yinyang:k(`
  float s = uTime * (0.6 + uDark * 0.5);
  float w = sin(a + s + sin((r - 0.845) * 28.0) * 0.9);
  float side = smoothstep(-0.08, 0.08, w);
  float m = band(r, RI, RO, 0.012);
  vec3 col = mix(uC1, uC2, side);
  float dotA = smoothstep(0.04, 0.028, length(p - 0.845 * vec2(cos(PI * 0.5 - s), sin(PI * 0.5 - s))));
  float dotB = smoothstep(0.04, 0.028, length(p - 0.845 * vec2(cos(PI * 1.5 - s), sin(PI * 1.5 - s))));
  col = mix(col, uC1, dotA);
  col = mix(col, uC2, dotB);
  float rim = exp(-pow((r - RO) * 70.0, 2.0)) + exp(-pow((r - RI) * 70.0, 2.0));
  col += uC3 * rim;
  float al = clamp(max(m, rim), 0.0, 1.0);
  gl_FragColor = vec4(col * al, al);`),heart:k(`
  float rate = 1.1 + uDark * 1.3;
  float t = fract(uTime * rate);
  float beat = exp(-pow((t - 0.1) * 14.0, 2.0)) + 0.7 * exp(-pow((t - 0.32) * 14.0, 2.0));
  float head = fract(uTime * rate * 0.25) * 2.0 * PI - PI;
  float behind = mod(head - a, 2.0 * PI);
  float x = fract((a + PI) / (2.0 * PI) * 4.0);
  float pulse = exp(-pow((x - 0.5) * 26.0, 2.0)) * 0.06 - exp(-pow((x - 0.57) * 30.0, 2.0)) * 0.045;
  float line = exp(-pow((r - 0.845 - pulse) * 75.0, 2.0)) * exp(-behind * (0.55 - uDark * 0.25));
  float base = band(r, RI, RO, 0.012);
  vec3 col = uC1 * base * (0.6 + beat * 0.5) + uC2 * line * 1.5 + uC3 * exp(-pow((r - RO - 0.015) * 30.0, 2.0)) * beat;
  float al = clamp(max(base * 0.85, line + beat * 0.5 * exp(-pow((r - RO - 0.015) * 30.0, 2.0))), 0.0, 1.0);
  gl_FragColor = vec4(col, al);`),split:k(`
  float ang = uTime * 0.35;
  float side = smoothstep(-0.05, 0.05, dot(p, vec2(cos(ang), sin(ang))) + (fbm(p * 5.0 + uTime * 0.4) - 0.5) * 0.35 + (uDark - 0.5) * 1.1);
  float m = band(r, RI, RO, 0.012);
  float rays = pow(abs(sin(a * 18.0 + uTime)), 6.0);
  vec3 lightCol = uC1 + uC3 * rays * 0.35;
  vec3 darkCol = uC2 * (0.5 + fbm(d * 4.0 - uTime * 0.5));
  vec3 col = mix(lightCol, darkCol, side);
  float seam = exp(-pow((side - 0.5) * 3.2, 2.0));
  col += uC3 * seam * 0.6;
  gl_FragColor = vec4(col * m, m);`),ink:k(`
  float s = uTime * 0.18;
  float m = 0.0;
  float core = band(r, RI, RI + 0.045, 0.012);
  for (int k = 0; k < 16; k++) {
    float fk = float(k);
    float ang = fk / 16.0 * 2.0 * PI + s * (mod(fk, 2.0) < 1.0 ? 1.0 : -0.6);
    float rad = 0.835 + sin(uTime * 0.8 + fk * 2.1) * 0.035;
    float size = 0.035 + hash(vec2(fk, 1.0)) * (0.045 + uDark * 0.03);
    m += exp(-pow(length(p - rad * vec2(cos(ang), sin(ang))) / size, 2.0));
  }
  float blot = max(smoothstep(0.35, 0.55, m + (fbm(p * 14.0) - 0.5) * 0.5), core);
  vec3 col = mix(uC1, uC2, clamp(m - 0.5, 0.0, 1.0)) + uC3 * smoothstep(0.35, 0.45, m) * (1.0 - smoothstep(0.45, 0.65, m));
  gl_FragColor = vec4(col * blot, blot);`),web:k(`
  float spokes = 18.0;
  float u = fract((a + uTime * 0.05) / (2.0 * PI) * spokes);
  float spoke = smoothstep(0.012, 0.003, abs(u - 0.5) * r * 2.0 * PI / spokes);
  float sag = 0.018 * sin(u * PI);
  float threads = 0.0;
  for (int k = 0; k < 4; k++) {
    float rad = 0.775 + float(k) * 0.052 + sag;
    threads = max(threads, exp(-pow((r - rad) * 170.0, 2.0)));
  }
  float web = max(spoke, threads) * band(r, RI, 0.97, 0.01);
  float glint = pow(max(0.0, cos(a * 2.0 - uTime * 1.4)), 18.0);
  float base = band(r, RI, RO, 0.012) * 0.75;
  vec3 col = uC1 * base;
  col = mix(col, uC2 + uC3 * glint, web);
  float al = max(base, web);
  float spiderAng = -PI * 0.5 + sin(uTime * 0.5) * 0.9;
  float body = smoothstep(0.06, 0.045, length(p - 0.87 * vec2(cos(spiderAng), sin(spiderAng)))) * uDark;
  col = mix(col, uC3, body);
  al = max(al, body);
  gl_FragColor = vec4(col * al, al);`),rain:k(`
  float m = band(r, RI, RO, 0.012);
  float col1 = floor(p.x * 34.0);
  float speed = 0.9 + hash(vec2(col1, 1.0)) * 0.8 + uDark * 0.6;
  float y = fract(p.y * 1.6 + uTime * speed + hash(vec2(col1, 2.0)) + p.x * uDark * 0.8);
  float drop = smoothstep(0.0, 0.25, y) * (1.0 - smoothstep(0.25, 0.3, y)) * step(0.45, hash(vec2(col1, 3.0)));
  float flash = uDark * pow(max(0.0, noise(vec2(uTime * 3.0, 9.0)) - 0.6) * 2.5, 3.0);
  vec3 col = mix(uC1, uC2, fbm(p * 4.0 + vec2(uTime * 0.2, 0.0))) + uC3 * (drop * 0.9 + flash * 1.4);
  gl_FragColor = vec4(col * m, m);`),gears:k(`
  float spin = uTime * (0.35 - uDark * 0.9);
  float outer = gear(a + spin, r, 36.0, RO - 0.02, 0.05);
  float m = outer * step(RI, r);
  vec3 col = mix(uC1, uC2, 0.5 + 0.5 * sin(a * 2.0 + uTime * 0.7));
  col *= 0.75 + 0.25 * smoothstep(0.004, 0.012, abs(r - 0.83));
  float al = m;
  for (int k = 0; k < 4; k++) {
    float ang = float(k) * PI * 0.5 + PI * 0.25;
    vec2 q = p - 0.86 * vec2(cos(ang), sin(ang));
    float small = gear(atan(q.y, q.x) - spin * 4.0, length(q), 10.0, 0.085, 0.025) * step(0.022, length(q));
    col = mix(col, uC3, small);
    al = max(al, small);
  }
  gl_FragColor = vec4(col * al, al);`,`
float gear(float a, float r, float teeth, float rad, float depth) {
  float t = smoothstep(-0.25, 0.25, sin(a * teeth));
  float edge = rad + t * depth;
  return 1.0 - smoothstep(edge - 0.006, edge + 0.006, r);
}`),vines:k(`
  float s = uTime * 0.2;
  float v1 = exp(-pow((r - 0.845 - sin(a * 7.0 + s * 3.0) * 0.045) * 55.0, 2.0));
  float v2 = exp(-pow((r - 0.845 + sin(a * 7.0 + s * 3.0) * 0.045) * 55.0, 2.0));
  float stem = clamp(v1 + v2, 0.0, 1.0);
  vec3 col = mix(uC1, uC1 * 1.7, v2) * stem;
  float al = stem;
  for (int k = 0; k < 9; k++) {
    float fk = float(k);
    float ang = fk / 9.0 * 2.0 * PI + 0.3;
    vec2 q = p - 0.85 * vec2(cos(ang), sin(ang));
    float qa = atan(q.y, q.x) + s * (uDark > 0.5 ? 0.0 : 1.0) + fk;
    float open = 0.85 + 0.15 * sin(uTime * 1.3 + fk);
    float petal = mix(0.062 + 0.016 * abs(cos(qa * 2.5)), 0.018 + 0.075 * pow(abs(cos(qa * 3.0)), 6.0), uDark) * open;
    float flower = smoothstep(petal + 0.006, petal - 0.006, length(q));
    vec3 fc = mix(uC2, uC3, smoothstep(petal * 0.2, petal, length(q)));
    col = mix(col, fc, flower);
    al = max(al, flower);
  }
  gl_FragColor = vec4(col * al, al);`),glass:k(`
  float n = 20.0;
  float u = (a + uTime * 0.08) / (2.0 * PI) * n;
  float row = step(0.845, r);
  float cell = floor(mod(u + row * 0.5, n));
  float f = fract(u + row * 0.5);
  float lead = max(smoothstep(0.08, 0.02, min(f, 1.0 - f)), exp(-pow((r - 0.845) * 130.0, 2.0)));
  lead = max(lead, exp(-pow((r - RI) * 110.0, 2.0)) + exp(-pow((r - RO) * 110.0, 2.0)));
  float pick = hash(vec2(cell, row));
  vec3 col = pick < 0.34 ? uC1 : pick < 0.67 ? uC2 : uC3;
  col *= 0.75 + 0.45 * sin(uTime * 1.2 + pick * 20.0) * (1.0 - uDark * 0.5) + uDark * 0.1;
  col = mix(col, vec3(0.05, 0.04, 0.08), clamp(lead, 0.0, 1.0));
  float m = band(r, RI, RO, 0.012);
  gl_FragColor = vec4(col * m, m);`),moths:k(`
  float base = band(r, RI + 0.05, RO - 0.05, 0.02) * 0.45;
  vec3 col = uC1 * base;
  float al = base;
  for (int k = 0; k < 10; k++) {
    float fk = float(k);
    float dir = mod(fk, 2.0) < 1.0 ? 1.0 : -1.0;
    float ang = fk * 0.6283 + uTime * dir * (0.25 + hash(vec2(fk, 1.0)) * 0.25);
    float rad = 0.85 + sin(uTime * 1.5 + fk * 2.0) * 0.05;
    vec2 q = p - rad * vec2(cos(ang), sin(ang));
    float c = cos(-ang);
    float s = sin(-ang);
    q = mat2(c, s, -s, c) * q;
    float flap = 0.45 + 0.55 * abs(sin(uTime * (7.0 + uDark * 5.0) + fk));
    vec2 w = vec2(abs(q.x) / flap, q.y);
    float wing = smoothstep(0.052, 0.038, length((w - vec2(0.035, 0.012)) * vec2(1.0, 1.25)));
    wing = max(wing, smoothstep(0.034, 0.022, length(w - vec2(0.028, -0.032))));
    float glow = exp(-pow(length(q) * 14.0, 2.0)) * 0.5;
    col = mix(col, mix(uC2, uC3, smoothstep(0.02, 0.07, length(w))), wing) + uC2 * glow * (1.0 - wing) * (1.0 - uDark);
    al = max(al, max(wing, glow * (1.0 - uDark)));
  }
  gl_FragColor = vec4(col * al, al);`),glitch:k(`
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
  gl_FragColor = vec4(col, al);`),potion:k(`
  float s = uTime * (0.5 + uDark * 0.6);
  float swirl = a * 2.0 + (r - 0.845) * 22.0;
  float n = fbm(vec2(cos(swirl - s), sin(swirl - s)) * 2.0 + fbm(d * 3.0 + s * 0.4) * 2.0);
  float side = smoothstep(0.38, 0.62, n + (uDark - 0.5) * 0.45);
  float reach = RO + (fbm(d * 5.0 - s) - 0.4) * (0.05 + uDark * 0.06);
  float m = band(r, RI, reach, 0.015);
  vec3 col = mix(uC1, uC2, side);
  col += uC3 * exp(-pow((n - 0.5) * 11.0, 2.0)) * 0.8;
  float glow = exp(-pow((r - RO - 0.01) * 22.0, 2.0)) * 0.5 * (0.7 + 0.3 * sin(uTime * 3.0));
  col += mix(uC1, uC2, uDark) * glow;
  float al = clamp(max(m, glow), 0.0, 1.0);
  gl_FragColor = vec4(col * al, al);`)},A=Math.PI*2,j=.86,M=e=>{let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}},N=(e=.22,t=15909723)=>new _({color:t,metalness:1,roughness:e}),P=(e,t,n,r=0)=>{let i=new y(new b(e,t,24,160),n);return i.position.z=r,i},F=(e,t,n,r)=>{let i=new se(e,t,n),a=new ce;for(let e=0;e<n;e+=1)a.position.set(0,0,0),a.rotation.set(0,0,0),a.scale.set(1,1,1),r(a,e),a.updateMatrix(),i.setMatrixAt(e,a.matrix);return i},I=(e,t,n,r=0)=>{e.position.set(Math.cos(t)*n,Math.sin(t)*n,r)},L=(e,t,n)=>{let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=i.createImageData(e,t),o=new Float32Array(4096),s=M(7);for(let e=0;e<o.length;e+=1)o[e]=s();let c=(e,t)=>o[(t%64+64)%64*64+(e%64+64)%64],l=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),l=c(n,r)+(c(n+1,r)-c(n,r))*o;return l+(c(n,r+1)+(c(n+1,r+1)-c(n,r+1))*o-l)*s},u=(e,t)=>{let n=0,r=.5;for(let i=0;i<5;i+=1)n+=r*l(e,t),e=e*2+5.3,t=t*2+1.7,r*=.5;return n};for(let r=0;r<t;r+=1)for(let i=0;i<e;i+=1){let[o,s,c]=n(i/e,r/t,u),l=(r*e+i)*4;a.data[l]=o,a.data[l+1]=s,a.data[l+2]=c,a.data[l+3]=255}i.putImageData(a,0,0);let d=new oe(r);return d.colorSpace=ee,d.wrapS=S,d.wrapT=S,d.anisotropy=4,d},R=(e,t)=>{let n=new _({color:t.color??11187391,metalness:t.metalness??1,roughness:t.roughness??.32}),r=new b(.058,.019,14,40);if(e.add(F(r,n,40,(e,t)=>{let n=t/40*A;I(e,n,j),e.rotation.set(0,0,n+Math.PI/2),e.rotateX(t%2?Math.PI/2:.25),e.scale.set(1.55,1,1)})),t.lock){let t=new y(new v(.15,.13,.05),N(.3,13214282));t.position.set(0,-.88,.05),e.add(t);let r=new y(new b(.045,.012,12,32,Math.PI),n);r.position.set(0,-.815,.05),e.add(r);let i=new y(new le(.012,.012,.02,16),new _({color:1118481}));i.rotation.x=Math.PI/2,i.position.set(0,-.885,.077),e.add(i)}},z={white:(e,t,n,r)=>{let i=242-r*26;return[i-t*175+n*8,i-3-t*172-n*40,i-6-t*165-n*140]},nero:(e,t,n,r)=>{let i=22+r*18,a=t*200;return[i+a+n*210,i+a+n*160,i+4+a+n*60]},malachite:(e,t,n,r,i,a)=>{let o=((Math.sin((a*6+e*9+i*3)*Math.PI*2)+1)/2)**1.6;return[8+o*40,70+o*150,50+o*90]},lapis:(e,t,n,r,i,a,o)=>{let s=+(o(i*400,a*60)>.72),c=.4+r*.6;return[20*c+s*210+t*40,40*c+s*170+t*50,140*c+s*60+t*60]}},me={chain:R,marble:(e,t)=>{let n=z[t.palette||`white`],r=new re({map:L(2048,192,(e,t,r)=>{let i=r(e*18,t*2.5),a=r(e*50+3,t*6+1),o=(1-Math.abs(Math.sin(e*34+t*3+i*10)))**5,s=(1-Math.abs(Math.sin(e*71-t*5+a*7+2)))**12,c=(1-Math.abs(Math.sin(e*11+i*7+1.3)))**60,l=r(e*8,t*1.5);return n(i,Math.min(1,o*.85+s*.6),c,l,e,t,r)}),roughness:.12,clearcoat:1,clearcoatRoughness:.05}),i=new y(new b(j,.095,48,240),r);i.scale.z=.8,e.add(i);let a=N(.16,t.trim??15909723);e.add(P(j-.098,.018,a,.015)),e.add(P(.958,.018,a,.015));let o=new d(1,12,10);e.add(F(o,a,64,(e,t)=>{I(e,t/64*A,.958,.035),e.scale.setScalar(.011)}))}},B=512,V=null,H=null,U=null,W=null,G=new Map,K=new Map,q=new Set,J=0,Y=0,he=performance.now(),ge=()=>{if(V)return!0;try{V=new f({alpha:!0,antialias:!0,premultipliedAlpha:!0})}catch{return V=null,!1}V.setSize(B,B,!1),V.setClearColor(0,0),V.toneMapping=4,V.toneMappingExposure=1.05,V.setScissorTest(!0),H=new ae(-1,1,1,-1,-5,5),H.position.z=2,U=new x,U.add(new y(new h(2,2)));let e=new ie(V);return W=e.fromScene(new C,.04).texture,e.dispose(),!0},X=e=>{if(Array.isArray(e))return new m(...e);let t=new g(e||`#ffffff`);return new m(t.r,t.g,t.b)},_e=e=>{if(!G.has(e.id)){let[t,n,r]=e.c||[];G.set(e.id,new p({vertexShader:E,fragmentShader:T+(D[e.name]||pe[e.name]),uniforms:{uTime:{value:0},uDark:{value:+!!e.dark},uC1:{value:X(t)},uC2:{value:X(n)},uC3:{value:X(r)}},transparent:!0,toneMapped:!1}))}return G.get(e.id)},Z=e=>{if(!K.has(e.id)){let t=new x;t.environment=W,t.environmentIntensity=1.1;let n=new ue(16777215,1.6);t.add(n);let r=new te;t.add(r);let i=me[e.name](r,e.params||{});K.set(e.id,{scene:t,key:n,update:i})}return K.get(e.id)},ve=(e,t)=>{let{canvas:n,kind:r,def:i}=e,a=Math.min(B,n.width);V.setViewport(0,0,a,a),V.setScissor(0,0,a,a),V.clear();let o=t+e.offset;if(r===`shader`){let e=_e(i);e.uniforms.uTime.value=o,U.children[0].material=e,V.render(U,H)}else{let{scene:e,key:t,update:n}=Z(i);n&&n(o);let r=o*.35;t.position.set(Math.cos(r)*2,Math.sin(r)*2,2.5),e.environmentRotation.set(.3*Math.sin(o*.2),o*.15,0),V.render(e,H)}let s=e.ctx;s.clearRect(0,0,n.width,n.height),s.drawImage(V.domElement,0,B-a,a,a,0,0,n.width,n.height)},Q=()=>{J=q.size?requestAnimationFrame(Q):0;let e=(performance.now()-he)/1e3;Y+=1;for(let t of q)!t.visible||!t.canvas.isConnected||Y%t.every||ve(t,e)},$=null,ye=e=>{if(typeof IntersectionObserver>`u`){e.visible=!0;return}$||=new IntersectionObserver(e=>{for(let t of e){let e=[...q].find(e=>e.canvas===t.target);e&&(e.visible=t.isIntersecting)}}),$.observe(e.canvas)},be=(e,t)=>{if(!t||!ge())return()=>{};let n={canvas:e,kind:t.kind,def:t,every:e.width>300?1:t.kind===`shader`?2:3,ctx:e.getContext(`2d`),offset:Math.random()*10,visible:!1};return q.add(n),ye(n),J||=requestAnimationFrame(Q),()=>{q.delete(n),$?.unobserve(e)}},xe=[`src`],Se=l({__name:`RingFrame`,props:{ring:{type:String,required:!0},size:{type:Number,default:140},image:{type:String,required:!0}},setup(l){let d=l,f=t(null),p=()=>{},m=i(()=>{let e=Math.round(d.size*(u[d.ring]?.avatar||.8));return{width:`${e}px`,height:`${e}px`}}),h=()=>{p();let e=f.value;if(!e)return;let t=Math.min(2,window.devicePixelRatio||1);e.width=Math.round(d.size*t),e.height=e.width,p=be(e,u[d.ring])};return e(h),n(()=>[d.ring,d.size],h),c(()=>p()),(e,t)=>(r(),s(`span`,{class:`rf`,style:a({width:`${l.size}px`,height:`${l.size}px`})},[o(`img`,{src:l.image,alt:``,class:`rf-img`,style:a(m.value)},null,12,xe),o(`canvas`,{ref_key:`canvas`,ref:f,class:`rf-canvas`},null,512)],4))}},[[`__scopeId`,`data-v-ee62ecbf`]]);export{Se as default};