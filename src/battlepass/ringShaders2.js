const HEAD = `
uniform float uDark;
`;
const POLAR = `
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  vec2 d = vec2(cos(a), sin(a));
`;
const make = (body, extra = "") =>
  `${HEAD}${extra}
void main() {${POLAR}${body}
}`;

export const shaders2 = {
  fog: make(`
  float s = uTime * (0.25 + uDark * 0.35);
  float n = fbm(d * 2.2 + vec2(r * 5.0 - s, s * 0.7) + fbm(d * 3.0 - s));
  float m = band(r, RI - 0.01, RO + n * 0.08 - 0.03, 0.04 + uDark * 0.02);
  float v = smoothstep(0.25, 0.75, n);
  vec3 col = mix(uC1, uC2, v) + uC3 * pow(v, 4.0);
  float al = m * (0.55 + v * 0.45);
  gl_FragColor = vec4(col * al, al);`),
  shards: make(`
  float n = 16.0;
  float u = (a + r * 2.4) / (2.0 * PI) * n;
  float v = (a - r * 3.1) / (2.0 * PI) * n;
  float id = hash(vec2(floor(mod(u, n)), floor(mod(v, n))));
  float edge = min(abs(fract(u) - 0.5), abs(fract(v) - 0.5));
  float line = smoothstep(0.43, 0.5, 0.5 - edge + 0.0);
  line = smoothstep(0.08, 0.0, edge);
  float glint = pow(max(0.0, sin(uTime * 1.6 + id * 25.0)), 14.0);
  float m = band(r, RI, RO, 0.012);
  vec3 col = mix(uC1, uC2, id) + vec3(glint) * (1.0 - uDark * 0.6);
  col = mix(col, uC3, line * (0.5 + uDark * 0.5 * (0.6 + 0.4 * sin(uTime * 3.0))));
  gl_FragColor = vec4(col * m, m);`),
  moon: make(`
  float m = band(r, RI + 0.06, RO - 0.06, 0.012) * 0.55;
  vec3 col = uC1 * m;
  float al = m;
  for (int k = 0; k < 8; k++) {
    float fk = float(k);
    float ang = fk / 8.0 * 2.0 * PI + uTime * 0.14;
    vec2 c = vec2(cos(ang), sin(ang)) * 0.845;
    float disc = 1.0 - smoothstep(0.075, 0.09, length(p - c));
    float phase = mix((fk - 3.5) / 3.5 * 0.17, 0.2, uDark);
    float cut = 1.0 - smoothstep(0.072, 0.09, length(p - c - vec2(phase, 0.0)));
    float lit = mix(disc * (1.0 - cut * step(0.02, abs(phase))), disc, uDark);
    float crater = fbm((p - c) * 40.0 + fk);
    col = mix(col, mix(uC2, uC3, crater), lit);
    col = mix(col, uC1 * 0.5, disc * (1.0 - lit));
    al = max(al, disc);
    float halo = exp(-pow(length(p - c) * 11.0, 2.0)) * uDark * 0.7;
    col += uC2 * halo * (1.0 - disc);
    al = max(al, halo * (0.7 + 0.3 * sin(uTime * 2.0)));
  }
  gl_FragColor = vec4(col * al, al);`),
  shadow: make(`
  float s = uTime * 0.5;
  float n = fbm(d * 3.5 + vec2(s * 0.4, -s * 0.3));
  float reach = RO - 0.02 + pow(max(0.0, sin(a * 11.0 + n * 6.0 + s)), 3.0) * (0.04 + uDark * 0.09);
  float m = band(r, RI, reach, 0.02);
  float rim = exp(-pow((r - RI - 0.012) * 55.0, 2.0));
  vec3 col = mix(uC1, uC2, smoothstep(0.35, 0.75, n)) + uC3 * rim;
  float al = max(m, rim);
  gl_FragColor = vec4(col * al, al);`),
  lamp: make(`
  float m = band(r, RI, RO, 0.012);
  float bar = smoothstep(0.86, 0.98, abs(sin(a * 6.0)));
  float rails = exp(-pow((r - RI - 0.01) * 90.0, 2.0)) + exp(-pow((r - RO + 0.01) * 90.0, 2.0));
  float flick = 0.75 + 0.25 * noise(vec2(uTime * (3.0 + uDark * 9.0), floor(a * 2.0)));
  flick *= 1.0 - uDark * 0.6 * step(0.72, noise(vec2(uTime * 7.0, 3.0)));
  float light = pow(max(0.0, cos(a * 6.0)), 10.0) * band(r, 0.79, 0.9, 0.05) * flick;
  vec3 col = uC1 * (0.35 + fbm(p * 12.0) * 0.4) + uC2 * (bar * 0.6 + rails) + uC3 * light * 1.4;
  float al = clamp(max(m, rails), 0.0, 1.0);
  gl_FragColor = vec4(col * al, al);`),
  flask: make(`
  float wave = sin(a * 3.0 + uTime * 2.0) * 0.012 + sin(a * 7.0 - uTime * 3.0) * 0.007 * (1.0 + uDark * 2.0);
  float m = band(r, RI, RO, 0.012);
  float fill = 1.0 - smoothstep(-0.02, 0.02, p.y - (0.15 + uDark * 0.75) - wave * 4.0);
  vec3 col = mix(uC1 * 0.35, uC2, fill);
  float bubbles = 0.0;
  for (int k = 0; k < 14; k++) {
    float fk = float(k);
    float y = fract(hash(vec2(fk, 2.0)) + uTime * (0.08 + uDark * 0.2) * (0.5 + hash(vec2(fk, 5.0)))) * 2.0 - 1.0;
    float x = sqrt(max(0.0, 0.72 - y * y)) * (mod(fk, 2.0) < 1.0 ? 1.0 : -1.0);
    x += (hash(vec2(fk, 7.0)) - 0.5) * 0.12;
    float size = 0.015 + hash(vec2(fk, 9.0)) * 0.022;
    float q = length(p - vec2(x, y));
    bubbles += smoothstep(size, size - 0.008, q) * smoothstep(size - 0.016, size - 0.008, q);
  }
  col += uC3 * bubbles * fill;
  col += uC3 * exp(-pow((r - RO + 0.015) * 80.0, 2.0)) * 0.5;
  gl_FragColor = vec4(col * m, m);`),
  pelt: make(`
  float n = noise(d * 38.0 + r * 3.0);
  float reach = RO - 0.04 + n * 0.1;
  float m = band(r, RI, reach, 0.018);
  float strand = noise(vec2(a * 70.0 + r * 14.0, r * 9.0));
  vec3 col = mix(uC1, uC2, strand);
  float claws = 0.0;
  for (int k = 0; k < 3; k++) {
    float off = float(k) * 0.075 - 0.075;
    claws = max(claws, smoothstep(0.022, 0.006, segment(p, vec2(0.42 + off, 0.86), vec2(0.86 + off, 0.42))));
    claws = max(claws, smoothstep(0.022, 0.006, segment(p, vec2(-0.86 + off, -0.42), vec2(-0.42 + off, -0.86))));
  }
  claws *= uDark * band(r, RI, 0.99, 0.02);
  col = mix(col, uC3, claws);
  float al = max(m, claws);
  gl_FragColor = vec4(col * al, al);`),
  curtain: make(`
  float fold = sin(a * 26.0 + sin(r * 20.0 + uTime) * 0.8);
  float reach = RO + 0.02 * abs(sin(a * 13.0));
  float m = band(r, RI, reach, 0.012);
  vec3 col = mix(uC1, uC2, fold * 0.5 + 0.5);
  float trim = exp(-pow((r - RI - 0.012) * 80.0, 2.0));
  float spot = pow(max(0.0, cos(a - uTime * (0.9 - uDark * 1.8))), 24.0);
  col += uC3 * (trim + spot * 0.55);
  gl_FragColor = vec4(col * max(m, trim), max(m, trim));`),
  yinyang: make(`
  float s = uTime * (0.6 + uDark * 0.5);
  float w = sin(a + s + sin((r - 0.845) * 28.0) * 0.9);
  float side = smoothstep(-0.08, 0.08, w);
  float m = band(r, RI, RO, 0.012);
  vec3 col = mix(uC1, uC2, side);
  float dotA = smoothstep(0.04, 0.028, length(p - 0.845 * vec2(cos(PI * 0.5 - s), sin(PI * 0.5 - s))));
  float dotB = smoothstep(0.04, 0.028, length(p - 0.845 * vec2(cos(PI * 1.5 - s), sin(PI * 1.5 - s))));
  col = mix(col, uC1, dotA);
  col = mix(col, uC2, dotB);
  float rim = exp(-pow((r - RO) * 70.0, 2.0)) + exp(-pow((r - RI) * 70.0, 2.0));
  col += uC3 * rim;
  float al = clamp(max(m, rim), 0.0, 1.0);
  gl_FragColor = vec4(col * al, al);`),
  heart: make(`
  float rate = 1.1 + uDark * 1.3;
  float t = fract(uTime * rate);
  float beat = exp(-pow((t - 0.1) * 14.0, 2.0)) + 0.7 * exp(-pow((t - 0.32) * 14.0, 2.0));
  float head = fract(uTime * rate * 0.25) * 2.0 * PI - PI;
  float behind = mod(head - a, 2.0 * PI);
  float x = fract((a + PI) / (2.0 * PI) * 4.0);
  float pulse = exp(-pow((x - 0.5) * 26.0, 2.0)) * 0.06 - exp(-pow((x - 0.57) * 30.0, 2.0)) * 0.045;
  float line = exp(-pow((r - 0.845 - pulse) * 75.0, 2.0)) * exp(-behind * (0.55 - uDark * 0.25));
  float base = band(r, RI, RO, 0.012);
  vec3 col = uC1 * base * (0.6 + beat * 0.5) + uC2 * line * 1.5 + uC3 * exp(-pow((r - RO - 0.015) * 30.0, 2.0)) * beat;
  float al = clamp(max(base * 0.85, line + beat * 0.5 * exp(-pow((r - RO - 0.015) * 30.0, 2.0))), 0.0, 1.0);
  gl_FragColor = vec4(col, al);`),
  split: make(`
  float ang = uTime * 0.35;
  float side = smoothstep(-0.05, 0.05, dot(p, vec2(cos(ang), sin(ang))) + (fbm(p * 5.0 + uTime * 0.4) - 0.5) * 0.35 + (uDark - 0.5) * 1.1);
  float m = band(r, RI, RO, 0.012);
  float rays = pow(abs(sin(a * 18.0 + uTime)), 6.0);
  vec3 lightCol = uC1 + uC3 * rays * 0.35;
  vec3 darkCol = uC2 * (0.5 + fbm(d * 4.0 - uTime * 0.5));
  vec3 col = mix(lightCol, darkCol, side);
  float seam = exp(-pow((side - 0.5) * 3.2, 2.0));
  col += uC3 * seam * 0.6;
  gl_FragColor = vec4(col * m, m);`),
  ink: make(`
  float s = uTime * 0.18;
  float m = 0.0;
  float core = band(r, RI, RI + 0.045, 0.012);
  for (int k = 0; k < 16; k++) {
    float fk = float(k);
    float ang = fk / 16.0 * 2.0 * PI + s * (mod(fk, 2.0) < 1.0 ? 1.0 : -0.6);
    float rad = 0.835 + sin(uTime * 0.8 + fk * 2.1) * 0.035;
    float size = 0.035 + hash(vec2(fk, 1.0)) * (0.045 + uDark * 0.03);
    m += exp(-pow(length(p - rad * vec2(cos(ang), sin(ang))) / size, 2.0));
  }
  float blot = max(smoothstep(0.35, 0.55, m + (fbm(p * 14.0) - 0.5) * 0.5), core);
  vec3 col = mix(uC1, uC2, clamp(m - 0.5, 0.0, 1.0)) + uC3 * smoothstep(0.35, 0.45, m) * (1.0 - smoothstep(0.45, 0.65, m));
  gl_FragColor = vec4(col * blot, blot);`),
  web: make(`
  float spokes = 18.0;
  float u = fract((a + uTime * 0.05) / (2.0 * PI) * spokes);
  float spoke = smoothstep(0.012, 0.003, abs(u - 0.5) * r * 2.0 * PI / spokes);
  float sag = 0.018 * sin(u * PI);
  float threads = 0.0;
  for (int k = 0; k < 4; k++) {
    float rad = 0.775 + float(k) * 0.052 + sag;
    threads = max(threads, exp(-pow((r - rad) * 170.0, 2.0)));
  }
  float web = max(spoke, threads) * band(r, RI, 0.97, 0.01);
  float glint = pow(max(0.0, cos(a * 2.0 - uTime * 1.4)), 18.0);
  float base = band(r, RI, RO, 0.012) * 0.75;
  vec3 col = uC1 * base;
  col = mix(col, uC2 + uC3 * glint, web);
  float al = max(base, web);
  float spiderAng = -PI * 0.5 + sin(uTime * 0.5) * 0.9;
  float body = smoothstep(0.06, 0.045, length(p - 0.87 * vec2(cos(spiderAng), sin(spiderAng)))) * uDark;
  col = mix(col, uC3, body);
  al = max(al, body);
  gl_FragColor = vec4(col * al, al);`),
  rain: make(`
  float m = band(r, RI, RO, 0.012);
  float col1 = floor(p.x * 34.0);
  float speed = 0.9 + hash(vec2(col1, 1.0)) * 0.8 + uDark * 0.6;
  float y = fract(p.y * 1.6 + uTime * speed + hash(vec2(col1, 2.0)) + p.x * uDark * 0.8);
  float drop = smoothstep(0.0, 0.25, y) * (1.0 - smoothstep(0.25, 0.3, y)) * step(0.45, hash(vec2(col1, 3.0)));
  float flash = uDark * pow(max(0.0, noise(vec2(uTime * 3.0, 9.0)) - 0.6) * 2.5, 3.0);
  vec3 col = mix(uC1, uC2, fbm(p * 4.0 + vec2(uTime * 0.2, 0.0))) + uC3 * (drop * 0.9 + flash * 1.4);
  gl_FragColor = vec4(col * m, m);`),
  gears: make(
    `
  float spin = uTime * (0.35 - uDark * 0.9);
  float outer = gear(a + spin, r, 36.0, RO - 0.02, 0.05);
  float m = outer * step(RI, r);
  vec3 col = mix(uC1, uC2, 0.5 + 0.5 * sin(a * 2.0 + uTime * 0.7));
  col *= 0.75 + 0.25 * smoothstep(0.004, 0.012, abs(r - 0.83));
  float al = m;
  for (int k = 0; k < 4; k++) {
    float ang = float(k) * PI * 0.5 + PI * 0.25;
    vec2 q = p - 0.86 * vec2(cos(ang), sin(ang));
    float small = gear(atan(q.y, q.x) - spin * 4.0, length(q), 10.0, 0.085, 0.025) * step(0.022, length(q));
    col = mix(col, uC3, small);
    al = max(al, small);
  }
  gl_FragColor = vec4(col * al, al);`,
    `
float gear(float a, float r, float teeth, float rad, float depth) {
  float t = smoothstep(-0.25, 0.25, sin(a * teeth));
  float edge = rad + t * depth;
  return 1.0 - smoothstep(edge - 0.006, edge + 0.006, r);
}`,
  ),
  vines: make(`
  float s = uTime * 0.2;
  float v1 = exp(-pow((r - 0.845 - sin(a * 7.0 + s * 3.0) * 0.045) * 55.0, 2.0));
  float v2 = exp(-pow((r - 0.845 + sin(a * 7.0 + s * 3.0) * 0.045) * 55.0, 2.0));
  float stem = clamp(v1 + v2, 0.0, 1.0);
  vec3 col = mix(uC1, uC1 * 1.7, v2) * stem;
  float al = stem;
  for (int k = 0; k < 9; k++) {
    float fk = float(k);
    float ang = fk / 9.0 * 2.0 * PI + 0.3;
    vec2 q = p - 0.85 * vec2(cos(ang), sin(ang));
    float qa = atan(q.y, q.x) + s * (uDark > 0.5 ? 0.0 : 1.0) + fk;
    float open = 0.85 + 0.15 * sin(uTime * 1.3 + fk);
    float petal = mix(0.062 + 0.016 * abs(cos(qa * 2.5)), 0.018 + 0.075 * pow(abs(cos(qa * 3.0)), 6.0), uDark) * open;
    float flower = smoothstep(petal + 0.006, petal - 0.006, length(q));
    vec3 fc = mix(uC2, uC3, smoothstep(petal * 0.2, petal, length(q)));
    col = mix(col, fc, flower);
    al = max(al, flower);
  }
  gl_FragColor = vec4(col * al, al);`),
  glass: make(`
  float n = 20.0;
  float u = (a + uTime * 0.08) / (2.0 * PI) * n;
  float row = step(0.845, r);
  float cell = floor(mod(u + row * 0.5, n));
  float f = fract(u + row * 0.5);
  float lead = max(smoothstep(0.08, 0.02, min(f, 1.0 - f)), exp(-pow((r - 0.845) * 130.0, 2.0)));
  lead = max(lead, exp(-pow((r - RI) * 110.0, 2.0)) + exp(-pow((r - RO) * 110.0, 2.0)));
  float pick = hash(vec2(cell, row));
  vec3 col = pick < 0.34 ? uC1 : pick < 0.67 ? uC2 : uC3;
  col *= 0.75 + 0.45 * sin(uTime * 1.2 + pick * 20.0) * (1.0 - uDark * 0.5) + uDark * 0.1;
  col = mix(col, vec3(0.05, 0.04, 0.08), clamp(lead, 0.0, 1.0));
  float m = band(r, RI, RO, 0.012);
  gl_FragColor = vec4(col * m, m);`),
  moths: make(`
  float base = band(r, RI + 0.05, RO - 0.05, 0.02) * 0.45;
  vec3 col = uC1 * base;
  float al = base;
  for (int k = 0; k < 10; k++) {
    float fk = float(k);
    float dir = mod(fk, 2.0) < 1.0 ? 1.0 : -1.0;
    float ang = fk * 0.6283 + uTime * dir * (0.25 + hash(vec2(fk, 1.0)) * 0.25);
    float rad = 0.85 + sin(uTime * 1.5 + fk * 2.0) * 0.05;
    vec2 q = p - rad * vec2(cos(ang), sin(ang));
    float c = cos(-ang);
    float s = sin(-ang);
    q = mat2(c, s, -s, c) * q;
    float flap = 0.45 + 0.55 * abs(sin(uTime * (7.0 + uDark * 5.0) + fk));
    vec2 w = vec2(abs(q.x) / flap, q.y);
    float wing = smoothstep(0.052, 0.038, length((w - vec2(0.035, 0.012)) * vec2(1.0, 1.25)));
    wing = max(wing, smoothstep(0.034, 0.022, length(w - vec2(0.028, -0.032))));
    float glow = exp(-pow(length(q) * 14.0, 2.0)) * 0.5;
    col = mix(col, mix(uC2, uC3, smoothstep(0.02, 0.07, length(w))), wing) + uC2 * glow * (1.0 - wing) * (1.0 - uDark);
    al = max(al, max(wing, glow * (1.0 - uDark)));
  }
  gl_FragColor = vec4(col * al, al);`),
  glitch: make(`
  float row = floor(p.y * 22.0);
  float tick = floor(uTime * (6.0 + uDark * 8.0));
  float jump = step(0.86 - uDark * 0.2, hash(vec2(row, tick))) * (hash(vec2(tick, row)) - 0.5) * (0.08 + uDark * 0.1);
  vec2 s = vec2(0.018 + uDark * 0.02, 0.0);
  float rr = band(length(p + vec2(jump, 0.0) + s), RI, RO, 0.008);
  float gg = band(length(p + vec2(jump, 0.0)), RI, RO, 0.008);
  float bb = band(length(p + vec2(jump, 0.0) - s), RI, RO, 0.008);
  float scan = 0.8 + 0.2 * sin(p.y * 160.0 - uTime * 12.0);
  vec3 col = (uC1 * rr + uC2 * gg + uC3 * bb) * scan;
  float al = clamp(max(rr, max(gg, bb)), 0.0, 1.0);
  gl_FragColor = vec4(col, al);`),
  potion: make(`
  float s = uTime * (0.5 + uDark * 0.6);
  float swirl = a * 2.0 + (r - 0.845) * 22.0;
  float n = fbm(vec2(cos(swirl - s), sin(swirl - s)) * 2.0 + fbm(d * 3.0 + s * 0.4) * 2.0);
  float side = smoothstep(0.38, 0.62, n + (uDark - 0.5) * 0.45);
  float reach = RO + (fbm(d * 5.0 - s) - 0.4) * (0.05 + uDark * 0.06);
  float m = band(r, RI, reach, 0.015);
  vec3 col = mix(uC1, uC2, side);
  col += uC3 * exp(-pow((n - 0.5) * 11.0, 2.0)) * 0.8;
  float glow = exp(-pow((r - RO - 0.01) * 22.0, 2.0)) * 0.5 * (0.7 + 0.3 * sin(uTime * 3.0));
  col += mix(uC1, uC2, uDark) * glow;
  float al = clamp(max(m, glow), 0.0, 1.0);
  gl_FragColor = vec4(col * al, al);`),
};
