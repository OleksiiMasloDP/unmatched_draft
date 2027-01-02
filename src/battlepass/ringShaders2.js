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
};
