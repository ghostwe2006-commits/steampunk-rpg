// Oficina 3D: monta malhas com normais suaves, cantos arredondados, texturas por superfície e um material único.
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const matMemo = {};
// Superfícies com textura própria. O número é a camada em SURF (ver o fim do arquivo).
const SF = { liso: 0, tijolo: 1, madeira: 2, pedra: 3, reboco: 4, metal: 5, pano: 6, folha: 7, telha: 8, grama: 9 };
// Cor com brilho próprio (glow), metal de 0 a 1 e superfície. Sem superfície, vale a da peça que está sendo montada.
function Q(c, glow = 0, metal = 0, sf) { if (typeof c !== 'string') return c; const id = c + glow + '|' + metal + '|' + sf; return matMemo[id] || (matMemo[id] = { c: new THREE.Color(c), glow, metal, hex: c, sf: sf == null ? (metal >= .5 ? SF.metal : glow > .3 ? 0 : null) : sf }); }
const BRASS = Q('#e0a23c', 0, 1), BRASSD = Q('#a8702a', 0, 1), COPPER = Q('#c26c44', 0, .9), IRON = Q('#66525c', 0, .7), IROND = Q('#43323e', 0, .6), STEEL = Q('#bcc0ca', 0, 1), LEATHER = Q('#70422c', 0, 0, SF.reboco), LEATHERD = Q('#4d2b22', 0, 0, SF.reboco), TEAL = Q('#2f665a', 0, .5), TEALD = Q('#234b46', 0, .5), LUM = Q('#4fd8ff', .9), FIRE = Q('#ff7a14', 1.1), LIT = Q('#ffa63c', .8), DARKW = Q('#33415a', .12, .4, 0);
let geoSeed = 7; const jr = () => { geoSeed = (geoSeed * 16807) % 2147483647; return geoSeed / 2147483647; };
// Curva monótona: suaviza o perfil entre anéis sem criar barriga onde não existe.
function curva(xs, ys) { const n = xs.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / Math.max(1e-6, xs[i + 1] - xs[i])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); return (i, t) => { const h = xs[i + 1] - xs[i], a = t * t, b = a * t; return ys[i] * (2 * b - 3 * a + 1) + m[i] * h * (b - 2 * a + t) + ys[i + 1] * (3 * a - 2 * b) + m[i + 1] * h * (b - a); }; }

