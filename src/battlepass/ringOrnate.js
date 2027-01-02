const LIB = `
uniform float uDark;
const float E = 0.0045;
const float PX = 0.0045;
struct S { float h; float m; float c; };
float sdC(vec2 p, vec2 c, float r) { return length(p - c) - r; }
float sdR(vec2 p, vec2 c, float r, float w) { return abs(length(p - c) - r) - w; }
float sdS(vec2 p, vec2 a, vec2 b, float ra, float rb) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * t) - mix(ra, rb, t);
}
float sdLeaf(vec2 p, vec2 a, vec2 b, float w) {
  vec2 ba = b - a;
  float len = length(ba);
  vec2 u = ba / len;
  vec2 q = vec2(dot(p - a, u), dot(p - a, vec2(-u.y, u.x)));
  float t = clamp(q.x / len, 0.0, 1.0);
  float half_ = w * sin(PI * pow(t, 0.8));
  float end = max(-q.x, q.x - len);
  return max(abs(q.y) - half_, end);
}
float sdTri(vec2 p, vec2 a, vec2 b, vec2 c) {
  vec2 e0 = b - a, e1 = c - b, e2 = a - c;
  vec2 v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float o = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), o * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), o * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), o * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
float spiral(vec2 p, vec2 c, float r0, float turns, float dir, float phase, float w) {
  vec2 q = p - c;
  float rho = length(q);
  float th = mod(atan(q.y, q.x) * dir + phase, 2.0 * PI);
  float d = 1.0;
  for (int k = 0; k < 3; k++) {
    float s = (th + 2.0 * PI * float(k)) / (turns * 2.0 * PI);
    if (s > 1.0) break;
    float r = r0 * (1.0 - s * 0.82);
    d = min(d, abs(rho - r) - w * (1.0 - s * 0.55));
  }
  return d;
}
vec2 polar(vec2 p, float n, float rot) {
  float a = atan(p.x, p.y) + rot;
  float step_ = 2.0 * PI / n;
  float la = mod(a + step_ * 0.5, step_) - step_ * 0.5;
  float r = length(p);
  return vec2(sin(la) * r, cos(la) * r);
}
float cellId(vec2 p, float n, float rot) {
  float a = atan(p.x, p.y) + rot;
  float step_ = 2.0 * PI / n;
  return mod(floor((a + step_ * 0.5) / step_), n);
}
void put(inout S s, float d, float bevel, float lift, float mat) {
  float cov = 1.0 - smoothstep(-PX, PX, d);
  if (cov <= 0.0) return;
  float t = clamp(-d / bevel, 0.0, 1.0);
  float h = lift + bevel * sqrt(max(0.0, 1.0 - (1.0 - t) * (1.0 - t)));
  if (h >= s.h || s.c < 0.5) { s.h = max(h, s.h); s.m = mat; }
  s.c = max(s.c, cov);
}
void cut(inout S s, float d, float depth) {
  s.h -= depth * (1.0 - smoothstep(-PX, PX * 2.0, d));
}
void rails(inout S s, vec2 p, float mat) {
  float r = length(p);
  put(s, abs(r - 0.725) - 0.024, 0.022, 0.0, mat);
  put(s, abs(r - 0.752) - 0.006, 0.006, 0.006, 1.0);
}
void beads(inout S s, vec2 p, float n, float rad, float size, float mat) {
  vec2 q = polar(p, n, 0.0);
  put(s, sdC(q, vec2(0.0, rad), size), size, 0.018, mat);
}
vec3 metal(vec3 base, vec3 n, vec3 light) {
  vec3 rf = reflect(vec3(0.0, 0.0, -1.0), n);
  float diff = max(dot(n, light), 0.0);
  float env = smoothstep(-0.7, 0.9, rf.y) * 0.55 + smoothstep(0.75, 1.0, sin(rf.x * 5.0 + rf.y * 3.0)) * 0.4;
  float spec = pow(max(dot(rf, light), 0.0), 24.0);
  float fres = pow(1.0 - n.z, 2.0);
  return base * (0.22 + 0.55 * diff + env) + vec3(1.0, 0.96, 0.9) * spec * 0.85 + base * fres * 0.5;
}
float sparks(vec2 p, float count, float speed, float rmin, float rmax, float size) {
  float v = 0.0;
  for (int k = 0; k < 22; k++) {
    float fk = float(k);
    if (fk >= count) break;
    float life = fract(hash(vec2(fk, 1.0)) + uTime * speed * (0.6 + hash(vec2(fk, 2.0))));
    float ang = hash(vec2(fk, 3.0)) * 2.0 * PI + uTime * speed * 0.8 * (mod(fk, 2.0) * 2.0 - 1.0);
    vec2 c = vec2(cos(ang), sin(ang)) * mix(rmin, rmax, life);
    float fade = sin(life * PI);
    vec2 q = p - c;
    float star = exp(-length(q) / size) + exp(-abs(q.x) / (size * 0.18)) * exp(-abs(q.y) / (size * 1.6)) * 0.5 + exp(-abs(q.y) / (size * 0.18)) * exp(-abs(q.x) / (size * 1.6)) * 0.5;
    v += star * fade;
  }
  return v;
}
float flame(vec2 p, float reach, float speed) {
  float r = length(p);
  float a = atan(p.x, p.y);
  vec2 d = vec2(cos(a), sin(a));
  float n = fbm(d * 3.0 + vec2(r * 7.0 - uTime * speed, uTime * 0.25) + fbm(d * 5.0 - uTime * 0.4));
  float edge = 0.86 + reach * smoothstep(0.25, 0.75, n);
  return smoothstep(0.7, 0.76, r) * (1.0 - smoothstep(edge - 0.07, edge + 0.01, r)) * (0.35 + n);
}
float vein(vec2 p, float seed, float speed) {
  float r = length(p);
  float a = atan(p.x, p.y);
  vec2 d = vec2(cos(a), sin(a));
  float tick = floor(uTime * speed + seed);
  float j = (fbm(d * 5.0 + vec2(tick * 1.7, seed * 9.0)) - 0.5) * 0.26;
  float gate = smoothstep(0.35, 0.65, noise(d * 2.5 + tick * 3.1 + seed));
  return 0.004 / (abs(r - 0.87 - j) + 0.004) * gate;
}
`;

