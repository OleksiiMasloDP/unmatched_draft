import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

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

const BASE = import.meta.env?.BASE_URL || "/";

const canvasTexture = (w, h, draw, srgb = true) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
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

const thorns = (scene, p) => {
  const wood = new THREE.MeshStandardMaterial({
    color: p.wood ?? 0x4a2d18,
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
      new THREE.MeshStandardMaterial({
        color: p.thorn ?? 0x2c1a0e,
        roughness: 0.6,
      }),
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
  const bloom = new THREE.MeshPhysicalMaterial({
    color: p.rose ?? 0x9b0d1c,
    roughness: 0.45,
    sheen: 1,
    sheenColor: p.sheen ?? 0xff4d6a,
  });
  [Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.1].forEach((angle, j) => {
    const rose = new THREE.Group();
    for (let k = 0; k < 9; k += 1) {
      const leaf = new THREE.Mesh(petal, bloom);
      const a = (k / 9) * TAU * 2;
      const rr = 0.012 + k * 0.004;
      leaf.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.02 - k * 0.003);
      leaf.scale.set(0.035, 0.022 + k * 0.002, 0.012);
      leaf.rotation.z = a + Math.PI / 2;
      rose.add(leaf);
    }
    polar(rose, angle, R, 0.05);
    rose.scale.setScalar(j === 1 ? 1.3 : 1);
    scene.add(rose);
  });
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

const rope = (scene, p) => {
  const fibre = canvasTexture(512, 64, (ctx, w, h) => {
    ctx.fillStyle = p.base || "#b8925a";
    ctx.fillRect(0, 0, w, h);
    const random = rand(3);
    for (let i = 0; i < 900; i += 1) {
      const x = random() * w;
      const y = random() * h;
      ctx.strokeStyle =
        random() > 0.5 ? "rgba(255,240,200,0.35)" : "rgba(60,35,10,0.35)";
      ctx.lineWidth = 0.6 + random();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 14 + random() * 20, y + (random() - 0.5) * 6);
      ctx.stroke();
    }
  });
  fibre.wrapS = THREE.RepeatWrapping;
  fibre.wrapT = THREE.RepeatWrapping;
  fibre.repeat.set(60, 1);
  const material = new THREE.MeshStandardMaterial({
    map: fibre,
    roughness: 0.95,
  });
  for (let k = 0; k < 3; k += 1) {
    const curve = new Twist(R, 0.032, 34, (k * TAU) / 3);
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 1600, 0.034, 14, true),
        material,
      ),
    );
  }
  if (p.knot) {
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.05, 0.022, 120, 14, 2, 3),
      material,
    );
    knot.position.set(0, -R, 0.05);
    scene.add(knot);
  }
};

const pearls = (scene, p) => {
  const pearl = new THREE.MeshPhysicalMaterial({
    color: p.color ?? 0xf6efe4,
    roughness: 0.18,
    metalness: 0,
    clearcoat: 1,
    iridescence: 0.6,
    iridescenceIOR: 1.4,
    sheen: 0.6,
    sheenColor: 0xffe6f0,
  });
  const ball = new THREE.SphereGeometry(1, 28, 20);
  const count = 64;
  scene.add(
    ringOf(ball, pearl, count, (o, i) => {
      polar(o, (i / count) * TAU, R, 0.02);
      o.scale.setScalar(0.037);
    }),
  );
  const metal = gold(0.18);
  scene.add(
    ringOf(ball, metal, 48, (o, i) => {
      polar(o, (i / 48) * TAU + 0.05, R - 0.06, 0);
      o.scale.setScalar(0.013);
    }),
  );
  scene.add(
    ringOf(ball, metal, 56, (o, i) => {
      polar(o, (i / 56) * TAU + 0.03, R + 0.06, 0);
      o.scale.setScalar(0.013);
    }),
  );
  const drop = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 32, 24),
    new THREE.MeshPhysicalMaterial({
      color: p.gem ?? 0x1550c0,
      roughness: 0,
      clearcoat: 1,
      envMapIntensity: 2.5,
      emissive: p.gem ?? 0x1550c0,
      emissiveIntensity: 0.12,
    }),
  );
  drop.scale.set(1, 1.35, 0.8);
  drop.position.set(0, -R - 0.03, 0.06);
  scene.add(drop);
};