class Geo {
  constructor(o = {}) { this.p = []; this.n = []; this.c = []; this.m = []; this.ic = []; this.id = []; this.M = new THREE.Matrix4(); this.flip = false; this.jit = o.jit == null ? .03 : o.jit; this.seg = o.seg || 1.4; this.sf = o.sf || 0; this.cr = .52; this.det = o.det == null ? .55 : o.det; }
  at(x, y, z, o, fn) { // o: {rx, ry, rz, s} ou função direta
    if (typeof o === 'function') { fn = o; o = {}; } const M = this.M, F = this.flip, s = o.s == null ? 1 : o.s, sc = Array.isArray(s) ? V3(...s) : V3(s, s, s);
    this.M = M.clone().multiply(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, o.ord || 'YXZ')), sc)); this.flip = this.M.determinant() < 0; fn(this); this.M = M; this.flip = F; return this;
  }
  de(sf, fn) { const a = this.sf; this.sf = sf; fn(this); this.sf = a; return this; } // tudo dentro de fn usa esta superfície
  // faces: listas de vértices locais; ref: ponto interno que orienta as normais. As normais são suavizadas onde o ângulo é aberto.
  faces(fs, col, ref, both, cr = this.cr) {
    let y0 = 1e9, y1 = -1e9; for (const f of fs) for (const v of f) { if (v[1] < y0) y0 = v[1]; if (v[1] > y1) y1 = v[1]; } const dy = Math.max(1e-6, y1 - y0), E = this.M.elements, L = []; let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9, az = 1e9, bz = -1e9;
    for (const f0 of fs) {
      const k = f0.length, P = new Array(k); let cx = 0, cy = 0, cz = 0;
      for (let i = 0; i < k; i++) { const [x, y, z] = f0[i], X = E[0] * x + E[4] * y + E[8] * z + E[12], Y = E[1] * x + E[5] * y + E[9] * z + E[13], Z = E[2] * x + E[6] * y + E[10] * z + E[14]; P[i] = [X, Y, Z, .9 + .14 * (y - y0) / dy]; cx += X / k; cy += Y / k; cz += Z / k; if (X < ax) ax = X; if (X > bx) bx = X; if (Y < ay) ay = Y; if (Y > by) by = Y; if (Z < az) az = Z; if (Z > bz) bz = Z; }
      let nx = 0, ny = 0, nz = 0; for (let i = 1; i + 1 < k; i++) { const a = P[0], b = P[i], c = P[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; nx += uy * vz - uz * vy; ny += uz * vx - ux * vz; nz += ux * vy - uy * vx; }
      let l = Math.hypot(nx, ny, nz); if (l < 1e-11) continue; const r = f0.ref || ref; let inv = false; if (r) { const RX = E[0] * r[0] + E[4] * r[1] + E[8] * r[2] + E[12], RY = E[1] * r[0] + E[5] * r[1] + E[9] * r[2] + E[13], RZ = E[2] * r[0] + E[6] * r[1] + E[10] * r[2] + E[14]; inv = nx * (cx - RX) + ny * (cy - RY) + nz * (cz - RZ) < 0; } else if (this.flip) inv = true;
      if (inv) { P.reverse(); nx = -nx; ny = -ny; nz = -nz; } const q = Q(f0.col || col), j = 1 + (jr() - .5) * 2 * (q.glow > .3 ? .01 : this.jit); L.push({ P, n: [nx, ny, nz], u: [nx / l, ny / l, nz / l], q, j }); if (both) L.push({ P: [...P].reverse(), n: [-nx, -ny, -nz], u: [-nx / l, -ny / l, -nz / l], q, j: j * .78, v: 1 });
    }
    const mapa = new Map(), key = (p, v) => (Math.round(p[0] * 5000) * 73856093 ^ Math.round(p[1] * 5000) * 19349663 ^ Math.round(p[2] * 5000) * 83492791) * 2 + (v || 0);
    for (const f of L) for (const p of f.P) { const k = key(p, f.v); let b = mapa.get(k); if (!b) mapa.set(k, b = { f: [], e: [] }); if (b.f[b.f.length - 1] !== f) b.f.push(f); }
    const grande = Math.max(bx - ax, by - ay, bz - az) > this.det, out = grande ? this.ic : this.id;
    for (const f of L) { const ids = f.P.map(p => { const b = mapa.get(key(p, f.v)); let x = 0, y = 0, z = 0; for (const o of b.f) if (o === f || o.u[0] * f.u[0] + o.u[1] * f.u[1] + o.u[2] * f.u[2] > cr) { x += o.n[0]; y += o.n[1]; z += o.n[2]; } const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; for (const e of b.e) if (e.q === f.q && e.j === f.j && Math.abs(e.x - x) + Math.abs(e.y - y) + Math.abs(e.z - z) < .01) return e.i; const i = this.p.length / 3, q = f.q, a = q.glow > .3 ? 1 : f.j * p[3]; this.p.push(p[0], p[1], p[2]); this.n.push(x, y, z); this.c.push(q.c.r * a, q.c.g * a, q.c.b * a); this.m.push(q.glow, q.metal, q.sf == null ? this.sf : q.sf); b.e.push({ i, q, j: f.j, x, y, z }); return i; }); for (let i = 1; i + 1 < ids.length; i++) out.push(ids[0], ids[i], ids[i + 1]); }
    return this;
  }
  box(x, y, z, w, h, d, col, ch) { // x e z no centro, y na base
    const X = w / 2, Z = d / 2, c = ch == null ? Math.min(w, h, d) * .14 : ch, o = (a, b, e) => [x + a, y + b, z + e], ref = [x, y + h / 2, z];
    if (!c) { const v = (i, j, k) => o(i * X, j ? h : 0, k * Z); return this.faces([[v(-1, 0, 1), v(1, 0, 1), v(1, 1, 1), v(-1, 1, 1)], [v(-1, 0, -1), v(1, 0, -1), v(1, 1, -1), v(-1, 1, -1)], [v(1, 0, 1), v(1, 0, -1), v(1, 1, -1), v(1, 1, 1)], [v(-1, 0, 1), v(-1, 0, -1), v(-1, 1, -1), v(-1, 1, 1)], [v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1)], [v(-1, 0, 1), v(1, 0, 1), v(1, 0, -1), v(-1, 0, -1)]], col, ref); }
    const Y = h / 2, P = (sx, sy, sz, ax) => o(sx * (X - (ax === 0 ? 0 : c)), Y + sy * (Y - (ax === 1 ? 0 : c)), sz * (Z - (ax === 2 ? 0 : c))), fs = [], S = [-1, 1];
    for (const s of S) { fs.push([P(s, -1, -1, 0), P(s, 1, -1, 0), P(s, 1, 1, 0), P(s, -1, 1, 0)], [P(-1, s, -1, 1), P(1, s, -1, 1), P(1, s, 1, 1), P(-1, s, 1, 1)], [P(-1, -1, s, 2), P(1, -1, s, 2), P(1, 1, s, 2), P(-1, 1, s, 2)]); for (const t of S) { fs.push([P(s, t, -1, 0), P(s, t, 1, 0), P(s, t, 1, 1), P(s, t, -1, 1)], [P(s, -1, t, 0), P(s, 1, t, 0), P(s, 1, t, 2), P(s, -1, t, 2)], [P(-1, s, t, 1), P(1, s, t, 1), P(1, s, t, 2), P(-1, s, t, 2)]); for (const u of S) fs.push([P(s, t, u, 0), P(s, t, u, 1), P(s, t, u, 2)]); } }
    return this.faces(fs, col, ref);
  }
  // rings: [y, rx, rz, cx, cz]; ângulo 0 é a frente (+z). arc: [a0, a1] deixa a peça aberta. Acima de 6 lados a peça fica redonda.
  loft(rings, n, col, o = {}) {
    const n0 = n, S = o.seg || this.seg, km = n > 6 || o.sm ? Math.max(1, Math.round(S * n) / n) : 1; n = Math.round(n * km); let RG = rings.map(([y, rx, rz = rx, cx = 0, cz = 0]) => [y, rx, rz, cx, cz]), ori = null;
    if (RG.length > 2 && (n0 > 6 || o.sm) && S > 1.5 && o.dur !== 1) { const xs = [0]; for (let i = 1; i < RG.length; i++) xs.push(xs[i - 1] + Math.max(1e-4, Math.hypot(RG[i][0] - RG[i - 1][0], RG[i][1] - RG[i - 1][1], RG[i][4] - RG[i - 1][4], RG[i][3] - RG[i - 1][3]))); const f = [0, 1, 2, 3, 4].map(k => curva(xs, RG.map(r => r[k]))), nv = []; ori = []; for (let i = 0; i + 1 < RG.length; i++) { const p = xs[i + 1] - xs[i] < .02 ? 1 : 3; for (let k = 0; k < p; k++) { nv.push(f.map((c, z) => { const v = c(i, k / p); return z === 1 || z === 2 ? Math.max(.0008, v) : v; })); ori.push(i); } } nv.push(RG[RG.length - 1]); RG = nv; }
    const [a0, a1] = o.arc || [0, Math.PI * 2], N = o.arc ? n + 1 : n, off = o.off == null ? (o.arc ? 0 : .5) : o.off, V = RG.map(([y, rx, rz, cx, cz]) => Array.from({ length: N }, (_, i) => { const a = a0 + (a1 - a0) * (i + off) / n; return [cx + Math.sin(a) * rx, y, cz + Math.cos(a) * rz]; })), fs = [];
    for (let r = 0; r + 1 < RG.length; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % N, A = RG[r], B = RG[r + 1], f = [V[r][i], V[r][j], V[r + 1][j], V[r + 1][i]]; f.ref = [(A[3] + B[3]) / 2, (A[0] + B[0]) / 2, (A[4] + B[4]) / 2]; if (o.cols) f.col = o.cols(ori ? ori[r] : r, Math.floor(i / n * n0)); fs.push(f); }
    if (!o.arc && o.cap !== 0) for (const r of [0, RG.length - 1]) { const R0 = RG[r]; if (R0[1] < .002) continue; const f = V[r], m = RG[r ? r - 1 : 1]; for (let i = 0; i < n; i++) { const t = [[R0[3], R0[0], R0[4]], f[i], f[(i + 1) % n]]; t.ref = [m[3], m[0] === R0[0] ? R0[0] + (r ? -1 : 1) : m[0], m[4]]; if (o.capCol) t.col = o.capCol; fs.push(t); } }
    return this.faces(fs, col, null, !!o.arc, n0 <= 6 && !o.sm ? .6 : .3);
  }
  cyl(x, y, z, r, h, n, col, r2 = r, o) { return this.loft([[y, r, r, x, z], [y + h, r2, r2, x, z]], n, col, o); }
  disc(x, y, z, r, h, n, col) { return this.at(x, y, z, { rx: Math.PI / 2 }, g => g.cyl(0, -h / 2, 0, r, h, n, col)); } // virado para a frente
  ball(x, y, z, r, col, sy = 1, n = 7, sz = 1) { const K = this.seg > 1.5 && r > .03 ? 8 : 5, N = Math.max(n, this.seg > 1.5 ? 8 : 7); return this.loft(Array.from({ length: K + 1 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / K, q = Math.max(.001, Math.cos(a) * r); return [y + Math.sin(a) * r * sy, q, q * sz, x, z]; }), N, col, { dur: 1, sm: 1, seg: r < .03 ? 1 : this.seg }); }
  spike(b, t, r, col, n = 4, fl = 1) { // ponta de b até t; fl achata um eixo
    const A = V3(...b), D = V3(...t).sub(A), L = D.length(), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), D.normalize()), M = this.M, F = this.flip; this.M = M.clone().multiply(new THREE.Matrix4().compose(A, q, V3(1, 1, 1))); this.loft([[-L * .12, r * .55, r * .55 * fl], [L * .18, r, r * fl], [L, .001, .001]], n, col); this.M = M; this.flip = F; return this;
  }
  // Mecha curva e lisa, de b até t, com barriga na direção k: cabelo, chifres e folhas.
  mecha(b, t, r, col, k = [0, .12, 0], fl = .6, n = 8, up = [0, 0, 1]) {
    const A = V3(...b), Z = V3(...t), C = A.clone().lerp(Z, .5).add(V3(...k)), pt = s => A.clone().multiplyScalar((1 - s) * (1 - s)).addScaledVector(C, 2 * s * (1 - s)).addScaledVector(Z, s * s), N = 8, fs = [], R = []; for (let i = 0; i <= N; i++) { const s = i / N, p = pt(s), d = pt(Math.min(1, s + .02)).sub(pt(Math.max(0, s - .02))).normalize(); let u = V3(...up); u.addScaledVector(d, -u.dot(d)); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const w = V3(0, 0, 0).crossVectors(d, u), e = i === N ? .0006 : r * Math.pow(1 - s, .72) * (.82 + .75 * s) * (i ? 1 : .7); R.push(Array.from({ length: n }, (_, j) => { const a = j / n * 6.28318, x = Math.cos(a) * e, y = Math.sin(a) * e * fl; return [p.x + w.x * x + u.x * y, p.y + w.y * x + u.y * y, p.z + w.z * x + u.z * y]; })); R[i].c = [p.x, p.y, p.z]; }
    for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const f = [R[i][j], R[i][(j + 1) % n], R[i + 1][(j + 1) % n], R[i + 1][j]]; f.ref = [0, 1, 2].map(q => (R[i].c[q] + R[i + 1].c[q]) / 2); fs.push(f); } return this.faces(fs, col, null, false, .1);
  }
  // Forma plana redonda: elipse com pontos de sobra, usada em olhos e lentes.
  oval(x, y, z, a, b, d, col, n = 20, corte = 1, topo = -1) { return this.plate(Array.from({ length: n }, (_, i) => { const q = i / n * 6.28318, Y = Math.sin(q); return [x + Math.cos(q) * a, y + (Y > 0 ? Math.min(Y, corte) : Math.max(Y, topo)) * b]; }), z, d, col); }
  plate(pts, z, d, col, side) { // polígono no plano xy com espessura
    const P = pts.map(p => new THREE.Vector2(...p)); if (THREE.ShapeUtils.area(P) < 0) P.reverse(); const tr = THREE.ShapeUtils.triangulateShape(P, []), fs = [], cz = z + d / 2, v = (p, k) => [p.x, p.y, k ? z + d : z];
    for (const [a, b, c] of tr) { fs.push([v(P[a], 1), v(P[b], 1), v(P[c], 1)], [v(P[c], 0), v(P[b], 0), v(P[a], 0)]); } P.forEach((p, i) => { const q = P[(i + 1) % P.length], f = [v(p, 0), v(q, 0), v(q, 1), v(p, 1)]; if (side) f.col = side; fs.push(f); }); return this.faces(fs, col, null, false, .8);
  }
  tube(pts, r, col, n = 5, closed) { // varredura contínua, com quina ajustada nas dobras
    const P = pts.map(p => V3(...p)).filter((p, i, a) => !i || p.distanceTo(a[i - 1]) > 1e-5), L = P.length; if (L < 2) return this; n = Math.max(this.seg > 1.5 ? 8 : 6, n); const R = []; let u = null;
    for (let i = 0; i < L; i++) { const a = closed ? P[(i + L - 1) % L] : P[Math.max(0, i - 1)], b = closed ? P[(i + 1) % L] : P[Math.min(L - 1, i + 1)], d0 = P[i].clone().sub(a), d1 = b.clone().sub(P[i]); if (d0.lengthSq() < 1e-10) d0.copy(d1); if (d1.lengthSq() < 1e-10) d1.copy(d0); d0.normalize(); d1.normalize(); const d = d0.clone().add(d1); if (d.lengthSq() < 1e-4) d.copy(d1); d.normalize(); const k = Math.min(1.5, 1 / Math.max(.4, d.dot(d1))); if (!u) u = Math.abs(d.y) > .9 ? V3(1, 0, 0) : V3(0, 1, 0); u = u.clone().addScaledVector(d, -u.dot(d)); if (u.lengthSq() < 1e-4) u.set(d.z, d.x, d.y).addScaledVector(d, -(d.z * d.x + d.x * d.y + d.y * d.z)); u.normalize(); const w = V3(0, 0, 0).crossVectors(d, u), e = d1.clone().sub(d0); e.addScaledVector(d, -e.dot(d)); const el = e.length(); if (el > .01) e.divideScalar(el); const o = closed ? 0 : i === 0 ? -r * .3 : i === L - 1 ? r * .3 : 0; R.push(Array.from({ length: n }, (_, q) => { const g = q / n * 6.28318, x = Math.cos(g) * r, y = Math.sin(g) * r, v = V3(w.x * x + u.x * y, w.y * x + u.y * y, w.z * x + u.z * y); if (el > .01) v.addScaledVector(e, v.dot(e) * (k - 1)); return [P[i].x + v.x + d.x * o, P[i].y + v.y + d.y * o, P[i].z + v.z + d.z * o]; })); R[i].c = P[i].toArray(); }
    const fs = [], N = closed ? L : L - 1; for (let i = 0; i < N; i++) { const A = R[i], B = R[(i + 1) % L]; let sh = 0; if (closed && i === L - 1) { let m = 1e9; for (let q = 0; q < n; q++) { const v = Math.hypot(A[0][0] - B[q][0], A[0][1] - B[q][1], A[0][2] - B[q][2]); if (v < m) { m = v; sh = q; } } } for (let q = 0; q < n; q++) { const f = [A[q], A[(q + 1) % n], B[(q + 1 + sh) % n], B[(q + sh) % n]]; f.ref = [0, 1, 2].map(z => (A.c[z] + B.c[z]) / 2); fs.push(f); } }
    if (!closed) for (const [k, m] of [[0, 1], [L - 1, L - 2]]) { const f = [...R[k]]; f.ref = R[m].c; fs.push(f); } return this.faces(fs, col, null, false, .2);
  }
  ring(x, y, z, R0, r, n, col, k = 4) { n = this.seg > 1.5 ? Math.max(18, n) : Math.max(12, n); return this.tube(Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 6.2832; return [x + Math.cos(a) * R0, y + Math.sin(a) * R0, z]; }), r, col, k, 1); } // aro virado para a frente
  gear(R0, d, teeth, col, hub = BRASSD) { this.disc(0, 0, 0, R0, d, 12, col); for (let i = 0; i < teeth; i++) this.at(0, 0, 0, { rz: i / teeth * 6.2832 }, g => g.box(0, R0 * .9, 0, R0 * .32, R0 * .34, d, col, 0)); this.ring(0, 0, d * .5, R0 * .62, R0 * .07, 10, hub, 4); this.disc(0, 0, d * .3, R0 * .26, d, 8, hub); return this; }
  gauge(x, y, z, r, o = {}) { return this.at(x, y, z, o, g => { g.disc(0, 0, 0, r, r * .3, 12, BRASS); g.disc(0, 0, r * .1, r * .8, r * .26, 12, Q('#f0dcae', .12)); for (let i = 0; i < 8; i++) g.at(0, 0, r * .24, { rz: i * .7854 }, q => q.box(0, r * .55, 0, r * .07, r * .18, r * .03, '#4a3340', 0)); g.at(0, 0, r * .27, { rz: -.7 }, q => { q.spike([0, 0, 0], [0, r * .56, 0], r * .12, Q('#d6452f', .2), 4, .4); q.spike([0, 0, 0], [0, -r * .5, 0], r * .1, '#6a4a48', 4, .4); }); g.disc(0, 0, r * .28, r * .12, r * .1, 6, BRASSD); }); }
  bolts(list, r, col = BRASS) { for (const [x, y, z] of list) this.ball(x, y, z, r, col, 1, 5, .7); return this; }
  geom() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.m, 3)); const I = this.ic, D = this.id, k = I.length, a = new Uint32Array(k + D.length); a.set(I); a.set(D, k); g.setIndex(new THREE.BufferAttribute(a, 1)); g.gr = k; g.computeBoundingSphere(); return g; }
  // Peças pequenas não entram no mapa de sombra: ficam no fim do índice e são puladas.
  mesh(mat, cast = true) { const g = this.geom(), m = new THREE.Mesh(g, mat); m.castShadow = cast && g.gr > 0; m.receiveShadow = true; m.onBeforeShadow = () => { g.drawRange.count = g.gr; }; m.onAfterShadow = () => { g.drawRange.count = Infinity; }; return m; }
}
const geo = (fn, o) => { const g = new Geo(o); fn(g); return g; };