const MAIN = `
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  S s = design(p);
  vec4 back = effect(p);
  vec3 col = back.rgb;
  float al = back.a;
  if (s.c > 0.0) {
    S sx = design(p + vec2(E, 0.0));
    S sy = design(p + vec2(0.0, E));
    float hx = sx.c > 0.2 ? sx.h : 0.0;
    float hy = sy.c > 0.2 ? sy.h : 0.0;
    vec3 n = normalize(vec3((s.h - hx) / E, (s.h - hy) / E, 1.1));
    float t = uTime * 0.7;
    vec3 light = normalize(vec3(cos(t) * 0.7, sin(t) * 0.5 + 0.45, 0.65));
    vec3 c;
    if (s.m < 0.5) c = metal(uC1, n, light);
    else if (s.m < 1.5) c = metal(uC2, n, light);
    else if (s.m < 2.5) {
      float glint = pow(max(dot(reflect(vec3(0.0, 0.0, -1.0), n), light), 0.0), 12.0);
      float core = fbm(p * 22.0 + uTime * 0.5);
      c = uC3 * (0.55 + 0.6 * core + 0.35 * sin(uTime * 2.2)) + vec3(glint * 1.3);
    } else {
      float skin = smoothstep(0.25, 0.8, fbm(p * 11.0));
      vec3 base = mix(uC3 * 0.16, uC3 * 0.6, skin);
      float rim = pow(1.0 - n.z, 1.5);
      c = base * (0.45 + 0.75 * max(dot(n, light), 0.0)) + uC3 * rim * 0.7;
    }
    float sweep = pow(max(0.0, cos(atan(p.x, p.y) - uTime * 0.9)), 60.0);
    c += vec3(1.0, 0.95, 0.8) * sweep * 0.35;
    col = mix(col, c, s.c);
    al = mix(al, 1.0, s.c);
  }
  float limit = 1.0 - smoothstep(0.985, 1.0, max(abs(p.x), abs(p.y)));
  float hole = smoothstep(HOLE - 0.01, HOLE, length(p));
  gl_FragColor = vec4(col * limit * hole, clamp(al, 0.0, 1.0) * limit * hole);
}
`;

const ornate = (design, effect, hole = 0.7) =>
  `${LIB}
const float HOLE = ${hole.toFixed(3)};
S design(vec2 p) {
  S s = S(0.0, 0.0, 0.0);
${design}
  return s;
}
vec4 effect(vec2 p) {
  float r = length(p);
  float a = atan(p.x, p.y);
${effect}
}
${MAIN}`;

