// Oficina 3D: monta malhas low-poly com cor por vértice, facetas marcadas e um material único.
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const matMemo = {};
// Cor com brilho próprio (glow) e metal, de 0 a 1.
function Q(c, glow = 0, metal = 0) { if (typeof c !== 'string') return c; const id = c + glow + '|' + metal; return matMemo[id] || (matMemo[id] = { c: new THREE.Color(c), glow, metal, hex: c }); }
const BRASS = Q('#d3942c', 0, 1), BRASSD = Q('#99641f', 0, 1), COPPER = Q('#b0603a', 0, .8), IRON = Q('#5b4650', 0, .55), IROND = Q('#3b2b38', 0, .45), STEEL = Q('#aeb0ba', 0, 1), LEATHER = Q('#70422c'), LEATHERD = Q('#4d2b22'), TEAL = Q('#2f5a50', 0, .25), TEALD = Q('#20413d', 0, .25), LUM = Q('#4fd8ff', .9), FIRE = Q('#ff7a14', 1.1), LIT = Q('#ffa63c', .8), DARKW = Q('#33415a', .12, .6);
let geoSeed = 7; const jr = () => { geoSeed = (geoSeed * 16807) % 2147483647; return geoSeed / 2147483647; };

class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.M = new THREE.Matrix4(); this.flip = false; this.jit = .055; }
  at(x, y, z, o, fn) { // o: {rx, ry, rz, s} ou função direta
    if (typeof o === 'function') { fn = o; o = {}; } const M = this.M, F = this.flip, s = o.s == null ? 1 : o.s, sc = Array.isArray(s) ? V3(...s) : V3(s, s, s);
    this.M = M.clone().multiply(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, o.ord || 'YXZ')), sc)); this.flip = this.M.determinant() < 0; fn(this); this.M = M; this.flip = F; return this;
  }
  // faces: listas de vértices locais; ref: ponto interno que orienta as normais
  faces(fs, col, ref, both) {
    let y0 = 1e9, y1 = -1e9; for (const f of fs) for (const v of f) { y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); } const dy = Math.max(1e-6, y1 - y0);
    for (const f0 of fs) {
      let f = f0; const q = Q(f.col || col); const [a, b, c] = f, e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = f.length > 3 ? f[3] : null; let e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      if (Math.hypot(...n) < 1e-10 && d) { const e3 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; n = [e2[1] * e3[2] - e2[2] * e3[1], e2[2] * e3[0] - e2[0] * e3[2], e2[0] * e3[1] - e2[1] * e3[0]]; } if (Math.hypot(...n) < 1e-10) continue;
      const r = f.ref || ref; let inv = false; if (r) { let mx = 0, my = 0, mz = 0; for (const v of f) { mx += v[0]; my += v[1]; mz += v[2]; } const k = f.length; inv = n[0] * (mx / k - r[0]) + n[1] * (my / k - r[1]) + n[2] * (mz / k - r[2]) < 0; } if (inv) { f = [...f].reverse(); n = n.map(v => -v); }
      const j = 1 + (jr() - .5) * 2 * (q.glow ? .02 : this.jit); this.emit(f, n, q, j, y0, dy); if (both) this.emit([...f].reverse(), n.map(v => -v), q, j * .72, y0, dy);
    } return this;
  }
  emit(f, n, q, j, y0, dy) {
    if (this.flip) { f = [...f].reverse(); } const N = V3(...n).transformDirection(this.M); if (this.flip) { /* a direção já vem espelhada */ }
    const P = f.map(v => V3(...v).applyMatrix4(this.M)), A = P[1].clone().sub(P[0]), B = P[2].clone().sub(P[0]), G = A.cross(B); if (G.lengthSq() > 1e-14) N.copy(G.normalize());
    for (let i = 1; i + 1 < f.length; i++) for (const k of [0, i, i + 1]) { const v = P[k], a = q.glow ? 1 : j * (.88 + .17 * (f[k][1] - y0) / dy); this.p.push(v.x, v.y, v.z); this.n.push(N.x, N.y, N.z); this.c.push(q.c.r * a, q.c.g * a, q.c.b * a); this.m.push(q.glow, q.metal); }
  }
  box(x, y, z, w, h, d, col, ch) { // x e z no centro, y na base
    const X = w / 2, Z = d / 2, c = ch == null ? Math.min(w, h, d) * .14 : ch, o = (a, b, e) => [x + a, y + b, z + e], ref = [x, y + h / 2, z];
    if (!c) { const v = (i, j, k) => o(i * X, j ? h : 0, k * Z); return this.faces([[v(-1, 0, 1), v(1, 0, 1), v(1, 1, 1), v(-1, 1, 1)], [v(-1, 0, -1), v(1, 0, -1), v(1, 1, -1), v(-1, 1, -1)], [v(1, 0, 1), v(1, 0, -1), v(1, 1, -1), v(1, 1, 1)], [v(-1, 0, 1), v(-1, 0, -1), v(-1, 1, -1), v(-1, 1, 1)], [v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1)], [v(-1, 0, 1), v(1, 0, 1), v(1, 0, -1), v(-1, 0, -1)]], col, ref); }
    const Y = h / 2, P = (sx, sy, sz, ax) => o(sx * (X - (ax === 0 ? 0 : c)), Y + sy * (Y - (ax === 1 ? 0 : c)), sz * (Z - (ax === 2 ? 0 : c))), fs = [], S = [-1, 1];
    for (const s of S) { fs.push([P(s, -1, -1, 0), P(s, 1, -1, 0), P(s, 1, 1, 0), P(s, -1, 1, 0)], [P(-1, s, -1, 1), P(1, s, -1, 1), P(1, s, 1, 1), P(-1, s, 1, 1)], [P(-1, -1, s, 2), P(1, -1, s, 2), P(1, 1, s, 2), P(-1, 1, s, 2)]); for (const t of S) { fs.push([P(s, t, -1, 0), P(s, t, 1, 0), P(s, t, 1, 1), P(s, t, -1, 1)], [P(s, -1, t, 0), P(s, 1, t, 0), P(s, 1, t, 2), P(s, -1, t, 2)], [P(-1, s, t, 1), P(1, s, t, 1), P(1, s, t, 2), P(-1, s, t, 2)]); for (const u of S) fs.push([P(s, t, u, 0), P(s, t, u, 1), P(s, t, u, 2)]); } }
    return this.faces(fs, col, ref);
  }
  // rings: [y, rx, rz, cx, cz]; ângulo 0 é a frente (+z). arc: [a0, a1] deixa a peça aberta.
  loft(rings, n, col, o = {}) {
    const [a0, a1] = o.arc || [0, Math.PI * 2], N = o.arc ? n + 1 : n, off = o.off == null ? (o.arc ? 0 : .5) : o.off, V = rings.map(([y, rx, rz = rx, cx = 0, cz = 0]) => Array.from({ length: N }, (_, i) => { const a = a0 + (a1 - a0) * (i + off) / n; return [cx + Math.sin(a) * rx, y, cz + Math.cos(a) * rz]; })), fs = [];
    for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % N, A = rings[r], B = rings[r + 1], f = [V[r][i], V[r][j], V[r + 1][j], V[r + 1][i]]; f.ref = [((A[3] || 0) + (B[3] || 0)) / 2, (A[0] + B[0]) / 2, ((A[4] || 0) + (B[4] || 0)) / 2]; if (o.cols) f.col = o.cols(r, i); fs.push(f); }
    if (!o.arc && o.cap !== 0) for (const r of [0, rings.length - 1]) { const R0 = rings[r]; if (R0[1] < .002) continue; const f = V[r], m = rings[r ? r - 1 : 1]; for (let i = 0; i < n; i++) { const t = [[R0[3] || 0, R0[0], R0[4] || 0], f[i], f[(i + 1) % n]]; t.ref = [m[3] || 0, m[0] === R0[0] ? R0[0] + (r ? -1 : 1) : m[0], m[4] || 0]; if (o.capCol) t.col = o.capCol; fs.push(t); } }
    return this.faces(fs, col, null, !!o.arc);
  }
  cyl(x, y, z, r, h, n, col, r2 = r, o) { return this.loft([[y, r, r, x, z], [y + h, r2, r2, x, z]], n, col, o); }
  disc(x, y, z, r, h, n, col) { return this.at(x, y, z, { rx: Math.PI / 2 }, g => g.cyl(0, -h / 2, 0, r, h, n, col)); } // virado para a frente
  ball(x, y, z, r, col, sy = 1, n = 7, sz = 1) { return this.loft([-1, -.72, 0, .72, 1].map(k => { const q = Math.sqrt(1 - k * k) * r; return [y + k * r * sy, Math.abs(k) === 1 ? .001 : q, Math.abs(k) === 1 ? .001 : q * sz, x, z]; }), n, col); }
  spike(b, t, r, col, n = 4, fl = 1) { // pirâmide de b até t; fl achata um eixo
    const A = V3(...b), D = V3(...t).sub(A), L = D.length(), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), D.normalize()), M = this.M, F = this.flip; this.M = M.clone().multiply(new THREE.Matrix4().compose(A, q, V3(1, 1, 1))); this.loft([[-L * .12, r * .55, r * .55 * fl], [L * .18, r, r * fl], [L, .001, .001]], n, col); this.M = M; this.flip = F; return this;
  }
  plate(pts, z, d, col, side) { // polígono no plano xy com espessura
    const P = pts.map(p => new THREE.Vector2(...p)); if (THREE.ShapeUtils.area(P) < 0) P.reverse(); const tr = THREE.ShapeUtils.triangulateShape(P, []), fs = [], v = (p, k) => [p.x, p.y, k ? z + d : z];
    for (const [a, b, c] of tr) { fs.push([v(P[a], 1), v(P[b], 1), v(P[c], 1)], [v(P[c], 0), v(P[b], 0), v(P[a], 0)]); } P.forEach((p, i) => { const q = P[(i + 1) % P.length], f = [v(p, 0), v(q, 0), v(q, 1), v(p, 1)]; if (side) f.col = side; fs.push(f); }); return this.faces(fs, col, null);
  }
  tube(pts, r, col, n = 5, closed) {
    const P = pts.map(p => V3(...p)), L = P.length, seg = closed ? L : L - 1; for (let i = 0; i < seg; i++) { const a = P[i], b = P[(i + 1) % L], D = b.clone().sub(a), l = D.length(); if (l < 1e-5) continue; const M = this.M; this.M = M.clone().multiply(new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), D.normalize()), V3(1, 1, 1))); this.cyl(0, -r * .35, 0, r, l + r * .7, n, col); this.M = M; } return this;
  }
  ring(x, y, z, R0, r, n, col, k = 4) { return this.tube(Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 6.2832; return [x + Math.cos(a) * R0, y + Math.sin(a) * R0, z]; }), r, col, k, 1); } // aro virado para a frente
  gear(R0, d, teeth, col, hub = BRASSD) { this.disc(0, 0, 0, R0, d, 12, col); for (let i = 0; i < teeth; i++) this.at(0, 0, 0, { rz: i / teeth * 6.2832 }, g => g.box(0, R0 * .9, 0, R0 * .32, R0 * .34, d, col, 0)); this.ring(0, 0, d * .5, R0 * .62, R0 * .07, 10, hub, 4); this.disc(0, 0, d * .3, R0 * .26, d, 8, hub); return this; }
  gauge(x, y, z, r, o = {}) { return this.at(x, y, z, o, g => { g.disc(0, 0, 0, r, r * .3, 12, BRASS); g.disc(0, 0, r * .1, r * .8, r * .26, 12, Q('#f0dcae', .12)); for (let i = 0; i < 8; i++) g.at(0, 0, r * .24, { rz: i * .7854 }, q => q.box(0, r * .55, 0, r * .07, r * .18, r * .03, '#4a3340', 0)); g.at(0, 0, r * .27, { rz: -.7 }, q => { q.spike([0, 0, 0], [0, r * .56, 0], r * .12, Q('#d6452f', .2), 4, .4); q.spike([0, 0, 0], [0, -r * .5, 0], r * .1, '#6a4a48', 4, .4); }); g.disc(0, 0, r * .28, r * .12, r * .1, 6, BRASSD); }); }
  bolts(list, r, col = BRASS) { for (const [x, y, z] of list) this.ball(x, y, z, r, col, 1, 5, .7); return this; }
  geom() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.m, 2)); g.computeBoundingSphere(); return g; }
  mesh(mat, cast = true) { const m = new THREE.Mesh(this.geom(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}
const geo = fn => { const g = new Geo(); fn(g); return g; };

// Uniformes comuns: contraluz, brilho das partes acesas e recorte de prédios na frente do personagem.
const U = { uRim: { value: new THREE.Color('#5a7fb0') }, uSky: { value: new THREE.Color('#b0a0c0') }, uGnd: { value: new THREE.Color('#403040') }, uHole: { value: new THREE.Vector4(0, 0, 0, 0) }, uGlow: { value: 1 } };
function toon({ hole = 0, glow } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0 }); m.u = { uFlash: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uGlow: glow ? { value: 1 } : U.uGlow };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRim: U.uRim, uSky: U.uSky, uGnd: U.uGnd, uHole: U.uHole }, m.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aMat; varying vec2 vMat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMat; uniform vec3 uRim, uSky, uGnd, uTint; uniform vec4 uHole; uniform float uGlow, uFlash;')
      .replace('#include <clipping_planes_fragment>', hole ? '#include <clipping_planes_fragment>\nif (uHole.w > 0. && vViewPosition.z < uHole.z) { float d = distance(gl_FragCoord.xy, uHole.xy) / uHole.w; vec2 q = mod(gl_FragCoord.xy, 2.); float th = (q.x + q.y * 2. - q.x * q.y * 2. + .5) / 4.; if (smoothstep(1., .62, d) > th) discard; }' : '#include <clipping_planes_fragment>')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.9, .42, vMat.y);')
      .replace('#include <opaque_fragment>', `vec3 vd = normalize(vViewPosition); vec3 rf = reflect(-vd, normal); vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float ry = dot(rf, up);
        outgoingLight += diffuseColor.rgb * mix(uGnd, uSky, smoothstep(-.35, .55, ry)) * vMat.y * .75; float sp = smoothstep(.55, .8, ry) * smoothstep(1., .85, ry); outgoingLight += uSky * diffuseColor.rgb * sp * vMat.y * .9;
        float fr = pow(1. - clamp(dot(normal, vd), 0., 1.), 3.); outgoingLight += uRim * fr * (.35 + .65 * clamp(dot(normal, up) + .4, 0., 1.)) * .55 * (1. - min(1., vMat.x));
        outgoingLight += diffuseColor.rgb * uTint * vMat.x * uGlow; outgoingLight = mix(outgoingLight, vec3(1.4, 1.2, 1.1), uFlash);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon' + hole; return m;
}
const MAT = { world: toon({ hole: 1 }), actor: toon() };