/* ---------- Texturas de superfície ---------- */
// Cada camada guarda: R = claro ou escuro, G e B = inclinação do relevo, A = aspereza. Uma leitura de textura por ponto da tela.
const SURF = (() => {
  const N = 256, LAY = 10, data = new Uint8Array(N * N * 4 * LAY), r = rng(77), base = new Float32Array(N * N); // ruído que se repete sem emenda
  const oct = f => { const g = Array.from({ length: f * f }, r), v = (x, y) => g[(y % f) * f + x % f]; return (x, y) => { const X = x / N * f, Y = y / N * f, i = X | 0, j = Y | 0, a = X - i, b = Y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b); return (v(i, j) * (1 - u) + v(i + 1, j) * u) * (1 - w) + (v(i, j + 1) * (1 - u) + v(i + 1, j + 1) * u) * w; }; }, O = [4, 8, 16, 32, 64, 128].map(oct);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) base[y * N + x] = O.reduce((a, f, i) => a + f(x, y) * [.3, .25, .18, .12, .09, .06][i], 0);
  const nz = (x, y) => base[(y & 255) * N + (x & 255)], fino = O[5], medio = O[3], grade = Array.from({ length: 64 }, r), borda = (v, w) => clamp(Math.min(v, 1 - v) / w, 0, 1), F = [];
  const put = (k, fn, relevo) => { const h = new Float32Array(N * N), al = new Float32Array(N * N), ro = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [a, b, c] = fn(x, y); h[y * N + x] = a; al[y * N + x] = b; ro[y * N + x] = c; } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, o = (k * N * N + i) * 4, dx = h[y * N + (x + 1 & 255)] - h[y * N + (x + 255 & 255)], dy = h[(y + 1 & 255) * N + x] - h[(y + 255 & 255) * N + x]; data[o] = clamp(al[i] * 128, 0, 255); data[o + 1] = clamp(128 - dx * relevo * 127, 0, 255); data[o + 2] = clamp(128 - dy * relevo * 127, 0, 255); data[o + 3] = clamp(ro[i] * 255, 0, 255); } };
  put(0, () => [0, 1, .62], 0);
  put(1, (x, y) => { const L = 32, j = y / L | 0, q = x + (j % 2) * 32, i = (q / 64 | 0) % 4, u = (q % 64) / 64, v = (y % L) / L, e = Math.min(borda(u, .07), borda(v, .13)), n = nz(x, y), g = grade[(j * 4 + i) % 64]; return [e * .8 + n * .5, e < .5 ? .74 + n * .2 : .84 + g * .26 + (n - .5) * .5, .88]; }, 1.5);
  put(2, (x, y) => { const w = O[4](x * 6 & 255, y / 6 | 0) * .5 + O[3](x * 3 & 255, y / 8 | 0) * .5, p = x % 64, e = borda(p / 64, .05), g = grade[(x / 64 | 0) + 9]; return [e * .6 + w * .3, (e < .6 ? .7 : 1) * (.78 + w * .3 + g * .14), .72 + w * .2]; }, 1.2);
  put(3, (x, y) => { const n = nz(x, y), m = nz(x * 3 + 40, y * 3); return [n * .9 + m * .4, .74 + n * .34 + m * .18, .86]; }, 1.5);
  put(4, (x, y) => { const n = nz(x, y), m = fino(x, y); return [n * .5 + m * .1, .84 + n * .32, .82]; }, 1.1);
  put(5, (x, y) => { const n = nz(x, y), s = O[5](x * 2 & 255, y / 12 | 0); return [n * .16 + s * .05, .82 + n * .34, .2 + n * .34 + s * .06]; }, .8);
  put(6, (x, y) => { const a = Math.sin(x / 256 * 6.28318 * 32), b = Math.sin(y / 256 * 6.28318 * 32), n = nz(x, y); return [(a * b) * .12 + n * .4, .88 + n * .24 + a * b * .03, .92]; }, 1);
  put(7, (x, y) => { const n = nz(x, y); return [0, .8 + n * .4, .8]; }, 0);
  put(8, (x, y) => { const n = nz(x, y), m = O[4](x / 5 | 0, y * 2 & 255); return [n * .6 + m * .15, .76 + n * .36 + m * .1, .6 + n * .2]; }, 1.2);
  put(9, (x, y) => { const n = nz(x, y), m = fino(x, y); return [n * .4 + m * .3, .72 + n * .4 + m * .12, .95]; }, 1.2);
  const t = new THREE.DataArrayTexture(data, N, N, LAY); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