export const ornateShaders = {
  seraph: ornate(
    `
  p /= 0.8;
  rails(s, p, 0.0);
  beads(s, p, 36.0, 0.725, 0.014, 1.0);
  put(s, abs(length(p) - 0.775) - 0.012, 0.012, 0.004, 0.0);
  if (uDark < 0.5) {
    put(s, sdR(vec2(p.x, (p.y - 0.9) * 2.6), vec2(0.0), 0.24, 0.06) / 1.8, 0.024, 0.06, 1.0);
  } else {
    vec2 q = vec2(abs(p.x), p.y);
    put(s, sdS(q, vec2(0.17, 0.74), vec2(0.34, 0.95), 0.07, 0.04), 0.05, 0.03, 0.0);
    put(s, sdS(q, vec2(0.34, 0.95), vec2(0.6, 1.08), 0.04, 0.003), 0.03, 0.04, 0.0);
  }
  vec2 g = vec2(p.x, p.y + 0.76);
  put(s, sdC(g, vec2(0.0), 0.1), 0.03, 0.05, 0.0);
  put(s, sdC(g, vec2(0.0), 0.064), 0.064, 0.08, 2.0);
`,
    `
  float v = sparks(p, 10.0, 0.12, 0.6, 0.85, 0.01);
  vec3 tint = uDark < 0.5 ? vec3(1.0, 0.92, 0.65) : vec3(1.0, 0.4, 0.2);
  return vec4(tint * v, clamp(v, 0.0, 1.0));`,
    0.56,
  ),
  seraphBack: ornate(
    `
  vec2 q = vec2(abs(p.x), p.y);
  float flap = sin(uTime * (1.6 + uDark)) * 0.5 + 0.5;
  vec2 sh = vec2(0.3, -0.06);
  float turn = (flap - 0.5) * 0.09;
  vec2 d0 = q - sh;
  q = sh + mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * d0;
  if (uDark < 0.5) {
    vec2 wr = vec2(0.66, 0.58);
    for (int k = 0; k < 11; k++) {
      float f = float(k) / 10.0;
      float ang = mix(1.2, -1.25, f);
      vec2 root = mix(wr, vec2(0.46, -0.02), f * f);
      vec2 tip = root + vec2(cos(ang), sin(ang)) * mix(0.38, 0.52, sin(f * PI));
      tip = min(tip, vec2(0.985, 0.975));
      float d = sdLeaf(q, root, tip, 0.092);
      put(s, d, 0.035, 0.004 + f * 0.012, 0.0);
      cut(s, max(d, sdS(q, root, tip, 0.005, 0.001)), 0.012);
    }
    for (int k = 0; k < 9; k++) {
      float f = float(k) / 8.0;
      vec2 root = mix(wr, vec2(0.32, 0.04), f);
      float ang = mix(0.5, -1.3, f);
      vec2 tip = root + vec2(cos(ang), sin(ang)) * 0.3;
      float d = sdLeaf(q, root, tip, 0.07);
      put(s, d, 0.03, 0.04 + f * 0.008, mod(float(k), 2.0));
      cut(s, max(d, sdS(q, root, tip, 0.004, 0.001)), 0.01);
    }
    for (int k = 0; k < 8; k++) {
      float f = float(k) / 7.0;
      vec2 root = mix(sh, wr, f);
      vec2 tip = root + vec2(0.16, 0.03 - f * 0.02);
      put(s, sdLeaf(q, root + vec2(-0.02, 0.03), tip, 0.056), 0.03, 0.065 + f * 0.006, 0.0);
    }
    put(s, sdLeaf(q, wr, vec2(0.86, 0.94), 0.06), 0.03, 0.07, 0.0);
  } else {
    vec2 wr = vec2(0.68, 0.64);
    vec2 t1 = vec2(0.965, 0.94);
    vec2 t2 = vec2(0.975, 0.28);
    vec2 t3 = vec2(0.9, -0.3);
    vec2 t4 = vec2(0.62, -0.74);
    vec2 lo = vec2(0.24, -0.4);
    float web = min(sdTri(q, wr, t1, t2), sdTri(q, wr, t2, t3));
    web = min(web, min(sdTri(q, wr, t3, t4), sdTri(q, wr, t4, lo)));
    web = min(web, sdTri(q, wr, lo, sh));
    web = max(web, -sdC(q, vec2(1.09, 0.64), 0.22));
    web = max(web, -sdC(q, vec2(1.1, -0.03), 0.21));
    web = max(web, -sdC(q, vec2(0.94, -0.62), 0.24));
    web = max(web, -sdC(q, vec2(0.38, -0.74), 0.2));
    put(s, web, 0.05, 0.0, 3.0);
    put(s, sdS(q, sh, wr, 0.07, 0.045), 0.05, 0.035, 0.0);
    put(s, sdS(q, wr, t1, 0.036, 0.004), 0.028, 0.03, 0.0);
    put(s, sdS(q, wr, t2, 0.034, 0.004), 0.026, 0.028, 0.0);
    put(s, sdS(q, wr, t3, 0.032, 0.004), 0.026, 0.028, 0.0);
    put(s, sdS(q, wr, t4, 0.03, 0.003), 0.024, 0.028, 0.0);
    put(s, sdS(q, wr, vec2(0.64, 0.9), 0.03, 0.002), 0.024, 0.05, 1.0);
    put(s, sdC(q, wr, 0.05), 0.05, 0.055, 2.0);
  }
`,
    `
  if (uDark < 0.5) {
    float glow = exp(-pow((r - 0.68) * 5.0, 2.0)) * (0.2 + 0.2 * pow(abs(sin(a * 12.0 + uTime * 0.3)), 6.0));
    float v = sparks(p, 16.0, 0.1, 0.65, 0.98, 0.012);
    return vec4(vec3(1.0, 0.93, 0.7) * (glow + v), clamp(glow + v, 0.0, 1.0));
  }
  float f = flame(p, 0.16, 2.0);
  float v = sparks(p, 18.0, 0.16, 0.65, 0.98, 0.012);
  return vec4(uC3 * f * 0.8 + vec3(1.0, 0.45, 0.2) * v, clamp(f * 0.6 + v, 0.0, 1.0));`,
    0.0,
  ),
  baroque: ornate(
    `
  vec2 q = polar(p, 8.0, 0.0);
  vec2 m = vec2(abs(q.x), q.y);
  rails(s, p, 0.0);
  put(s, spiral(m, vec2(0.13, 0.84), 0.095, 1.6, 1.0, 2.2, 0.022), 0.02, 0.012, 0.0);
  put(s, spiral(m, vec2(0.25, 0.815), 0.062, 1.4, -1.0, 1.0, 0.015), 0.014, 0.008, 1.0);
  put(s, sdLeaf(m, vec2(0.02, 0.76), vec2(0.17, 0.965), 0.032), 0.022, 0.016, 0.0);
  put(s, sdLeaf(m, vec2(0.0, 0.79), vec2(0.0, 0.995), 0.046), 0.03, 0.026, 1.0);
  cut(s, sdS(m, vec2(0.0, 0.81), vec2(0.0, 0.96), 0.005, 0.001), 0.02);
  put(s, sdC(m, vec2(0.0, 0.79), 0.05), 0.02, 0.04, 0.0);
  put(s, sdC(m, vec2(0.0, 0.79), 0.032), 0.032, 0.055, 2.0);
  beads(s, p, 64.0, 0.725, 0.01, 1.0);
`,
    `
  float v = sparks(p, 14.0, 0.14, 0.74, 0.99, 0.012);
  float drape = smoothstep(0.72, 0.76, r) * (1.0 - smoothstep(0.9, 0.93, r));
  float fold = 0.5 + 0.5 * sin(a * 48.0 + sin(r * 24.0 + uTime) * 1.2);
  vec3 c = uC3 * (0.12 + fold * 0.38) * drape;
  return vec4(c + vec3(1.0, 0.85, 0.5) * v, clamp(drape * 0.92 + v, 0.0, 1.0));`,
  ),
  gothic: ornate(
    `
  vec2 q = polar(p, 12.0, uDark * uTime * 0.05);
  vec2 m = vec2(abs(q.x), q.y);
  rails(s, p, 0.0);
  put(s, abs(length(p) - 0.935) - 0.016, 0.016, 0.004, 0.0);
  float arch = max(sdC(m, vec2(-0.085, 0.79), 0.205), sdC(m, vec2(0.085, 0.79), 0.205));
  arch = max(arch, 0.75 - m.y);
  put(s, abs(arch) - 0.011, 0.011, 0.014, 0.0);
  put(s, sdR(m, vec2(0.0, 0.855), 0.036, 0.008), 0.008, 0.02, 1.0);
  put(s, sdR(m, vec2(0.056, 0.8), 0.028, 0.007), 0.007, 0.02, 1.0);
  put(s, sdS(m, vec2(0.0, 0.89), vec2(0.0, 0.945), 0.008, 0.008), 0.008, 0.016, 0.0);
  put(s, sdLeaf(m, vec2(0.0, 0.935), vec2(0.0, 1.0), 0.026), 0.018, 0.03, 1.0);
  put(s, sdC(m, vec2(0.0, 0.855), 0.022), 0.022, 0.016, 2.0);
  vec2 k = polar(p, 12.0, PI / 12.0 + uDark * uTime * 0.05);
  put(s, sdS(k, vec2(0.0, 0.74), vec2(0.0, 0.94), 0.014, 0.01), 0.012, 0.022, 0.0);
  put(s, sdC(k, vec2(0.0, 0.94), 0.024), 0.024, 0.03, 1.0);
`,
    `
  float id = cellId(p, 24.0, uDark * uTime * 0.05);
  float pane = smoothstep(0.74, 0.76, r) * (1.0 - smoothstep(0.92, 0.94, r));
  vec3 tint = 0.5 + 0.5 * cos(vec3(0.0, 2.1, 4.2) + id * 1.3 + step(0.84, r) * 2.0);
  tint = mix(tint, mix(uC3, vec3(0.25, 0.05, 0.4), hash(vec2(id, step(0.84, r)))), 0.35 + uDark * 0.55);
  float lit = 0.55 + 0.45 * fbm(p * 9.0 + uTime * 0.25) + pow(max(0.0, cos(a - uTime * 0.6)), 8.0) * 0.6;
  float v = sparks(p, 8.0, 0.1, 0.9, 0.99, 0.012);
  return vec4(tint * lit * pane + vec3(v), clamp(pane + v, 0.0, 1.0));`,
  ),
  roses: ornate(
    `
  float r = length(p);
  float a = atan(p.x, p.y);
  rails(s, p, 1.0);
  float w1 = 0.825 + sin(a * 9.0) * 0.06;
  float w2 = 0.825 - sin(a * 9.0) * 0.06;
  put(s, abs(r - w1) - 0.017, 0.017, 0.012, 1.0);
  put(s, abs(r - w2) - 0.014, 0.014, 0.008, 1.0);
  vec2 t = polar(p, 36.0, 0.04);
  put(s, sdS(t, vec2(0.0, 0.87), vec2(0.028 + uDark * 0.014, 0.91 + uDark * 0.06), 0.014, 0.001), 0.01, 0.01, 1.0);
  vec2 l = polar(p, 9.0, PI / 9.0);
  vec2 lm = vec2(abs(l.x), l.y);
  if (uDark < 0.5) {
    put(s, sdLeaf(lm, vec2(0.02, 0.83), vec2(0.17, 0.955), 0.045), 0.02, 0.02, 3.0);
    cut(s, sdS(lm, vec2(0.02, 0.83), vec2(0.15, 0.94), 0.004, 0.001), 0.012);
  }
  vec2 q = polar(p, 5.0, PI);
  vec2 c = q - vec2(0.0, 0.825);
  float size = 0.125;
  float th = atan(c.y, c.x);
  float rho = length(c);
  for (int k = 0; k < 4; k++) {
    float fk = float(k);
    float rad = size * (1.0 - fk * 0.23);
    float petals = rad * (0.86 + 0.14 * abs(cos(th * 2.5 + fk * 1.9 + uTime * 0.15)));
    float d = rho - petals;
    put(s, d, rad * 0.35, 0.03 + fk * 0.025, 2.0);
    cut(s, abs(d + 0.006) - 0.004, 0.012);
  }
  cut(s, spiral(c, vec2(0.0), 0.04, 2.0, 1.0, 0.0, 0.006), 0.025);
`,
    `
  vec3 c = vec3(0.0);
  float al = 0.0;
  for (int k = 0; k < 16; k++) {
    float fk = float(k);
    float life = fract(hash(vec2(fk, 4.0)) + uTime * 0.09);
    vec2 o = vec2(hash(vec2(fk, 5.0)) * 2.0 - 1.0 + sin(uTime + fk) * 0.05, 1.0 - life * 2.0);
    vec2 q = p - o;
    float g = uTime * 1.5 + fk;
    q = mat2(cos(g), sin(g), -sin(g), cos(g)) * q;
    float petal = 1.0 - smoothstep(-0.004, 0.006, length(q * vec2(1.0, 1.9)) - 0.03);
    c = mix(c, uC3 * (0.8 + q.x * 8.0), petal);
    al = max(al, petal);
  }
  float mist = flame(p, 0.1, 0.5) * uDark;
  c += vec3(0.35, 0.02, 0.08) * mist * (1.0 - al);
  return vec4(c, clamp(al + mist * 0.7, 0.0, 1.0));`,
  ),
  clockwork: ornate(
    `
  float r = length(p);
  float a = atan(p.x, p.y);
  float spin = uTime * mix(0.25, -0.9, uDark);
  rails(s, p, 0.0);
  float teeth = smoothstep(-0.35, 0.35, sin((a + spin * 0.4) * 48.0));
  float outer = max(r - (0.93 + teeth * 0.035), 0.885 - r);
  put(s, outer, 0.018, 0.0, 1.0);
  vec2 sp = polar(p, 12.0, -spin * 0.4);
  put(s, sdS(sp, vec2(0.0, 0.75), vec2(0.0, 0.9), 0.012, 0.012), 0.012, 0.004, 0.0);
  for (int k = 0; k < 6; k++) {
    float fk = float(k);
    float ang = fk * PI / 3.0 + PI / 6.0;
    float big = mod(fk, 2.0);
    float rad = big > 0.5 ? 0.115 : 0.085;
    vec2 c = p - vec2(sin(ang), cos(ang)) * 0.835;
    float ga = atan(c.y, c.x) + spin * (big > 0.5 ? 2.0 : -2.7);
    float gr = length(c);
    float n = big > 0.5 ? 14.0 : 10.0;
    float g = gr - (rad + smoothstep(-0.4, 0.4, sin(ga * n)) * 0.022);
    g = max(g, -(max(gr - rad * 0.68, rad * 0.3 - gr) + smoothstep(0.75, 0.9, abs(cos(ga * 2.0))) * 0.2));
    put(s, g, 0.022, 0.03 + big * 0.012, big > 0.5 ? 0.0 : 1.0);
    put(s, gr - rad * 0.24, rad * 0.24, 0.06, 2.0);
  }
  beads(s, p, 24.0, 0.725, 0.012, 1.0);
`,
    `
  float v = sparks(p, uDark > 0.5 ? 22.0 : 8.0, 0.2 + uDark * 0.3, 0.76, 0.99, 0.012);
  float glow = band(r, 0.75, 0.9, 0.04) * (0.25 + 0.2 * fbm(p * 8.0 - uTime * 0.4));
  vec3 c = uC3 * glow + mix(vec3(1.0, 0.85, 0.5), vec3(1.0, 0.35, 0.15), uDark) * v;
  return vec4(c, clamp(glow * 1.6 + v, 0.0, 1.0));`,
  ),
  serpents: ornate(
    `
  float r = length(p);
  float a = atan(p.x, p.y);
  float spin = uTime * mix(0.22, -0.4, uDark);
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float t = mod(a - spin + fk * PI, 2.0 * PI) / (2.0 * PI);
    float wave = sin((a - spin) * 5.0 + fk * PI) * 0.055;
    float mid = 0.835 + wave;
    float w = 0.008 + 0.046 * smoothstep(0.0, 0.75, t) * step(t, 0.93);
    float body = abs(r - mid) - w;
    body = max(body, (t - 0.93) * 4.0);
    float lift = 0.012 + 0.022 * (0.5 + 0.5 * sin((a - spin) * 5.0 + fk * PI + 1.57));
    put(s, body, 0.03, lift, fk);
    if (t < 0.93) {
      float u = t * 74.0;
      float v = (r - mid) / max(w, 0.01);
      float sc = length(vec2(fract(u + abs(v) * 0.7) - 0.5, fract(v * 1.6) - 0.5)) - 0.42;
      cut(s, max(body + 0.008, abs(sc) * 0.012 - 0.002), 0.011);
    }
    float ha = spin - fk * PI + 2.0 * PI * 0.945;
    float hr = 0.835 + sin((ha - spin) * 5.0 + fk * PI) * 0.055;
    vec2 head = vec2(sin(ha), cos(ha)) * hr;
    vec2 dir = vec2(cos(ha), -sin(ha));
    vec2 side = vec2(-dir.y, dir.x);
    float hd = sdLeaf(p, head - dir * 0.09, head + dir * 0.15, 0.092);
    put(s, sdS(p, head + dir * 0.14, head + dir * 0.19, 0.006, 0.005), 0.005, 0.02, 2.0);
    put(s, sdS(p, head + dir * 0.19, head + dir * 0.225 + side * 0.028, 0.005, 0.002), 0.004, 0.02, 2.0);
    put(s, sdS(p, head + dir * 0.19, head + dir * 0.225 - side * 0.028, 0.005, 0.002), 0.004, 0.02, 2.0);
    put(s, hd, 0.055, 0.05, fk);
    cut(s, max(hd + 0.012, sdS(p, head, head + dir * 0.14, 0.003, 0.003)), 0.015);
    put(s, sdC(p, head + side * 0.04 + dir * 0.012, 0.019), 0.019, 0.1, 2.0);
    put(s, sdC(p, head - side * 0.04 + dir * 0.012, 0.019), 0.019, 0.1, 2.0);
  }
  put(s, abs(r - 0.725) - 0.018, 0.016, 0.0, 1.0);
`,
    `
  float f = flame(p, 0.1, 1.2);
  float v = sparks(p, 12.0, 0.15, 0.76, 0.99, 0.013);
  vec3 c = uC3 * f * 0.55 + mix(vec3(1.0, 0.9, 0.6), uC3, uDark) * v;
  return vec4(c, clamp(f * 0.55 + v, 0.0, 1.0));`,
  ),
  widow: ornate(
    `
  vec2 q = polar(p, 16.0, 0.0);
  vec2 m = vec2(abs(q.x), q.y);
  rails(s, p, 0.0);
  put(s, sdS(m, vec2(0.0, 0.74), vec2(0.0, 0.995), 0.008, 0.002), 0.007, 0.01, 0.0);
  for (int k = 0; k < 4; k++) {
    float rad = 0.795 + float(k) * 0.056;
    float sag = rad - 0.032 * (m.x / (rad * 0.2));
    put(s, max(abs(m.y - sag) - 0.0048, m.x - rad * 0.2), 0.005, 0.006, 0.0);
  }
  beads(s, p, 16.0, 0.851, 0.011, 1.0);
  float walk = PI + sin(uTime * 0.4) * (0.35 + uDark * 1.6);
  vec2 c = vec2(sin(walk), cos(walk)) * (0.835 - uDark * 0.012);
  vec2 fwd = vec2(cos(walk), -sin(walk));
  vec2 out_ = vec2(sin(walk), cos(walk));
  vec2 l = p - c;
  vec2 b = vec2(abs(dot(l, out_)), dot(l, fwd));
  float k_ = 1.12 + uDark * 0.28;
  b /= k_;
  float step_ = sin(uTime * 6.0) * 0.006 * uDark;
  put(s, min(sdS(b, vec2(0.02, 0.035), vec2(0.09, 0.08 + step_), 0.014, 0.011), sdS(b, vec2(0.09, 0.08 + step_), vec2(0.12, 0.165), 0.011, 0.003)) * k_, 0.012, 0.05, 1.0);
  put(s, min(sdS(b, vec2(0.03, 0.015), vec2(0.115, 0.035 - step_), 0.014, 0.01), sdS(b, vec2(0.115, 0.035 - step_), vec2(0.165, 0.09), 0.01, 0.003)) * k_, 0.012, 0.05, 1.0);
  put(s, min(sdS(b, vec2(0.03, -0.01), vec2(0.115, -0.035 + step_), 0.014, 0.01), sdS(b, vec2(0.115, -0.035 + step_), vec2(0.165, -0.1), 0.01, 0.003)) * k_, 0.012, 0.05, 1.0);
  put(s, min(sdS(b, vec2(0.02, -0.03), vec2(0.085, -0.085 - step_), 0.014, 0.01), sdS(b, vec2(0.085, -0.085 - step_), vec2(0.115, -0.18), 0.01, 0.003)) * k_, 0.012, 0.05, 1.0);
  put(s, (length((b - vec2(0.0, -0.065)) * vec2(1.15, 0.9)) - 0.062) * k_, 0.06, 0.06, 3.0);
  put(s, sdC(b, vec2(0.0, 0.028), 0.038) * k_, 0.038, 0.07, 1.0);
  put(s, sdLeaf(b, vec2(0.0, -0.105), vec2(0.0, -0.025), 0.019) * k_, 0.012, 0.125, 2.0);
`,
    `
  float dew = sparks(p, 14.0, 0.07, 0.78, 0.98, 0.012);
  float zap = uDark > 0.5 ? vein(p, 1.0, 6.0) + vein(p, 2.3, 8.0) : 0.0;
  float veil = band(r, 0.73, 0.96, 0.03) * (0.15 + 0.35 * fbm(p * 5.0 + uTime * 0.2));
  vec3 c = uC3 * (zap * 0.6 + veil * uDark) + vec3(0.7, 0.8, 1.0) * veil * (1.0 - uDark) * 0.6 + vec3(1.0) * dew;
  return vec4(c, clamp(zap * 0.5 + veil + dew, 0.0, 1.0));`,
  ),
  eclipse: ornate(
    `
  float r = length(p);
  rails(s, p, 0.0);
  if (uDark < 0.5) {
    vec2 q = polar(p, 12.0, uTime * 0.08);
    put(s, sdLeaf(q, vec2(0.0, 0.74), vec2(0.0, 1.0), 0.062), 0.035, 0.015, 0.0);
    cut(s, sdS(q, vec2(0.0, 0.8), vec2(0.0, 0.97), 0.005, 0.001), 0.022);
    vec2 w = polar(p, 12.0, uTime * 0.08 + PI / 12.0);
    float x = w.x - sin((w.y - 0.76) * 38.0 + uTime * 2.0) * 0.016 * smoothstep(0.76, 0.93, w.y);
    put(s, sdS(vec2(x, w.y), vec2(0.0, 0.75), vec2(0.0, 0.935), 0.028, 0.002), 0.022, 0.01, 1.0);
    put(s, abs(r - 0.8) - 0.028, 0.026, 0.034, 0.0);
    beads(s, p, 24.0, 0.8, 0.017, 2.0);
  } else {
    put(s, abs(r - 0.835) - 0.075, 0.03, 0.0, 3.0);
    for (int k = 0; k < 8; k++) {
      float fk = float(k);
      float ang = fk * PI / 4.0 + uTime * 0.1;
      vec2 c = p - vec2(sin(ang), cos(ang)) * 0.842;
      float disc = length(c) - 0.082;
      put(s, abs(disc) - 0.009, 0.009, 0.04, 0.0);
      float ph = (fk - 3.5) / 3.5;
      float cutd = length(c - vec2(ph * 0.13, 0.0)) - 0.074;
      float lit = abs(ph) < 0.15 ? disc + 0.012 : max(disc + 0.012, -cutd);
      put(s, lit, 0.05, 0.035, 1.0);
      cut(s, max(lit, length(c - vec2(0.02, 0.018)) - 0.014), 0.012);
      cut(s, max(lit, length(c + vec2(0.012, 0.028)) - 0.01), 0.01);
    }
    beads(s, polar(p, 8.0, uTime * 0.1 + PI / 8.0), 1.0, 0.937, 0.024, 2.0);
    put(s, abs(r - 0.93) - 0.007, 0.007, 0.01, 0.0);
  }
`,
    `
  if (uDark < 0.5) {
    float f = flame(p, 0.12, 1.6);
    vec3 c = mix(uC3, vec3(1.0, 0.95, 0.7), clamp(f - 0.5, 0.0, 1.0)) * f;
    return vec4(c, clamp(f * 0.9, 0.0, 1.0));
  }
  float v = sparks(p, 22.0, 0.08, 0.74, 0.99, 0.011);
  float neb = band(r, 0.73, 0.97, 0.04) * fbm(p * 4.0 + vec2(uTime * 0.12, 0.0));
  vec3 c = uC3 * neb * 1.4 + vec3(0.85, 0.9, 1.0) * v;
  return vec4(c, clamp(neb * 1.3 + v, 0.0, 1.0));`,
  ),
  elixir: ornate(
    `
  rails(s, p, 0.0);
  put(s, abs(length(p) - 0.925) - 0.014, 0.014, 0.01, 0.0);
  vec2 q = polar(p, 6.0, 0.0);
  vec2 m = vec2(abs(q.x), q.y);
  put(s, max(abs(m.x - 0.0) - 0.048, abs(m.y - 0.835) - 0.115), 0.03, 0.02, 0.0);
  cut(s, max(m.x - 0.05, abs(abs(m.y - 0.835) - 0.07) - 0.008), 0.02);
  put(s, sdC(m, vec2(0.0, 0.835), 0.036), 0.036, 0.05, 2.0);
  put(s, sdR(m, vec2(0.0, 0.835), 0.042, 0.007), 0.007, 0.055, 1.0);
  put(s, spiral(m, vec2(0.105, 0.945), 0.045, 1.4, -1.0, 3.6, 0.012), 0.011, 0.016, 1.0);
  put(s, spiral(m, vec2(0.105, 0.765), 0.04, 1.3, 1.0, 2.6, 0.01), 0.01, 0.016, 1.0);
  beads(s, p, 48.0, 0.925, 0.012, 1.0);
`,
    `
  float tube = band(r, 0.762, 0.908, 0.005);
  float wave = fbm(vec2(a * 5.0 - uTime * (0.8 + uDark), r * 14.0)) ;
  vec3 liquid = mix(uC3 * 0.35, uC3, wave);
  float bub = 0.0;
  for (int k = 0; k < 20; k++) {
    float fk = float(k);
    float ang = fract(hash(vec2(fk, 2.0)) + uTime * (0.025 + uDark * 0.07) * (0.5 + hash(vec2(fk, 3.0)))) * 2.0 * PI;
    vec2 c = vec2(sin(ang), cos(ang)) * (0.785 + hash(vec2(fk, 4.0)) * 0.1 + sin(uTime * 3.0 + fk) * 0.008);
    float size = 0.01 + hash(vec2(fk, 5.0)) * 0.018;
    float d = length(p - c) - size;
    bub += (1.0 - smoothstep(0.0, 0.007, abs(d))) + (1.0 - smoothstep(0.0, 0.006, length(p - c - size * 0.35) - size * 0.2)) * 0.7;
  }
  float shine = exp(-pow((r - 0.885) * 90.0, 2.0)) * 0.7 + exp(-pow((r - 0.785) * 120.0, 2.0)) * 0.3;
  vec3 c = (liquid * (0.75 + 0.35 * sin((r - 0.76) * 21.0)) + vec3(bub * 0.75 + shine)) * tube;
  float steam = flame(p, 0.12, 0.9) * smoothstep(0.92, 0.95, r);
  c += uC3 * steam * (0.4 + uDark * 0.6);
  return vec4(c, clamp(tube + steam * 0.6, 0.0, 1.0));`,
  ),
  gaze: ornate(
    `
  rails(s, p, 0.0);
  put(s, abs(length(p) - 0.835) - 0.02, 0.02, 0.0, 1.0);
  vec2 q = polar(p, 7.0, 0.0);
  vec2 c = q - vec2(0.0, 0.84);
  float id = cellId(p, 7.0, 0.0);
  float blink = pow(max(0.0, sin(uTime * 0.9 + id * 2.4)), 30.0);
  float open_ = mix(0.066, 0.005, blink);
  float eye = max(length(c - vec2(0.0, 0.105 - open_)) - 0.105 , length(c + vec2(0.0, 0.105 - open_)) - 0.105);
  put(s, eye - 0.03, 0.028, 0.02, 0.0);
  put(s, abs(eye - 0.012) - 0.006, 0.006, 0.055, 1.0);
  put(s, eye, 0.03, 0.05, 3.0);
  float iris = max(length(c) - 0.046, eye + 0.004);
  put(s, iris, 0.04, 0.075, 2.0);
  float slit = max((length(c * vec2(mix(1.6, 4.2, uDark), 1.0)) - 0.03) * 0.4, iris);
  cut(s, slit, 0.06);
  vec2 k = polar(p, 7.0, PI / 7.0);
  vec2 km = vec2(abs(k.x), k.y);
  put(s, sdLeaf(km, vec2(0.0, 0.76), vec2(0.0, 0.99), 0.036), 0.024, 0.02, 0.0);
  put(s, spiral(km, vec2(0.07, 0.86), 0.05, 1.5, 1.0, 1.8, 0.013), 0.012, 0.012, 1.0);
`,
    `
  vec2 q = polar(p, 7.0, 0.0);
  float halo = exp(-pow(length(q - vec2(0.0, 0.84)) * 9.0, 2.0));
  float f = uDark > 0.5 ? flame(p, 0.13, 1.4) : 0.0;
  float v = sparks(p, 10.0, 0.1, 0.76, 0.99, 0.012);
  vec3 c = uC3 * (halo * 0.8 + f * 0.5) + vec3(1.0) * v * 0.7;
  return vec4(c, clamp(halo * 0.7 + f * 0.5 + v, 0.0, 1.0));`,
  ),
  morpho: ornate(
    `
  rails(s, p, 1.0);
  vec2 q = polar(p, 6.0, 0.0);
  float flap = 1.0 - abs(sin(uTime * (1.5 + uDark * 2.5) + cellId(p, 6.0, 0.0))) * 0.28;
  vec2 m = vec2(abs(q.x) / flap, q.y - 0.84) / 1.14;
  if (uDark < 0.5) {
    float top = sdLeaf(m, vec2(0.008, 0.0), vec2(0.17, 0.14), 0.075);
    float low = sdLeaf(m, vec2(0.008, -0.012), vec2(0.125, -0.105), 0.052);
    put(s, top, 0.016, 0.02, 2.0);
    put(s, low, 0.014, 0.018, 2.0);
    put(s, min(abs(top) - 0.006, abs(low) - 0.005), 0.006, 0.04, 0.0);
    cut(s, max(top, sdS(m, vec2(0.01, 0.0), vec2(0.15, 0.125), 0.003, 0.001)), 0.015);
    cut(s, max(top, sdS(m, vec2(0.01, 0.0), vec2(0.13, 0.07), 0.003, 0.001)), 0.015);
    put(s, sdC(m, vec2(0.11, 0.095), 0.015), 0.015, 0.04, 1.0);
  } else {
    float wing = sdLeaf(m, vec2(0.008, 0.0), vec2(0.2, 0.1), 0.105);
    wing = max(wing, -sdC(m, vec2(0.18, 0.02), 0.035));
    wing = max(wing, -sdC(m, vec2(0.12, -0.02), 0.032));
    wing = max(wing, -sdC(m, vec2(0.065, -0.035), 0.028));
    put(s, wing, 0.02, 0.02, 3.0);
    put(s, abs(wing) - 0.006, 0.006, 0.04, 1.0);
    put(s, sdC(m, vec2(0.105, 0.06), 0.022), 0.022, 0.045, 2.0);
    put(s, sdS(m, vec2(0.01, 0.01), vec2(0.185, 0.105), 0.01, 0.002), 0.009, 0.035, 0.0);
    put(s, sdLeaf(m, vec2(0.01, -0.01), vec2(0.12, -0.11), 0.045), 0.014, 0.018, 3.0);
  }
  put(s, sdS(vec2(q.x, q.y - 0.84), vec2(0.0, -0.07), vec2(0.0, 0.045), 0.009, 0.015), 0.015, 0.05, 0.0);
  put(s, sdS(vec2(abs(q.x), q.y - 0.84), vec2(0.006, 0.05), vec2(0.05, 0.125), 0.004, 0.002), 0.004, 0.05, 0.0);
  put(s, sdC(vec2(abs(q.x), q.y - 0.84), vec2(0.012, 0.045), 0.012), 0.012, 0.06, 1.0);
  vec2 k = polar(p, 6.0, PI / 6.0);
  put(s, sdC(k, vec2(0.0, 0.79), 0.038), 0.03, 0.02, 0.0);
  put(s, sdC(k, vec2(0.0, 0.79), 0.022), 0.022, 0.04, 2.0);
`,
    `
  float v = sparks(p, 22.0, 0.11, 0.75, 0.99, 0.012);
  float glow = band(r, 0.73, 0.93, 0.05) * (0.1 + 0.3 * fbm(p * 6.0 + uTime * 0.3));
  vec3 c = uC3 * (glow + v * 1.2) + vec3(v * 0.4);
  return vec4(c, clamp(glow + v, 0.0, 1.0));`,
  ),
  shackles: ornate(
    `
  float r = length(p);
  float spin = uTime * mix(0.12, 0.35, uDark);
  rails(s, p, 0.0);
  float gap = uDark * 0.02;
  vec2 q = polar(p, 12.0, spin);
  vec2 l = q - vec2(0.0, 0.85 + gap * sin(cellId(p, 12.0, spin) * 5.0 + uTime * 3.0));
  float link = abs(length(vec2(max(abs(l.x) - 0.07, 0.0), l.y)) - 0.052) - 0.018;
  if (uDark > 0.5 && mod(cellId(p, 12.0, spin), 3.0) < 0.5) link = max(link, 0.035 - abs(l.x));
  put(s, link, 0.018, 0.018, 1.0);
  vec2 k = polar(p, 12.0, spin + PI / 12.0);
  vec2 e = k - vec2(0.0, 0.85);
  put(s, sdS(e, vec2(-0.085, 0.0), vec2(0.085, 0.0), 0.019, 0.019), 0.019, 0.038, 0.0);
  vec2 g = p - vec2(0.0, -0.8);
  float body = max(abs(g.x) - 0.085, abs(g.y + 0.012) - 0.07) - 0.012;
  put(s, max(sdR(g, vec2(0.0, 0.06 + uDark * 0.03), 0.055, 0.017), 0.05 - g.y), 0.017, 0.06, 0.0);
  put(s, body, 0.04, 0.07, 0.0);
  put(s, sdC(g, vec2(0.0, 0.0), 0.026), 0.026, 0.11, 2.0);
  cut(s, sdS(g, vec2(0.0, -0.01), vec2(0.0, -0.055), 0.008, 0.012), 0.05);
`,
    `
  float f = flame(p, uDark > 0.5 ? 0.16 : 0.07, 1.0 + uDark);
  float v = sparks(p, uDark > 0.5 ? 20.0 : 8.0, 0.16, 0.76, 0.99, 0.012);
  vec3 c = uC3 * f * 0.8 + mix(vec3(0.8, 0.9, 1.0), vec3(1.0, 0.55, 0.2), uDark) * v;
  return vec4(c, clamp(f * 0.6 + v, 0.0, 1.0));`,
  ),
};
