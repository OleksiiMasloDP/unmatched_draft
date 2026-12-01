import{t as e}from"./index-Dx6MwA3H.js";import{AmbientLight as t,Clock as n,DirectionalLight as r,IcosahedronGeometry as i,Mesh as a,MeshStandardMaterial as o,OctahedronGeometry as s,OrthographicCamera as c,PlaneGeometry as l,Scene as u,ShaderMaterial as d,Vector2 as f,WebGLRenderer as p}from"./three.module-DJflxX1J.js";var m=`
uniform float uTime;
uniform vec2 uSize;
varying vec2 vUv;
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec3 pal(float t) {
  return 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.0, 0.33, 0.67)));
}
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float d = box(p, uSize * 0.5 - 8.0, 12.0);
  float band = abs(d);
  float a = atan(p.y, p.x);
  float wave = 0.55 + 0.45 * sin(a * 14.0 - uTime * 5.0) * sin(a * 5.0 + uTime * 2.0);
  float core = smoothstep(3.2, 0.0, band);
  float halo = exp(-band * 0.28) * wave * step(d, 9.0) * smoothstep(-9.0, -4.0, d);
  vec3 col = mix(pal(a / 6.2831 + uTime * 0.12), vec3(1.0), core * 0.6);
  float alpha = clamp(core + halo, 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}`,h=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,g=g=>{let _=new p({alpha:!0,antialias:!0,premultipliedAlpha:!0});_.setPixelRatio(e()),_.setSize(280,400),g.appendChild(_.domElement);let v=new u,y=new c(-280/2,280/2,400/2,-400/2,-200,200),b={uTime:{value:0},uSize:{value:new f(280,400)}},x=new a(new l(280,400),new d({uniforms:b,vertexShader:h,fragmentShader:m,transparent:!0,premultipliedAlpha:!0}));v.add(x),v.add(new t(16777215,.6));let S=new r(16777215,2.2);S.position.set(-60,120,150),v.add(S);let C=new i(10,0),w=new s(14,0),T=[];[[-127,400/2-13,C,11032055],[280/2-13,400/2-13,C,2282478],[-127,-187,C,2282478],[280/2-13,-187,C,11032055],[0,400/2-8,w,16020150],[0,-192,w,16020150]].forEach(([e,t,n,r],i)=>{let s=new a(n,new o({color:r,emissive:r,emissiveIntensity:.25,metalness:.35,roughness:.15,flatShading:!0}));s.position.set(e,t,50),s.userData.speed=.6+i*.15,v.add(s),T.push(s)});let E=new n;return _.setAnimationLoop(()=>{let e=E.getElapsedTime();b.uTime.value=e,T.forEach(t=>{t.rotation.x=e*t.userData.speed,t.rotation.y=e*t.userData.speed*1.3}),_.render(v,y)}),()=>{_.setAnimationLoop(null),v.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose()}),_.dispose(),_.forceContextLoss(),_.domElement.remove()}};export{g as default};