import{AmbientLight as e,BoxGeometry as t,Color as n,ConeGeometry as r,DirectionalLight as i,Group as a,IcosahedronGeometry as o,Mesh as s,MeshStandardMaterial as c,OctahedronGeometry as l,OrthographicCamera as u,PlaneGeometry as d,Scene as f,ShaderMaterial as p,SphereGeometry as m,TetrahedronGeometry as h,TorusGeometry as g,TorusKnotGeometry as _,WebGLRenderer as v}from"./three.module-DJflxX1J.js";import{r as y,t as b}from"./shape-D839OSo_.js";var x=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,S=`
uniform float uTime;
uniform int uMode;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform float uWidth;
varying vec2 vUv;
const vec2 S = vec2(280.0, 400.0);
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 hue(float t) { return 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.0, 0.33, 0.67))); }
void main() {
  vec2 p = (vUv - 0.5) * S;
  float d = box(p, S * 0.5 - 8.0, 12.0);
  float a = atan(p.y, p.x);
  float u = a / 6.2831 + 0.5;
  float t = uTime;
  float w = uWidth;
  float inner = smoothstep(-9.0, -5.0, d) * step(d, 9.0);
  vec3 col = uC1;
  float core = 0.0;
  float halo = 0.0;
  if (uMode == 0) {
    col = mix(uC1, uC2, 0.5 + 0.5 * sin(a * 6.0 + t * 2.0));
    col = mix(col, uC3, 0.5 + 0.5 * sin(a * 13.0 - t * 3.0));
    core = smoothstep(w, 0.0, abs(d));
    halo = exp(-abs(d) * 0.3) * (0.6 + 0.4 * sin(a * 14.0 - t * 5.0));
  } else if (uMode == 1) {
    float n = noise(vec2(u * 40.0, d * 0.25 + t * 4.0)) * 0.6 + noise(vec2(u * 90.0, d * 0.5 + t * 7.0)) * 0.4;
    float f = smoothstep(w + 5.0 * n, 0.0, abs(d - 2.0 * n));
    col = mix(uC1, mix(uC2, uC3, smoothstep(0.55, 0.95, n * f)), smoothstep(0.1, 0.6, f));
    core = f;
    halo = exp(-abs(d) * 0.25) * n * 0.7;
  } else if (uMode == 2) {
    float off = (noise(vec2(u * 60.0, t * 9.0)) - 0.5) * 10.0;
    float off2 = (noise(vec2(u * 35.0 + 7.0, t * 6.0)) - 0.5) * 8.0;
    float l1 = smoothstep(w * 0.6, 0.0, abs(d - off));
    float l2 = smoothstep(w * 0.4, 0.0, abs(d - off2));
    col = mix(uC1, uC3, l1);
    col = mix(col, uC2, l2 * 0.7);
    core = max(l1, l2 * 0.8);
    halo = exp(-abs(d) * 0.35) * 0.5 * (0.6 + 0.4 * step(0.8, hash(vec2(floor(t * 12.0), 1.0))));
  } else if (uMode == 3) {
    col = mix(uC1, uC2, 0.5 + 0.5 * sin(a * 3.0 + t * 0.6));
    float cell = floor(u * 160.0);
    float spark = step(0.93, hash(vec2(cell, floor(t * 5.0 + cell * 0.1))));
    float facet = 0.6 + 0.4 * step(0.5, fract(u * 80.0 + d * 0.08));
    col = mix(col * facet, uC3, spark);
    core = smoothstep(w, 0.0, abs(d)) * (0.8 + spark);
    halo = exp(-abs(d) * 0.3) * (0.4 + spark);
  } else if (uMode == 4) {
    float g = 0.5 + 0.5 * sin(a * 3.0 + d * 0.6 - t);
    col = mix(uC1, uC2, g);
    float spec = pow(max(0.0, sin(a * 2.0 - t * 1.5)), 24.0) + pow(max(0.0, sin(-a * 3.0 - t * 1.1)), 30.0);
    col = mix(col, uC3, clamp(spec, 0.0, 1.0));
    core = smoothstep(w, w - 1.5, abs(d));
    halo = exp(-abs(d) * 0.4) * 0.35;
  } else if (uMode == 5) {
    float k = fract(u * 10.0 - t * 0.5);
    float dash = smoothstep(0.0, 0.08, k) * smoothstep(0.55, 0.4, k);
    col = mix(uC1, uC2, dash);
    col = mix(col, uC3, smoothstep(0.45, 0.55, k) * dash);
    core = smoothstep(w, 0.0, abs(d)) * (0.35 + 0.65 * dash);
    halo = exp(-abs(d) * 0.3) * dash * 0.8;
  } else if (uMode == 6) {
    float n = noise(vec2(u * 8.0 + t * 0.3, t * 0.25 + d * 0.05));
    float n2 = noise(vec2(u * 14.0 - t * 0.4, 3.0));
    col = mix(uC1, uC2, n);
    col = mix(col, uC3, n2 * n2);
    core = smoothstep(w, 0.0, abs(d)) * (0.5 + n);
    halo = exp(-abs(d) * 0.15) * n * 0.9;
  } else if (uMode == 7) {
    col = hue(u * 3.0 - t * 0.25);
    col = mix(col, vec3(1.0), 0.25 * step(0.97, fract(u * 30.0 - t)));
    core = smoothstep(w, 0.0, abs(d));
    halo = exp(-abs(d) * 0.3) * 0.7;
  } else if (uMode == 8) {
    float beat = pow(0.5 + 0.5 * sin(t * 3.5 - abs(a) * 2.5), 4.0);
    col = mix(uC1, uC3, beat);
    core = smoothstep(w + beat * 3.0, 0.0, abs(d));
    halo = exp(-abs(d) * (0.4 - beat * 0.2)) * (0.3 + beat);
  } else {
    float n = noise(vec2(u * 30.0, d * 0.2 - t * 1.5));
    col = mix(uC1, uC2, n);
    float rim = smoothstep(1.5, 0.0, abs(d - w * 0.5));
    col = mix(col, uC3, rim);
    core = smoothstep(w + 2.0, 0.0, abs(d)) * (0.6 + 0.4 * n) + rim;
    halo = exp(-abs(d) * 0.2) * n * 0.6;
  }
  float alpha = clamp(core + halo * inner, 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}`,C=(e,t)=>[e-280/2,400/2-t],w=(e,t={})=>new c({color:e,emissive:e,emissiveIntensity:.3,metalness:.4,roughness:.22,flatShading:!0,...t}),T=[[13,13],[267,13],[13,387],[267,387]],E=(e,t)=>n=>{e.rotation.x=n*t,e.rotation.y=n*t*1.3},D={gems(e,[t,n,r]){let i=[];return T.forEach(([r,a],c)=>{let l=new s(new o(10,0),w(c%3?t:n));l.position.set(...C(r,a),50),e.add(l),i.push(E(l,.7+c*.15))}),[8,392].forEach((t,n)=>{let a=new s(new l(14,0),w(r));a.position.set(...C(280/2,t),50),e.add(a),i.push(E(a,1+n*.3))}),i},cubes(e,[n,r]){return T.map(([i,a],o)=>{let c=new s(new t(15,15,15),w(o%2?n:r));return c.position.set(...C(i,a),50),e.add(c),E(c,.8+o*.2)})},knots(e,[t,n]){return T.map(([r,i],a)=>{let o=new s(new _(7,2.3,64,8,2,3),w(a%2?t:n,{flatShading:!1,metalness:.7}));return o.position.set(...C(r,i),50),e.add(o),E(o,.9)})},crystals(e,[t,n,r]){let i=[];return T.forEach(([o,c],u)=>{let d=new a;[-.6,0,.6].forEach((e,i)=>{let a=new s(new l(i===1?7:5,0),w([t,r,n][i],{transparent:!0,opacity:.9}));a.scale.y=2.2,a.rotation.z=e,a.position.set(Math.sin(-e)*6,Math.cos(e)*4,0),d.add(a)}),d.position.set(...C(o,c),50),d.rotation.z=[Math.PI/4,-Math.PI/4,Math.PI*3/4,-Math.PI*3/4][u],e.add(d),i.push(e=>{d.rotation.y=Math.sin(e*1.2+u)*.8})}),i},orbs(e,[t,n,r]){let i=Array.from({length:8},(i,a)=>{let o=new s(new m(a%2?4:5.5,16,12),w([t,n,r][a%3],{flatShading:!1,emissiveIntensity:.6}));return e.add(o),o});return[e=>i.forEach((t,n)=>{let r=y(n/i.length+e*.04);t.position.set(...C(r.x,r.y),50),t.scale.setScalar(.8+.3*Math.sin(e*4+n))})]},rings(e,[t,n]){return[[280/2,9],[280/2,391],[9,400/2],[271,400/2]].map(([r,i],a)=>{let o=new s(new g(10,2.6,10,28),w(a<2?t:n,{flatShading:!1,metalness:.8,roughness:.15}));return o.position.set(...C(r,i),50),e.add(o),e=>{o.rotation.x=e*1.6+a,o.rotation.y=e*1.1}})},spikes(e,[t,n]){let i=[];for(let a=0;a<28;a++){let o=a/28,c=y(o-.002),l=y(o+.002),u=y(o),d=new s(new r(3.2,11,5),w(a%2?t:n));d.position.set(...C(u.x,u.y),40),d.rotation.z=Math.atan2(-(l.y-c.y),l.x-c.x)+Math.PI,e.add(d),i.push(d)}return[e=>i.forEach((t,n)=>{t.scale.y=.7+.5*Math.max(0,Math.sin(e*5-n*.6)),t.rotation.y=e*2})]},stars(e,[t,n,r]){let i=Array.from({length:36},(i,a)=>{let o=y(a*.618%1,4+a*7%9),c=new s(new h(3,0),w([t,n,r][a%3],{emissiveIntensity:.8}));return c.position.set(...C(o.x,o.y),45),e.add(c),c});return[e=>i.forEach((t,n)=>{t.scale.setScalar(.3+Math.max(0,Math.sin(e*2.5+n*1.7))),t.rotation.set(e*2+n,e*3,0)})]},planets(e,[t,n,r]){let i=[];return[[280/2,10,11],[280/2,390,11],[14,14,6],[266,14,6],[14,386,6],[266,386,6]].forEach(([o,c,l],u)=>{let d=new a;d.add(new s(new m(l,20,14),w(u<2?t:r,{flatShading:!1})));let f=new s(new g(l*1.7,l*.18,6,32),w(n,{flatShading:!1}));f.rotation.x=1.2,d.add(f),d.position.set(...C(o,c),50),d.rotation.z=.4,e.add(d),i.push(e=>{d.rotation.y=e*(.8+u*.1)})}),i}},O=null,k=0,A=new Set,j=()=>(O||(O=new v({alpha:!0,antialias:!0}),O.setPixelRatio(b()),O.setSize(280,400,!1),O.setClearColor(0,0)),O),M=e=>{let t=e/1e3,n=j();A.forEach(e=>{e.shown&&(e.update(t),n.render(e.scene,e.camera),e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height),e.ctx.drawImage(n.domElement,0,0,e.canvas.width,e.canvas.height))}),k=A.size?requestAnimationFrame(M):0},N=(t,r)=>{let a=j(),o=document.createElement(`canvas`);o.width=a.domElement.width,o.height=a.domElement.height,o.style.width=`280px`,o.style.height=`400px`,t.appendChild(o);let c=new f,l=new u(-280/2,280/2,400/2,-400/2,-200,200),m=r.colors.map(e=>new n(e)),h={uTime:{value:0},uMode:{value:r.mode},uC1:{value:m[0]},uC2:{value:m[1]},uC3:{value:m[2]},uWidth:{value:r.width||3.5}};c.add(new s(new d(280,400),new p({uniforms:h,vertexShader:x,fragmentShader:S,transparent:!0}))),c.add(new e(16777215,.6));let g=new i(16777215,2.4);g.position.set(-60,120,150),c.add(g);let _=D[r.deco](c,r.decoColors||r.colors),v={canvas:o,ctx:o.getContext(`2d`),scene:c,camera:l,shown:!0,update:e=>{h.uTime.value=e,_.forEach(t=>t(e))}};return A.add(v),k||=requestAnimationFrame(M),{visible:e=>{v.shown=e},destroy:()=>{A.delete(v),c.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose()}),o.remove()}}};export{N as default};