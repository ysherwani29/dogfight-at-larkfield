// How things look: smooth curves, crisp edges, wood grain, cloth, soft corner shading. Used by models.js, world.js and game.js.
(() => {
const T = THREE, LOOK = window.LOOK = { fine: true };
const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- a box with rounded edges ----------
const boxes = {};
LOOK.box = (w, h, d, r = .06, n = 2) => {
  const m = Math.min(w, h, d); r = Math.min(r, m * .42); if (m < .035) return new T.BoxGeometry(w, h, d);
  const id = [w, h, d, r, n].join(); if (boxes[id]) return boxes[id]; const k = n * 2 + 1, g = new T.BoxGeometry(1, 1, 1, k, k, k), P = g.attributes.position, N = g.attributes.normal, H = [w / 2 - r, h / 2 - r, d / 2 - r], c = new T.Vector3(), q = new T.Vector3();
  const at = (t, s) => { const i = Math.round((t + .5) * k), a = i <= n ? -(1 - i / n) : (i - n - 1) / n; return [(i <= n ? -1 : 1) * s, a]; }; // corner point, then the way out from it
  for (let i = 0; i < P.count; i++) { const a = [P.getX(i), P.getY(i), P.getZ(i)].map((t, j) => at(t, H[j])); c.set(a[0][0], a[1][0], a[2][0]); q.set(a[0][1], a[1][1], a[2][1]); const f = [N.getX(i), N.getY(i), N.getZ(i)], x = f.findIndex(v => Math.abs(v) > .5), e = q.toArray().map((v, j) => j === x ? f[j] : Math.tan(v * Math.PI / 4)); q.fromArray(e).normalize(); N.setXYZ(i, q.x, q.y, q.z); c.addScaledVector(q, r); P.setXYZ(i, c.x, c.y, c.z); }
  return boxes[id] = g;
};

// smooth shading across gentle bends, sharp edges kept: normals are shared between faces that meet at less than about 45 degrees
LOOK.soften = (g, lim = .7) => { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, n = P.count, F = new Float32Array(n), G = new Float32Array(n), H = new Float32Array(n), M = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), out = new Float32Array(n * 3), key = i => Math.round(P.getX(i) * 2e3) + ',' + Math.round(P.getY(i) * 2e3) + ',' + Math.round(P.getZ(i) * 2e3); for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); b.cross(c); for (let k = 0; k < 3; k++) { F[i + k] = b.x; G[i + k] = b.y; H[i + k] = b.z; const q = key(i + k); M.has(q) ? M.get(q).push(i + k) : M.set(q, [i + k]); } } for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const L = Math.hypot(F[i], G[i], H[i]) || 1; for (const j of M.get(key(i))) { const K = Math.hypot(F[j], G[j], H[j]) || 1; if ((F[i] * F[j] + G[i] * G[j] + H[i] * H[j]) / L / K > lim) { x += F[j]; y += G[j]; z += H[j]; } } const K = Math.hypot(x, y, z) || 1; out[i * 3] = x / K; out[i * 3 + 1] = y / K; out[i * 3 + 2] = z / K; } g.setAttribute('normal', new T.BufferAttribute(out, 3)); return g; };