const gemColors = [0xd4113a, 0x1d5bd8, 0x14a35a, 0x8e2fd6, 0xf5b40f];
const gems = (scene, p) => {
  const metal = gold(0.2, p.metal ?? 0xf2c35b);
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, 0.06, 32, 220), metal);
  band.scale.z = 0.6;
  scene.add(band);
  scene.add(torus(R - 0.065, 0.012, metal, 0.01));
  scene.add(torus(R + 0.065, 0.012, metal, 0.01));
  const cut = new THREE.CylinderGeometry(0.6, 1, 0.5, 8);
  cut.translate(0, 0.25, 0);
  const pav = new THREE.ConeGeometry(1, 0.9, 8);
  pav.rotateX(Math.PI);
  pav.translate(0, -0.45, 0);
  const stone = mergeGeometries([cut, pav]);
  stone.rotateX(Math.PI / 2);
  const bezel = new THREE.TorusGeometry(1.05, 0.14, 8, 32);
  const count = p.count ?? 14;
  const palette = p.colors || gemColors;
  for (let i = 0; i < count; i += 1) {
    const angle = Math.PI / 2 + (i / count) * TAU;
    const color = palette[i % palette.length];
    const size = i === 0 ? 0.08 : 0.062;
    const gem = new THREE.Mesh(
      stone,
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0,
        metalness: 0,
        clearcoat: 1,
        flatShading: true,
        envMapIntensity: 3,
        emissive: color,
        emissiveIntensity: 0.18,
      }),
    );
    polar(gem, angle, R, 0.045);
    gem.scale.setScalar(size);
    gem.rotation.z = angle;
    scene.add(gem);
    const ring = new THREE.Mesh(bezel, metal);
    polar(ring, angle, R, 0.045);
    ring.scale.setScalar(size);
    scene.add(ring);
  }
};

const coinFace = () =>
  canvasTexture(256, 256, (ctx, w) => {
    const g = ctx.createRadialGradient(
      w * 0.4,
      w * 0.35,
      10,
      w / 2,
      w / 2,
      w / 2,
    );
    g.addColorStop(0, "#fff1b8");
    g.addColorStop(0.6, "#e0a93a");
    g.addColorStop(1, "#8a5a12");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = "rgba(90,55,10,0.8)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(w / 2, w / 2, w * 0.42, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 40; i += 1) {
      const a = (i / 40) * TAU;
      ctx.beginPath();
      ctx.moveTo(
        w / 2 + Math.cos(a) * w * 0.45,
        w / 2 + Math.sin(a) * w * 0.45,
      );
      ctx.lineTo(
        w / 2 + Math.cos(a) * w * 0.49,
        w / 2 + Math.sin(a) * w * 0.49,
      );
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(110,70,15,0.85)";
    ctx.font = "bold 120px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⚔", w / 2, w / 2 + 6);
  });

const coins = (scene) => {
  const face = new THREE.MeshStandardMaterial({
    map: coinFace(),
    metalness: 0.9,
    roughness: 0.3,
  });
  const edge = gold(0.3, 0xd9a441);
  const geo = new THREE.CylinderGeometry(0.088, 0.088, 0.014, 48);
  const random = rand(17);
  const count = 36;
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * TAU;
    const coin = new THREE.Mesh(geo, [edge, face, face]);
    polar(coin, angle, R - 0.02 + (random() - 0.5) * 0.03, i * 0.003);
    coin.rotation.set(Math.PI / 2 - 0.15 - random() * 0.3, 0, 0);
    coin.rotation.order = "ZXY";
    coin.rotation.z = angle + Math.PI / 2 + (random() - 0.5) * 0.6;
    scene.add(coin);
  }
};

const cardList = [
  "Sinbad/commanding_impact",
  "Ciri/blink",
  "Medusa/a_momentary_glance",
  "Alice/drink_me",
  "King Arthur/command_the_storms",
  "Dracula/baptism_of_blood",
  "Achilles/blessed_by_hermes",
  "Beowulf/epic_poem",
  "Hellboy/right_hand_of_doom",
  "Bruce Lee/one_inch_punch",
  "Robin Hood/a_hunters_eye",
  "Loki/ragnarok",
  "Geralt/gear_wolf_medallion",
  "Bloody Mary/bloody_requiem",
];
const cards = (scene) => {
  const loader = new THREE.TextureLoader();
  const geo = new THREE.PlaneGeometry(0.19, 0.266);
  const deck = [...cardList, ...cardList.slice(0, 8)];
  const count = deck.length;
  deck.forEach((name, i) => {
    const map = loader.load(
      encodeURI(`${BASE}images/cards/${name}.webp`.replace(/\/{2,}/g, "/")),
    );
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const card = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map,
        roughness: 0.45,
        side: THREE.DoubleSide,
      }),
    );
    const angle = (i / count) * TAU;
    polar(card, angle, R - 0.02, i * 0.004);
    card.rotation.z = angle - Math.PI / 2 - 0.35;
    card.rotateX(-0.15);
    scene.add(card);
  });
};

