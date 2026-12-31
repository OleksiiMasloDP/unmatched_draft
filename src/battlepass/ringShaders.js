export const COMMON = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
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
float band(float r, float a, float b, float soft) {
  return smoothstep(a - soft, a, r) * (1.0 - smoothstep(b, b + soft, r));
}
float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
const float RI = 0.76;
const float RO = 0.93;
`;

export const VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

export const shaders = {
  fire: `
float fireN(float a, float r) {
  vec2 q = vec2(a * 3.0, r * 6.0 - uTime * 1.6);
  return fbm(q + fbm(q * 1.5 + uTime * 0.3));
}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float n = mix(fireN(a + 2.0 * PI, r), fireN(a, r), smoothstep(-PI, -PI + 1.4, a));
  float edge = RO + n * 0.15 - 0.02;
  float m = smoothstep(RI - 0.03, RI, r) * (1.0 - smoothstep(edge - 0.06, edge, r));
  float heat = clamp((edge - r) / (edge - RI) * 1.1, 0.0, 1.0) * (0.6 + n * 0.8);
  vec3 col = mix(uC1, uC2, smoothstep(0.1, 0.5, heat));
  col = mix(col, uC3, smoothstep(0.55, 0.95, heat));
  gl_FragColor = vec4(col * m, m);
}`,
  plasma: `
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float t = uTime * 0.6;
  float v = sin(a * 4.0 + t * 2.0) + sin(r * 18.0 - t * 3.0) + sin((p.x + p.y) * 6.0 + t);
  vec3 col = 0.5 + 0.5 * cos(uC1 + v * 1.3 + t);
  col = mix(col, uC2, 0.35 * uC3.x);
  col = mix(col, vec3(1.0), pow(max(0.0, sin(v * 2.0)), 12.0) * 0.6);
  float m = band(r, RI, RO, 0.03);
  float glow = exp(-pow((r - RO) * 9.0, 2.0)) * 0.5;
  gl_FragColor = vec4(col * (m + glow), max(m, glow));
}`,
  lightning: `
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float mid = (RI + RO) * 0.5;
  vec3 col = uC1 * band(r, RI + 0.03, RO - 0.03, 0.02) * 0.6;
  float glow = 0.0;
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float tick = floor(uTime * 9.0 + fk * 3.7);
    float centre = hash(vec2(tick, fk)) * 2.0 * PI - PI;
    float da = abs(mod(a - centre + PI, 2.0 * PI) - PI);
    float win = 1.0 - smoothstep(0.5, 1.3, da);
    vec2 dir = vec2(cos(a), sin(a));
    float jag = (fbm(dir * 6.0 + vec2(tick * 1.3, fk * 7.0)) - 0.5) * 0.22 + (noise(dir * 30.0 + tick) - 0.5) * 0.04;
    float d = abs(r - mid - jag);
    glow += win * (0.006 / (d + 0.005));
  }
  float rails = exp(-pow((r - RI) * 90.0, 2.0)) + exp(-pow((r - RO) * 90.0, 2.0));
  col += uC2 * glow * 0.7 + uC3 * pow(glow, 2.0) * 0.08 + uC2 * rails * 0.5;
  float alpha = clamp(max(band(r, RI, RO, 0.02) * 0.85, glow * 0.25 + rails * 0.6), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}`,
  runes: `
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float line = 0.0;
  line += exp(-pow((r - 0.775) * 160.0, 2.0));
  line += exp(-pow((r - 0.8) * 220.0, 2.0)) * 0.7;
  line += exp(-pow((r - 0.905) * 220.0, 2.0)) * 0.7;
  line += exp(-pow((r - 0.93) * 160.0, 2.0));
  float n = 28.0;
  float spin = uTime * 0.12;
  float u = (a + spin) / (2.0 * PI) * n;
  float cell = floor(u);
  vec2 q = vec2(fract(u), (r - 0.815) / 0.075);
  float glyph = 0.0;
  if (q.y > 0.0 && q.y < 1.0) {
    for (int s = 0; s < 3; s++) {
      float fs = float(s);
      vec2 a1 = vec2(hash(vec2(cell, fs)), hash(vec2(fs, cell + 3.0))) * vec2(0.6, 0.8) + vec2(0.2, 0.1);
      vec2 b1 = vec2(hash(vec2(cell + 7.0, fs)), hash(vec2(fs + 5.0, cell))) * vec2(0.6, 0.8) + vec2(0.2, 0.1);
      float d = segment(q * vec2(1.0, 1.3), a1 * vec2(1.0, 1.3), b1 * vec2(1.0, 1.3));
      glyph = max(glyph, smoothstep(0.08, 0.02, d));
    }
  }
  float ticks = 0.0;
  float tu = (a - spin * 2.0) / (2.0 * PI) * 120.0;
  ticks = smoothstep(0.35, 0.1, abs(fract(tu) - 0.5) * 2.0 - 0.55) * band(r, 0.755, 0.77, 0.004);
  float pulse = 0.75 + 0.25 * sin(uTime * 2.0 + a * 2.0);
  float v = clamp(line + glyph * pulse + ticks, 0.0, 1.5);
  vec3 col = mix(uC1, uC2, v) * v + uC3 * glyph * 0.3;
  float halo = band(r, 0.76, 0.945, 0.02) * 0.25;
  col += uC1 * halo * 0.4;
  gl_FragColor = vec4(col, clamp(v + halo, 0.0, 1.0));
}`,
};