// ---------- something for glossy paint to reflect: a bright window, a warm room ----------
LOOK.env = () => { if (LOOK._env) return LOOK._env; const S = 128, side = i => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), up = i === 2, down = i === 3; const l = g.createLinearGradient(0, 0, 0, S); if (up) { l.addColorStop(0, '#fdf3dc'); l.addColorStop(1, '#f3e3c4'); } else if (down) { l.addColorStop(0, '#6b4a33'); l.addColorStop(1, '#5c3f2b'); } else { l.addColorStop(0, '#f3e6cd'); l.addColorStop(.52, '#c9b89f'); l.addColorStop(.56, '#7b5a42'); l.addColorStop(1, '#5e412d'); } g.fillStyle = l; g.fillRect(0, 0, S, S); if (!up && !down) { g.fillStyle = i < 2 ? '#ffffff' : '#fffaf0'; for (const x of [18, 72]) { g.fillRect(x, 14, 38, 54); } g.fillStyle = '#b9a68c'; for (const x of [18, 72]) { g.fillRect(x + 18, 14, 3, 54); g.fillRect(x, 39, 38, 3); } } if (up) { g.fillStyle = '#fff'; g.beginPath(); g.arc(S / 2, S / 2, 20, 0, 7); g.fill(); } return c; }; const t = new T.CubeTexture([0, 1, 2, 3, 4, 5].map(side)); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return LOOK._env = t; };
LOOK.paint = (color, o = {}) => new T.MeshPhongMaterial({ color, shininess: o.shine ?? 45, specular: o.spec ?? '#4a4a4a', envMap: LOOK.env(), combine: T.MixOperation, reflectivity: o.gloss ?? .08, ...(o.map ? { map: o.map } : {}), ...(o.side ? { side: o.side } : {}) });

// ---------- tiling 3D noise for grain and mottling ----------
function noise() {
  const N = 64, out = new Uint8Array(N * N * N), f = new Float32Array(N * N * N), r = rand(91); let amp = 1, tot = 0;
  for (const m of [8, 16, 32, 64]) { const g = new Float32Array(m * m * m).map(() => r()), s = m / N; const S = new Float32Array(N), A = new Int32Array(N), B = new Int32Array(N); for (let i = 0; i < N; i++) { const x = i * s, a = Math.floor(x), t = x - a; S[i] = t * t * (3 - 2 * t); A[i] = a % m; B[i] = (a + 1) % m; }
    for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) { const a = (A[z] * m + A[y]) * m, b = (A[z] * m + B[y]) * m, c = (B[z] * m + A[y]) * m, d = (B[z] * m + B[y]) * m, u = S[y], w = S[z]; for (let x = 0; x < N; x++, o++) { const p = A[x], q = B[x], v = S[x], l = (i) => g[i + p] + (g[i + q] - g[i + p]) * v, e = l(a) + (l(b) - l(a)) * u, h = l(c) + (l(d) - l(c)) * u; f[o] += amp * (e + (h - e) * w); } }
    tot += amp; amp *= .62; }
  for (let i = 0; i < f.length; i++) out[i] = Math.max(0, Math.min(255, ((f[i] / tot - .5) * 1.9 + .5) * 255));
  const t = new T.Data3DTexture(out, N, N, N); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
