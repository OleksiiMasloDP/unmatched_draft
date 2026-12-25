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

class Twist extends THREE.Curve {
  constructor(radius, amp, turns, phase, wobble = 0, seed = 1) {
    super();
    this.radius = radius;
    this.amp = amp;
    this.turns = turns;
    this.phase = phase;
    this.wobble = wobble;
    this.seed = seed;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const angle = t * TAU;
    const psi = angle * this.turns + this.phase;
    const w = this.wobble
      ? Math.sin(angle * 7 + this.seed) *
        Math.sin(angle * 3 + this.seed * 2) *
        this.wobble
      : 0;
    const radial = this.radius + Math.cos(psi) * this.amp + w;
    return target.set(
      Math.cos(angle) * radial,
      Math.sin(angle) * radial,
      Math.sin(psi) * this.amp,
    );
  }
}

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

const laurel = (scene) => {
  const leaf = new THREE.Shape();
  leaf.moveTo(0, 0);
  leaf.bezierCurveTo(0.075, 0.05, 0.06, 0.15, 0, 0.21);
  leaf.bezierCurveTo(-0.06, 0.15, -0.075, 0.05, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leaf, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 4,
    curveSegments: 16,
  });
  const material = gold(0.2);
  const nodes = 15;
  const span = Math.PI - 0.42;
  const leaves = [];
  for (const side of [1, -1]) {
    for (let i = 0; i < nodes; i += 1) {
      const phi = 0.32 + (i / nodes) * span;
      const angle = -Math.PI / 2 + side * phi;
      const tangent = Math.atan2(
        side * Math.cos(angle),
        -side * Math.sin(angle),
      );
      const size = 1 - (0.45 * i) / nodes;
      for (const lean of [1, -1]) {
        leaves.push({
          angle: angle + side * lean * 0.04,
          rot: tangent - Math.PI / 2 + lean * 0.75 * side,
          radius: R + lean * 0.03,
          size,
          z: lean * 0.012,
        });
      }
    }
  }
  scene.add(
    ringOf(leafGeo, material, leaves.length, (o, i) => {
      const item = leaves[i];
      polar(o, item.angle, item.radius, item.z);
      o.rotation.z = item.rot;
      o.rotateY(0.35);
      o.scale.setScalar(item.size * 0.78);
    }),
  );
  for (const side of [1, -1]) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.009, 8, 80, span - 0.15),
      material,
    );
    arc.rotation.z =
      side > 0 ? -Math.PI / 2 + 0.25 : -Math.PI / 2 - 0.25 - (span - 0.15);
    scene.add(arc);
  }
  const berry = new THREE.SphereGeometry(0.02, 16, 12);
  scene.add(
    ringOf(berry, gold(0.12), 10, (o, i) => {
      const side = i % 2 ? 1 : -1;
      const phi = 0.5 + Math.floor(i / 2) * 0.55;
      polar(o, -Math.PI / 2 + side * phi, R + 0.06, 0.03);
    }),
  );
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.04, 0.014, 64, 8, 2, 3),
    material,
  );
  knot.position.set(0, -R, 0.03);
  scene.add(knot);
};

const regal = (scene) => {
  const metal = gold(0.18);
  scene.add(torus(R, 0.07, metal));
  scene.add(torus(R - 0.09, 0.012, metal, 0.01));
  scene.add(torus(R + 0.09, 0.012, metal, 0.01));
  const bead = new THREE.SphereGeometry(1, 12, 10);
  scene.add(
    ringOf(bead, metal, 72, (o, i) => {
      polar(o, (i / 72) * TAU, R + 0.105, 0.01);
      o.scale.setScalar(0.017);
    }),
  );
  const gemGeo = new THREE.OctahedronGeometry(1, 0);
  const setting = new THREE.CylinderGeometry(1, 1.15, 0.6, 8);
  const colors = [
    0xffffff, 0xc4102c, 0x1d3fbf, 0xc4102c, 0x0e8a4a, 0xc4102c, 0x1d3fbf,
    0xc4102c,
  ];
  colors.forEach((color, i) => {
    const angle = Math.PI / 2 + (i / colors.length) * TAU;
    const size = i === 0 ? 0.1 : 0.075;
    const base = new THREE.Mesh(setting, metal);
    polar(base, angle, R, 0.05);
    base.rotation.x = Math.PI / 2;
    base.scale.set(size * 1.05, size * 0.6, size * 1.05);
    scene.add(base);
    const gem = new THREE.Mesh(
      gemGeo,
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0,
        roughness: 0.02,
        clearcoat: 1,
        ior: 2.4,
        specularIntensity: 1,
        flatShading: true,
        envMapIntensity: 2.5,
      }),
    );
    polar(gem, angle, R, 0.09);
    gem.scale.set(size, size, size * 0.6);
    gem.rotation.z = angle + Math.PI / 4;
    scene.add(gem);
  });
};

