<template>
  <div class="doom-die" role="status" @click="finish">
    <canvas v-show="!failed" ref="canvas" class="doom-die-canvas" />
    <div v-if="failed" class="doom-die-flat">{{ value || "X" }}</div>
    <div class="doom-die-caption" :class="{ 'is-shown': landed }">
      <span>{{ t("gameDieTitle") }}</span>
      <strong>{{ value || t("gameDieBlank") }}</strong>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useDraftState } from "../composables/useDraftState";

const props = defineProps({
  value: { type: Number, required: true },
  fromTop: { type: Boolean, default: false },
});
const emit = defineEmits(["done"]);
const { t } = useDraftState();

const canvas = ref(null);
const failed = ref(false);
const landed = ref(false);

const THROW_MS = 1500;
const HOLD_MS = 950;
const LOAD_MS = 4000;
const SIZE = 1.9;
const FACE_VALUES = [2, 3, 4, 1, 0, 5];
const BOUNCES = [
  { from: 0, to: 0.42, height: 2.6 },
  { from: 0.42, to: 0.68, height: 1.2 },
  { from: 0.68, to: 0.85, height: 0.45 },
  { from: 0.85, to: 1, height: 0.12 },
];

let renderer = null;
let frame = 0;
let guard = null;
let hold = null;
let closed = false;
const trash = [];

function finish() {
  if (closed) return;
  closed = true;
  emit("done");
}

function land() {
  if (landed.value || closed) return;
  landed.value = true;
  clearTimeout(guard);
  hold = setTimeout(finish, HOLD_MS);
}

function paintFace(value) {
  const size = 512;
  const el = document.createElement("canvas");
  el.width = size;
  el.height = size;
  const ctx = el.getContext("2d");
  const glow = ctx.createRadialGradient(200, 170, 40, 256, 256, 380);
  glow.addColorStop(0, "#ffe873");
  glow.addColorStop(0.6, "#f8cf35");
  glow.addColorStop(1, "#dca21b");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle =
      Math.random() < 0.5 ? "rgba(255,246,180,0.16)" : "rgba(176,112,10,0.12)";
    ctx.beginPath();
    ctx.arc(x, y, 3 + Math.random() * 13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineJoin = "round";
  ctx.lineCap = "butt";
  if (value === 0) {
    const cross = (color, width, reach) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(256 - reach, 256 - reach);
      ctx.lineTo(256 + reach, 256 + reach);
      ctx.moveTo(256 + reach, 256 - reach);
      ctx.lineTo(256 - reach, 256 + reach);
      ctx.stroke();
    };
    cross("#7d0d0d", 112, 122);
    cross("#d8201d", 88, 116);
  } else {
    ctx.font = '900 320px "Arial Black", Impact, "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const box = ctx.measureText(String(value));
    const y =
      256 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
    ctx.strokeStyle = "#7d0d0d";
    ctx.lineWidth = 22;
    ctx.strokeText(String(value), 256, y);
    ctx.fillStyle = "#d8201d";
    ctx.fillText(String(value), 256, y);
    ctx.fillRect(136, 72, 240, 14);
    ctx.fillRect(136, 426, 240, 14);
  }
  return el;
}

