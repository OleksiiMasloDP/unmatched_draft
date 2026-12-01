import * as THREE from "three";
import { W, H, dpr, ringPoint } from "./shape.js";

const vertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const fragment = `
uniform float uTime;
uniform int uMode;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform float uWidth;
varying vec2 vUv;
const vec2 S = vec2(${W}.0, ${H}.0);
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
}`;

const toV = (x, y) => [x - W / 2, H / 2 - y];

const material = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.3,
    metalness: 0.4,
    roughness: 0.22,
    flatShading: true,
    ...extra,
  });

const corners = [
  [13, 13],
  [W - 13, 13],
  [13, H - 13],
  [W - 13, H - 13],
];

const spin = (mesh, speed) => (t) => {
  mesh.rotation.x = t * speed;
  mesh.rotation.y = t * speed * 1.3;
};

const decos = {
  gems(scene, [c1, c2, c3]) {
    const ups = [];
    corners.forEach(([x, y], index) => {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(10, 0),
        material(index % 3 ? c1 : c2),
      );
      mesh.position.set(...toV(x, y), 50);
      scene.add(mesh);
      ups.push(spin(mesh, 0.7 + index * 0.15));
    });
    [8, H - 8].forEach((y, index) => {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(14, 0),
        material(c3),
      );
      mesh.position.set(...toV(W / 2, y), 50);
      scene.add(mesh);
      ups.push(spin(mesh, 1 + index * 0.3));
    });
    return ups;
  },
  cubes(scene, [c1, c2]) {
    return corners.map(([x, y], index) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(15, 15, 15),
        material(index % 2 ? c1 : c2),
      );
      mesh.position.set(...toV(x, y), 50);
      scene.add(mesh);
      return spin(mesh, 0.8 + index * 0.2);
    });
  },
  knots(scene, [c1, c2]) {
    return corners.map(([x, y], index) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusKnotGeometry(7, 2.3, 64, 8, 2, 3),
        material(index % 2 ? c1 : c2, { flatShading: false, metalness: 0.7 }),
      );
      mesh.position.set(...toV(x, y), 50);
      scene.add(mesh);
      return spin(mesh, 0.9);
    });
  },
  crystals(scene, [c1, c2, c3]) {
    const ups = [];
    corners.forEach(([x, y], index) => {
      const group = new THREE.Group();
      [-0.6, 0, 0.6].forEach((ang, k) => {
        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(k === 1 ? 7 : 5, 0),
          material([c1, c3, c2][k], { transparent: true, opacity: 0.9 }),
        );
        mesh.scale.y = 2.2;
        mesh.rotation.z = ang;
        mesh.position.set(Math.sin(-ang) * 6, Math.cos(ang) * 4, 0);
        group.add(mesh);
      });
      group.position.set(...toV(x, y), 50);
      group.rotation.z = [
        Math.PI / 4,
        -Math.PI / 4,
        (Math.PI * 3) / 4,
        (-Math.PI * 3) / 4,
      ][index];
      scene.add(group);
      ups.push((t) => {
        group.rotation.y = Math.sin(t * 1.2 + index) * 0.8;
      });
    });
    return ups;
  },
  orbs(scene, [c1, c2, c3]) {
    const items = Array.from({ length: 8 }, (_, index) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(index % 2 ? 4 : 5.5, 16, 12),
        material([c1, c2, c3][index % 3], {
          flatShading: false,
          emissiveIntensity: 0.6,
        }),
      );
      scene.add(mesh);
      return mesh;
    });
    return [
      (t) =>
        items.forEach((mesh, index) => {
          const q = ringPoint(index / items.length + t * 0.04);
          mesh.position.set(...toV(q.x, q.y), 50);
          mesh.scale.setScalar(0.8 + 0.3 * Math.sin(t * 4 + index));
        }),
    ];
  },
  rings(scene, [c1, c2]) {
    const spots = [
      [W / 2, 9],
      [W / 2, H - 9],
      [9, H / 2],
      [W - 9, H / 2],
    ];
    return spots.map(([x, y], index) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(10, 2.6, 10, 28),
        material(index < 2 ? c1 : c2, {
          flatShading: false,
          metalness: 0.8,
          roughness: 0.15,
        }),
      );
      mesh.position.set(...toV(x, y), 50);
      scene.add(mesh);
      return (t) => {
        mesh.rotation.x = t * 1.6 + index;
        mesh.rotation.y = t * 1.1;
      };
    });
  },
  spikes(scene, [c1, c2]) {
    const items = [];
    for (let i = 0; i < 28; i++) {
      const tt = i / 28;
      const a = ringPoint(tt - 0.002);
      const b = ringPoint(tt + 0.002);
      const q = ringPoint(tt);
      const mesh = new THREE.Mesh(
        new THREE.ConeGeometry(3.2, 11, 5),
        material(i % 2 ? c1 : c2),
      );
      mesh.position.set(...toV(q.x, q.y), 40);
      mesh.rotation.z = Math.atan2(-(b.y - a.y), b.x - a.x) + Math.PI;
      scene.add(mesh);
      items.push(mesh);
    }
    return [
      (t) =>
        items.forEach((mesh, index) => {
          mesh.scale.y = 0.7 + 0.5 * Math.max(0, Math.sin(t * 5 - index * 0.6));
          mesh.rotation.y = t * 2;
        }),
    ];
  },
  stars(scene, [c1, c2, c3]) {
    const items = Array.from({ length: 36 }, (_, index) => {
      const q = ringPoint((index * 0.618) % 1, 4 + ((index * 7) % 9));
      const mesh = new THREE.Mesh(
        new THREE.TetrahedronGeometry(3, 0),
        material([c1, c2, c3][index % 3], { emissiveIntensity: 0.8 }),
      );
      mesh.position.set(...toV(q.x, q.y), 45);
      scene.add(mesh);
      return mesh;
    });
    return [
      (t) =>
        items.forEach((mesh, index) => {
          mesh.scale.setScalar(
            0.3 + Math.max(0, Math.sin(t * 2.5 + index * 1.7)),
          );
          mesh.rotation.set(t * 2 + index, t * 3, 0);
        }),
    ];
  },
  planets(scene, [c1, c2, c3]) {
    const ups = [];
    [
      [W / 2, 10, 11],
      [W / 2, H - 10, 11],
      [14, 14, 6],
      [W - 14, 14, 6],
      [14, H - 14, 6],
      [W - 14, H - 14, 6],
    ].forEach(([x, y, r], index) => {
      const group = new THREE.Group();
      group.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(r, 20, 14),
          material(index < 2 ? c1 : c3, { flatShading: false }),
        ),
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r * 1.7, r * 0.18, 6, 32),
        material(c2, { flatShading: false }),
      );
      ring.rotation.x = 1.2;
      group.add(ring);
      group.position.set(...toV(x, y), 50);
      group.rotation.z = 0.4;
      scene.add(group);
      ups.push((t) => {
        group.rotation.y = t * (0.8 + index * 0.1);
      });
    });
    return ups;
  },
};