const pipFace = (n, ink) =>
  canvasTexture(128, 128, (ctx, w) => {
    ctx.fillStyle = "#fbf6ea";
    ctx.fillRect(0, 0, w, w);
    const spots = {
      1: [[0.5, 0.5]],
      2: [
        [0.28, 0.28],
        [0.72, 0.72],
      ],
      3: [
        [0.25, 0.25],
        [0.5, 0.5],
        [0.75, 0.75],
      ],
      4: [
        [0.28, 0.28],
        [0.72, 0.28],
        [0.28, 0.72],
        [0.72, 0.72],
      ],
      5: [
        [0.25, 0.25],
        [0.75, 0.25],
        [0.5, 0.5],
        [0.25, 0.75],
        [0.75, 0.75],
      ],
      6: [
        [0.28, 0.22],
        [0.72, 0.22],
        [0.28, 0.5],
        [0.72, 0.5],
        [0.28, 0.78],
        [0.72, 0.78],
      ],
    }[n];
    ctx.fillStyle = n === 1 ? "#c4152b" : ink;
    spots.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x * w, y * w, n === 1 ? 17 : 11, 0, TAU);
      ctx.fill();
    });
  });

const dice = (scene) => {
  const faces = [1, 6, 2, 5, 3, 4].map(
    (n) =>
      new THREE.MeshPhysicalMaterial({
        map: pipFace(n, "#1b1b22"),
        roughness: 0.25,
        clearcoat: 1,
      }),
  );
  const geo = new RoundedBoxGeometry(0.14, 0.14, 0.14, 3, 0.024);
  const count = 16;
  const parts = [];
  const random = rand(9);
  for (let i = 0; i < count; i += 1) {
    const die = new THREE.Mesh(geo, faces);
    const angle = (i / count) * TAU;
    polar(die, angle, R, 0.02);
    die.rotation.set(random() * TAU, random() * TAU, random() * TAU);
    scene.add(die);
    parts.push({
      die,
      sx: (random() - 0.5) * 0.6,
      sy: (random() - 0.5) * 0.6,
      x: die.rotation.x,
      y: die.rotation.y,
    });
  }
  return (t) => {
    for (const part of parts) {
      part.die.rotation.x = part.x + t * part.sx;
      part.die.rotation.y = part.y + t * part.sy;
    }
  };
};

const spiked = (scene, p) => {
  const iron = new THREE.MeshStandardMaterial({
    color: p.color ?? 0x34373d,
    metalness: 1,
    roughness: 0.42,
  });
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(R - 0.02, 0.06, 32, 220),
    iron,
  );
  band.scale.z = 0.7;
  scene.add(band);
  const spike = new THREE.ConeGeometry(0.026, 0.13, 16);
  spike.translate(0, 0.065, 0);
  const steel = new THREE.MeshStandardMaterial({
    color: p.spike ?? 0xbfc6ce,
    metalness: 1,
    roughness: 0.2,
  });
  const count = 20;
  scene.add(
    ringOf(spike, steel, count, (o, i) => {
      const angle = (i / count) * TAU;
      polar(o, angle, R + 0.025, 0);
      o.rotation.z = angle - Math.PI / 2;
    }),
  );
  const stud = new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI / 2);
  scene.add(
    ringOf(stud, gold(0.28, p.stud ?? 0xb88a3e), count * 2, (o, i) => {
      const angle = (i / (count * 2)) * TAU + Math.PI / (count * 2);
      polar(o, angle, R - 0.02, 0.04);
      o.rotation.x = Math.PI / 2;
      o.scale.setScalar(0.016);
    }),
  );
};

const runeGlyphs = (ctx, w, h, color, glow) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.shadowColor = glow;
  ctx.shadowBlur = 10;
  const random = rand(31);
  const cells = 24;
  for (let c = 0; c < cells; c += 1) {
    const x0 = (c / cells) * w + 10;
    const cw = w / cells - 20;
    ctx.beginPath();
    ctx.moveTo(x0 + cw / 2, h * 0.2);
    ctx.lineTo(x0 + cw / 2, h * 0.8);
    for (let k = 0; k < 2; k += 1) {
      const y = h * (0.25 + random() * 0.4);
      const side = random() > 0.5 ? 1 : -1;
      ctx.moveTo(x0 + cw / 2, y);
      ctx.lineTo(
        x0 + cw / 2 + side * cw * 0.45,
        y + h * (random() > 0.5 ? 0.18 : -0.18),
      );
    }
    ctx.stroke();
  }
};

