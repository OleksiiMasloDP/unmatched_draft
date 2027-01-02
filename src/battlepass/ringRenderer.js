import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { COMMON, VERTEX, shaders } from "./ringShaders.js";
import { shaders2 } from "./ringShaders2.js";
import { builders } from "./ring3d.js";
import { ornateShaders } from "./ringOrnate.js";
import { canvasDesigns } from "./ringCanvas.js";
import { canvasDesigns2 } from "./ringCanvas2.js";

const MAX = 512;
let renderer = null;
let camera = null;
let quad = null;
let env = null;
const shaderMaterials = new Map();
const models = new Map();
const targets = new Set();
let frame = 0;
let tickCount = 0;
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
  renderer.setSize(MAX, MAX, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setScissorTest(true);
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -5, 5);
  camera.position.z = 2;
  quad = new THREE.Scene();
  quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2)));
  const pmrem = new THREE.PMREMGenerator(renderer);
  env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return true;
};

const vec = (value) => {
  if (Array.isArray(value)) return new THREE.Vector3(...value);
  const color = new THREE.Color(value || "#ffffff");
  return new THREE.Vector3(color.r, color.g, color.b);
};

const shaderFor = (def) => {
  if (!shaderMaterials.has(def.id)) {
    const [c1, c2, c3] = def.c || [];
    shaderMaterials.set(
      def.id,
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader:
          COMMON +
          (shaders[def.name] || shaders2[def.name] || ornateShaders[def.name]),
        uniforms: {
          uTime: { value: 0 },
          uDark: { value: def.dark ? 1 : 0 },
          uC1: { value: vec(c1) },
          uC2: { value: vec(c2) },
          uC3: { value: vec(c3) },
        },
        transparent: true,
        toneMapped: false,
      }),
    );
  }
  return shaderMaterials.get(def.id);
};

const modelFor = (def) => {
  if (!models.has(def.id)) {
    const scene = new THREE.Scene();
    scene.environment = env;
    scene.environmentIntensity = 1.1;
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);
    const update = builders[def.name](root, def.params || {});
    models.set(def.id, { scene, key, update });
  }
  return models.get(def.id);
};

const paint = ({ canvas, ctx, def, offset }, time) => {
  const half = canvas.width / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(half / 1000, 0, 0, half / 1000, half, half);
  (canvasDesigns[def.name] || canvasDesigns2[def.name])(
    ctx,
    time + offset,
    Boolean(def.dark),
  );
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(0, 0, 716, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
};

const draw = (target, time) => {
  const { canvas, kind, def } = target;
  if (kind === "canvas") {
    paint(target, time);
    return;
  }
  const size = Math.min(MAX, canvas.width);
  renderer.setViewport(0, 0, size, size);
  renderer.setScissor(0, 0, size, size);
  renderer.clear();
  const t = time + target.offset;
  if (kind === "shader") {
    const material = shaderFor(def);
    material.uniforms.uTime.value = t;
    quad.children[0].material = material;
    renderer.render(quad, camera);
  } else {
    const { scene, key, update } = modelFor(def);
    if (update) update(t);
    const sweep = t * 0.35;
    key.position.set(Math.cos(sweep) * 2, Math.sin(sweep) * 2, 2.5);
    scene.environmentRotation.set(0.3 * Math.sin(t * 0.2), t * 0.15, 0);
    renderer.render(scene, camera);
  }
  const ctx = target.ctx;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    renderer.domElement,
    0,
    MAX - size,
    size,
    size,
    0,
    0,
    canvas.width,
    canvas.height,
  );
};

const tick = () => {
  frame = targets.size ? requestAnimationFrame(tick) : 0;
  const time = (performance.now() - start) / 1000;
  tickCount += 1;
  for (const target of targets) {
    if (!target.visible || !target.canvas.isConnected) continue;
    if (tickCount % target.every) continue;
    draw(target, time);
  }
};

let observer = null;
const watch = (target) => {
  if (typeof IntersectionObserver === "undefined") {
    target.visible = true;
    return;
  }
  if (!observer) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const found = [...targets].find((item) => item.canvas === entry.target);
        if (found) found.visible = entry.isIntersecting;
      }
    });
  }
  observer.observe(target.canvas);
};

export const attachRing = (canvas, def) => {
  if (!def || !setup()) return () => {};
  const target = {
    canvas,
    kind: def.kind,
    def,
    every: canvas.width > 300 ? 1 : def.kind === "shader" ? 2 : 3,
    ctx: canvas.getContext("2d"),
    offset: Math.random() * 10,
    visible: false,
  };
  targets.add(target);
  watch(target);
  if (!frame) frame = requestAnimationFrame(tick);
  return () => {
    targets.delete(target);
    observer?.unobserve(canvas);
  };
};