let renderer = null;
let raf = 0;
const active = new Set();

const getRenderer = () => {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(dpr());
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x000000, 0);
  }
  return renderer;
};

const tick = (now) => {
  const t = now / 1000;
  const r = getRenderer();
  active.forEach((inst) => {
    if (!inst.shown) return;
    inst.update(t);
    r.render(inst.scene, inst.camera);
    inst.ctx.clearRect(0, 0, inst.canvas.width, inst.canvas.height);
    inst.ctx.drawImage(
      r.domElement,
      0,
      0,
      inst.canvas.width,
      inst.canvas.height,
    );
  });
  raf = active.size ? requestAnimationFrame(tick) : 0;
};

export default (host, def) => {
  const r = getRenderer();
  const canvas = document.createElement("canvas");
  canvas.width = r.domElement.width;
  canvas.height = r.domElement.height;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(
    -W / 2,
    W / 2,
    H / 2,
    -H / 2,
    -200,
    200,
  );
  const colors = def.colors.map((c) => new THREE.Color(c));
  const uniforms = {
    uTime: { value: 0 },
    uMode: { value: def.mode },
    uC1: { value: colors[0] },
    uC2: { value: colors[1] },
    uC3: { value: colors[2] },
    uWidth: { value: def.width || 3.5 },
  };
  scene.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
      }),
    ),
  );
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const light = new THREE.DirectionalLight(0xffffff, 2.4);
  light.position.set(-60, 120, 150);
  scene.add(light);
  const ups = decos[def.deco](scene, def.decoColors || def.colors);

  const inst = {
    canvas,
    ctx: canvas.getContext("2d"),
    scene,
    camera,
    shown: true,
    update: (t) => {
      uniforms.uTime.value = t;
      ups.forEach((up) => up(t));
    },
  };
  active.add(inst);
  if (!raf) raf = requestAnimationFrame(tick);

  return {
    visible: (value) => {
      inst.shown = value;
    },
    destroy: () => {
      active.delete(inst);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      canvas.remove();
    },
  };
};