// how closed in each spot of the house is: near (red) and wide (green)
function closeness(vox, nx, ny, nz) {
  const n = nx * ny * nz; let a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = (vox[i >> 3] >> (i & 7)) & 1;
  const blur = (src, R) => { let s = src; for (const [st, len] of [[1, nx], [nx, ny], [nx * ny, nz]]) { const d = new Float32Array(n), w = 1 / (2 * R + 1); for (let o = 0; o < n; o++) { if (Math.floor(o / st) % len) continue; let t = 0; for (let k = 0; k <= R; k++) t += s[o + k * st]; for (let k = 0; k < len; k++) { d[o + k * st] = t * w; if (k + R + 1 < len) t += s[o + (k + R + 1) * st]; if (k - R >= 0) t -= s[o + (k - R) * st]; } } s = d; } return s; };
  const p = blur(blur(a, 1), 1), q = blur(blur(a, 3), 3), out = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { out[i * 2] = Math.min(255, p[i] * 255); out[i * 2 + 1] = Math.min(255, q[i] * 510); }
  const t = new T.Data3DTexture(out, nx, ny, nz); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

// ---------- the house mesh: every triangle learns its smooth normals, its real edges and its grain ----------
// P: positions, C: colours, K: what each vertex is made of, I: triangle corners, in drawing order
LOOK.dress = (P, C, K, I) => {
  const m = I.length, nt = m / 3, nv = P.length / 3, id = new Int32Array(nv), Q = new Int32Array(nv * 3); for (let i = 0; i < Q.length; i++) Q[i] = Math.round(P[i] * 400);
  { const S = 1 << 20, H = new Int32Array(S).fill(-1); for (let i = 0; i < nv; i++) { const x = Q[i * 3], y = Q[i * 3 + 1], z = Q[i * 3 + 2]; let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (S - 1); for (;;) { const j = H[h]; if (j < 0) { H[h] = i; id[i] = i; break; } if (Q[j * 3] === x && Q[j * 3 + 1] === y && Q[j * 3 + 2] === z) { id[i] = j; break; } h = (h + 1) & (S - 1); } } }
  const F = new Float32Array(nt * 4); // face normal and twice the area
  for (let t = 0; t < nt; t++) { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z) || 1; F[t * 4] = x / l; F[t * 4 + 1] = y / l; F[t * 4 + 2] = z / l; F[t * 4 + 3] = l; }
  const st = new Int32Array(nv + 1), li = new Int32Array(m); for (let i = 0; i < m; i++) st[id[I[i]] + 1]++; for (let i = 0; i < nv; i++) st[i + 1] += st[i]; { const w = st.slice(); for (let i = 0; i < m; i++) li[w[id[I[i]]]++] = i / 3 | 0; }
  const pos = new Float32Array(m * 3), nor = new Int8Array(m * 4), col = new Uint8Array(m * 4), edge = new Uint16Array(m * 4), sign = new Int8Array(m * 4), grain = new Int8Array(m * 4), CR = .64, FAR = 65535, EK = 65535 / 72;
  const par = new Int32Array(nt); for (let i = 0; i < nt; i++) par[i] = i; const find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  const e3 = [0, 0, 0], s3 = [0, 0, 0], fl = [0, 0, 0], sr = v => Math.round(Math.sqrt(Math.max(0, Math.min(1, v))) * 255);
  for (let t = 0; t < nt; t++) {
    const o = t * 4, nx = F[o], ny = F[o + 1], nz = F[o + 2], v = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]];
    for (let k = 0; k < 3; k++) { const a = id[v[(k + 1) % 3]], b = id[v[(k + 2) % 3]]; let s = 0, near = false, plane = false; // the edge opposite corner k, and who is on its other side
      for (let j = st[a]; j < st[a + 1]; j++) { const u = li[j]; if (u === t) continue; const p = id[I[u * 3]], q = id[I[u * 3 + 1]], r = id[I[u * 3 + 2]]; if (p !== b && q !== b && r !== b) continue; const d = nx * F[u * 4] + ny * F[u * 4 + 1] + nz * F[u * 4 + 2]; const cu = I[u * 3] * 3, ct = v[0] * 3; if (Math.abs(C[cu] - C[ct]) + Math.abs(C[cu + 1] - C[ct + 1]) + Math.abs(C[cu + 2] - C[ct + 2]) < .2) { const x = find(t), y = find(u); if (x !== y) par[x] = y; } if (d < -.98) continue; if (d > CR) { near = true; if (d > .9995) plane = true; continue; } const w = p !== a && p !== b ? p : q !== a && q !== b ? q : r; s = nx * (P[w * 3] - P[a * 3]) + ny * (P[w * 3 + 1] - P[a * 3 + 1]) + nz * (P[w * 3 + 2] - P[a * 3 + 2]) < 0 ? 1 : -1; }
      s3[k] = near ? 0 : s; fl[k] = plane ? 1 : 0; const A = a * 3, B = b * 3; e3[k] = Math.hypot(P[A] - P[B], P[A + 1] - P[B + 1], P[A + 2] - P[B + 2]) || 1; }
    let g = -1; for (let k = 0; k < 3; k++) if (!fl[k] && (g < 0 || e3[k] > e3[g])) g = k; if (g < 0) g = 0; const ga = v[(g + 1) % 3] * 3, gb = v[(g + 2) % 3] * 3, gx = (P[gb] - P[ga]) / e3[g], gy = (P[gb + 1] - P[ga + 1]) / e3[g], gz = (P[gb + 2] - P[ga + 2]) / e3[g];
    for (let k = 0; k < 3; k++) { const i = t * 3 + k, a = v[k], h = id[a]; let x = 0, y = 0, z = 0; for (let j = st[h]; j < st[h + 1]; j++) { const u = li[j] * 4; if (nx * F[u] + ny * F[u + 1] + nz * F[u + 2] > CR) { const w = F[u + 3]; x += F[u] * w; y += F[u + 1] * w; z += F[u + 2] * w; } } const l = Math.sqrt(x * x + y * y + z * z) || 1;
      pos[i * 3] = P[a * 3]; pos[i * 3 + 1] = P[a * 3 + 1]; pos[i * 3 + 2] = P[a * 3 + 2]; nor[i * 4] = x / l * 127; nor[i * 4 + 1] = y / l * 127; nor[i * 4 + 2] = z / l * 127; col[i * 4] = sr(C[a * 3]); col[i * 4 + 1] = sr(C[a * 3 + 1]); col[i * 4 + 2] = sr(C[a * 3 + 2]); col[i * 4 + 3] = K ? K[a] : 0;
      for (let q = 0; q < 3; q++) { edge[i * 4 + q] = !s3[q] ? FAR : q === k ? Math.min(FAR, F[o + 3] / e3[q] * EK) : 0; sign[i * 4 + q] = s3[q] * 127; } grain[i * 4] = gx * 127; grain[i * 4 + 1] = gy * 127; grain[i * 4 + 2] = gz * 127; }
  }
  for (let t = 0; t < nt; t++) { const r = Math.imul(find(t) + 7, 2654435761) >>> 24; for (let k = 0; k < 3; k++) edge[(t * 3 + k) * 4 + 3] = r * 257; }
  const A = { position: new T.BufferAttribute(pos, 3), normal: new T.BufferAttribute(nor, 4, true), tone: new T.BufferAttribute(col, 4, true), edge: new T.BufferAttribute(edge, 4, true), sign: new T.BufferAttribute(sign, 4, true), grain: new T.BufferAttribute(grain, 4, true) };
  if (!window.__keep) for (const k in A) A[k].onUpload(function () { if (k !== 'position') this.array = null; });
  return (from, count) => { const g = new T.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setDrawRange(from, count); g.boundingSphere = new T.Sphere(new T.Vector3(66, 60, 48), 130); return g; };
};