// Uniformes comuns: contraluz, brilho das partes acesas, vento e recorte de prédios na frente do personagem.
const U = { uRim: { value: new THREE.Color('#5a7fb0') }, uHole: { value: new THREE.Vector4(0, 0, 0, 0) }, uGlow: { value: 1 }, uSurf: { value: SURF }, uTime: { value: 0 }, uVento: { value: 1 } };
function toon({ hole = 0, glow } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0 }); m.u = { uFlash: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uGlow: glow ? { value: 1 } : U.uGlow };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRim: U.uRim, uHole: U.uHole, uSurf: U.uSurf, uTime: U.uTime, uVento: U.uVento }, m.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMat; varying vec3 vMat, vOp, vOn; uniform float uTime, uVento;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vOp = position; vOn = normal;\nif (aMat.z > 6.5 && aMat.z < 7.5) { float w = uTime * 1.5 + position.x * .5 + position.z * .7; float k = clamp(position.y * .5, 0., 1.) * uVento; transformed.x += (sin(w) * .05 + sin(w * 2.7 + position.y * 3. + position.x * 5.) * .022) * k; transformed.z += cos(w * 1.3 + position.x * 4.) * .025 * k; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMat, vOp, vOn; uniform vec3 uRim, uTint; uniform vec4 uHole; uniform float uGlow, uFlash; uniform mat3 normalMatrix; uniform mediump sampler2DArray uSurf;')
      .replace('#include <clipping_planes_fragment>', hole ? '#include <clipping_planes_fragment>\nif (uHole.w > 0. && vViewPosition.z < uHole.z) { float d = distance(gl_FragCoord.xy, uHole.xy) / uHole.w; vec2 q = mod(floor(gl_FragCoord.xy), 4.); vec2 h2 = floor(q / 2.), l2 = mod(q, 2.); float b1 = h2.x + h2.y * 2. - h2.x * h2.y * 2. , b0 = l2.x * 2. + l2.y * 3. - l2.x * l2.y * 4.; float th = (b0 * 4. + h2.x * 2. + h2.y * 3. - h2.x * h2.y * 4. + .5) / 16.; if (smoothstep(1., .55, d) > th) discard; }' : '#include <clipping_planes_fragment>')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float sfk = floor(vMat.z + .5); vec3 an = abs(vOn); vec3 tU, tV; vec2 suv; if (an.y > max(an.x, an.z) * 1.15) { suv = vOp.xz; tU = vec3(1., 0., 0.); tV = vec3(0., 0., 1.); } else if (an.x > an.z) { suv = vOp.zy; tU = vec3(0., 0., 1.); tV = vec3(0., 1., 0.); } else { suv = vOp.xy; tU = vec3(1., 0., 0.); tV = vec3(0., 1., 0.); }
        float esc = sfk < 1.5 ? .62 : sfk < 2.5 ? .8 : sfk < 4.5 ? .55 : sfk < 5.5 ? 1.3 : sfk < 6.5 ? 3.2 : .7; vec4 sfT = texture(uSurf, vec3(suv * esc, sfk)); diffuseColor.rgb *= sfT.r * 2.;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(max(.5, sfT.a), .16 + sfT.a * .55, vMat.y);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y * .92;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + normalize(normalMatrix * tU) * (sfT.g * 2. - 1.004) * .8 + normalize(normalMatrix * tV) * (sfT.b * 2. - 1.004) * .8);')
      .replace('#include <opaque_fragment>', `vec3 vd = normalize(vViewPosition); vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
        float fr = pow(1. - clamp(dot(normal, vd), 0., 1.), 3.5); outgoingLight += uRim * fr * (.3 + .7 * clamp(dot(normal, up) + .4, 0., 1.)) * .5 * (1. - min(1., vMat.x)) * (sfk > 6.5 ? .35 : 1.);
        if (sfk > 6.5 && sfk < 7.5) outgoingLight += diffuseColor.rgb * uRim * .16 * smoothstep(-.4, .8, -dot(normalize(vNormal), vd) + .7);
        outgoingLight += diffuseColor.rgb * uTint * vMat.x * uGlow * (.62 + vMat.x * .8); outgoingLight = mix(outgoingLight, vec3(1.6, 1.4, 1.2), uFlash);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'liso' + hole; return m;
}
const MAT = { world: toon({ hole: 1 }), actor: toon() };
