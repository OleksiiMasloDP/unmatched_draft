import{Ct as e,I as t,P as n,Q as r,R as i,_ as a,b as o,g as s,q as c,wt as l,xt as u}from"./sync-Dus71M-3.js";import{R as d}from"./index-CwXo9PcI.js";import{A as f,C as p,D as m,E as h,F as g,M as ee,N as _,O as te,P as v,S as ne,T as y,_ as b,a as re,b as ie,c as x,d as ae,g as oe,h as S,i as se,j as C,k as w,l as ce,m as le,o as T,p as E,r as ue,s as de,u as D,v as O,w as fe,x as pe,y as me}from"./three.module-Dwpywppw.js";import{t as he}from"./RoundedBoxGeometry-DKa8Gv3-.js";var ge={class:`tb-text`},_e=d({__name:`TitleBadge`,props:{text:{type:String,required:!0},rarity:{type:String,default:`common`}},setup(e){return(t,n)=>(i(),o(`span`,{class:u([`tb`,e.rarity])},[n[0]||=a(`span`,{class:`tb-gem`,"aria-hidden":`true`},null,-1),a(`span`,ge,l(e.text),1)],2))}},[[`__scopeId`,`data-v-b95d4b10`]]),ve=class extends m{constructor(){super();let e=new ue;e.deleteAttribute(`uv`);let t=new O({side:1}),n=new O,r=new fe(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new S(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new S(e,n);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),this.add(a);let o=new S(e,n);o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),this.add(o);let s=new S(e,n);s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),this.add(s);let c=new S(e,n);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);let l=new S(e,n);l.position.set(2.291,-.756,-2.621),l.rotation.set(0,-.286,0),l.scale.set(1.546,1.552,1.496),this.add(l);let u=new S(e,n);u.position.set(-2.193,-.369,-5.547),u.rotation.set(0,.516,0),u.scale.set(3.875,3.487,2.986),this.add(u);let d=new S(e,k(50));d.position.set(-16.116,14.37,8.208),d.scale.set(.1,2.428,2.739),this.add(d);let f=new S(e,k(50));f.position.set(-16.109,18.021,-8.207),f.scale.set(.1,2.425,2.751),this.add(f);let p=new S(e,k(17));p.position.set(14.904,12.198,-1.832),p.scale.set(.15,4.265,6.331),this.add(p);let m=new S(e,k(43));m.position.set(-.462,8.89,14.52),m.scale.set(4.38,5.441,.088),this.add(m);let h=new S(e,k(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let g=new S(e,k(100));g.position.set(0,20,0),g.scale.set(1,.1,1),this.add(g)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function k(e){let t=new oe;return t.color.setScalar(e),t}var ye=`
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
`,be=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,xe={fire:`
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
}`,neon:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float flick = step(0.08, hash(vec2(floor(uTime * 14.0), 1.0))) * 0.25 + 0.75;
  float gap = step(0.04, abs(fract((a + PI) / (2.0 * PI) * 6.0 + 0.1) - 0.5));
  float d1 = abs(r - 0.79);
  float d2 = abs(r - 0.905);
  float t1 = smoothstep(0.012, 0.004, d1) + exp(-d1 * 55.0) * 0.55;
  float t2 = (smoothstep(0.012, 0.004, d2) + exp(-d2 * 55.0) * 0.55) * gap * flick;
  vec3 core = vec3(1.0);
  vec3 col = mix(uC1, core, smoothstep(0.006, 0.0, d1)) * t1 + mix(uC2, core, smoothstep(0.006, 0.0, d2)) * t2;
  float alpha = clamp(t1 + t2, 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}`,smoke:`
float smokeN(float a, float r) {
  vec2 q = vec2(a * 2.5 + uTime * 0.15, r * 5.0 - uTime * 0.5);
  return fbm(q + fbm(q * 1.7 - uTime * 0.2) * 1.5);
}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float n = mix(smokeN(a + 2.0 * PI, r), smokeN(a, r), smoothstep(-PI, -PI + 1.4, a));
  float outer = RO + (n - 0.45) * 0.14;
  float m = smoothstep(RI - 0.05, RI + 0.01, r) * (1.0 - smoothstep(outer - 0.07, outer, r));
  float dens = m * smoothstep(0.25, 0.75, n);
  vec3 col = mix(uC1, uC2, smoothstep(0.4, 0.8, n));
  vec2 g = p * 26.0 + vec2(0.0, uTime * 1.5);
  float spark = step(0.965, hash(floor(g))) * smoothstep(0.3, 0.0, length(fract(g) - 0.5));
  spark *= band(r, RI, RO + 0.04, 0.03) * (0.5 + 0.5 * sin(uTime * 6.0 + hash(floor(g)) * 30.0));
  col = col * dens + uC3 * spark * 1.5;
  gl_FragColor = vec4(col, clamp(dens * 0.95 + spark, 0.0, 1.0));
}`,water:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float t = uTime * 0.6;
  vec2 q = p * 9.0;
  float c = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    q += vec2(sin(q.y * 0.9 + t + fi), cos(q.x * 0.8 - t * 1.1 + fi * 1.7)) * 0.6;
    c += abs(sin(q.x + q.y));
  }
  float caustic = pow(clamp(1.0 - c / 4.0, 0.0, 1.0), 3.0) * 3.0;
  float bevel = sin((r - RI) / (RO - RI) * PI);
  vec3 col = mix(uC1, uC2, bevel * 0.8 + 0.1) + uC3 * caustic;
  float m = band(r, RI, RO, 0.015);
  float rim = exp(-pow((r - RO) * 80.0, 2.0)) + exp(-pow((r - RI) * 80.0, 2.0));
  col += uC3 * rim * 0.6;
  gl_FragColor = vec4(col * m, m);
}`,holo:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float u = (a + PI) / (2.0 * PI);
  float bevel = sin((r - RI) / (RO - RI) * PI);
  float hue = fract(u * 2.0 + r * 2.5 + uTime * 0.08 + p.x * 0.3);
  vec3 rainbow = 0.55 + 0.45 * cos(2.0 * PI * (hue + vec3(0.0, 0.33, 0.67)));
  vec3 metal = mix(vec3(0.75), vec3(1.0), bevel);
  vec3 col = mix(metal, rainbow, 0.55) * (0.55 + 0.55 * bevel);
  float sweep = pow(max(0.0, sin(u * 2.0 * PI * 2.0 - uTime * 1.5)), 30.0);
  col += sweep * 0.6;
  vec2 g = p * 32.0;
  float h = hash(floor(g));
  float tw = pow(max(0.0, sin(uTime * 3.0 + h * 40.0)), 16.0);
  col += step(0.9, h) * smoothstep(0.35, 0.0, length(fract(g) - 0.5)) * tw * 2.0;
  float m = band(r, RI, RO, 0.012);
  gl_FragColor = vec4(col * m, m);
}`};function Se(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new re,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=A(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=A(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}return c}function A(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new se(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var j=Math.PI*2,M=.86,N=e=>{let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}},P=(e=.22,t=15909723)=>new O({color:t,metalness:1,roughness:e}),F=(e,t,n,r=0)=>{let i=new S(new C(e,t,24,160),n);return i.position.z=r,i},I=(e,t,n,r)=>{let i=new le(e,t,n),a=new me;for(let e=0;e<n;e+=1)a.position.set(0,0,0),a.rotation.set(0,0,0),a.scale.set(1,1,1),r(a,e),a.updateMatrix(),i.setMatrixAt(e,a.matrix);return i},L=(e,t,n,r=0)=>{e.position.set(Math.cos(t)*n,Math.sin(t)*n,r)},R=class extends ce{constructor(e,t,n,r,i=0,a=1){super(),this.radius=e,this.amp=t,this.turns=n,this.phase=r,this.wobble=i,this.seed=a}getPoint(e,t=new v){let n=e*j,r=n*this.turns+this.phase,i=this.wobble?Math.sin(n*7+this.seed)*Math.sin(n*3+this.seed*2)*this.wobble:0,a=this.radius+Math.cos(r)*this.amp+i;return t.set(Math.cos(n)*a,Math.sin(n)*a,Math.sin(r)*this.amp)}},z=(e,t,n)=>{let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=i.createImageData(e,t),o=new Float32Array(4096),s=N(7);for(let e=0;e<o.length;e+=1)o[e]=s();let c=(e,t)=>o[(t%64+64)%64*64+(e%64+64)%64],l=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),l=c(n,r)+(c(n+1,r)-c(n,r))*o;return l+(c(n,r+1)+(c(n+1,r+1)-c(n,r+1))*o-l)*s},u=(e,t)=>{let n=0,r=.5;for(let i=0;i<5;i+=1)n+=r*l(e,t),e=e*2+5.3,t=t*2+1.7,r*=.5;return n};for(let r=0;r<t;r+=1)for(let i=0;i<e;i+=1){let[o,s,c]=n(i/e,r/t,u),l=(r*e+i)*4;a.data[l]=o,a.data[l+1]=s,a.data[l+2]=c,a.data[l+3]=255}i.putImageData(a,0,0);let d=new T(r);return d.colorSpace=h,d.wrapS=y,d.wrapT=y,d.anisotropy=4,d},Ce=`/unmatched_draft/preview/`,B=(e,t,n,r=!0)=>{let i=document.createElement(`canvas`);i.width=e,i.height=t,n(i.getContext(`2d`),e,t);let a=new T(i);return r&&(a.colorSpace=h),a.anisotropy=4,a},we=(e,t)=>{let n=new O({color:t.color??11187391,metalness:t.metalness??1,roughness:t.roughness??.32}),r=new C(.058,.019,14,40);if(e.add(I(r,n,40,(e,t)=>{let n=t/40*j;L(e,n,M),e.rotation.set(0,0,n+Math.PI/2),e.rotateX(t%2?Math.PI/2:.25),e.scale.set(1.55,1,1)})),t.lock){let t=new S(new ue(.15,.13,.05),P(.3,13214282));t.position.set(0,-.88,.05),e.add(t);let r=new S(new C(.045,.012,12,32,Math.PI),n);r.position.set(0,-.815,.05),e.add(r);let i=new S(new D(.012,.012,.02,16),new O({color:1118481}));i.rotation.x=Math.PI/2,i.position.set(0,-.885,.077),e.add(i)}},Te=(e,t)=>{let n=new O({color:t.wood??4861208,metalness:0,roughness:.8}),r=[0,1,2].map(e=>new R(M,.035,4+e,e*2.1,.025,e+1));r.forEach(t=>e.add(new S(new _(t,600,.022,10,!0),n)));let i=new x(.011,.075,6);i.translate(0,.0375,0);let a=N(11),o=new v;e.add(I(i,new O({color:t.thorn??2890254,roughness:.6}),90,e=>{let t=r[Math.floor(a()*3)],n=a();t.getPoint(n,o),e.position.copy(o);let i=n*j;e.rotation.z=i-Math.PI/2+(a()-.5)*2.6,e.rotateX((a()-.5)*1.2),e.scale.setScalar(.7+a()*.6)}));let s=new w(1,16,12),c=new b({color:t.rose??10161436,roughness:.45,sheen:1,sheenColor:t.sheen??16731498});[Math.PI*.75,Math.PI*1.5,Math.PI*.1].forEach((t,n)=>{let r=new E;for(let e=0;e<9;e+=1){let t=new S(s,c),n=e/9*j*2,i=.012+e*.004;t.position.set(Math.cos(n)*i,Math.sin(n)*i,.02-e*.003),t.scale.set(.035,.022+e*.002,.012),t.rotation.z=n+Math.PI/2,r.add(t)}L(r,t,M,.05),r.scale.setScalar(n===1?1.3:1),e.add(r)})},Ee={white:(e,t,n,r)=>{let i=242-r*26;return[i-t*175+n*8,i-3-t*172-n*40,i-6-t*165-n*140]},nero:(e,t,n,r)=>{let i=22+r*18,a=t*200;return[i+a+n*210,i+a+n*160,i+4+a+n*60]},malachite:(e,t,n,r,i,a)=>{let o=((Math.sin((a*6+e*9+i*3)*Math.PI*2)+1)/2)**1.6;return[8+o*40,70+o*150,50+o*90]},lapis:(e,t,n,r,i,a,o)=>{let s=+(o(i*400,a*60)>.72),c=.4+r*.6;return[20*c+s*210+t*40,40*c+s*170+t*50,140*c+s*60+t*60]}},De=(e,t)=>{let n=Ee[t.palette||`white`],r=new b({map:z(2048,192,(e,t,r)=>{let i=r(e*18,t*2.5),a=r(e*50+3,t*6+1),o=(1-Math.abs(Math.sin(e*34+t*3+i*10)))**5,s=(1-Math.abs(Math.sin(e*71-t*5+a*7+2)))**12,c=(1-Math.abs(Math.sin(e*11+i*7+1.3)))**60,l=r(e*8,t*1.5);return n(i,Math.min(1,o*.85+s*.6),c,l,e,t,r)}),roughness:.12,clearcoat:1,clearcoatRoughness:.05}),i=new S(new C(M,.095,48,240),r);i.scale.z=.8,e.add(i);let a=P(.16,t.trim??15909723);e.add(F(M-.098,.018,a,.015)),e.add(F(.958,.018,a,.015));let o=new w(1,12,10);e.add(I(o,a,64,(e,t)=>{L(e,t/64*j,.958,.035),e.scale.setScalar(.011)}))},Oe=(e,t)=>{let n=B(512,64,(e,n,r)=>{e.fillStyle=t.base||`#b8925a`,e.fillRect(0,0,n,r);let i=N(3);for(let t=0;t<900;t+=1){let t=i()*n,a=i()*r;e.strokeStyle=i()>.5?`rgba(255,240,200,0.35)`:`rgba(60,35,10,0.35)`,e.lineWidth=.6+i(),e.beginPath(),e.moveTo(t,a),e.lineTo(t+14+i()*20,a+(i()-.5)*6),e.stroke()}});n.wrapS=y,n.wrapT=y,n.repeat.set(60,1);let r=new O({map:n,roughness:.95});for(let t=0;t<3;t+=1){let n=new R(M,.032,34,t*j/3);e.add(new S(new _(n,1600,.034,14,!0),r))}if(t.knot){let t=new S(new ee(.05,.022,120,14,2,3),r);t.position.set(0,-.86,.05),e.add(t)}},ke=(e,t)=>{let n=new b({color:t.color??16183268,roughness:.18,metalness:0,clearcoat:1,iridescence:.6,iridescenceIOR:1.4,sheen:.6,sheenColor:16770800}),r=new w(1,28,20);e.add(I(r,n,64,(e,t)=>{L(e,t/64*j,M,.02),e.scale.setScalar(.037)}));let i=P(.18);e.add(I(r,i,48,(e,t)=>{L(e,t/48*j+.05,M-.06,0),e.scale.setScalar(.013)})),e.add(I(r,i,56,(e,t)=>{L(e,t/56*j+.03,.9199999999999999,0),e.scale.setScalar(.013)}));let a=new S(new w(.05,32,24),new b({color:t.gem??1396928,roughness:0,clearcoat:1,envMapIntensity:2.5,emissive:t.gem??1396928,emissiveIntensity:.12}));a.scale.set(1,1.35,.8),a.position.set(0,-.89,.06),e.add(a)},Ae=[13898042,1924056,1352538,9318358,16102415],je=(e,t)=>{let n=P(.2,t.metal??15909723),r=new S(new C(M,.06,32,220),n);r.scale.z=.6,e.add(r),e.add(F(M-.065,.012,n,.01)),e.add(F(.925,.012,n,.01));let i=new D(.6,1,.5,8);i.translate(0,.25,0);let a=new x(1,.9,8);a.rotateX(Math.PI),a.translate(0,-.45,0);let o=Se([i,a]);o.rotateX(Math.PI/2);let s=new C(1.05,.14,8,32),c=t.count??14,l=t.colors||Ae;for(let t=0;t<c;t+=1){let r=Math.PI/2+t/c*j,i=l[t%l.length],a=t===0?.08:.062,u=new S(o,new b({color:i,roughness:0,metalness:0,clearcoat:1,flatShading:!0,envMapIntensity:3,emissive:i,emissiveIntensity:.18}));L(u,r,M,.045),u.scale.setScalar(a),u.rotation.z=r,e.add(u);let d=new S(s,n);L(d,r,M,.045),d.scale.setScalar(a),e.add(d)}},Me=()=>B(256,256,(e,t)=>{let n=e.createRadialGradient(t*.4,t*.35,10,t/2,t/2,t/2);n.addColorStop(0,`#fff1b8`),n.addColorStop(.6,`#e0a93a`),n.addColorStop(1,`#8a5a12`),e.fillStyle=n,e.fillRect(0,0,t,t),e.strokeStyle=`rgba(90,55,10,0.8)`,e.lineWidth=8,e.beginPath(),e.arc(t/2,t/2,t*.42,0,j),e.stroke();for(let n=0;n<40;n+=1){let r=n/40*j;e.beginPath(),e.moveTo(t/2+Math.cos(r)*t*.45,t/2+Math.sin(r)*t*.45),e.lineTo(t/2+Math.cos(r)*t*.49,t/2+Math.sin(r)*t*.49),e.lineWidth=3,e.stroke()}e.fillStyle=`rgba(110,70,15,0.85)`,e.font=`bold 120px Georgia, serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(`⚔`,t/2,t/2+6)}),Ne=e=>{let t=new O({map:Me(),metalness:.9,roughness:.3}),n=P(.3,14263361),r=new D(.088,.088,.014,48),i=N(17);for(let a=0;a<36;a+=1){let o=a/36*j,s=new S(r,[n,t,t]);L(s,o,M-.02+(i()-.5)*.03,a*.003),s.rotation.set(Math.PI/2-.15-i()*.3,0,0),s.rotation.order=`ZXY`,s.rotation.z=o+Math.PI/2+(i()-.5)*.6,e.add(s)}},Pe=[`Sinbad/commanding_impact`,`Ciri/blink`,`Medusa/a_momentary_glance`,`Alice/drink_me`,`King Arthur/command_the_storms`,`Dracula/baptism_of_blood`,`Achilles/blessed_by_hermes`,`Beowulf/epic_poem`,`Hellboy/right_hand_of_doom`,`Bruce Lee/one_inch_punch`,`Robin Hood/a_hunters_eye`,`Loki/ragnarok`,`Geralt/gear_wolf_medallion`,`Bloody Mary/bloody_requiem`],Fe=e=>{let t=new f,n=new p(.19,.266),r=[...Pe,...Pe.slice(0,8)],i=r.length;r.forEach((r,a)=>{let o=t.load(encodeURI(`${Ce}images/cards/${r}.webp`.replace(/\/{2,}/g,`/`)));o.colorSpace=h,o.anisotropy=4;let s=new S(n,new O({map:o,roughness:.45,side:2})),c=a/i*j;L(s,c,M-.02,a*.004),s.rotation.z=c-Math.PI/2-.35,s.rotateX(-.15),e.add(s)})},Ie=(e,t)=>B(128,128,(n,r)=>{n.fillStyle=`#fbf6ea`,n.fillRect(0,0,r,r);let i={1:[[.5,.5]],2:[[.28,.28],[.72,.72]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.28,.22],[.72,.22],[.28,.5],[.72,.5],[.28,.78],[.72,.78]]}[e];n.fillStyle=e===1?`#c4152b`:t,i.forEach(([t,i])=>{n.beginPath(),n.arc(t*r,i*r,e===1?17:11,0,j),n.fill()})}),Le=e=>{let t=[1,6,2,5,3,4].map(e=>new b({map:Ie(e,`#1b1b22`),roughness:.25,clearcoat:1})),n=new he(.14,.14,.14,3,.024),r=[],i=N(9);for(let a=0;a<16;a+=1){let o=new S(n,t);L(o,a/16*j,M,.02),o.rotation.set(i()*j,i()*j,i()*j),e.add(o),r.push({die:o,sx:(i()-.5)*.6,sy:(i()-.5)*.6,x:o.rotation.x,y:o.rotation.y})}return e=>{for(let t of r)t.die.rotation.x=t.x+e*t.sx,t.die.rotation.y=t.y+e*t.sy}},Re=(e,t)=>{let n=new O({color:t.color??3422013,metalness:1,roughness:.42}),r=new S(new C(M-.02,.06,32,220),n);r.scale.z=.7,e.add(r);let i=new x(.026,.13,16);i.translate(0,.065,0);let a=new O({color:t.spike??12568270,metalness:1,roughness:.2});e.add(I(i,a,20,(e,t)=>{let n=t/20*j;L(e,n,.885,0),e.rotation.z=n-Math.PI/2}));let o=new w(1,16,10,0,j,0,Math.PI/2);e.add(I(o,P(.28,t.stud??12094014),40,(e,t)=>{L(e,t/40*j+Math.PI/40,M-.02,.04),e.rotation.x=Math.PI/2,e.scale.setScalar(.016)}))},ze=(e,t,n,r,i)=>{e.strokeStyle=r,e.lineWidth=5,e.lineCap=`round`,e.shadowColor=i,e.shadowBlur=10;let a=N(31);for(let r=0;r<24;r+=1){let i=r/24*t+10,o=t/24-20;e.beginPath(),e.moveTo(i+o/2,n*.2),e.lineTo(i+o/2,n*.8);for(let t=0;t<2;t+=1){let t=n*(.25+a()*.4),r=a()>.5?1:-1;e.moveTo(i+o/2,t),e.lineTo(i+o/2+r*o*.45,t+n*(a()>.5?.18:-.18))}e.stroke()}},Be=(e,t)=>{let n=z(1024,128,(e,t,n)=>{let r=70+n(e*30,t*4)*70;return[r,r*.98,r*.95]}),r=B(1024,128,(e,t,n)=>{e.fillStyle=`#000`,e.fillRect(0,0,t,n),ze(e,t,n,`#fff`,`#fff`)});r.wrapS=y;let i=new O({map:n,roughness:.92,emissive:t.glow??3659007,emissiveMap:r,emissiveIntensity:1.4}),a=new S(new C(M,.09,40,240),i);return a.scale.z=.55,a.rotation.x=Math.PI,e.add(a),e=>{i.emissiveIntensity=1.1+Math.sin(e*1.6)*.5}},Ve=(e,t)=>{let n=P(.18,t.metal??15909723),r=new S(new C(M,.05,32,220),n);r.scale.z=.7,e.add(r);let i=new w(1,12,10);e.add(I(i,n,70,(e,t)=>{L(e,t/70*j,.9219999999999999,.01),e.scale.setScalar(.012)}));let a=new x(1,1,4);a.translate(0,.5,0),[-.42,-.21,0,.21,.42].forEach((t,r)=>{let o=Math.PI/2+t,s=r===2?.16:r%2?.1:.13,c=new S(a,n);L(c,o,.9,0),c.rotation.z=o-Math.PI/2,c.scale.set(.035,s,.02),e.add(c);let l=new S(i,n);L(l,o,.91+s,0),l.scale.setScalar(.018),e.add(l)});let o=new b({color:t.gem??12849196,roughness:0,clearcoat:1,flatShading:!0,envMapIntensity:3,emissive:t.gem??12849196,emissiveIntensity:.2}),s=new ie(1,0);[-.32,0,.32,Math.PI].forEach((t,n)=>{let r=Math.PI/2+t,i=new S(s,o);L(i,r,M,.045),i.scale.set(n===1?.04:.028,n===1?.04:.028,.02),i.rotation.z=r,e.add(i)})},He=(e,t)=>B(128,512,(n,r,i)=>{n.clearRect(0,0,r,i),n.save(),n.beginPath(),n.moveTo(r/2,i*.02),n.bezierCurveTo(r*.95,i*.2,r*.9,i*.75,r/2,i*.98),n.bezierCurveTo(r*.1,i*.75,r*.05,i*.2,r/2,i*.02),n.clip();let a=n.createLinearGradient(0,0,0,i);a.addColorStop(0,t),a.addColorStop(.5,e),a.addColorStop(1,`#000`),n.fillStyle=a,n.fillRect(0,0,r,i),n.strokeStyle=`rgba(255,255,255,0.18)`,n.lineWidth=1;for(let e=0;e<i;e+=5)n.beginPath(),n.moveTo(r/2,e),n.lineTo(0,e+26),n.moveTo(r/2,e),n.lineTo(r,e+26),n.stroke();n.restore(),n.strokeStyle=`rgba(230,230,230,0.8)`,n.lineWidth=3,n.beginPath(),n.moveTo(r/2,i*.04),n.lineTo(r/2,i),n.stroke()}),Ue={chain:we,thorns:Te,marble:De,rope:Oe,pearls:ke,gems:je,coins:Ne,cards:Fe,dice:Le,spiked:Re,runestone:Be,crown:Ve,feathers:(e,t)=>{let n=new b({map:He(t.dark||`#121826`,t.sheen||`#2d6f8f`),alphaTest:.4,side:2,roughness:.45,iridescence:.8,iridescenceIOR:1.5}),r=new p(.12,.3);r.translate(0,.12,0);let i=N(23);for(let t=0;t<34;t+=1){let a=t/34*j,o=new S(r,n);L(o,a,M-.03,t*.0015),o.rotation.z=a-Math.PI/2-1.15+(i()-.5)*.15,o.rotateY((i()-.5)*.5),o.scale.setScalar(.85+i()*.3),e.add(o)}let a=P(.25,t.metal??13214282);e.add(F(M-.085,.016,a,.04))}},V=512,H=null,U=null,W=null,We=null,G=new Map,K=new Map,q=new Set,Ge=0,Ke=0,qe=performance.now(),Je=()=>{if(H)return!0;try{H=new g({alpha:!0,antialias:!0,premultipliedAlpha:!0})}catch{return H=null,!1}H.setSize(V,V,!1),H.setClearColor(0,0),H.toneMapping=4,H.toneMappingExposure=1.05,H.setScissorTest(!0),U=new pe(-1,1,1,-1,-5,5),U.position.z=2,W=new m,W.add(new S(new p(2,2)));let e=new ne(H);return We=e.fromScene(new ve,.04).texture,e.dispose(),!0},J=e=>{if(Array.isArray(e))return new v(...e);let t=new de(e||`#ffffff`);return new v(t.r,t.g,t.b)},Ye=e=>{if(!G.has(e.id)){let[t,n,r]=e.c||[];G.set(e.id,new te({vertexShader:be,fragmentShader:ye+xe[e.name],uniforms:{uTime:{value:0},uC1:{value:J(t)},uC2:{value:J(n)},uC3:{value:J(r)}},transparent:!0,toneMapped:!1}))}return G.get(e.id)},Xe=e=>{if(!K.has(e.id)){let t=new m;t.environment=We,t.environmentIntensity=1.1;let n=new ae(16777215,1.6);t.add(n);let r=new E;t.add(r);let i=Ue[e.name](r,e.params||{});K.set(e.id,{scene:t,key:n,update:i})}return K.get(e.id)},Ze=(e,t)=>{let{canvas:n,kind:r,def:i}=e,a=Math.min(V,n.width);H.setViewport(0,0,a,a),H.setScissor(0,0,a,a),H.clear();let o=t+e.offset;if(r===`shader`){let e=Ye(i);e.uniforms.uTime.value=o,W.children[0].material=e,H.render(W,U)}else{let{scene:e,key:t,update:n}=Xe(i);n&&n(o);let r=o*.35;t.position.set(Math.cos(r)*2,Math.sin(r)*2,2.5),e.environmentRotation.set(.3*Math.sin(o*.2),o*.15,0),H.render(e,U)}let s=e.ctx;s.clearRect(0,0,n.width,n.height),s.drawImage(H.domElement,0,V-a,a,a,0,0,n.width,n.height)},Qe=()=>{Ge=q.size?requestAnimationFrame(Qe):0;let e=(performance.now()-qe)/1e3;Ke+=1;for(let t of q)!t.visible||!t.canvas.isConnected||Ke%t.every||Ze(t,e)},Y=null,$e=e=>{if(typeof IntersectionObserver>`u`){e.visible=!0;return}Y||=new IntersectionObserver(e=>{for(let t of e){let e=[...q].find(e=>e.canvas===t.target);e&&(e.visible=t.isIntersecting)}}),Y.observe(e.canvas)},et=(e,t)=>{if(!t||!Je())return()=>{};let n={canvas:e,kind:t.kind,def:t,every:e.width>300?1:t.kind===`shader`?2:3,ctx:e.getContext(`2d`),offset:Math.random()*10,visible:!1};return q.add(n),$e(n),Ge||=requestAnimationFrame(Qe),()=>{q.delete(n),Y?.unobserve(e)}},X=(e,t)=>({ua:e,en:t}),Z=(e,t,n,r,i,a)=>({id:e,kind:`shader`,name:t,label:n,rarity:r,style:i,c:a}),Q=(e,t,n,r,i,a={},o={})=>({id:e,kind:`model`,name:t,label:n,rarity:r,style:i,params:a,...o}),tt={fire:X(`Вогонь`,`Fire`),energy:X(`Енергія`,`Energy`),magic:X(`Магія`,`Magic`),metal:X(`Метал`,`Metal`),stone:X(`Камінь`,`Stone`),nature:X(`Природа`,`Nature`),jewel:X(`Коштовності`,`Jewels`),game:X(`Настолка`,`Tabletop`)},nt=[Z(`fire`,`fire`,X(`Полум'я`,`Flame`),`legendary`,`fire`,[`#730500`,`#ff5a00`,`#ffe673`]),Z(`soulfire`,`fire`,X(`Вогонь душ`,`Soulfire`),`legendary`,`fire`,[`#001a66`,`#1a8cff`,`#d9f7ff`]),Z(`cursedfire`,`fire`,X(`Проклятий вогонь`,`Cursed fire`),`epic`,`fire`,[`#062600`,`#3cd400`,`#e6ff9a`]),Z(`voidfire`,`fire`,X(`Полум'я безодні`,`Void flame`),`epic`,`fire`,[`#1a0033`,`#a01aff`,`#ffc2ff`]),Z(`holyfire`,`fire`,X(`Священне полум'я`,`Holy flame`),`legendary`,`fire`,[`#5c3a00`,`#ffc94d`,`#ffffff`]),Z(`plasma`,`plasma`,X(`Плазма`,`Plasma`),`epic`,`energy`,[[0,2.1,4.2],`#ffffff`,[0,0,0]]),Z(`neonplasma`,`plasma`,X(`Неонова плазма`,`Neon plasma`),`epic`,`energy`,[[3.5,4.4,5.4],`#ff2bd6`,[.6,0,0]]),Z(`toxicplasma`,`plasma`,X(`Токсична плазма`,`Toxic plasma`),`rare`,`energy`,[[1.8,.9,3.4],`#62ff3a`,[.7,0,0]]),Z(`lightning`,`lightning`,X(`Блискавка`,`Lightning`),`legendary`,`energy`,[`#0b1a4a`,`#7cc8ff`,`#ffffff`]),Z(`redlightning`,`lightning`,X(`Червона блискавка`,`Red lightning`),`epic`,`energy`,[`#2a0505`,`#ff4d4d`,`#fff0f0`]),Z(`neon`,`neon`,X(`Неон`,`Neon`),`rare`,`energy`,[`#ff2bd6`,`#22e6ff`,`#ffffff`]),Z(`goldneon`,`neon`,X(`Золотий неон`,`Gold neon`),`rare`,`energy`,[`#ffb02e`,`#ffe48a`,`#ffffff`]),Z(`runes`,`runes`,X(`Коло рун`,`Rune circle`),`legendary`,`magic`,[`#ffb52e`,`#fff2c2`,`#ffcf66`]),Z(`arcane`,`runes`,X(`Таємне коло`,`Arcane circle`),`epic`,`magic`,[`#6a3bff`,`#d9ccff`,`#8a5cff`]),Z(`frostrunes`,`runes`,X(`Крижані руни`,`Frost runes`),`epic`,`magic`,[`#2bb8ff`,`#e6f9ff`,`#7fdcff`]),Z(`water`,`water`,X(`Вода`,`Water`),`rare`,`nature`,[`#03253d`,`#0d8fb8`,`#c9fbff`]),Z(`lava`,`water`,X(`Лава`,`Lava`),`epic`,`nature`,[`#2a0600`,`#a32200`,`#ffcc33`]),Z(`holo`,`holo`,X(`Голограма`,`Holo`),`legendary`,`jewel`,[]),Q(`chain`,`chain`,X(`Сталевий ланцюг`,`Steel chain`),`rare`,`metal`),Q(`goldchain`,`chain`,X(`Золотий ланцюг`,`Gold chain`),`epic`,`metal`,{color:15909723,roughness:.22}),Q(`rustchain`,`chain`,X(`Іржавий ланцюг`,`Rusty chain`),`common`,`metal`,{color:9065778,metalness:.55,roughness:.75}),Q(`lockchain`,`chain`,X(`Ланцюг із замком`,`Locked chain`),`rare`,`metal`,{lock:!0}),Q(`spiked`,`spiked`,X(`Шипи`,`Spikes`),`rare`,`metal`),Q(`goldspikes`,`spiked`,X(`Золоті шипи`,`Gold spikes`),`epic`,`metal`,{color:1842210,spike:15909723,stud:15909723}),Q(`marble`,`marble`,X(`Мармур`,`Marble`),`rare`,`stone`),Q(`nero`,`marble`,X(`Чорний мармур`,`Black marble`),`epic`,`stone`,{palette:`nero`}),Q(`malachite`,`marble`,X(`Малахіт`,`Malachite`),`epic`,`stone`,{palette:`malachite`}),Q(`lapis`,`marble`,X(`Лазурит`,`Lapis lazuli`),`epic`,`stone`,{palette:`lapis`}),Q(`runestone`,`runestone`,X(`Рунний камінь`,`Runestone`),`epic`,`stone`),Q(`bloodstone`,`runestone`,X(`Кривавий камінь`,`Bloodstone`),`epic`,`stone`,{glow:16722458}),Q(`thorns`,`thorns`,X(`Терни й троянди`,`Thorns and roses`),`epic`,`nature`),Q(`blackthorns`,`thorns`,X(`Чорні терни`,`Black thorns`),`epic`,`nature`,{wood:1118484,thorn:328967,rose:1916856,sheen:9417983}),Q(`rope`,`rope`,X(`Мотузка`,`Rope`),`common`,`nature`,{knot:!0}),Q(`feathers`,`feathers`,X(`Пір'я ворона`,`Raven feathers`),`epic`,`nature`),Q(`phoenix`,`feathers`,X(`Пір'я фенікса`,`Phoenix feathers`),`legendary`,`nature`,{dark:`#a3200b`,sheen:`#ffcc33`,metal:15909723}),Q(`pearls`,`pearls`,X(`Перли`,`Pearls`),`epic`,`jewel`),Q(`gems`,`gems`,X(`Самоцвіти`,`Gemstones`),`legendary`,`jewel`),Q(`rubies`,`gems`,X(`Рубіни`,`Rubies`),`epic`,`jewel`,{colors:[13898042],count:16}),Q(`emeralds`,`gems`,X(`Смарагди на сріблі`,`Emeralds on silver`),`epic`,`jewel`,{colors:[1352538],metal:14212579,count:16}),Q(`crown`,`crown`,X(`Корона`,`Crown`),`legendary`,`jewel`),Q(`coins`,`coins`,X(`Скарб`,`Treasure`),`epic`,`game`,{},{avatar:.68}),Q(`cards`,`cards`,X(`Віяло карт`,`Card fan`),`epic`,`game`,{},{avatar:.66}),Q(`dice`,`dice`,X(`Кубики`,`Dice`),`rare`,`game`,{},{avatar:.68})],$=Object.fromEntries(nt.map(e=>[e.id,e])),rt=[`src`],it=d({__name:`RingFrame`,props:{ring:{type:String,required:!0},size:{type:Number,default:140},image:{type:String,required:!0}},setup(l){let u=l,d=r(null),f=()=>{},p=s(()=>{let e=Math.round(u.size*($[u.ring]?.avatar||.8));return{width:`${e}px`,height:`${e}px`}}),m=()=>{f();let e=d.value;if(!e)return;let t=Math.min(2,window.devicePixelRatio||1);e.width=Math.round(u.size*t),e.height=e.width,f=et(e,$[u.ring])};return t(m),c(()=>[u.ring,u.size],m),n(()=>f()),(t,n)=>(i(),o(`span`,{class:`rf`,style:e({width:`${l.size}px`,height:`${l.size}px`})},[a(`img`,{src:l.image,alt:``,class:`rf-img`,style:e(p.value)},null,12,rt),a(`canvas`,{ref_key:`canvas`,ref:d,class:`rf-canvas`},null,512)],4))}},[[`__scopeId`,`data-v-ee62ecbf`]]);export{_e as a,nt as i,$ as n,tt as r,it as t};