async function start() {
  const [THREE, { RoundedBoxGeometry }] = await Promise.all([
    import("three"),
    import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
  ]);
  if (closed || !canvas.value) return;

  renderer = new THREE.WebGLRenderer({
    canvas: canvas.value,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  const resize = () => {
    const width = canvas.value?.clientWidth || 1;
    const height = canvas.value?.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const distance = width < 520 ? 17 : 14;
    camera.position.set(0, -distance * 0.42, distance * 0.9);
    camera.lookAt(0, 0, 0.5);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);
  trash.push(() => window.removeEventListener("resize", resize));

  scene.add(new THREE.AmbientLight(0xffffff, 1.35));
  const key = new THREE.DirectionalLight(0xfff3d0, 2.3);
  key.position.set(-4, -3, 9);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff6ad5, 1.1);
  rim.position.set(6, 5, 2);
  scene.add(rim);

  const geometry = new RoundedBoxGeometry(SIZE, SIZE, SIZE, 5, 0.24);
  const materials = FACE_VALUES.map((value) => {
    const map = new THREE.CanvasTexture(paintFace(value));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const material = new THREE.MeshStandardMaterial({
      map,
      roughness: 0.42,
      metalness: 0.04,
    });
    trash.push(() => {
      map.dispose();
      material.dispose();
    });
    return material;
  });
  const die = new THREE.Mesh(geometry, materials);
  scene.add(die);
  trash.push(() => geometry.dispose());

  const shade = document.createElement("canvas");
  shade.width = 128;
  shade.height = 128;
  const brush = shade.getContext("2d");
  const blur = brush.createRadialGradient(64, 64, 8, 64, 64, 64);
  blur.addColorStop(0, "rgba(0,0,0,0.75)");
  blur.addColorStop(1, "rgba(0,0,0,0)");
  brush.fillStyle = blur;
  brush.fillRect(0, 0, 128, 128);
  const shadowMap = new THREE.CanvasTexture(shade);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowMap,
    transparent: true,
    depthWrite: false,
  });
  const shadowGeometry = new THREE.PlaneGeometry(SIZE * 2, SIZE * 2);
  const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  scene.add(shadow);
  trash.push(() => {
    shadowMap.dispose();
    shadowMaterial.dispose();
    shadowGeometry.dispose();
  });

  const turns = [
    [0, -Math.PI / 2, 0],
    [0, Math.PI / 2, 0],
    [Math.PI / 2, 0, 0],
    [-Math.PI / 2, 0, 0],
    [0, 0, 0],
    [0, Math.PI, 0],
  ];
  const turn = turns[FACE_VALUES.indexOf(props.value)];
  const target = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(0, 0, 1), (Math.random() - 0.5) * 0.5)
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)));

  const side = Math.random() < 0.5 ? -1 : 1;
  const wide = 5.5 * camera.aspect;
  const origin = new THREE.Vector3(
    side * Math.min(wide, 10),
    props.fromTop ? 6 : -6,
    0,
  );
  const spinAxis = new THREE.Vector3(origin.y, -origin.x, 0)
    .normalize()
    .add(new THREE.Vector3(0, 0, 0.35))
    .normalize();
  const spin = new THREE.Quaternion();
  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const total = reduced ? 1 : THROW_MS;
  const begin = performance.now();

  const tick = (now) => {
    const time = Math.min(1, Math.max(0, (now - begin) / total));
    const eased = 1 - Math.pow(1 - time, 2.4);
    const hop = BOUNCES.find((item) => time >= item.from && time <= item.to);
    const part = hop ? (time - hop.from) / (hop.to - hop.from) : 1;
    const lift = hop ? 4 * hop.height * part * (1 - part) : 0;
    spin.setFromAxisAngle(spinAxis, Math.pow(1 - time, 1.7) * Math.PI * 5);
    die.quaternion.copy(spin).multiply(target);
    const tumble = Math.sin(Math.min(1, (1 - time) * 4) * Math.PI) * 0.35;
    die.position.set(
      origin.x * (1 - eased),
      origin.y * (1 - eased),
      SIZE / 2 + lift + Math.max(0, tumble) * (time < 1 ? 1 : 0),
    );
    shadow.position.set(die.position.x, die.position.y, 0.01);
    shadow.scale.setScalar(1 + lift * 0.18);
    shadowMaterial.opacity = Math.max(0.25, 1 - lift * 0.28);
    renderer.render(scene, camera);
    if (time < 1) frame = requestAnimationFrame(tick);
    else land();
  };
  frame = requestAnimationFrame(tick);
}

onMounted(async () => {
  guard = setTimeout(land, LOAD_MS);
  try {
    await start();
  } catch {
    failed.value = true;
    land();
  }
});

onBeforeUnmount(() => {
  closed = true;
  clearTimeout(guard);
  clearTimeout(hold);
  cancelAnimationFrame(frame);
  for (const drop of trash) drop();
  renderer?.dispose();
  renderer = null;
});
</script>

<style scoped>
.doom-die {
  position: fixed;
  inset: 0;
  z-index: 4000;
  overflow: hidden;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(34, 12, 52, 0.45),
    rgba(6, 4, 16, 0.78)
  );
  cursor: pointer;
}

.doom-die-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.doom-die-flat {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  place-items: center;
  width: 130px;
  height: 130px;
  border-radius: 22px;
  background: #f8cf35;
  color: #d8201d;
  font-size: 84px;
  font-weight: 900;
  transform: translate(-50%, -50%);
}

.doom-die-caption {
  position: absolute;
  right: 0;
  bottom: 18%;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0 16px;
  color: #fff;
  text-align: center;
  opacity: 0;
  transform: translateY(10px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.doom-die-caption.is-shown {
  opacity: 1;
  transform: none;
}

.doom-die-caption span {
  font-size: 14px;
  opacity: 0.85;
}

.doom-die-caption strong {
  color: #ffd93b;
  font-size: 30px;
  font-weight: 900;
  line-height: 1.1;
}
</style>