const runestone = (scene, p) => {
  const map = noiseTexture(1024, 128, (u, v, fbm) => {
    const n = fbm(u * 30, v * 4);
    const k = 70 + n * 70;
    return [k, k * 0.98, k * 0.95];
  });
  const emissiveMap = canvasTexture(1024, 128, (ctx, w, h) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    runeGlyphs(ctx, w, h, "#fff", "#fff");
  });
  emissiveMap.wrapS = THREE.RepeatWrapping;
  const stone = new THREE.MeshStandardMaterial({
    map,
    roughness: 0.92,
    emissive: p.glow ?? 0x37d4ff,
    emissiveMap,
    emissiveIntensity: 1.4,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.09, 40, 240), stone);
  ring.scale.z = 0.55;
  ring.rotation.x = Math.PI;
  scene.add(ring);
  return (t) => {
    stone.emissiveIntensity = 1.1 + Math.sin(t * 1.6) * 0.5;
  };
};

const crown = (scene, p) => {
  const metal = gold(0.18, p.metal ?? 0xf2c35b);
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 32, 220), metal);
  band.scale.z = 0.7;
  scene.add(band);
  const bead = new THREE.SphereGeometry(1, 12, 10);
  scene.add(
    ringOf(bead, metal, 70, (o, i) => {
      polar(o, (i / 70) * TAU, R + 0.062, 0.01);
      o.scale.setScalar(0.012);
    }),
  );
  const spike = new THREE.ConeGeometry(1, 1, 4);
  spike.translate(0, 0.5, 0);
  const spikes = [-0.42, -0.21, 0, 0.21, 0.42];
  spikes.forEach((off, i) => {
    const angle = Math.PI / 2 + off;
    const tall = i === 2 ? 0.16 : i % 2 ? 0.1 : 0.13;
    const s = new THREE.Mesh(spike, metal);
    polar(s, angle, R + 0.04, 0);
    s.rotation.z = angle - Math.PI / 2;
    s.scale.set(0.035, tall, 0.02);
    scene.add(s);
    const tip = new THREE.Mesh(bead, metal);
    polar(tip, angle, R + 0.05 + tall, 0);
    tip.scale.setScalar(0.018);
    scene.add(tip);
  });
  const ruby = new THREE.MeshPhysicalMaterial({
    color: p.gem ?? 0xc4102c,
    roughness: 0,
    clearcoat: 1,
    flatShading: true,
    envMapIntensity: 3,
    emissive: p.gem ?? 0xc4102c,
    emissiveIntensity: 0.2,
  });
  const gemGeo = new THREE.OctahedronGeometry(1, 0);
  [-0.32, 0, 0.32, Math.PI].forEach((off, i) => {
    const angle = Math.PI / 2 + off;
    const g = new THREE.Mesh(gemGeo, ruby);
    polar(g, angle, R, 0.045);
    g.scale.set(i === 1 ? 0.04 : 0.028, i === 1 ? 0.04 : 0.028, 0.02);
    g.rotation.z = angle;
    scene.add(g);
  });
};

const featherTexture = (dark, sheen) =>
  canvasTexture(128, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.02);
    ctx.bezierCurveTo(w * 0.95, h * 0.2, w * 0.9, h * 0.75, w / 2, h * 0.98);
    ctx.bezierCurveTo(w * 0.1, h * 0.75, w * 0.05, h * 0.2, w / 2, h * 0.02);
    ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, sheen);
    g.addColorStop(0.5, dark);
    g.addColorStop(1, "#000");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 5) {
      ctx.beginPath();
      ctx.moveTo(w / 2, y);
      ctx.lineTo(0, y + 26);
      ctx.moveTo(w / 2, y);
      ctx.lineTo(w, y + 26);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(230,230,230,0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.04);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
  });

const feathers = (scene, p) => {
  const map = featherTexture(p.dark || "#121826", p.sheen || "#2d6f8f");
  const material = new THREE.MeshPhysicalMaterial({
    map,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.45,
    iridescence: 0.8,
    iridescenceIOR: 1.5,
  });
  const geo = new THREE.PlaneGeometry(0.12, 0.3);
  geo.translate(0, 0.12, 0);
  const count = 34;
  const random = rand(23);
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * TAU;
    const f = new THREE.Mesh(geo, material);
    polar(f, angle, R - 0.03, i * 0.0015);
    f.rotation.z = angle - Math.PI / 2 - 1.15 + (random() - 0.5) * 0.15;
    f.rotateY((random() - 0.5) * 0.5);
    f.scale.setScalar(0.85 + random() * 0.3);
    scene.add(f);
  }
  const metal = gold(0.25, p.metal ?? 0xc9a24a);
  scene.add(torus(R - 0.085, 0.016, metal, 0.04));
};

export const builders = {
  chain,
  thorns,
  marble,
  rope,
  pearls,
  gems,
  coins,
  cards,
  dice,
  spiked,
  runestone,
  crown,
  feathers,
};
