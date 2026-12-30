import{E as e,H as t,L as n,O as r,o as i,pt as a,s as o,u as s,w as c}from"./runtime-core.esm-bundler-ByuyHpMn.js";import{X as l,n as u}from"./index-C3b-JqO1.js";import{C as d,E as f,S as p,T as m,_ as h,a as g,b as ee,c as te,d as ne,f as _,g as re,h as ie,i as v,l as y,m as b,o as ae,p as x,r as S,s as oe,u as C,v as se,w,x as T,y as E}from"./three.module-BCloYXMY.js";var ce=class extends T{constructor(){super();let e=new S;e.deleteAttribute(`uv`);let t=new x({side:1}),n=new x,r=new se(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new C(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new C(e,n);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),this.add(a);let o=new C(e,n);o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),this.add(o);let s=new C(e,n);s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),this.add(s);let c=new C(e,n);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);let l=new C(e,n);l.position.set(2.291,-.756,-2.621),l.rotation.set(0,-.286,0),l.scale.set(1.546,1.552,1.496),this.add(l);let u=new C(e,n);u.position.set(-2.193,-.369,-5.547),u.rotation.set(0,.516,0),u.scale.set(3.875,3.487,2.986),this.add(u);let d=new C(e,D(50));d.position.set(-16.116,14.37,8.208),d.scale.set(.1,2.428,2.739),this.add(d);let f=new C(e,D(50));f.position.set(-16.109,18.021,-8.207),f.scale.set(.1,2.425,2.751),this.add(f);let p=new C(e,D(17));p.position.set(14.904,12.198,-1.832),p.scale.set(.15,4.265,6.331),this.add(p);let m=new C(e,D(43));m.position.set(-.462,8.89,14.52),m.scale.set(4.38,5.441,.088),this.add(m);let h=new C(e,D(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let g=new C(e,D(100));g.position.set(0,20,0),g.scale.set(1,.1,1),this.add(g)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function D(e){let t=new ne;return t.color.setScalar(e),t}var O=`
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
`,k=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,A={fire:`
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
}`},j=Math.PI*2,M=.86,le=e=>{let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}},N=(e=.22,t=15909723)=>new x({color:t,metalness:1,roughness:e}),P=(e,t,n,r=0)=>{let i=new C(new w(e,t,24,160),n);return i.position.z=r,i},F=(e,t,n,r)=>{let i=new y(e,t,n),a=new b;for(let e=0;e<n;e+=1)a.position.set(0,0,0),a.rotation.set(0,0,0),a.scale.set(1,1,1),r(a,e),a.updateMatrix(),i.setMatrixAt(e,a.matrix);return i},I=(e,t,n,r=0)=>{e.position.set(Math.cos(t)*n,Math.sin(t)*n,r)},L=(e,t,n)=>{let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=i.createImageData(e,t),o=new Float32Array(4096),s=le(7);for(let e=0;e<o.length;e+=1)o[e]=s();let c=(e,t)=>o[(t%64+64)%64*64+(e%64+64)%64],l=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),l=c(n,r)+(c(n+1,r)-c(n,r))*o;return l+(c(n,r+1)+(c(n+1,r+1)-c(n,r+1))*o-l)*s},u=(e,t)=>{let n=0,r=.5;for(let i=0;i<5;i+=1)n+=r*l(e,t),e=e*2+5.3,t=t*2+1.7,r*=.5;return n};for(let r=0;r<t;r+=1)for(let i=0;i<e;i+=1){let[o,s,c]=n(i/e,r/t,u),l=(r*e+i)*4;a.data[l]=o,a.data[l+1]=s,a.data[l+2]=c,a.data[l+3]=255}i.putImageData(a,0,0);let d=new v(r);return d.colorSpace=ee,d.wrapS=E,d.wrapT=E,d.anisotropy=4,d},R=(e,t)=>{let n=new x({color:t.color??11187391,metalness:t.metalness??1,roughness:t.roughness??.32}),r=new w(.058,.019,14,40);if(e.add(F(r,n,40,(e,t)=>{let n=t/40*j;I(e,n,M),e.rotation.set(0,0,n+Math.PI/2),e.rotateX(t%2?Math.PI/2:.25),e.scale.set(1.55,1,1)})),t.lock){let t=new C(new S(.15,.13,.05),N(.3,13214282));t.position.set(0,-.88,.05),e.add(t);let r=new C(new w(.045,.012,12,32,Math.PI),n);r.position.set(0,-.815,.05),e.add(r);let i=new C(new ae(.012,.012,.02,16),new x({color:1118481}));i.rotation.x=Math.PI/2,i.position.set(0,-.885,.077),e.add(i)}},z={white:(e,t,n,r)=>{let i=242-r*26;return[i-t*175+n*8,i-3-t*172-n*40,i-6-t*165-n*140]},nero:(e,t,n,r)=>{let i=22+r*18,a=t*200;return[i+a+n*210,i+a+n*160,i+4+a+n*60]},malachite:(e,t,n,r,i,a)=>{let o=((Math.sin((a*6+e*9+i*3)*Math.PI*2)+1)/2)**1.6;return[8+o*40,70+o*150,50+o*90]},lapis:(e,t,n,r,i,a,o)=>{let s=+(o(i*400,a*60)>.72),c=.4+r*.6;return[20*c+s*210+t*40,40*c+s*170+t*50,140*c+s*60+t*60]}},B={chain:R,marble:(e,t)=>{let n=z[t.palette||`white`],r=new _({map:L(2048,192,(e,t,r)=>{let i=r(e*18,t*2.5),a=r(e*50+3,t*6+1),o=(1-Math.abs(Math.sin(e*34+t*3+i*10)))**5,s=(1-Math.abs(Math.sin(e*71-t*5+a*7+2)))**12,c=(1-Math.abs(Math.sin(e*11+i*7+1.3)))**60,l=r(e*8,t*1.5);return n(i,Math.min(1,o*.85+s*.6),c,l,e,t,r)}),roughness:.12,clearcoat:1,clearcoatRoughness:.05}),i=new C(new w(M,.095,48,240),r);i.scale.z=.8,e.add(i);let a=N(.16,t.trim??15909723);e.add(P(M-.098,.018,a,.015)),e.add(P(.958,.018,a,.015));let o=new d(1,12,10);e.add(F(o,a,64,(e,t)=>{I(e,t/64*j,.958,.035),e.scale.setScalar(.011)}))}},V=512,H=null,U=null,W=null,G=null,K=new Map,q=new Map,J=new Set,Y=0,X=0,ue=performance.now(),de=()=>{if(H)return!0;try{H=new f({alpha:!0,antialias:!0,premultipliedAlpha:!0})}catch{return H=null,!1}H.setSize(V,V,!1),H.setClearColor(0,0),H.toneMapping=4,H.toneMappingExposure=1.05,H.setScissorTest(!0),U=new ie(-1,1,1,-1,-5,5),U.position.z=2,W=new T,W.add(new C(new h(2,2)));let e=new re(H);return G=e.fromScene(new ce,.04).texture,e.dispose(),!0},Z=e=>{if(Array.isArray(e))return new m(...e);let t=new g(e||`#ffffff`);return new m(t.r,t.g,t.b)},fe=e=>{if(!K.has(e.id)){let[t,n,r]=e.c||[];K.set(e.id,new p({vertexShader:k,fragmentShader:O+A[e.name],uniforms:{uTime:{value:0},uC1:{value:Z(t)},uC2:{value:Z(n)},uC3:{value:Z(r)}},transparent:!0,toneMapped:!1}))}return K.get(e.id)},pe=e=>{if(!q.has(e.id)){let t=new T;t.environment=G,t.environmentIntensity=1.1;let n=new oe(16777215,1.6);t.add(n);let r=new te;t.add(r);let i=B[e.name](r,e.params||{});q.set(e.id,{scene:t,key:n,update:i})}return q.get(e.id)},me=(e,t)=>{let{canvas:n,kind:r,def:i}=e,a=Math.min(V,n.width);H.setViewport(0,0,a,a),H.setScissor(0,0,a,a),H.clear();let o=t+e.offset;if(r===`shader`){let e=fe(i);e.uniforms.uTime.value=o,W.children[0].material=e,H.render(W,U)}else{let{scene:e,key:t,update:n}=pe(i);n&&n(o);let r=o*.35;t.position.set(Math.cos(r)*2,Math.sin(r)*2,2.5),e.environmentRotation.set(.3*Math.sin(o*.2),o*.15,0),H.render(e,U)}let s=e.ctx;s.clearRect(0,0,n.width,n.height),s.drawImage(H.domElement,0,V-a,a,a,0,0,n.width,n.height)},Q=()=>{Y=J.size?requestAnimationFrame(Q):0;let e=(performance.now()-ue)/1e3;X+=1;for(let t of J)!t.visible||!t.canvas.isConnected||X%t.every||me(t,e)},$=null,he=e=>{if(typeof IntersectionObserver>`u`){e.visible=!0;return}$||=new IntersectionObserver(e=>{for(let t of e){let e=[...J].find(e=>e.canvas===t.target);e&&(e.visible=t.isIntersecting)}}),$.observe(e.canvas)},ge=(e,t)=>{if(!t||!de())return()=>{};let n={canvas:e,kind:t.kind,def:t,every:e.width>300?1:t.kind===`shader`?2:3,ctx:e.getContext(`2d`),offset:Math.random()*10,visible:!1};return J.add(n),he(n),Y||=requestAnimationFrame(Q),()=>{J.delete(n),$?.unobserve(e)}},_e=[`src`],ve=l({__name:`RingFrame`,props:{ring:{type:String,required:!0},size:{type:Number,default:140},image:{type:String,required:!0}},setup(l){let d=l,f=t(null),p=()=>{},m=i(()=>{let e=Math.round(d.size*(u[d.ring]?.avatar||.8));return{width:`${e}px`,height:`${e}px`}}),h=()=>{p();let e=f.value;if(!e)return;let t=Math.min(2,window.devicePixelRatio||1);e.width=Math.round(d.size*t),e.height=e.width,p=ge(e,u[d.ring])};return e(h),n(()=>[d.ring,d.size],h),c(()=>p()),(e,t)=>(r(),s(`span`,{class:`rf`,style:a({width:`${l.size}px`,height:`${l.size}px`})},[o(`img`,{src:l.image,alt:``,class:`rf-img`,style:a(m.value)},null,12,_e),o(`canvas`,{ref_key:`canvas`,ref:f,class:`rf-canvas`},null,512)],4))}},[[`__scopeId`,`data-v-ee62ecbf`]]);export{ve as default};