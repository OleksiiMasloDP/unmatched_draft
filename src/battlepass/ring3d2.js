import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { frameIcons } from "./frameIcons.js";

const TAU = Math.PI * 2;

const metal = (color, roughness = 0.24, emissive = 0x000000, glow = 1) =>
  new THREE.MeshStandardMaterial({
    color,
    metalness: 0.9,
    roughness,
    emissive,
    emissiveIntensity: glow,
    side: THREE.DoubleSide,
  });

const shapes = new Map();

const iconGeometry = (name) => {
  if (!shapes.has(name)) {
    const parsed = new SVGLoader().parse(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="${frameIcons[name]}"/></svg>`,
    );
    const geometry = new THREE.ExtrudeGeometry(
      parsed.paths.flatMap((path) => SVGLoader.createShapes(path)),
      {
        depth: 34,
        bevelEnabled: true,
        bevelThickness: 14,
        bevelSize: 5,
        bevelSegments: 3,
        curveSegments: 8,
      },
    );
    geometry.center();
    geometry.rotateX(Math.PI);
    geometry.scale(1 / 512, 1 / 512, 1 / 512);
    shapes.set(name, geometry);
  }
  return shapes.get(name);
};

const emblem = (parent, name, material, size, x = 0, y = 0, z = 0.2) => {
  const holder = new THREE.Group();
  const mesh = new THREE.Mesh(iconGeometry(name), material);
  mesh.scale.setScalar(size);
  holder.add(mesh);
  holder.position.set(x, y, z);
  parent.add(holder);
  return holder;
};

const torus = (parent, radius, tube, material, z = 0) => {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 20, 160),
    material,
  );
  mesh.position.z = z;
  parent.add(mesh);
  return mesh;
};

const medal = (parent, name, face, rim, icon, x, y, size) => {
  const group = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(size, size, 0.05, 48),
    face,
  );
  disc.rotation.x = Math.PI / 2;
  group.add(disc);
  torus(group, size, size * 0.11, rim, 0.02);
  emblem(group, name, icon, size * 1.55, 0, 0, 0.07);
  group.position.set(x, y, 0.16);
  parent.add(group);
  return group;
};

const strand = (parent, material, radius, thick, wave, turns, phase) => {
  class Wave extends THREE.Curve {
    getPoint(t, target = new THREE.Vector3()) {
      const a = t * TAU;
      const w = a * turns + phase;
      const r = radius + Math.sin(w) * wave;
      return target.set(Math.cos(a) * r, Math.sin(a) * r, Math.cos(w) * wave);
    }
  }
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(new Wave(), 360, thick, 10, true),
    material,
  );
  parent.add(mesh);
  return mesh;
};

let dotMap = null;
const dot = () => {
  if (!dotMap) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    const fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, "rgba(255,255,255,1)");
    fill.addColorStop(0.35, "rgba(255,255,255,0.75)");
    fill.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 64, 64);
    dotMap = new THREE.CanvasTexture(canvas);
  }
  return dotMap;
};

const spark = (parent, color, size, opacity = 1) => {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: dot(),
      color,
      opacity,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  sprite.scale.setScalar(size);
  parent.add(sprite);
  return sprite;
};

const at = (object, angle, radius, z = object.position.z) =>
  object.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, z);

const times = (count, make) =>
  Array.from({ length: count }, (_, i) => make(i, (i / count) * TAU));

const masks = (scene, p) => {
  const gold = metal(p.dark ? 0x23232c : 0xf0c255, 0.2);
  const silk = metal(p.dark ? 0x8d0f24 : 0xb8142c, 0.45);
  const a = strand(scene, gold, 0.74, 0.022, 0.05, 9, 0);
  const b = strand(scene, silk, 0.74, 0.03, 0.05, 9, Math.PI);
  const main = medal(
    scene,
    p.dark ? "duality-mask" : "drama-masks",
    silk,
    gold,
    metal(p.dark ? 0xff3650 : 0xffe9a8, 0.18, p.dark ? 0x80001a : 0x3a2600),
    0,
    -0.72,
    0.24,
  );
  const sparks = times(8, () =>
    spark(scene, p.dark ? 0x9b6bff : 0xffe08a, 0.07),
  );
  return (t) => {
    a.rotation.z = t * 0.25;
    b.rotation.z = t * 0.25;
    main.rotation.y = Math.sin(t * 0.9) * 0.45;
    sparks.forEach((item, i) => {
      at(item, i * 0.79 - t * 0.5, 0.86, 0.1);
      item.material.opacity = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i));
    });
  };
};

const wings = (scene, p) => {
  const band = metal(p.dark ? 0x2a0a10 : 0xf6d27a, 0.2);
  torus(scene, 0.62, 0.032, band);
  torus(scene, 0.665, 0.008, metal(p.dark ? 0xff2d3d : 0xffffff, 0.3));
  const skin = p.dark
    ? metal(0x7a0b18, 0.38, 0x240006)
    : metal(0xf4f1ff, 0.3, 0x2a2a40);
  const name = p.dark ? "bat-wing" : "feathered-wing";
  const pair = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.55, 0.05, -0.1);
    const wing = emblem(pivot, name, skin, 0.66, side * 0.18, 0.12, 0);
    wing.scale.x = -side;
    scene.add(pivot);
    return { pivot, side };
  });
  const crest = p.dark
    ? emblem(scene, "evil-bat", metal(0xff2d3d, 0.3, 0x55000a), 0.3, 0, -0.68)
    : torus(scene, 0.22, 0.025, metal(0xffe39a, 0.15, 0x7a5200), 0.1);
  if (!p.dark) {
    crest.position.set(0, 0.8, 0.1);
    crest.rotation.x = 1.2;
  }
  return (t) => {
    const flap = Math.sin(t * (p.dark ? 3.2 : 1.8)) * 0.16;
    pair.forEach(({ pivot, side }) => {
      pivot.rotation.z = side * flap;
      pivot.rotation.y = side * flap * 1.4;
    });
    if (p.dark) crest.rotation.y = Math.sin(t * 2) * 0.35;
    else crest.position.y = 0.8 + Math.sin(t * 2) * 0.025;
  };
};

const birds = (scene, p) => {
  const band = metal(p.dark ? 0x17171f : 0xdfe8f5, 0.25);
  torus(scene, 0.72, 0.028, band);
  torus(scene, 0.77, 0.008, metal(p.dark ? 0x8a4bff : 0xf2c35b));
  const body = p.dark
    ? metal(0x4a3d78, 0.22, 0x1a0c38)
    : metal(0xffffff, 0.3, 0x3a4050);
  const flock = times(3, () =>
    emblem(scene, p.dark ? "raven" : "dove", body, 0.4),
  );
  const feathers = times(14, () =>
    spark(scene, p.dark ? 0x6d35c9 : 0xcfe6ff, 0.06),
  );
  return (t) => {
    flock.forEach((bird, i) => {
      const angle = (i / 3) * TAU + t * (p.dark ? 0.9 : 0.55);
      at(bird, angle, 0.76, 0.2);
      bird.rotation.z = angle + Math.PI / 2 - Math.PI;
      bird.scale.y = 1 + Math.sin(t * 8 + i * 2) * 0.16;
    });
    feathers.forEach((item, i) => {
      const angle = (i / 14) * TAU + t * 0.2;
      at(item, angle, 0.82 + Math.sin(t * 1.5 + i * 3) * 0.08, 0.05);
    });
  };
};

const hoodwolf = (scene, p) => {
  const cloth = metal(p.dark ? 0x4a3a33 : 0xc0101f, 0.6);
  const silver = metal(p.dark ? 0xb9c0cc : 0xf2c35b, 0.25);
  const braid = [0, 1, 2].map((i) =>
    strand(scene, i === 1 ? silver : cloth, 0.72, 0.028, 0.035, 14, i * 2.09),
  );
  if (p.dark) {
    const fur = new THREE.ConeGeometry(0.028, 0.14, 6);
    times(64, (i, angle) => {
      const spike = new THREE.Mesh(fur, i % 3 ? cloth : silver);
      at(spike, angle, 0.81, -0.02);
      spike.rotation.z = angle - Math.PI / 2 - 0.35;
      scene.add(spike);
    });
  }
  const head = medal(
    scene,
    p.dark ? "wolf-head" : "hood",
    metal(p.dark ? 0x14141a : 0x7a0712, 0.4),
    silver,
    p.dark ? metal(0xd5dae4, 0.22, 0x161a22) : metal(0xff3a48, 0.3, 0x4a0008),
    0,
    0.72,
    0.24,
  );
  const eyes = p.dark ? times(2, () => spark(scene, 0xff3b1f, 0.09)) : [];
  return (t) => {
    braid.forEach((item) => (item.rotation.z = Math.sin(t * 0.5) * 0.25));
    head.rotation.y = Math.sin(t * 0.8) * 0.4;
    eyes.forEach((eye, i) => {
      eye.position.set(
        (i ? 0.055 : -0.035) + Math.sin(t * 0.8) * 0.03,
        0.76,
        0.36,
      );
      eye.material.opacity = 0.5 + 0.5 * Math.sin(t * 4);
    });
  };
};

const flasks = (scene, p) => {
  const liquid = p.dark ? 0x8cff1a : 0x27e0d0;
  const juice = metal(liquid, 0.15, liquid, 0.55);
  juice.metalness = 0.2;
  const inner = strand(scene, juice, 0.74, 0.04, 0.012, 7, 0);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.05,
    clearcoat: 1,
    transparent: true,
    opacity: 0.22,
  });
  torus(scene, 0.74, 0.085, glass);
  const brass = metal(0xc89545, 0.28);
  times(8, (i, angle) => {
    const clamp = torus(scene, 0.095, 0.014, brass);
    at(clamp, angle + 0.39, 0.74, 0);
    clamp.rotation.set(Math.PI / 2, 0, 0);
    clamp.rotation.z = angle + 0.39;
  });
  const flask = medal(
    scene,
    p.dark ? "bubbling-flask" : "round-bottom-flask",
    metal(0x101820, 0.4),
    brass,
    juice,
    0,
    -0.72,
    0.23,
  );
  const bubbles = times(18, () =>
    spark(scene, p.dark ? 0xeaffb0 : 0xdcffff, 0.05),
  );
  return (t) => {
    inner.rotation.z = -t * (p.dark ? 0.9 : 0.3);
    flask.rotation.y = Math.sin(t) * 0.35;
    bubbles.forEach((item, i) => {
      const k = (t * (p.dark ? 0.45 : 0.2) + i / 18) % 1;
      const side = i % 2 ? 1 : -1;
      at(
        item,
        -Math.PI / 2 + side * k * Math.PI,
        0.74 + Math.sin(i * 7 + t * 3) * 0.03,
        0.12,
      );
      item.scale.setScalar(0.025 + k * (p.dark ? 0.08 : 0.04));
    });
  };
};

const roses = (scene, p) => {
  const vine = metal(p.dark ? 0x1b1412 : 0x2f7d3a, 0.5);
  const stems = [0, 1].map((i) =>
    strand(scene, vine, 0.73, 0.022, 0.05, 8, i * Math.PI),
  );
  const thorn = new THREE.ConeGeometry(0.016, 0.085, 8);
  const thornMetal = metal(p.dark ? 0x8a1420 : 0x69b56a, 0.4);
  times(p.dark ? 40 : 18, (i, angle) => {
    const mesh = new THREE.Mesh(thorn, thornMetal);
    const out = i % 2 ? 1 : -1;
    at(mesh, angle, 0.73 + out * 0.085, 0);
    mesh.rotation.z = angle - (Math.PI / 2) * out + 0.5;
    scene.add(mesh);
  });
  const bloom = p.dark
    ? metal(0xd9d2c2, 0.35)
    : metal(0xe0103a, 0.35, 0x4a0010);
  const heads = [
    [0, -0.73, 0.34],
    [-0.57, 0.48, 0.23],
    [0.66, 0.34, 0.19],
  ].map(([x, y, size]) =>
    emblem(scene, p.dark ? "death-skull" : "rose", bloom, size, x, y),
  );
  const petals = times(12, () =>
    spark(scene, p.dark ? 0x7a0a14 : 0xff7aa2, 0.06),
  );
  return (t) => {
    stems.forEach((item) => (item.rotation.z = Math.sin(t * 0.4) * 0.15));
    heads.forEach((item, i) => {
      item.rotation.y = Math.sin(t * 0.9 + i) * 0.5;
    });
    petals.forEach((item, i) => {
      const k = (t * 0.18 + i / 12) % 1;
      item.position.set(Math.sin(i * 12.9) * 0.9, 0.9 - k * 1.8, 0.25);
      item.material.opacity = Math.sin(k * Math.PI);
    });
  };
};

const sunmoon = (scene, p) => {
  const main = metal(
    p.dark ? 0xc7d2ea : 0xf4b93c,
    0.18,
    p.dark ? 0x101830 : 0x3a2200,
  );
  torus(scene, 0.72, 0.035, main);
  torus(scene, 0.665, 0.009, main);
  const crown = new THREE.Group();
  if (!p.dark) {
    const ray = new THREE.ConeGeometry(0.04, 0.2, 4);
    times(24, (i, angle) => {
      const mesh = new THREE.Mesh(ray, main);
      mesh.scale.y = i % 2 ? 0.55 : 1;
      at(mesh, angle, i % 2 ? 0.8 : 0.84, 0);
      mesh.rotation.z = angle - Math.PI / 2;
      crown.add(mesh);
    });
  }
  scene.add(crown);
  const stars = p.dark
    ? times(11, (i, angle) => {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.035 + (i % 3) * 0.014),
          metal(0xffffff, 0.1, 0x8899ff, 0.8),
        );
        at(star, angle + 0.9, 0.85 + (i % 2) * 0.06, 0.05);
        scene.add(star);
        return star;
      })
    : [];
  const orb = medal(
    scene,
    p.dark ? "moon" : "sun",
    metal(p.dark ? 0x141a3a : 0x8a3b00, 0.4),
    main,
    main,
    0,
    0.72,
    0.23,
  );
  return (t) => {
    crown.rotation.z = t * 0.18;
    orb.rotation.y = Math.sin(t * 0.7) * 0.5;
    stars.forEach((star, i) => {
      star.rotation.y = t * 2 + i;
      star.scale.setScalar(0.7 + 0.4 * Math.abs(Math.sin(t * 2.2 + i * 1.7)));
    });
  };
};

const candles = (scene, p) => {
  const holder = metal(p.dark ? 0x1d1d22 : 0xd9a441, 0.28);
  torus(scene, 0.72, 0.03, holder);
  torus(scene, 0.66, 0.012, holder);
  const wax = metal(p.dark ? 0x2a2630 : 0xf5ead0, 0.65);
  wax.metalness = 0.1;
  const outer = p.dark ? 0x27ffb0 : 0xff7a1a;
  const inner = p.dark ? 0xd8fff0 : 0xfff0a0;
  const list = times(9, (i) => {
    const angle = -Math.PI / 2 + ((i - 4) / 9) * 4.4;
    const height = 0.1 + (i % 3) * 0.035;
    const x = Math.cos(angle) * 0.76;
    const y = Math.sin(angle) * 0.76;
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.036, height, 16),
      wax,
    );
    body.position.set(x, y + height / 2, 0.15);
    scene.add(body);
    return {
      x,
      y: y + height,
      big: spark(scene, outer, 0.18, 0.8),
      core: spark(scene, inner, 0.08),
    };
  });
  const top = emblem(
    scene,
    p.dark ? "candle-skull" : "candlebright",
    p.dark ? metal(0xcfd6d0, 0.35, 0x06281c) : holder,
    0.3,
    0,
    0.74,
  );
  return (t) => {
    top.rotation.y = Math.sin(t * 0.8) * 0.4;
    list.forEach((candle, i) => {
      const lick = Math.sin(t * 9 + i * 2.3) * 0.5 + Math.sin(t * 15 + i) * 0.5;
      candle.big.position.set(candle.x + lick * 0.008, candle.y + 0.05, 0.25);
      candle.big.scale.set(0.14 + lick * 0.02, 0.22 + lick * 0.05, 1);
      candle.core.position.set(candle.x, candle.y + 0.035, 0.3);
    });
  };
};

const spiders = (scene, p) => {
  const silk = metal(p.dark ? 0x7d1220 : 0xdbe6f5, 0.35);
  [0.66, 0.76, 0.86, 0.95].forEach((radius, k) => {
    class Sag extends THREE.Curve {
      getPoint(t, target = new THREE.Vector3()) {
        const a = t * TAU;
        const r = radius - Math.sin(((t * 16) % 1) * Math.PI) * 0.03;
        return target.set(Math.cos(a) * r, Math.sin(a) * r, -0.02 * k);
      }
    }
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(new Sag(), 320, 0.006, 6, true),
        silk,
      ),
    );
  });
  times(16, (i, angle) => {
    const spoke = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6),
      silk,
    );
    at(spoke, angle, 0.8, -0.04);
    spoke.rotation.z = angle - Math.PI / 2;
    scene.add(spoke);
  });
  const skin = p.dark ? metal(0x0b0b0f, 0.12, 0x1a0000) : metal(0xaebbd0, 0.2);
  const main = emblem(scene, "spider-alt", skin, p.dark ? 0.44 : 0.2);
  const mark = p.dark ? spark(scene, 0xff1830, 0.1) : null;
  const dew = times(10, (i, angle) => {
    const drop = spark(scene, p.dark ? 0xff4050 : 0xffffff, 0.055);
    at(drop, angle * 3.1, 0.66 + (i % 4) * 0.097, 0.05);
    return drop;
  });
  return (t) => {
    const angle = -Math.PI / 2 + Math.sin(t * 0.45) * 1.9;
    at(main, angle, 0.76, 0.2);
    main.rotation.z = angle + Math.PI / 2 + Math.sin(t * 7) * 0.05;
    if (mark) {
      at(mark, angle, 0.75, 0.34);
      mark.material.opacity = 0.6 + 0.4 * Math.sin(t * 5);
    }
    dew.forEach((drop, i) => {
      drop.material.opacity = Math.abs(Math.sin(t * 1.3 + i * 2));
    });
  };
};

const hearts = (scene, p) => {
  const band = metal(p.dark ? 0x25070c : 0xf2c35b, 0.22);
  const blood = metal(
    p.dark ? 0xff1f38 : 0xe8304f,
    0.18,
    p.dark ? 0x6a0010 : 0x30000a,
  );
  torus(scene, 0.72, 0.03, band);
  const pulse = torus(scene, 0.77, 0.01, blood);
  const main = emblem(
    scene,
    p.dark ? "broken-heart" : "hearts",
    blood,
    0.44,
    0,
    -0.7,
  );
  const drops = times(16, () =>
    spark(scene, p.dark ? 0xff2038 : 0xff90a8, 0.07),
  );
  return (t) => {
    const beat = (t * (p.dark ? 2.2 : 1.1)) % 1;
    const kick =
      Math.exp(-(((beat - 0.1) * 12) ** 2)) +
      0.7 * Math.exp(-(((beat - 0.32) * 12) ** 2));
    main.scale.setScalar(1 + kick * 0.18);
    pulse.scale.setScalar(1 + kick * 0.05);
    main.rotation.y = Math.sin(t * 0.8) * 0.3;
    drops.forEach((item, i) => {
      at(item, (i / 16) * TAU + t * 0.25, 0.83 + kick * 0.09, 0.1);
      item.material.opacity = 0.25 + kick * 0.75;
    });
  };
};

const helix = (scene, p) => {
  const one = metal(p.dark ? 0x101014 : 0xf2f0ff, 0.15);
  const two = metal(
    p.dark ? 0xd0102a : 0xf2c35b,
    0.18,
    p.dark ? 0x50000c : 0x201400,
  );
  const group = new THREE.Group();
  strand(group, one, 0.76, 0.034, 0.09, 6, 0);
  strand(group, two, 0.76, 0.034, 0.09, 6, Math.PI);
  const rung = new THREE.CylinderGeometry(0.008, 0.008, 1, 6);
  times(48, (i, angle) => {
    const length = Math.abs(Math.sin(angle * 6)) * 0.18;
    const mesh = new THREE.Mesh(rung, i % 2 ? one : two);
    at(mesh, angle, 0.76, 0);
    mesh.scale.y = Math.max(0.001, length);
    mesh.rotation.z = angle - Math.PI / 2;
    group.add(mesh);
  });
  scene.add(group);
  const orbs = times(2, (i) =>
    spark(
      scene,
      i ? (p.dark ? 0xff3048 : 0xffd060) : p.dark ? 0x7030ff : 0xbfe0ff,
      0.22,
    ),
  );
  return (t) => {
    group.rotation.z = t * (p.dark ? -0.45 : 0.25);
    orbs.forEach((orb, i) => at(orb, t * 1.3 + i * Math.PI, 0.76, 0.2));
  };
};

const unseen = (scene, p) => {
  const linen = metal(p.dark ? 0x34506a : 0xe8dcc0, 0.75);
  linen.metalness = 0.15;
  const wraps = [0, 1, 2].map((i) => {
    const group = new THREE.Group();
    const band = strand(
      group,
      linen,
      0.74,
      0.036,
      p.dark ? 0.09 : 0.035,
      3 + i,
      i * 2.1,
    );
    band.scale.z = 0.25;
    if (p.dark) {
      linen.transparent = true;
      linen.opacity = 0.4;
    }
    scene.add(group);
    return group;
  });
  const felt = metal(p.dark ? 0x05060a : 0x222632, 0.5);
  const rim = metal(
    p.dark ? 0x6fd8ff : 0xf2c35b,
    0.15,
    p.dark ? 0x104a66 : 0x000000,
  );
  const hat = emblem(scene, "top-hat", felt, 0.42, 0, 0.74);
  const band = torus(scene, 0.665, 0.01, rim);
  const glasses = emblem(scene, "sunglasses", rim, 0.4, 0, -0.74);
  const mist = times(14, () =>
    spark(scene, p.dark ? 0x9fdcff : 0xffffff, 0.2, 0.25),
  );
  return (t) => {
    wraps.forEach((item, i) => {
      item.rotation.z = t * (0.25 + i * 0.12) * (i % 2 ? -1 : 1);
    });
    hat.position.y = 0.74 + Math.sin(t * 1.4) * 0.04;
    hat.rotation.z = Math.sin(t * 0.7) * 0.15;
    glasses.position.y = -0.74 - Math.sin(t * 1.4) * 0.025;
    band.scale.setScalar(1 + Math.sin(t * 2) * 0.006);
    mist.forEach((item, i) => {
      at(item, (i / 14) * TAU - t * 0.2, 0.8 + Math.sin(t + i) * 0.07, -0.05);
    });
  };
};

const eyes = (scene, p) => {
  const band = metal(p.dark ? 0x120818 : 0xbfc8d8, 0.3);
  torus(scene, 0.72, 0.055, band);
  torus(scene, 0.8, 0.008, metal(p.dark ? 0x8a2bff : 0xf2c35b));
  const lid = p.dark ? metal(0xffd21f, 0.2, 0x8a5a00) : metal(0x2f3a52, 0.35);
  const list = times(7, (i, angle) => {
    const eye = emblem(
      scene,
      p.dark ? "eyeball" : "semi-closed-eye",
      lid,
      i % 2 ? 0.25 : 0.33,
    );
    at(eye, angle - Math.PI / 2, 0.75, 0.17);
    const glow = p.dark ? spark(scene, 0xff7a00, 0.24, 0.45) : null;
    if (glow) at(glow, angle - Math.PI / 2, 0.75, 0.1);
    return { eye, glow };
  });
  return (t) => {
    list.forEach(({ eye, glow }, i) => {
      const blink = Math.pow(Math.max(0, Math.sin(t * 0.9 + i * 2.4)), 40);
      eye.scale.y = 1 - blink * 0.92;
      if (glow) glow.material.opacity = 0.5 * (1 - blink);
    });
  };
};

const flutter = (scene, p) => {
  const band = metal(p.dark ? 0x2a1c2e : 0xf2c35b, 0.25);
  strand(scene, band, 0.71, 0.014, 0.025, 5, 0);
  strand(scene, band, 0.71, 0.014, 0.025, 5, Math.PI);
  const skins = p.dark
    ? [metal(0x7b45c9, 0.3, 0x24104a), metal(0xc2184a, 0.35, 0x40000f)]
    : [metal(0x38c8ff, 0.2, 0x063a66), metal(0xffb02e, 0.25, 0x4a2600)];
  const swarm = times(6, (i) =>
    emblem(
      scene,
      p.dark ? "evil-bat" : "butterfly",
      skins[i % 2],
      0.3 + (i % 3) * 0.06,
    ),
  );
  const dust = times(16, () =>
    spark(scene, p.dark ? 0x9a4bff : 0xbdf0ff, 0.05),
  );
  return (t) => {
    swarm.forEach((item, i) => {
      const dir = i % 2 ? -1 : 1;
      const angle = (i / 6) * TAU + t * dir * (0.3 + (i % 3) * 0.12);
      at(item, angle, 0.76 + Math.sin(t * 1.7 + i * 2) * 0.08, 0.2 + i * 0.01);
      item.rotation.z = angle + (dir > 0 ? 0 : Math.PI);
      item.scale.x = 0.45 + 0.55 * Math.abs(Math.sin(t * (p.dark ? 9 : 6) + i));
    });
    dust.forEach((item, i) => {
      at(item, i * 1.9 + t * 0.3, 0.72 + ((i * 0.137 + t * 0.08) % 0.24), 0.05);
    });
  };
};

export const builders2 = {
  masks,
  wings,
  birds,
  hoodwolf,
  flasks,
  roses,
  sunmoon,
  candles,
  spiders,
  hearts,
  helix,
  unseen,
  eyes,
  flutter,
};
