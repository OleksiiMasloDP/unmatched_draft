import * as THREE from "three";

const COMMON = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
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
vec2 polar(out float r) {
  vec2 p = vUv * 2.0 - 1.0;
  r = length(p);
  return p;
}
float band(float r, float a, float b, float soft) {
  return smoothstep(a - soft, a, r) * (1.0 - smoothstep(b, b + soft, r));
}
const float RI = 0.74;
const float RO = 0.92;
`;

const shaders = {
  fire: `
void main() {
  float r; vec2 p = polar(r);
  float a = atan(p.y, p.x);
  vec2 q = vec2(a * 3.0, r * 6.0 - uTime * 2.2);
  float n = fbm(q + fbm(q * 1.5 + uTime * 0.4));
  float edge = RO + n * 0.16 - 0.02;
  float m = smoothstep(RI - 0.03, RI, r) * (1.0 - smoothstep(edge - 0.06, edge, r));
  float heat = clamp((edge - r) / (edge - RI) * 1.1, 0.0, 1.0) * (0.6 + n * 0.8);
  vec3 col = mix(vec3(0.45, 0.02, 0.0), vec3(1.0, 0.35, 0.0), smoothstep(0.1, 0.5, heat));
  col = mix(col, vec3(1.0, 0.9, 0.45), smoothstep(0.55, 0.95, heat));
  gl_FragColor = vec4(col * m, m);
}`,
  plasma: `
void main() {
  float r; vec2 p = polar(r);
  float a = atan(p.y, p.x);
  float t = uTime * 0.8;
  float v = sin(a * 4.0 + t * 2.0) + sin(r * 18.0 - t * 3.0) + sin((p.x + p.y) * 6.0 + t);
  vec3 col = 0.5 + 0.5 * cos(vec3(0.0, 2.1, 4.2) + v * 1.3 + t);
  col = mix(col, vec3(1.0), pow(max(0.0, sin(v * 2.0)), 12.0) * 0.6);
  float m = band(r, RI, RO, 0.03);
  float glow = exp(-pow((r - RO) * 9.0, 2.0)) * 0.5;
  gl_FragColor = vec4(col * (m + glow), max(m, glow));
}`,
  aurora: `
void main() {
  float r; vec2 p = polar(r);
  float a = atan(p.y, p.x);
  float t = uTime * 0.35;
  float w = fbm(vec2(a * 2.0 + t, r * 3.0 - t * 0.5));
  float curtains = pow(0.5 + 0.5 * sin(a * 9.0 + w * 6.0 + t * 3.0), 3.0);
  vec3 col = mix(vec3(0.05, 0.9, 0.6), vec3(0.55, 0.3, 1.0), 0.5 + 0.5 * sin(a * 2.0 + t * 2.0));
  col = mix(col, vec3(0.9, 1.0, 1.0), curtains * 0.5);
  float outer = RO + 0.07 * w;
  float m = smoothstep(RI - 0.02, RI, r) * (1.0 - smoothstep(outer - 0.08, outer, r));
  float alpha = m * (0.55 + curtains * 0.45);
  gl_FragColor = vec4(col * alpha, alpha);
}`,
  vortex: `
void main() {
  float r; vec2 p = polar(r);
  float a = atan(p.y, p.x);
  float t = uTime * 0.9;
  float spiral = sin(a * 5.0 + log(r + 0.05) * 9.0 + t * 3.0);
  float n = fbm(vec2(a * 3.0 - t, r * 5.0));
  float v = smoothstep(0.2, 1.0, spiral * 0.5 + 0.5 + n * 0.5 - 0.3);
  vec3 col = mix(vec3(0.03, 0.0, 0.08), vec3(0.55, 0.15, 0.95), v);
  col += vec3(0.95, 0.75, 1.0) * pow(v, 6.0);
  float rim = exp(-pow((r - RI) * 40.0, 2.0)) + exp(-pow((r - RO) * 40.0, 2.0)) * 0.6;
  col += vec3(0.8, 0.5, 1.0) * rim;
  float m = band(r, RI, RO, 0.02);
  gl_FragColor = vec4(col * m, m);
}`,
  storm: `
