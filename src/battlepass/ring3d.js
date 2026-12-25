import * as THREE from "three";

const TAU = Math.PI * 2;
const R = 0.86;

const rand = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const gold = (roughness = 0.22, color = 0xf2c35b) =>
  new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });

const torus = (radius, tube, material, z = 0) => {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 24, 160),
    material,
  );
  mesh.position.z = z;
  return mesh;
};

const ringOf = (geometry, material, count, place) => {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  const o = new THREE.Object3D();
  for (let i = 0; i < count; i += 1) {
    o.position.set(0, 0, 0);
    o.rotation.set(0, 0, 0);
    o.scale.set(1, 1, 1);
    place(o, i);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  return mesh;
};

const polar = (o, angle, radius, z = 0) => {
  o.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
};

const noiseTexture = (width, height, paint) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const data = ctx.createImageData(width, height);
  const lattice = new Float32Array(64 * 64);
  const random = rand(7);
  for (let i = 0; i < lattice.length; i += 1) lattice[i] = random();
  const at = (x, y) =>
    lattice[(((y % 64) + 64) % 64) * 64 + (((x % 64) + 64) % 64)];
  const smooth = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * ux;
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * ux;
    return a + (b - a) * uy;
  };
  const fbm = (x, y) => {
    let v = 0;
    let amp = 0.5;
    for (let k = 0; k < 5; k += 1) {
      v += amp * smooth(x, y);
      x = x * 2 + 5.3;
      y = y * 2 + 1.7;
      amp *= 0.5;
    }
    return v;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x / width, y / height, fbm);
      const i = (y * width + x) * 4;
      data.data[i] = r;
      data.data[i + 1] = g;
      data.data[i + 2] = b;
      data.data[i + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
};

const chain = (scene, p) => {
  const metal = new THREE.MeshStandardMaterial({
    color: p.color ?? 0xaab4bf,
    metalness: p.metalness ?? 1,
    roughness: p.roughness ?? 0.32,
  });
  const link = new THREE.TorusGeometry(0.058, 0.019, 14, 40);
  const count = 40;
  scene.add(
    ringOf(link, metal, count, (o, i) => {
      const angle = (i / count) * TAU;
      polar(o, angle, R);
      o.rotation.set(0, 0, angle + Math.PI / 2);
      o.rotateX(i % 2 ? Math.PI / 2 : 0.25);
      o.scale.set(1.55, 1, 1);
    }),
  );
  if (p.lock) {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.13, 0.05),
      gold(0.3, 0xc9a24a),
    );
    body.position.set(0, -R - 0.02, 0.05);
    scene.add(body);
    const shackle = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.012, 12, 32, Math.PI),
      metal,
    );
    shackle.position.set(0, -R + 0.045, 0.05);
    scene.add(shackle);
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.02, 16),
      new THREE.MeshStandardMaterial({ color: 0x111111 }),
    );
    hole.rotation.x = Math.PI / 2;
    hole.position.set(0, -R - 0.025, 0.077);
    scene.add(hole);
  }
};

const marblePalettes = {
  white: (n, dark, goldVein, cloud) => {
    const base = 242 - cloud * 26;
    return [
      base - dark * 175 + goldVein * 8,
      base - 3 - dark * 172 - goldVein * 40,
      base - 6 - dark * 165 - goldVein * 140,
    ];
  },
  nero: (n, dark, goldVein, cloud) => {
    const base = 22 + cloud * 18;
    const white = dark * 200;
    return [
      base + white + goldVein * 210,
      base + white + goldVein * 160,
      base + 4 + white + goldVein * 60,
    ];
  },
  malachite: (n, dark, goldVein, cloud, u, v) => {
    const bands = (Math.sin((v * 6 + n * 9 + u * 3) * Math.PI * 2) + 1) / 2;
    const k = Math.pow(bands, 1.6);
    return [8 + k * 40, 70 + k * 150, 50 + k * 90];
  },
  lapis: (n, dark, goldVein, cloud, u, v, fbm) => {
    const fleck = fbm(u * 400, v * 60) > 0.72 ? 1 : 0;
    const base = 0.4 + cloud * 0.6;
    return [
      20 * base + fleck * 210 + dark * 40,
      40 * base + fleck * 170 + dark * 50,
      140 * base + fleck * 60 + dark * 60,
    ];
  },
};

const marble = (scene, p) => {
  const palette = marblePalettes[p.palette || "white"];
  const map = noiseTexture(2048, 192, (u, v, fbm) => {
    const n = fbm(u * 18, v * 2.5);
    const m = fbm(u * 50 + 3, v * 6 + 1);
    const veinA = Math.pow(1 - Math.abs(Math.sin(u * 34 + v * 3 + n * 10)), 5);
    const veinB = Math.pow(
      1 - Math.abs(Math.sin(u * 71 - v * 5 + m * 7 + 2)),
      12,
    );
    const goldVein = Math.pow(1 - Math.abs(Math.sin(u * 11 + n * 7 + 1.3)), 60);
    const cloud = fbm(u * 8, v * 1.5);
    const dark = Math.min(1, veinA * 0.85 + veinB * 0.6);
    return palette(n, dark, goldVein, cloud, u, v, fbm);
  });
  const stone = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(R, 0.095, 48, 240),
    stone,
  );
  ring.scale.z = 0.8;
  scene.add(ring);
  const metal = gold(0.16, p.trim ?? 0xf2c35b);
  scene.add(torus(R - 0.098, 0.018, metal, 0.015));
  scene.add(torus(R + 0.098, 0.018, metal, 0.015));
  const bead = new THREE.SphereGeometry(1, 12, 10);
  scene.add(
    ringOf(bead, metal, 64, (o, i) => {
      polar(o, (i / 64) * TAU, R + 0.098, 0.035);
      o.scale.setScalar(0.011);
    }),
  );
};

export const builders = { chain, marble };
