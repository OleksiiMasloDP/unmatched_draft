import * as THREE from "three";
import { W, H, dpr } from "./shape.js";

const fragment = `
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
}`;

const vertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export default (host) => {
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  renderer.setPixelRatio(dpr());
  renderer.setSize(W, H);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(
    -W / 2,
    W / 2,
    H / 2,
    -H / 2,
    -200,
    200,
  );

  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: new THREE.Vector2(W, H) },
  };
  const ring = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      premultipliedAlpha: true,
    }),
  );
  scene.add(ring);

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  light.position.set(-60, 120, 150);
  scene.add(light);

  const gemGeo = new THREE.IcosahedronGeometry(10, 0);
  const crownGeo = new THREE.OctahedronGeometry(14, 0);
  const gems = [];
  const spots = [
    [-W / 2 + 13, H / 2 - 13, gemGeo, 0xa855f7],
    [W / 2 - 13, H / 2 - 13, gemGeo, 0x22d3ee],
    [-W / 2 + 13, -H / 2 + 13, gemGeo, 0x22d3ee],
    [W / 2 - 13, -H / 2 + 13, gemGeo, 0xa855f7],
    [0, H / 2 - 8, crownGeo, 0xf472b6],
    [0, -H / 2 + 8, crownGeo, 0xf472b6],
  ];
  spots.forEach(([x, y, geo, color], index) => {
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.25,
        metalness: 0.35,
        roughness: 0.15,
        flatShading: true,
      }),
    );
    mesh.position.set(x, y, 50);
    mesh.userData.speed = 0.6 + index * 0.15;
    scene.add(mesh);
    gems.push(mesh);
  });

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const t = clock.getElapsedTime();
    uniforms.uTime.value = t;
    gems.forEach((mesh) => {
      mesh.rotation.x = t * mesh.userData.speed;
      mesh.rotation.y = t * mesh.userData.speed * 1.3;
    });
    renderer.render(scene, camera);
  });

  return () => {
    renderer.setAnimationLoop(null);
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
};