// ---------- the house's surface ----------
const VERT = `attribute vec4 tone; attribute vec4 edge; attribute vec4 sign; attribute vec4 grain;
varying vec3 vP; varying vec3 vO; varying vec4 vE; flat varying vec3 vS; flat varying vec3 vG; flat varying float vK; varying vec3 vT;`;
const FRAG = `uniform highp sampler3D uNoise; uniform highp sampler3D uClose; uniform vec3 uFrom; uniform vec3 uSize;
varying vec3 vP; varying vec3 vO; varying vec4 vE; flat varying vec3 vS; flat varying vec3 vG; flat varying float vK; varying vec3 vT; float gloss = .0;`;
const PAINT = `diffuseColor.rgb *= vT * vT;
{ float px = length(fwidth(vP)), seed = vE.w * 9.; int k = int(vK * 255. + .5);
#ifdef FINE
  if (k == 1) { vec3 g = normalize(vG); float l = dot(vP, g); vec3 q = vP - g * l * .94; float a = texture(uNoise, q * .11 + seed).r, b = texture(uNoise, q * .42 + seed * 1.7).r; float s = (a - .5) * .5 + (b - .5) * .42; float line = smoothstep(.62, .8, b); diffuseColor.rgb *= 1. + s * vec3(.62, .72, .8); diffuseColor.rgb *= 1. - .17 * line; gloss = .3; }
  else if (k == 2) { float a = texture(uNoise, vP * .05 + seed).r; vec3 w = abs(vO); vec2 t = w.y > .6 ? vP.xz : w.x > .6 ? vP.zy : vP.xy; t *= 21.; float f = clamp(1.4 - px * 12., 0., 1.); float c = sin(t.x) * sin(t.y); diffuseColor.rgb *= 1. + (a - .5) * .3 + c * .1 * f; }
  else if (k == 3) { float a = texture(uNoise, vP * .07 + seed).r, b = texture(uNoise, vP * .6).r; diffuseColor.rgb *= .94 + (a - .5) * .42 + (b - .5) * .16; gloss = .38; }
  else if (k == 4) { float a = texture(uNoise, vP * .018).r, b = texture(uNoise, vP * .5).r; diffuseColor.rgb *= 1. + (a - .5) * .07 + (b - .5) * .035; gloss = .05; }
  else if (k == 5) { float a = texture(uNoise, vP * .09 + seed).r; diffuseColor.rgb *= 1. + (a - .5) * .22; gloss = .75; }
  else if (k == 6) { gloss = 1.; }
  else { float a = texture(uNoise, vP * .06 + seed).r; diffuseColor.rgb *= 1. + (a - .5) * .1; gloss = .28; }
#else
  gloss = k == 6 ? 1. : k == 5 ? .6 : .15;
#endif
  vec3 d = vE.xyz * 72.; float w = .045, hi = 0., lo = 0.; for (int i = 0; i < 3; i++) { if (vS[i] > .5) hi = max(hi, smoothstep(w + px, max(0., w - px), d[i])); else if (vS[i] < -.5) lo = max(lo, exp(-d[i] * 5.5)); }
  hi *= clamp(w * 1.6 / px, 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, min(vec3(1.), diffuseColor.rgb * 1.32 + .03), hi * .62); diffuseColor.rgb *= 1. - lo * .26;
}`;
const SHADE = `#ifdef FINE
{ vec3 n = normalize(vO) * (gl_FrontFacing ? 1. : -1.); vec3 a = (vP + n * 1.35 - uFrom) / uSize, b = (vP + n * 3. - uFrom) / uSize; float p = texture(uClose, a.xzy).r, q = texture(uClose, b.xzy).g; vec3 in3 = step(vec3(0.), a) * step(a, vec3(1.)); float on = in3.x * in3.y * in3.z;
  float ao = 1. - on * (.42 * smoothstep(.12, .62, p) + .5 * smoothstep(.34, 1., q)); reflectedLight.indirectDiffuse *= ao; reflectedLight.directDiffuse *= mix(1., ao, .6); reflectedLight.directSpecular *= ao; }
#endif`;
let U = null; const made = [];
LOOK.setup = (vox, V) => { U = { uNoise: { value: noise() }, uClose: { value: closeness(vox, V.nx, V.ny, V.nz) }, uFrom: { value: new T.Vector3(V.x0 * 3, V.z0 * 3, V.y0 * 3) }, uSize: { value: new T.Vector3(V.nx * V.v * 3, V.nz * V.v * 3, V.ny * V.v * 3) } }; };
LOOK.house = o => {
  const m = new T.MeshPhongMaterial({ shininess: 38, specular: '#8a8278', ...o }); if (LOOK.fine) m.defines = { FINE: 1 };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = VERT + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vO = normal; vE = edge; vS = sign.xyz; vG = grain.xyz; vK = tone.a; vT = tone.rgb;');
    s.fragmentShader = FRAG + '\n' + s.fragmentShader.replace('#include <color_fragment>', PAINT).replace('#include <specularmap_fragment>', 'float specularStrength = gloss;').replace('#include <aomap_fragment>', SHADE); };
  m.customProgramCacheKey = () => 'house' + (LOOK.fine ? 1 : 0); made.push(m); return m;
};
LOOK.setFine = f => { LOOK.fine = f; for (const m of made) { m.defines = f ? { FINE: 1 } : {}; m.needsUpdate = true; } };
})();