const braid = (scene) => {
  const materials = [gold(0.25), gold(0.25, 0xd9934a), gold(0.2, 0xeaeaea)];
  for (let k = 0; k < 3; k += 1) {
    const curve = new Twist(R, 0.04, 30, (k * TAU) / 3);
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 1400, 0.033, 12, true),
        materials[k],
      ),
    );
  }
  scene.add(torus(R - 0.1, 0.01, materials[0]));
  scene.add(torus(R + 0.1, 0.01, materials[0]));
};

const chain = (scene) => {
  const steel = new THREE.MeshStandardMaterial({
    color: 0xaab4bf,
    metalness: 1,
    roughness: 0.32,
  });
  const link = new THREE.TorusGeometry(0.058, 0.019, 14, 40);
  const count = 40;
  scene.add(
    ringOf(link, steel, count, (o, i) => {
      const angle = (i / count) * TAU;
      polar(o, angle, R);
      o.rotation.set(0, 0, angle + Math.PI / 2);
      o.rotateX(i % 2 ? Math.PI / 2 : 0.25);
      o.scale.set(1.55, 1, 1);
    }),
  );
};

const thorns = (scene) => {
  const wood = new THREE.MeshStandardMaterial({
    color: 0x4a2d18,
    metalness: 0,
    roughness: 0.8,
  });
  const curves = [0, 1, 2].map(
    (k) => new Twist(R, 0.035, 4 + k, k * 2.1, 0.025, k + 1),
  );
  curves.forEach((curve) =>
    scene.add(
      new THREE.Mesh(new THREE.TubeGeometry(curve, 600, 0.022, 10, true), wood),
    ),
  );
  const thorn = new THREE.ConeGeometry(0.011, 0.075, 6);
  thorn.translate(0, 0.0375, 0);
  const random = rand(11);
  const point = new THREE.Vector3();
  scene.add(
    ringOf(
      thorn,
      new THREE.MeshStandardMaterial({ color: 0x2c1a0e, roughness: 0.6 }),
      90,
      (o) => {
        const curve = curves[Math.floor(random() * 3)];
        const t = random();
        curve.getPoint(t, point);
        o.position.copy(point);
        const angle = t * TAU;
        o.rotation.z = angle - Math.PI / 2 + (random() - 0.5) * 2.6;
        o.rotateX((random() - 0.5) * 1.2);
        o.scale.setScalar(0.7 + random() * 0.6);
      },
    ),
  );
  const petal = new THREE.SphereGeometry(1, 16, 12);
  const red = new THREE.MeshPhysicalMaterial({
    color: 0x9b0d1c,
    roughness: 0.45,
    sheen: 1,
    sheenColor: 0xff4d6a,
  });
  [Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.1].forEach((angle, j) => {
    const rose = new THREE.Group();
    for (let k = 0; k < 9; k += 1) {
      const p = new THREE.Mesh(petal, red);
      const a = (k / 9) * TAU * 2;
      const rr = 0.012 + k * 0.004;
      p.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.02 - k * 0.003);
      p.scale.set(0.035, 0.022 + k * 0.002, 0.012);
      p.rotation.z = a + Math.PI / 2;
      rose.add(p);
    }
    polar(rose, angle, R, 0.05);
    rose.scale.setScalar(j === 1 ? 1.3 : 1);
    scene.add(rose);
  });
};

const scales = (scene) => {
  const scale = new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x135c3c,
    metalness: 0.75,
    roughness: 0.22,
    clearcoat: 1,
    iridescence: 1,
    iridescenceIOR: 1.7,
    iridescenceThicknessRange: [200, 700],
  });
  const rows = 3;
  const per = 46;
  scene.add(
    ringOf(scale, material, rows * per, (o, i) => {
      const row = Math.floor(i / per);
      const k = i % per;
      const angle = ((k + (row % 2) * 0.5) / per) * TAU;
      polar(o, angle, R - 0.065 + row * 0.065, row * 0.012);
      o.rotation.set(0, 0, angle);
      o.rotateY(0.5);
      o.scale.set(0.05, 0.065, 0.025);
    }),
  );
  scene.add(torus(R - 0.105, 0.014, gold(0.2)));
  scene.add(torus(R + 0.105, 0.014, gold(0.2)));
};

const obsidian = (scene) => {
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x07070b,
    metalness: 0.1,
    roughness: 0.06,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
  });
  scene.add(torus(R, 0.085, glass));
  const metal = gold(0.15);
  scene.add(torus(R - 0.09, 0.011, metal, 0.03));
  scene.add(torus(R + 0.09, 0.011, metal, 0.03));
  const stud = new THREE.OctahedronGeometry(1, 0);
  scene.add(
    ringOf(stud, metal, 16, (o, i) => {
      const angle = (i / 16) * TAU;
      polar(o, angle, R, 0.085);
      o.rotation.z = angle + Math.PI / 4;
      o.scale.set(i % 4 ? 0.018 : 0.034, i % 4 ? 0.018 : 0.034, 0.014);
    }),
  );
};