void main() {
  float r; vec2 p = polar(r);
  float a = atan(p.y, p.x);
  float t = floor(uTime * 12.0);
  vec3 base = mix(vec3(0.02, 0.05, 0.2), vec3(0.08, 0.2, 0.55), fbm(vec2(a * 3.0, r * 4.0 + uTime)));
  float bolt = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float pathR = mix(RI, RO, 0.5) + (fbm(vec2(a * 6.0 + fi * 7.0, t * 0.37 + fi)) - 0.5) * 0.18;
    float d = abs(r - pathR);
    float on = step(0.45, hash(vec2(t, fi)));
    bolt += on * (0.004 / (d + 0.004));
  }
  vec3 col = base + vec3(0.65, 0.85, 1.0) * bolt;
  float m = band(r, RI, RO, 0.02);
  float glow = clamp(bolt * 0.15, 0.0, 1.0) * band(r, RI - 0.06, RO + 0.06, 0.04);
  gl_FragColor = vec4(col * max(m, glow), max(m, glow));
}`,
  galaxy: `
void main() {
  float r; vec2 p = polar(r);
  float a = atan(p.y, p.x) + uTime * 0.15;
  vec2 q = vec2(cos(a), sin(a)) * r;
  float neb = fbm(q * 3.0 + uTime * 0.05);
  vec3 col = mix(vec3(0.05, 0.02, 0.15), vec3(0.35, 0.1, 0.55), neb);
  col = mix(col, vec3(0.1, 0.45, 0.8), smoothstep(0.55, 0.8, fbm(q * 5.0 - 3.0)));
  vec2 g = q * 40.0;
  vec2 cell = floor(g);
  float star = hash(cell);
  float tw = 0.5 + 0.5 * sin(uTime * 3.0 + star * 50.0);
  float s = step(0.93, star) * smoothstep(0.35, 0.0, length(fract(g) - 0.5)) * tw;
  col += vec3(1.0, 0.95, 0.85) * s * 1.5;
  float m = band(r, RI, RO, 0.02);
  float rim = exp(-pow((r - RO) * 30.0, 2.0)) * 0.7;
  col += vec3(0.7, 0.6, 1.0) * rim;
  gl_FragColor = vec4(col * m, m);
}`,
  molten: `
void main() {
  float r; vec2 p = polar(r);
  float a = atan(p.y, p.x);
  float t = uTime * 0.5;
  float n = fbm(vec2(a * 4.0 + t, r * 8.0 - t * 0.5));
  float ridge = 1.0 - abs(n * 2.0 - 1.0);
  float depth = sin((r - RI) / (RO - RI) * PI);
  vec3 dark = vec3(0.35, 0.18, 0.02);
  vec3 gold = vec3(1.0, 0.75, 0.2);
  vec3 col = mix(dark, gold, depth * 0.8 + ridge * 0.4);
  float spec = pow(max(0.0, sin(a * 2.0 - uTime * 1.5 + n * 3.0)), 30.0) * depth;
  col += vec3(1.0, 0.97, 0.85) * spec;
  float m = band(r, RI, RO, 0.02);
  gl_FragColor = vec4(col * m, m);
}`,
};

const VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

export const shaderNames = Object.keys(shaders);

let renderer = null;
let scene = null;
let camera = null;
let mesh = null;
const materials = new Map();
const targets = new Set();
let frame = 0;
const start = performance.now();

const setup = () => {
  if (renderer) return true;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
  } catch {
    renderer = null;
    return false;
  }
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  scene.add(mesh);
  return true;
};

const materialFor = (name) => {
  if (!materials.has(name)) {
    materials.set(
      name,
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: COMMON + shaders[name],
        uniforms: { uTime: { value: 0 } },
        transparent: true,
      }),
    );
  }
  return materials.get(name);
};

const tick = () => {
  frame = targets.size ? requestAnimationFrame(tick) : 0;
  const time = (performance.now() - start) / 1000;
  for (const target of targets) {
    const { canvas, name } = target;
    if (!canvas.isConnected) continue;
    const size = canvas.width;
    renderer.setSize(size, size, false);
    const material = materialFor(name);
    material.uniforms.uTime.value = time + target.offset;
    mesh.material = material;
    renderer.render(scene, camera);
    const ctx = target.ctx;
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(renderer.domElement, 0, 0, size, size);
  }
};

export const attachShader = (canvas, name) => {
  if (!shaders[name] || !setup()) return () => {};
  const target = {
    canvas,
    name,
    ctx: canvas.getContext("2d"),
    offset: Math.random() * 10,
  };
  targets.add(target);
  if (!frame) frame = requestAnimationFrame(tick);
  return () => targets.delete(target);
};