const marble = (scene) => {
  const map = noiseTexture(1024, 128, (u, v, fbm) => {
    const n = fbm(u * 24, v * 3);
    const vein = Math.abs(Math.sin(u * 40 + v * 4 + n * 9));
    const dark = Math.pow(1 - vein, 14);
    const goldVein = Math.pow(1 - Math.abs(Math.sin(u * 13 + n * 6 + 1.3)), 40);
    const base = 236 - n * 22;
    return [
      base - dark * 120 + goldVein * 10,
      base - 4 - dark * 118 - goldVein * 30,
      base - 10 - dark * 110 - goldVein * 110,
    ];
  });
  const stone = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  scene.add(torus(R, 0.08, stone));
  const metal = gold(0.18);
  scene.add(torus(R - 0.082, 0.016, metal, 0.01));
  scene.add(torus(R + 0.082, 0.016, metal, 0.01));
};

const wood = (scene) => {
  const map = noiseTexture(1024, 128, (u, v, fbm) => {
    const n = fbm(u * 8, v * 3);
    const grain = Math.pow(
      (Math.sin((v * 10 + n * 5) * Math.PI * 2) + 1) / 2,
      2,
    );
    const fine = fbm(u * 200, v * 30);
    const k = grain * 0.65 + fine * 0.35;
    return [58 + k * 120, 30 + k * 78, 14 + k * 40];
  });
  const timber = new THREE.MeshStandardMaterial({
    map,
    roughness: 0.7,
    metalness: 0,
  });
  scene.add(torus(R, 0.085, timber));
  const iron = new THREE.MeshStandardMaterial({
    color: 0x3a3d42,
    metalness: 1,
    roughness: 0.45,
  });
  for (let i = 0; i < 4; i += 1) {
    const angle = Math.PI / 4 + (i / 4) * TAU;
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.092, 0.028, 12, 40),
      iron,
    );
    polar(strap, angle, R);
    strap.rotation.order = "ZYX";
    strap.rotation.set(Math.PI / 2, 0, angle);
    scene.add(strap);
  }
  const brass = gold(0.3, 0xc89b4a);
  const rivet = new THREE.SphereGeometry(1, 14, 10, 0, TAU, 0, Math.PI / 2);
  scene.add(
    ringOf(rivet, brass, 24, (o, i) => {
      const angle = (i / 24) * TAU + Math.PI / 24;
      polar(o, angle, R, 0.075);
      o.rotation.x = Math.PI / 2;
      o.scale.setScalar(0.017);
    }),
  );
};

const sun = (scene) => {
  const metal = gold(0.2);
  scene.add(torus(R - 0.02, 0.05, metal));
  scene.add(torus(R - 0.1, 0.01, metal, 0.01));
  const ray = new THREE.ConeGeometry(1, 1, 4);
  ray.translate(0, 0.5, 0);
  const count = 32;
  scene.add(
    ringOf(ray, gold(0.28, 0xffc85a), count, (o, i) => {
      const angle = (i / count) * TAU;
      polar(o, angle, R + 0.02, -0.02);
      o.rotation.z = angle - Math.PI / 2;
      const long = i % 2 === 0;
      o.scale.set(long ? 0.03 : 0.022, long ? 0.13 : 0.075, 0.012);
    }),
  );
};

const frost = (scene) => {
  const ice = new THREE.MeshPhysicalMaterial({
    color: 0xbfe9ff,
    metalness: 0,
    roughness: 0.04,
    clearcoat: 1,
    transparent: true,
    opacity: 0.88,
    envMapIntensity: 2,
    flatShading: true,
  });
  scene.add(
    torus(
      R - 0.06,
      0.03,
      new THREE.MeshPhysicalMaterial({
        color: 0x9fd4f0,
        roughness: 0.15,
        metalness: 0.2,
        clearcoat: 1,
      }),
    ),
  );
  const spike = new THREE.ConeGeometry(1, 1, 5);
  spike.translate(0, 0.5, 0);
  const random = rand(5);
  scene.add(
    ringOf(spike, ice, 110, (o, i) => {
      const angle = (i / 110) * TAU + random() * 0.04;
      polar(o, angle, R - 0.08, (random() - 0.5) * 0.06);
      o.rotation.z = angle - Math.PI / 2 + (random() - 0.5) * 0.8;
      const len = 0.1 + Math.pow(random(), 1.6) * 0.14;
      o.scale.set(0.022 + random() * 0.016, len, 0.022);
    }),
  );
};

export const builders = {
  laurel,
  regal,
  braid,
  chain,
  thorns,
  scales,
  obsidian,
  marble,
  wood,
  sun,
  frost,
};
