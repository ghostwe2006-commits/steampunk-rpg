// Cenários: chão, prédios, objetos e os três mapas do prólogo.

/* ---------- Prédios ---------- */
function bricks(g, x, y, w, h, col, r) {
  const mort = shade(col, -.42); R(g, mort, x, y, w, h);
  for (let j = 0; j < h; j += 4) for (let i = (j / 4 % 2 ? -4 : 0); i < w; i += 8) {
    const a = Math.max(0, i), b = Math.min(w, i + 7); if (b <= a) continue;
    const q = r(), c = q < .12 ? shade(col, -.22) : q > .88 ? shade(col, .14) : q > .6 ? shade(col, -.07) : col;
    R(g, c, x + a, y + j, b - a, Math.min(3, h - j)); if (q > .4) R(g, shade(c, .1), x + a, y + j, b - a, 1);
  }
}
function planks(g, x, y, w, h, col, r) {
  for (let i = 0; i < w; i += 6) { const c = shade(col, (r() - .5) * .22); R(g, c, x + i, y, Math.min(6, w - i), h); R(g, shade(col, -.4), x + i, y, 1, h); R(g, shade(c, .12), x + i + 1, y, 1, h); if (r() < .5) R(g, shade(col, -.3), x + i + 3, y + r() * h, 1, 4); }
}
function windowArt(g, x, y, w, h, lit, r, o = {}) {
  const brass = o.frame || '#b07a35', dk = shade(brass, -.5);
  R(g, dk, x - 2, y + 2, w + 4, h); ell(g, dk, x + w / 2, y + 3, w / 2 + 2, 5); R(g, brass, x - 1, y + 2, w + 2, h - 1); ell(g, brass, x + w / 2, y + 3, w / 2 + 1, 4);
  const top = lit ? '#ffe49a' : '#3e5f78', mid = lit ? '#ffb851' : '#2b4560', low = lit ? '#e07f37' : '#1f3048';
  R(g, low, x, y + 3, w, h - 3); ell(g, top, x + w / 2, y + 3, w / 2, 3); R(g, top, x, y + 3, w, h * .3); R(g, mid, x, y + 3 + h * .3, w, h * .35);
  if (lit) { if (r() < .5) { R(g, '#a5522e', x, y + 4, 2, h - 5); R(g, '#a5522e', x + w - 2, y + 4, 2, h - 5); } if (r() < .3) { R(g, '#7a3a2a', x + w / 2 - 2, y + h - 7, 4, 7); ell(g, '#7a3a2a', x + w / 2, y + h - 8, 2, 2); } }
  else { line(g, '#6f97ab', x + 1, y + h - 4, x + w - 3, y + 4); }
  R(g, dk, x + w / 2, y, 1, h); R(g, dk, x, y + h * .45, w, 1);
  R(g, shade(brass, -.25), x - 3, y + h, w + 6, 3); R(g, shade(brass, .3), x - 3, y + h, w + 6, 1);
  if (o.flowers) { R(g, '#6b3a28', x - 2, y + h - 1, w + 4, 4); for (let i = 0; i < w + 4; i += 2) { R(g, pick(r, ['#4f8a55', '#3d6e4c']), x - 2 + i, y + h - 3 - (r() * 2 | 0), 2, 3); if (r() < .6) R(g, pick(r, ['#ff8a6a', '#ffd76a', '#f3a5c0']), x - 2 + i, y + h - 4, 2, 2); } }
}
function doorArt(g, x, y, w, h, col) {
  R(g, '#1b1126', x - 3, y - 3, w + 6, h + 3); R(g, '#b07a35', x - 2, y - 2, w + 4, h + 2); R(g, '#7a4d1e', x + w, y - 2, 2, h + 2);
  R(g, col, x, y, w, h); R(g, shade(col, .2), x, y, w, 1); R(g, shade(col, -.35), x + w / 2, y, 1, h);
  for (const i of [0, 1]) { const q = x + 2 + i * (w / 2); R(g, '#ffd27a', q, y + 3, w / 2 - 4, 7); R(g, shade(col, -.3), q, y + 13, w / 2 - 4, h - 16); R(g, shade(col, .12), q, y + 13, w / 2 - 4, 1); }
  R(g, '#ffe49a', x + w / 2 + 2, y + h / 2 + 1, 2, 2); R(g, '#8d8494', x - 4, y + h - 2, w + 8, 4); R(g, '#b9b0b8', x - 4, y + h - 2, w + 8, 1);
}
function pipeV(g, x, y, h, col = '#b5703a') { R(g, shade(col, -.5), x - 1, y, 6, h); R(g, col, x, y, 4, h); R(g, shade(col, .4), x + 1, y, 1, h); R(g, shade(col, -.3), x + 3, y, 1, h); for (let i = 6; i < h; i += 22) { R(g, shade(col, -.5), x - 2, y + i - 1, 8, 5); R(g, shade(col, .15), x - 1, y + i, 6, 3); } }
function pipeH(g, x, y, w, col = '#b5703a') { R(g, shade(col, -.5), x, y - 1, w, 6); R(g, col, x, y, w, 4); R(g, shade(col, .4), x, y + 1, w, 1); R(g, shade(col, -.3), x, y + 3, w, 1); for (let i = 8; i < w; i += 26) { R(g, shade(col, -.5), x + i - 1, y - 2, 5, 8); R(g, shade(col, .15), x + i, y - 1, 3, 6); } }

// Devolve {img, ox, oy, lights, smoke, gears}. A base do prédio é a borda de baixo da imagem.
function building(o) {
  const r = rng(o.seed || 1), W = o.w, wall = o.wallH, roof = o.roofH, up = 46, H = up + roof + wall, c = mk(W + 12, H), g = c.g, x0 = 6, wy = up + roof;
  const res = { img: c, lights: [], smoke: [], gears: [], w: W };
  // chaminés atrás do telhado
  for (const q of o.chim || []) {
    const cx = x0 + q, top = up - 16 - ((q * 7) % 16), ch = roof * .7 + up - top;
    if (o.stack) { R(g, '#1b1126', cx - 1, top - 1, 16, ch); for (let i = 0; i < 14; i++) R(g, shade('#7d5a4c', .25 - i * .055), cx + i, top, 1, ch); for (let j = 6; j < ch; j += 16) { R(g, '#3b2630', cx, top + j, 14, 3); R(g, '#c98f3c', cx, top + j, 9, 1); } R(g, '#2b1a26', cx - 2, top - 3, 18, 5); R(g, '#c98f3c', cx - 1, top - 2, 16, 1); res.smoke.push([q + 7, top - H, 2]); }
    else { R(g, '#1b1126', cx - 1, top - 1, 12, ch); bricks(g, cx, top, 10, ch, '#8a4a40', r); R(g, '#3b2630', cx - 2, top - 2, 14, 4); R(g, '#a5784a', cx - 2, top - 2, 14, 1); R(g, '#c98f3c', cx + 2, top - 7, 6, 5); R(g, '#1b1126', cx + 3, top - 7, 4, 2); res.smoke.push([q + 5, top - 7 - H, 1]); }
  }
  // telhado
  const inset = o.flat ? 0 : Math.min(14, roof * .32), rc = o.roof;
  for (let j = 0; j < roof; j++) {
    const k = j / roof, ins = Math.round(inset * (1 - k) * (1 - k * .3)), a = x0 - 4 + ins, w = W + 8 - ins * 2, row = j / 5 | 0;
    R(g, shade(rc, .16 - k * .42), a, up + j, w, 1);
    if (!o.flat) { if (j % 5 === 4) R(g, shade(rc, -.42 - k * .15), a, up + j, w, 1); else for (let i = (row % 2) * 4; i < w; i += 8) { R(g, shade(rc, -.3 - k * .2), a + i, up + j, 1, 1); if (j % 5 === 0 && r() < .16) R(g, shade(rc, .2 - k * .3), a + i + 1, up + j, 7, 3); } }
  }
  if (o.flat) { R(g, shade(rc, -.45), x0 + 4, up + 5, W - 8, roof - 12); for (let j = 0; j < roof - 12; j += 8) for (let i = 0; i < W - 8; i += 16) { R(g, shade(rc, -.25 + r() * .1), x0 + 4 + i, up + 5 + j, Math.min(15, W - 8 - i), Math.min(7, roof - 12 - j)); } }
  R(g, '#1b1126', x0 - 4 + inset, up - 2, W + 8 - inset * 2, 2); R(g, '#d29a45', x0 - 4 + inset, up - 1, W + 8 - inset * 2, 2);
  if (!o.flat) for (let i = inset; i < W - inset; i += 12) R(g, '#a5702c', x0 + i, up - 4, 2, 3);
  for (const q of o.dorm || []) { const x = x0 + q, y = up + roof * .3; poly(g, '#1b1126', [[x - 5, y + 5], [x + 8, y - 8], [x + 21, y + 5]]); poly(g, shade(rc, .15), [[x - 3, y + 4], [x + 8, y - 6], [x + 19, y + 4]]); R(g, '#1b1126', x - 2, y + 4, 20, 20); R(g, shade(o.wall, -.05), x - 1, y + 4, 18, 19); windowArt(g, x + 4, y + 6, 8, 12, true, r); res.lights.push([q + 8, y + 12 - H, 26, '#ffb060']); }
  if (o.sky) { const y = up + roof * .22, h = roof * .5, a = x0 + W * .2, w = W * .6; R(g, '#1b1126', a - 2, y - 2, w + 4, h + 4); R(g, '#b07a35', a - 1, y - 1, w + 2, h + 2); for (let i = 0; i < w; i += 12) { R(g, '#ffb851', a + i, y, 11, h); R(g, '#ffe49a', a + i, y, 11, h * .35); line(g, '#fff4cf', a + i + 2, y + h - 3, a + i + 8, y + 2); } R(g, '#7a4d1e', a, y + h / 2, w, 1); res.lights.push([W / 2, y + h / 2 - H, W * .35, '#ffb060']); }
  // parede
  (o.plank ? planks : bricks)(g, x0, wy, W, wall, o.wall, r);
  R(g, 'rgba(20,10,36,.5)', x0, wy, W, 3); R(g, 'rgba(20,10,36,.28)', x0, wy + 3, W, 4); R(g, 'rgba(20,10,36,.22)', x0 + W - 8, wy, 8, wall); R(g, 'rgba(255,220,150,.08)', x0, wy, W * .3, wall);
  R(g, '#1b1126', x0 - 4, wy - 3, W + 8, 5); R(g, '#a5702c', x0 - 4, wy - 2, W + 8, 3); R(g, '#e0b05a', x0 - 4, wy - 2, W + 8, 1);
  for (let i = 0; i < W; i += 10) R(g, '#5f3a1a', x0 + i, wy + 1, 4, 3);
  for (const s of [0, W - 6]) for (let j = 0; j < wall; j += 8) { R(g, shade(o.trim || '#8f8792', s ? -.25 : 0), x0 + s, wy + j, j % 16 ? 5 : 6, 7); R(g, shade(o.trim || '#8f8792', s ? -.1 : .2), x0 + s, wy + j, j % 16 ? 5 : 6, 1); }
  const floors = o.floors || 1, fh = (wall - 8) / floors;
  for (let f = 1; f < floors; f++) { const y = wy + fh * f; R(g, '#4a2a1e', x0, y - 1, W, 5); R(g, '#a5702c', x0, y, W, 3); R(g, '#e0b05a', x0, y, W, 1); for (let i = 5; i < W; i += 12) R(g, '#ffe49a', x0 + i, y + 1, 1, 1); }
  R(g, '#4d4656', x0, H - 7, W, 7); for (let i = 0; i < W; i += 14) { R(g, '#6d6575', x0 + i, H - 7, 13, 5); R(g, '#8f8792', x0 + i, H - 7, 13, 1); }
  const doorX = o.door == null ? -99 : o.door, dw = o.doorW || 18, dh = o.doorH || 27;
  for (let f = 0; f < floors; f++) {
    const n = o.cols || Math.floor(W / 28), gap = W / n;
    for (let i = 0; i < n; i++) {
      const wx = Math.round(gap * (i + .5) - 5); if (f === floors - 1 && (wx + 14 > doorX - 5 && wx < doorX + dw + 5 || o.shop && wx + 12 > o.shop[0] - 4 && wx < o.shop[0] + o.shop[1] + 4)) continue;
      const lit = r() < (o.lit == null ? .7 : o.lit), y = wy + fh * f + Math.max(9, (fh - 18) / 2); windowArt(g, x0 + wx, y, 10, 16, lit, r, { flowers: o.flowers && f === floors - 1 });
      if (lit) res.lights.push([wx + 5, y + 10 - H, 24, '#ffb060']);
    }
  }
  if (o.shop) { const [sx, sw] = o.shop, y = H - 34; R(g, '#1b1126', x0 + sx - 2, y - 2, sw + 4, 28); R(g, '#7a4d1e', x0 + sx - 1, y - 1, sw + 2, 26); R(g, '#ffb851', x0 + sx, y, sw, 22); R(g, '#ffe49a', x0 + sx, y, sw, 9); o.goods && o.goods(g, x0 + sx, y, sw, r); for (let i = 0; i < sw; i += 14) R(g, '#7a4d1e', x0 + sx + i, y, 1, 22); res.lights.push([sx + sw / 2, -20, 44, '#ffb860']); }
  if (o.door != null) { doorArt(g, x0 + doorX, H - dh, dw, dh, o.doorC || '#6b2f34'); res.lights.push([doorX + dw / 2, -14, 30, '#ffc070']); }
  if (o.awn) { const [ax, aw, ac] = o.awn, y = H - 42; for (let i = 0; i < aw; i += 6) { const q = i / 6 % 2 ? '#f2e2c4' : ac; R(g, q, x0 + ax + i, y, Math.min(6, aw - i), 9); R(g, shade(q, -.25), x0 + ax + i, y + 7, Math.min(6, aw - i), 3); ell(g, shade(q, -.25), x0 + ax + i + 3, y + 10, 3, 2); } R(g, '#1b1126', x0 + ax - 1, y - 1, aw + 2, 1); R(g, 'rgba(20,10,36,.35)', x0 + ax, y + 12, aw, 3); }
  if (o.sign) { const [sx, txt, sc] = o.sign, sw = 26, y = wy + fh * (floors - 1) - 2; R(g, '#1b1126', x0 + sx - 1, y - 1, sw + 2, 18); R(g, '#7a4d1e', x0 + sx, y, sw, 16); R(g, sc || '#2c4a4f', x0 + sx + 2, y + 2, sw - 4, 12); icon(g, txt, x0 + sx + sw / 2, y + 8); }
  for (const [px, s, l] of o.pipes || []) { pipeV(g, x0 + px, wy + s, l || wall - s - 4); }
  for (const [gx, gy, gr, sp] of o.gears || []) res.gears.push([gx, gy + wy - H, gr, sp]);
  if (o.clock) { const cx = x0 + W / 2, cy = wy + 20; ell(g, '#1b1126', cx, cy, 17, 17); ell(g, '#d29a45', cx, cy, 16, 16); ell(g, '#7a4d1e', cx, cy, 14, 14); ell(g, '#fff0c4', cx, cy, 13, 13); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; R(g, '#5f3a1a', cx + Math.cos(a) * 11 - 1, cy + Math.sin(a) * 11 - 1, 2, 2); } line(g, '#1b1126', cx, cy, cx, cy - 9, 2); line(g, '#1b1126', cx, cy, cx + 6, cy + 3, 1); res.lights.push([W / 2, cy - H, 46, '#fff0b0']); }
  if (o.gem) { const cx = x0 + W / 2, y = up - 8; R(g, '#7a4d1e', cx - 8, y + 4, 16, 6); R(g, '#d29a45', cx - 8, y + 4, 16, 1); poly(g, '#1f6f96', [[cx, y - 24], [cx + 8, y - 8], [cx + 4, y + 5], [cx - 4, y + 5], [cx - 8, y - 8]]); poly(g, '#7ef0ff', [[cx, y - 23], [cx + 2, y - 7], [cx, y + 4], [cx - 4, y + 4], [cx - 7, y - 8]]); poly(g, '#e8fdff', [[cx - 1, y - 20], [cx, y - 8], [cx - 4, y - 7]]); res.lights.push([W / 2, y - 8 - H, 90, '#5fdcff']); }
  outline(c); return res;
}
function icon(g, k, x, y) {
  if (k === 'pao') { ell(g, '#8a4f22', x, y + 1, 7, 4); ell(g, '#e0a050', x, y, 6, 3); R(g, '#fff0c0', x - 3, y - 2, 1, 3); R(g, '#fff0c0', x + 1, y - 2, 1, 3); }
  if (k === 'engre') gear(g, x, y, 4, .2, '#f0c25a', 8);
  if (k === 'livro') { R(g, '#f0dcb8', x - 6, y - 3, 6, 7); R(g, '#fff4dc', x, y - 3, 6, 7); R(g, '#7a4d1e', x, y - 3, 1, 7); }
  if (k === 'trem') { R(g, '#f0c25a', x - 6, y - 1, 11, 4); R(g, '#f0c25a', x + 1, y - 4, 4, 4); R(g, '#f0c25a', x - 5, y - 4, 2, 3); R(g, '#fff4dc', x - 5, y + 3, 2, 2); R(g, '#fff4dc', x, y + 3, 2, 2); }
  if (k === 'relogio') { ell(g, '#fff4dc', x, y, 5, 5); line(g, '#1b1126', x, y, x, y - 3); line(g, '#1b1126', x, y, x + 2, y); }
}

/* ---------- Objetos ---------- */
const Props = {
  lamp(blue) { const c = mk(18, 50), g = c.g, m = '#5a4a5e'; R(g, shade(m, -.4), 5, 45, 8, 4); R(g, m, 6, 43, 6, 3); R(g, m, 8, 14, 2, 30); R(g, shade(m, .35), 8, 14, 1, 30); R(g, '#d29a45', 7, 28, 4, 2); R(g, '#d29a45', 5, 13, 8, 2); poly(g, '#7a4d1e', [[4, 4], [14, 4], [12, 13], [6, 13]]); poly(g, blue ? '#7ef0ff' : '#ffc45e', [[5, 5], [13, 5], [11, 12], [7, 12]]); R(g, blue ? '#e8fdff' : '#fff4cf', 7, 6, 3, 5); R(g, '#d29a45', 3, 3, 12, 2); R(g, '#d29a45', 7, 0, 4, 3); return outline(c); },
  bench() { const c = mk(36, 20), g = c.g; R(g, '#3a3346', 4, 8, 2, 11); R(g, '#3a3346', 30, 8, 2, 11); for (let i = 0; i < 3; i++) { R(g, '#9a5f34', 2, 2 + i * 3, 32, 2); R(g, '#c98a50', 2, 2 + i * 3, 32, 1); } R(g, '#b5733f', 1, 12, 34, 3); R(g, '#d69a5c', 1, 12, 34, 1); return outline(c); },
  barrel() { const c = mk(16, 22), g = c.g; ell(g, '#8a5430', 8, 11, 7, 9); R(g, '#8a5430', 2, 5, 12, 13); for (let i = 3; i < 14; i += 3) R(g, '#6a3d22', i, 4, 1, 15); R(g, '#b07a48', 4, 4, 1, 14); R(g, '#8d8494', 1, 6, 14, 2); R(g, '#8d8494', 1, 15, 14, 2); ell(g, '#5a3420', 8, 4, 6, 2); return outline(c); },
  crate(s = 18) { const c = mk(s + 2, s + 4), g = c.g; R(g, '#7a4d2a', 1, 1, s, s + 2); R(g, '#b07a48', 1, 1, s, 6); for (let i = 1; i < s; i += 5) R(g, '#8f6038', i, 1, 1, 6); R(g, '#9a6638', 3, 9, s - 4, s - 8); line(g, '#c08a55', 3, 9, s - 2, s + 1, 1); R(g, '#d29a45', 1, 7, 3, 3); R(g, '#d29a45', s - 2, 7, 3, 3); R(g, '#d29a45', 1, s, 3, 3); R(g, '#d29a45', s - 2, s, 3, 3); return outline(c); },
  tree(seed, cols = ['#a8502f', '#d07a35', '#eeaa4a']) {
    const r = rng(seed), c = mk(58, 74), g = c.g; R(g, '#4a2f28', 26, 44, 7, 28); R(g, '#6e4838', 26, 44, 3, 27); poly(g, '#4a2f28', [[21, 73], [26, 64], [33, 64], [38, 73]]);
    line(g, '#4a2f28', 28, 50, 18, 38, 2); line(g, '#4a2f28', 30, 48, 41, 36, 2);
    const blobs = [[29, 21, 18], [15, 31, 13], [43, 31, 13], [22, 17, 13], [38, 18, 12], [29, 36, 15]];
    for (const [x, y, q] of blobs) ell(g, shade(cols[0], -.3), x, y + 3, q, q * .85); for (const [x, y, q] of blobs) ell(g, cols[0], x, y, q - 1, q * .8);
    for (let i = 0; i < 240; i++) { const [x, y, q] = pick(r, blobs), a = r() * 6.28, d = Math.sqrt(r()) * q * .9, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8, lit = (px - 29) * -.5 + (py - 26) * -1 + r() * 18; R(g, lit > 14 ? cols[2] : lit > 2 ? cols[1] : shade(cols[0], -.22), px, py, r() < .5 ? 3 : 2, 2); }
    return outline(c);
  },
  bush(seed) { const r = rng(seed), c = mk(26, 20), g = c.g; ell(g, '#2f4f44', 13, 12, 12, 7); ell(g, '#3f6b55', 12, 10, 10, 6); for (let i = 0; i < 40; i++) R(g, pick(r, ['#5a8a62', '#3f6b55', '#2f4f44', '#7aa86c']), 3 + r() * 20, 5 + r() * 11, 2, 2); for (let i = 0; i < 4; i++) R(g, '#f3a5c0', 5 + r() * 16, 6 + r() * 7, 2, 2); return outline(c); },
  hydrant() { const c = mk(14, 20), g = c.g; R(g, '#a83f35', 4, 6, 6, 12); R(g, '#d8604a', 4, 6, 2, 12); ell(g, '#a83f35', 7, 5, 4, 3); R(g, '#d29a45', 2, 9, 10, 3); R(g, '#d29a45', 6, 1, 2, 2); R(g, '#6a2620', 3, 17, 8, 2); return outline(c); },
  boiler() { const c = mk(34, 52), g = c.g; for (let i = 0; i < 26; i++) R(g, shade('#b5703a', .35 - Math.abs(i - 8) * .045), 4 + i, 10, 1, 38); ell(g, '#c98050', 17, 10, 13, 6); ell(g, '#e6a874', 13, 8, 5, 2); for (const y of [16, 30, 44]) { R(g, '#6a3a20', 3, y, 28, 3); for (let i = 5; i < 30; i += 5) R(g, '#ffd68a', i, y + 1, 1, 1); } ell(g, '#1b1126', 17, 24, 5, 5); ell(g, '#fff0c4', 17, 24, 4, 4); line(g, '#c03a2a', 17, 24, 19, 21); R(g, '#ff9a3a', 12, 36, 10, 6); R(g, '#ffe49a', 14, 38, 6, 3); R(g, '#3a2320', 11, 35, 12, 1); R(g, '#8d8494', 15, 0, 5, 6); R(g, '#3a2630', 4, 47, 26, 4); return outline(c); },
  stall(col) { const c = mk(60, 52), g = c.g, r = rng(9); R(g, '#5a3a28', 4, 16, 3, 34); R(g, '#5a3a28', 53, 16, 3, 34); R(g, '#8a5a34', 3, 32, 54, 16); R(g, '#b07a48', 3, 30, 54, 4); for (let i = 5; i < 56; i += 8) R(g, '#6a4226', i, 35, 1, 12); for (let i = 0; i < 16; i++) { const x = 5 + i * 3.2, q = i / 5 | 0; ell(g, ['#d8503a', '#e8b84a', '#8aa84a', '#d8803a'][q], x, 29 - (i % 2) * 2, 2, 2); } for (let i = 0; i < 60; i += 8) { const q = i / 8 % 2 ? '#f2e2c4' : col; poly(g, q, [[i + 3, 2], [i + 9 > 57 ? 57 : i + 9, 2], [Math.min(60, i + 8), 15], [i, 15]]); ell(g, shade(q, -.2), i + 4, 15, 4, 3); } R(g, '#fff4dc', 4, 2, 50, 1); return outline(c); },
  cart() { const c = mk(40, 28), g = c.g; R(g, '#7a4d2a', 4, 8, 30, 12); R(g, '#a06b3c', 4, 8, 30, 2); R(g, '#a06b3c', 4, 13, 30, 1); for (let i = 0; i < 9; i++) ell(g, i % 2 ? '#2b2433' : '#3f3648', 8 + i * 3, 7 - i % 3, 3, 3); gear(g, 11, 21, 6, 0, '#8d8494', 10); gear(g, 28, 21, 6, 0, '#8d8494', 10); R(g, '#7a4d2a', 33, 11, 6, 2); return outline(c); },
  fountain() {
    const c = mk(92, 84), g = c.g; ell(g, '#5b5466', 46, 62, 45, 21); ell(g, '#8f8792', 46, 59, 45, 20); ell(g, '#b9b0b8', 46, 57, 44, 19); ell(g, '#6d6575', 46, 58, 40, 16); ell(g, '#1f5f80', 46, 59, 39, 15); ell(g, '#2f86a8', 46, 58, 34, 11); for (let i = 0; i < 14; i++) R(g, '#8fe8f8', 14 + (i * 37) % 62, 50 + (i * 11) % 17, 5, 1);
    R(g, '#6d6575', 38, 38, 16, 22); R(g, '#a59ca6', 38, 38, 5, 22); ell(g, '#8f8792', 46, 39, 17, 6); ell(g, '#b9b0b8', 46, 37, 16, 5); ell(g, '#2f86a8', 46, 37, 13, 3); R(g, '#d29a45', 40, 30, 12, 6); R(g, '#ffe49a', 40, 30, 12, 1);
    poly(g, '#1f6f96', [[46, 0], [56, 16], [51, 31], [41, 31], [36, 16]]); poly(g, '#5fdcff', [[46, 1], [49, 17], [46, 30], [41, 30], [37, 16]]); poly(g, '#c8f8ff', [[45, 4], [45, 17], [40, 17]]); poly(g, '#2f95bd', [[46, 1], [55, 16], [49, 17]]); return outline(c);
  },
  train(n = 3) { // locomotiva virada para a direita, com vagões
    const L = 118, V = 104, c = mk(L + V * n + 8, 72), g = c.g; let x = 2;
    for (let i = 0; i < n; i++, x += V) {
      R(g, '#3a2630', x, 52, V - 6, 8); R(g, '#7a2f3d', x, 16, V - 6, 38); R(g, '#9c4350', x, 16, V - 6, 3); R(g, '#5a2030', x, 44, V - 6, 10); R(g, '#d29a45', x, 41, V - 6, 2); R(g, '#d29a45', x, 20, V - 6, 1); ell(g, '#3b2b40', x + V / 2 - 3, 16, V / 2 - 3, 6); R(g, '#3b2b40', x, 12, V - 6, 5); R(g, '#5b4862', x + 4, 11, V - 14, 1);
      for (let k = 0; k < 5; k++) { const q = x + 7 + k * 18; R(g, '#3a1a24', q - 1, 23, 14, 16); R(g, '#d29a45', q, 24, 12, 14); R(g, '#ffb851', q + 1, 25, 10, 12); R(g, '#ffe49a', q + 1, 25, 10, 5); R(g, '#a5522e', q + 1, 25, 2, 12); }
      for (const w of [14, 30, 66, 82]) { ell(g, '#17131c', x + w, 60, 8, 8); ell(g, '#8d8494', x + w, 60, 6, 6); ell(g, '#3a3346', x + w, 60, 4, 4); ell(g, '#d29a45', x + w, 60, 2, 2); } R(g, '#17131c', x + V - 7, 50, 9, 4);
    }
    R(g, '#24333c', x + 2, 8, 34, 46); R(g, '#35505a', x + 2, 8, 34, 3); R(g, '#d29a45', x - 1, 5, 40, 4); R(g, '#ffe49a', x - 1, 5, 40, 1); R(g, '#d29a45', x + 7, 15, 11, 14); R(g, '#ffb851', x + 8, 16, 9, 12); R(g, '#d29a45', x + 21, 15, 11, 14); R(g, '#ffb851', x + 22, 16, 9, 12);
    for (let j = 0; j < 30; j++) R(g, shade('#2c4a54', .3 - Math.abs(j - 7) * .035), x + 36, 20 + j, 66, 1); for (const q of [40, 58, 76, 94]) { R(g, '#d29a45', x + q, 19, 3, 32); R(g, '#ffe49a', x + q, 24, 3, 2); }
    ell(g, '#1b2a32', x + 102, 35, 6, 15); ell(g, '#d29a45', x + 104, 34, 4, 9); ell(g, '#fff4cf', x + 105, 34, 3, 6); R(g, '#1b2a32', x + 84, 4, 9, 16); R(g, '#d29a45', x + 82, 2, 13, 4); ell(g, '#d29a45', x + 66, 18, 6, 6); ell(g, '#d29a45', x + 49, 18, 5, 4);
    R(g, '#3a2630', x + 2, 50, 106, 6); poly(g, '#a83f35', [[x + 100, 50], [x + 112, 66], [x + 98, 66]]); R(g, '#d29a45', x + 2, 50, 102, 1);
    for (const w of [16, 40, 64]) { ell(g, '#17131c', x + w, 57, 12, 12); ell(g, '#a83f35', x + w, 57, 10, 10); ell(g, '#3a1a24', x + w, 57, 7, 7); for (let a = 0; a < 6; a++) line(g, '#a83f35', x + w, 57, x + w + Math.cos(a) * 8, 57 + Math.sin(a) * 8); ell(g, '#d29a45', x + w, 57, 3, 3); } ell(g, '#17131c', x + 90, 61, 7, 7); ell(g, '#a83f35', x + 90, 61, 5, 5); R(g, '#8d8494', x + 14, 56, 54, 3); R(g, '#e6dfe4', x + 14, 56, 54, 1);
    return outline(c);
  },
  crane() { const c = mk(96, 130), g = c.g; for (const x of [10, 30]) { R(g, '#a5702c', x, 20, 5, 108); R(g, '#e0b05a', x, 20, 1, 108); } for (let y = 24; y < 122; y += 14) { line(g, '#7a4d1e', 13, y, 31, y + 14, 2); line(g, '#7a4d1e', 31, y, 13, y + 14, 2); } R(g, '#a5702c', 2, 14, 92, 7); R(g, '#e0b05a', 2, 14, 92, 1); for (let x = 6; x < 90; x += 9) line(g, '#7a4d1e', x, 20, x + 7, 14); R(g, '#5a4a5e', 80, 21, 1, 52); R(g, '#5a4a5e', 84, 21, 1, 52); R(g, '#d8604a', 76, 72, 13, 6); R(g, '#8d8494', 80, 78, 5, 8); R(g, '#8d8494', 76, 84, 7, 3); R(g, '#24333c', 14, 2, 20, 14); R(g, '#ffb851', 18, 5, 12, 6); R(g, '#3a2630', 4, 124, 38, 5); return outline(c); },
  coal() { const c = mk(54, 28), g = c.g, r = rng(3); for (let i = 0; i < 90; i++) { const x = r(), h = Math.sin(x * 3.14) * 20; ell(g, pick(r, ['#1f1a28', '#2f2839', '#40384c', '#575066']), 4 + x * 46, 24 - r() * h, 3, 2); } return outline(c); },
  bed(col) { const c = mk(30, 46), g = c.g; R(g, '#6b4226', 1, 1, 28, 44); R(g, '#8f5c36', 1, 1, 28, 7); R(g, '#c08a55', 1, 1, 28, 1); R(g, '#f0e4d0', 3, 8, 24, 32); R(g, '#fffaf0', 6, 10, 18, 9); R(g, '#d9cbb4', 6, 18, 18, 1); R(g, col, 3, 21, 24, 20); R(g, shade(col, .25), 3, 21, 24, 3); for (let i = 5; i < 26; i += 7) R(g, shade(col, -.2), i, 25, 2, 16); R(g, '#6b4226', 1, 41, 28, 4); return outline(c); },
  table() { const c = mk(52, 36), g = c.g; R(g, '#5a3622', 5, 20, 4, 15); R(g, '#5a3622', 43, 20, 4, 15); R(g, '#8a5834', 1, 4, 50, 20); R(g, '#a9713f', 1, 4, 50, 16); for (let i = 0; i < 4; i++) R(g, '#95602f', 1, 8 + i * 4, 50, 1); R(g, '#f0e4d0', 14, 4, 24, 17); R(g, '#c06a5a', 14, 18, 24, 1); ell(g, '#d29a45', 26, 10, 5, 4); ell(g, '#7a3a1e', 26, 9, 4, 2); ell(g, '#fff4dc', 9, 13, 4, 3); ell(g, '#fff4dc', 44, 13, 4, 3); R(g, '#e0a050', 7, 11, 4, 2); return outline(c); },
  chair() { const c = mk(16, 22), g = c.g; R(g, '#6b4226', 2, 1, 12, 11); R(g, '#9a6638', 3, 2, 10, 3); R(g, '#b5733f', 2, 12, 12, 4); R(g, '#6b4226', 2, 16, 2, 5); R(g, '#6b4226', 12, 16, 2, 5); return outline(c); },
  shelf(seed) { const r = rng(seed), c = mk(40, 50), g = c.g; R(g, '#5a3622', 1, 1, 38, 48); R(g, '#8f5c36', 1, 1, 38, 3); for (let s = 0; s < 3; s++) { const y = 6 + s * 14; R(g, '#2f1c1c', 4, y, 32, 12); let x = 5; while (x < 33) { const w = 2 + (r() * 3 | 0), h = 7 + (r() * 4 | 0), q = pick(r, ['#a8483f', '#3b6f7a', '#d29a45', '#5a4a8a', '#4f7a55', '#d9c7a3']); if (r() < .85) { R(g, q, x, y + 12 - h, w, h); R(g, shade(q, .3), x, y + 12 - h, 1, h); } x += w; } } return outline(c); },
  stove() { const c = mk(38, 58), g = c.g; R(g, '#3a3346', 14, 0, 9, 24); R(g, '#5a5068', 15, 0, 2, 24); R(g, '#4a4258', 2, 22, 34, 34); R(g, '#6a607a', 2, 22, 34, 6); ell(g, '#1b1126', 11, 25, 5, 2); ell(g, '#1b1126', 27, 25, 5, 2); ell(g, '#d29a45', 27, 20, 6, 4); R(g, '#7a4d1e', 22, 18, 11, 1); R(g, '#1b1126', 9, 34, 20, 13); R(g, '#ff8a35', 11, 37, 16, 9); R(g, '#ffd76a', 14, 41, 10, 5); for (let i = 12; i < 28; i += 4) R(g, '#1b1126', i, 34, 1, 13); R(g, '#d29a45', 12, 50, 14, 2); return outline(c); },
  sofa() { const c = mk(50, 32), g = c.g, k = '#71323d'; R(g, k, 2, 4, 46, 16); ell(g, shade(k, .15), 25, 6, 22, 5); R(g, shade(k, .15), 6, 16, 38, 9); R(g, shade(k, .3), 6, 16, 38, 1); R(g, shade(k, -.3), 25, 17, 1, 8); R(g, k, 0, 12, 7, 16); R(g, shade(k, -.2), 43, 12, 7, 16); R(g, '#d29a45', 2, 28, 4, 3); R(g, '#d29a45', 44, 28, 4, 3); for (let i = 10; i < 44; i += 8) R(g, '#d29a45', i, 9, 1, 1); return outline(c); },
  clock() { const c = mk(20, 56), g = c.g; R(g, '#5a3622', 2, 6, 16, 49); poly(g, '#8f5c36', [[1, 7], [10, 0], [19, 7]]); ell(g, '#d29a45', 10, 14, 6, 6); ell(g, '#fff4dc', 10, 14, 5, 5); line(g, '#1b1126', 10, 14, 10, 10); line(g, '#1b1126', 10, 14, 12, 15); R(g, '#24161c', 5, 23, 10, 24); R(g, '#d29a45', 9, 24, 1, 14); ell(g, '#f0c25a', 9.5, 40, 3, 3); return outline(c); },
  plant() { const c = mk(22, 34), g = c.g; poly(g, '#a5563a', [[5, 22], [17, 22], [15, 33], [7, 33]]); R(g, '#c97a55', 4, 21, 14, 3); for (const [x, y] of [[3, 12], [8, 3], [14, 3], [19, 12], [11, 1], [5, 7], [17, 7]]) { line(g, '#3d6e4c', 11, 21, x, y, 2); ell(g, '#5a9a62', x, y, 3, 2); } return outline(c); },
  bench2() { const c = mk(64, 40), g = c.g; R(g, '#5a3622', 3, 18, 5, 21); R(g, '#5a3622', 56, 18, 5, 21); R(g, '#7a4d2a', 1, 12, 62, 10); R(g, '#a9713f', 1, 12, 62, 7); gear(g, 14, 11, 6, .3, '#d29a45', 8); gear(g, 25, 14, 4, .1, '#8d8494', 8); R(g, '#a83f35', 36, 11, 12, 3); R(g, '#8d8494', 33, 11, 4, 3); poly(g, '#1f6f96', [[54, 2], [59, 9], [56, 16], [51, 16], [49, 9]]); poly(g, '#7ef0ff', [[54, 3], [55, 9], [54, 15], [50, 9]]); return outline(c); },
  sign() { const c = mk(30, 34), g = c.g; R(g, '#5a3622', 13, 6, 4, 27); R(g, '#9a6638', 2, 4, 24, 8); poly(g, '#9a6638', [[26, 4], [30, 8], [26, 12]]); R(g, '#c98a50', 2, 4, 24, 1); R(g, '#5a3622', 5, 7, 16, 1); R(g, '#8a5834', 4, 15, 22, 7); R(g, '#5a3622', 8, 18, 14, 1); return outline(c); },
  chest() { const c = mk(20, 18), g = c.g; R(g, '#8a4f2a', 1, 5, 18, 12); ell(g, '#a9643a', 10, 6, 9, 5); R(g, '#d29a45', 1, 8, 18, 2); R(g, '#d29a45', 4, 2, 2, 15); R(g, '#d29a45', 14, 2, 2, 15); R(g, '#ffe49a', 8, 8, 4, 4); R(g, '#1b1126', 9, 10, 2, 1); return outline(c); },
  cat() { const c = mk(18, 16), g = c.g, k = '#c98a3a'; R(g, k, 4, 7, 9, 5); R(g, shade(k, .3), 4, 7, 9, 1); R(g, k, 10, 3, 6, 6); R(g, k, 10, 1, 2, 2); R(g, k, 14, 1, 2, 2); R(g, '#7ef0ff', 12, 5, 1, 1); R(g, '#7ef0ff', 15, 5, 1, 1); R(g, shade(k, -.3), 4, 12, 2, 3); R(g, shade(k, -.3), 10, 12, 2, 3); line(g, k, 3, 8, 1, 3); R(g, '#8d8494', 7, 6, 2, 2); return outline(c); },
  lever() { const c = mk(26, 46), g = c.g; R(g, '#5a4a5e', 6, 26, 14, 18); R(g, '#7a6a80', 6, 26, 14, 2); R(g, '#d8604a', 9, 31, 8, 5); R(g, '#ffd2b0', 10, 32, 3, 1); line(g, '#8d8494', 13, 27, 19, 10, 2); ell(g, '#d8604a', 20, 9, 3, 3); R(g, '#8d8494', 4, 2, 2, 42); poly(g, '#d29a45', [[0, 0], [10, 3], [10, 9], [0, 12]]); return outline(c); },
  statue() { const c = mk(34, 62), g = c.g, k = '#8a9a8f'; R(g, '#6d6575', 3, 46, 28, 15); R(g, '#a59ca6', 3, 46, 28, 3); R(g, '#d29a45', 9, 52, 16, 5); const s = sheet({ skin: k, hair: shade(k, -.2), style: 'longo', coat: k, shirt: shade(k, .2), skirt: shade(k, -.15), boots: k })[0][0]; g.drawImage(s, 7, 15); poly(g, '#7ef0ff', [[17, 0], [21, 6], [17, 13], [13, 6]]); poly(g, '#e8fdff', [[16, 2], [17, 8], [14, 6]]); return outline(c); },
};

/* ---------- Chão ---------- */
const GROUND = {
  s: ['#575068', '#4c465d', '#635b74', '#524a60'], // paralelepípedo
  p: ['#857a86', '#7a707d', '#91858f', '#80747f'], // calçada
  c: ['#a08878', '#93796c', '#ad9684', '#8a7268'], // praça
  g: ['#48664f', '#3f5b49', '#557658', '#4a6a50'],
  r: ['#4a4048', '#5a4e54', '#3c333e', '#665a5c'],
  m: ['#4c4c5e', '#454456', '#56566a', '#4a495c'],
  t: ['#6a5a5c', '#5e5054', '#766668', '#625458'], // terra batida
  w: ['#8f5f3a', '#84552f', '#9b6a44', '#895a35'],
  a: ['#1f4a66', '#1c4460', '#24526e', '#1c4460'],
};
function paintGround(map) {
  const W = map.w * T, H = map.h * T, c = mk(W, H), g = c.g, r = rng(map.seed || 5);
  const at = (x, y) => (map.t[clamp(y, 0, map.h - 1)] || [])[clamp(x, 0, map.w - 1)] || ' ';
  R(g, '#17111f', 0, 0, W, H);
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) { const k = at(x, y), q = GROUND[k]; if (q) R(g, shade(q[0], k === 'g' || k === 'a' ? 0 : -.38), x * T, y * T, T, T); }
  // pedras irregulares contínuas
  for (let y = 0, j = 0; y < H; y += 5, j++) for (let x = (j % 2) * -4; x < W;) {
    const w = 6 + (r() * 3 | 0), k = at((x + w / 2) / T | 0, (y + 2) / T | 0);
    if (k === 's' || k === 't') { const q = pick(r, GROUND[k]); R(g, q, x, y, w - 1, 4); R(g, shade(q, .13), x, y, w - 2, 1); R(g, shade(q, -.16), x + 1, y + 3, w - 2, 1); }
    x += w;
  }
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const k = at(x, y), q = GROUND[k], X = x * T, Y = y * T; if (!q) continue;
    if (k === 'p') for (const [a, b, w, h] of (x + y) % 2 ? [[0, 0, 15, 7], [0, 8, 7, 7], [8, 8, 7, 7]] : [[0, 0, 7, 7], [8, 0, 7, 7], [0, 8, 15, 7]]) { const z = pick(r, q); R(g, z, X + a, Y + b, w, h); R(g, shade(z, .16), X + a, Y + b, w, 1); R(g, shade(z, -.14), X + a, Y + b + h - 1, w, 1); if (r() < .1) line(g, shade(z, -.25), X + a + 2, Y + b + 1, X + a + 5, Y + b + 5); }
    if (k === 'm') { R(g, pick(r, q), X, Y, 15, 15); R(g, shade(q[0], .2), X, Y, 15, 1); for (const [a, b] of [[2, 2], [12, 2], [2, 12], [12, 12]]) R(g, '#85859a', X + a, Y + b, 1, 1); for (let i = 0; i < 3; i++) R(g, shade(q[0], .1), X + 4 + i * 3, Y + 5 + (i % 2) * 3, 2, 1); }
    if (k === 'g') { for (let i = 0; i < 15; i++) R(g, pick(r, [...q, '#64885f', '#39523f']), X + r() * 15, Y + r() * 14, 1, 2 + (r() * 2 | 0)); if (r() < .12) R(g, pick(r, ['#f3a5c0', '#ffe08a', '#c8d8ff']), X + r() * 14, Y + r() * 14, 2, 2); if (r() < .25) R(g, '#c8763a', X + r() * 14, Y + r() * 14, 2, 1); }
    if (k === 'w') { for (let i = 0; i < 2; i++) { const z = pick(r, q); R(g, z, X, Y + i * 8, 16, 7); R(g, shade(z, .12), X, Y + i * 8, 16, 1); if ((x + y * 2 + i) % 3 === 0) R(g, shade(z, -.4), X + 5 + i * 4, Y + i * 8, 1, 7); if (r() < .4) R(g, shade(z, -.12), X + r() * 8, Y + i * 8 + 3, 6, 1); } }
    if (k === 'r') for (let i = 0; i < 34; i++) R(g, pick(r, q), X + r() * 15, Y + r() * 15, 2, 2);
    if (k === 'a') { for (let i = 0; i < 4; i++) R(g, pick(r, ['#2f6a86', '#3f86a0', '#173a52']), X + r() * 10, Y + r() * 15, 3 + r() * 6, 1); }
  }
  // bordas entre terrenos
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const k = at(x, y), X = x * T, Y = y * T, n = at(x, y - 1), s = at(x, y + 1), e = at(x + 1, y), w = at(x - 1, y);
    if (k === 'p') { if ('sr'.includes(s)) { R(g, '#b9aeb4', X, Y + 12, 16, 2); R(g, '#443c50', X, Y + 14, 16, 2); } if ('sr'.includes(n)) { R(g, '#b9aeb4', X, Y, 16, 2); R(g, 'rgba(20,10,36,.3)', X, Y - 2, 16, 2); } if (e === 's') R(g, '#a89da6', X + 13, Y, 2, 16); if (w === 's') R(g, '#a89da6', X, Y, 2, 16); }
    if (k !== 'g' && k !== ' ' && [n, s, e, w].includes('g')) for (let i = 0; i < 16; i += 2) { const z = pick(r, ['#48664f', '#557658', '#64885f']); if (n === 'g') R(g, z, X + i, Y, 2, 1 + r() * 4); if (s === 'g') { const h = 1 + (r() * 4 | 0); R(g, z, X + i, Y + 16 - h, 2, h); } if (w === 'g') R(g, z, X, Y + i, 1 + r() * 4, 2); if (e === 'g') { const h = 1 + (r() * 4 | 0); R(g, z, X + 16 - h, Y + i, h, 2); } }
    if (k === 'a' && n !== 'a') { R(g, '#6d6575', X, Y, 16, 5); R(g, '#a59ca6', X, Y, 16, 1); R(g, '#3a3346', X, Y + 5, 16, 3); R(g, '#12304a', X, Y + 8, 16, 3); }
  }
  // praça circular com anéis
  for (const [px, py, pr] of map.plaza || []) {
    for (let y = -pr; y < pr; y++) for (let x = -pr; x < pr; x++) {
      const d = Math.hypot(x, y); if (d > pr) continue; const ring = Math.floor(d / 9), a = Math.atan2(y, x), n = Math.max(6, Math.round(ring * 6.2)), s = (a / 6.2832 + .5) * n + (ring % 2) * .5, f = s - Math.floor(s), edge = d % 9 < 1.1 || f * d * 6.28 / n < 1.2, band = ring % 5 === 4;
      const h = ((Math.floor(s) * 73 + ring * 151) % 17) / 17, q = band ? '#b8904e' : GROUND.c[(h * 4) | 0]; R(g, edge ? shade(q, -.36) : (d % 9 < 2.2 ? shade(q, .14) : q), px + x, py + y, 1, 1);
    }
    for (let i = 0; i < 90; i++) { const a = i / 90 * 6.2832; R(g, '#5b5466', px + Math.cos(a) * pr, py + Math.sin(a) * pr, 5, 3); R(g, '#a89fa8', px + Math.cos(a) * pr, py + Math.sin(a) * pr, 4, 1); }
  }
  // sujeira, poças e bueiros
  for (let i = 0; i < map.w * map.h / 26; i++) {
    const x = r() * W | 0, y = r() * H | 0, k = at(x / T | 0, y / T | 0);
    if (k === 's' && r() < .4) { ell(g, '#3a4560', x, y, 9 + r() * 6, 3 + r() * 2); ell(g, '#56698a', x - 1, y - 1, 6 + r() * 3, 2); R(g, '#a8c4d8', x - 4, y - 2, 4, 1); }
    else if (k === 's' && r() < .16) { ell(g, '#1f1a28', x, y, 7, 5); ell(g, '#6d6575', x, y - 1, 6, 4); for (let q = -4; q < 5; q += 2) R(g, '#2f2839', x + q, y - 3, 1, 5); }
    else if ('sptm'.includes(k)) for (let q = 0; q < 4; q++) R(g, 'rgba(24,14,34,.22)', x + r() * 12, y + r() * 8, 3, 1);
  }
  map.paint && map.paint(g, r);
  return c;
}
function rails(g, x, y, w) { for (let i = 0; i < w; i += 9) { R(g, '#3a2630', x + i, y - 2, 5, 28); R(g, '#7a5238', x + i, y - 3, 5, 27); R(g, '#96694a', x + i, y - 3, 5, 1); } for (const q of [2, 17]) { R(g, '#2b2433', x, y + q + 2, w, 2); R(g, '#a59ca6', x, y + q, w, 2); R(g, '#e6dfe4', x, y + q, w, 1); } }

/* ---------- Montagem dos mapas ---------- */
function newMap(w, h, fill) { return { w, h, t: Array.from({ length: h }, () => Array(w).fill(fill)), obj: [], solid: [], lights: [], smoke: [], gears: [], vents: [], plaza: [] }; }
function fillT(m, k, x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m.t[j] && i >= 0 && i < m.w) m.t[j][i] = k; }
function put(m, img, x, base, solid, extra) { // x e base em pixels; solid = [dx, largura, altura]
  const o = { img, x: x | 0, y: (base - img.height) | 0, base, ...extra }; m.obj.push(o);
  if (solid) m.solid.push([x + solid[0], base - solid[2], solid[1], solid[2]]); return o;
}
function putB(m, spec, x, base) {
  const b = building(spec); put(m, b.img, x - 6, base, null); m.solid.push([x, base - spec.wallH - spec.roofH * .55, spec.w, spec.wallH + spec.roofH * .55]);
  for (const [a, c, r, k] of b.lights) m.lights.push({ x: x + a, y: base + c, r, c: k }); if (spec.shop) m.lights.push({ x: x + spec.shop[0] + spec.shop[1] / 2, y: base + 15, r: 50, c: '#ffa850' }); if (spec.door != null && spec.lit !== 0) m.lights.push({ x: x + spec.door + (spec.doorW || 18) / 2, y: base + 12, r: 30, c: '#ff9a45' }); for (const [a, c, s] of b.smoke) m.smoke.push([x + a, base + c, s]); for (const [a, c, r, s] of b.gears) m.gears.push({ x: x + a, y: base + c, r, s, base: base + 1 });
}
function putLamp(m, x, base, blue) { put(m, blue ? Props.lamp(1) : Props.lamp(0), x - 9, base, [6, 6, 4]); const l = { x, y: base - 40, r: blue ? 74 : 62, c: blue ? '#6fe4ff' : '#ffb25a', lamp: 1 }; m.lights.push(l); return l; }

const Maps = {
  city() {
    const m = newMap(74, 48, 'p'), P = T; m.id = 'city'; m.seed = 11; m.top = 3.2 * T; m.outdoor = 1;
    fillT(m, 'g', 0, 0, 74, 20); fillT(m, 's', 0, 23, 74, 4); fillT(m, 's', 34, 15, 5, 26); fillT(m, 's', 27, 37, 47, 3); fillT(m, 'g', 17, 28, 11, 8); fillT(m, 'p', 21, 28, 2, 9); fillT(m, 'p', 17, 32, 11, 1);
    fillT(m, 'p', 0, 33, 17, 5); fillT(m, 'r', 0, 38, 25, 3); fillT(m, 'g', 0, 41, 27, 7); fillT(m, 'a', 27, 43, 47, 5); fillT(m, 'p', 25, 36, 2, 5);
    m.plaza = [[36.5 * P, 25 * P, 134]];
    m.paint = g => { rails(g, 0, 38.6 * P, 25 * P); R(g, '#e8c35a', 0, 37.2 * P, 25 * P, 2); R(g, '#3a2630', 24.7 * P, 38.2 * P, 6, 40); };
    // fundo de telhados
    const back = [[0, 92, '#6a4552', '#3b4a5e'], [6.2, 84, '#5c4a62', '#4a3852'], [12, 100, '#74504a', '#38505a'], [18.6, 88, '#5a4a58', '#5a3a44'], [24.6, 96, '#6a4a4a', '#3b4a5e'], [43.6, 98, '#5c4a62', '#38505a'], [50.2, 90, '#74504a', '#4a3852'], [56.2, 104, '#5a4a58', '#5a3a44'], [63, 92, '#6a4552', '#3b4a5e'], [69, 90, '#5c4a62', '#38505a']];
    back.forEach(([x, w, a, b], i) => putB(m, { w, wallH: 60, roofH: 34, wall: a, roof: b, floors: 2, chim: [12, w - 26], lit: .55, seed: 40 + i, stack: i % 4 === 1 }, x * P, 11.6 * P));
    for (let x = 0; x < 74; x += 3) if (x < 29 || x > 43) { put(m, Props.tree(200 + x, x % 2 ? ['#7a3f38', '#b0603c', '#dc9448'] : undefined), x * P - 8 + (x * 13) % 9, 14.4 * P + (x * 7) % 12, null); }
    m.solid.push([0, 0, 29.5 * P, 19.6 * P], [43.5 * P, 0, 31 * P, 19.6 * P], [29 * P, 0, 15 * P, 14.4 * P]);
    // fileira norte
    putB(m, { w: 104, wallH: 66, roofH: 50, wall: '#a5604a', roof: '#41586c', floors: 2, door: 42, chim: [14], dorm: [44], flowers: 1, lit: 1, cols: 4, seed: 3, doorC: '#3b6f7a', pipes: [[96, 12]] }, 4 * P, 20.5 * P); m.homeDoor = [4 * P + 51, 20.5 * P];
    putB(m, { w: 82, wallH: 78, roofH: 40, wall: '#8a7466', roof: '#6b3a40', floors: 2, door: 10, chim: [60], flowers: 1, cols: 3, seed: 4 }, 11.6 * P, 20.5 * P);
    putB(m, { w: 116, wallH: 64, roofH: 46, wall: '#b8806a', roof: '#4f3a58', floors: 2, door: 84, shop: [12, 58], awn: [8, 68, '#c0503f'], sign: [80, 'pao', '#5a2f28'], chim: [18, 86], cols: 4, seed: 5, goods: (g, x, y, w, r) => { for (let i = 4; i < w - 6; i += 9) { ell(g, '#8a4f22', x + i + 3, y + 18, 4, 3); ell(g, '#e0a050', x + i + 3, y + 17, 3, 2); ell(g, '#c9783a', x + i + 2, y + 10, 3, 2); } R(g, '#7a4d1e', x, y + 12, w, 1); } }, 17.6 * P, 20.5 * P);
    putB(m, { w: 150, wallH: 100, roofH: 52, wall: '#7d8496', roof: '#2f5560', floors: 3, door: 63, doorW: 24, doorH: 34, clock: 1, gem: 1, cols: 5, lit: .9, seed: 6, trim: '#b9b0a0', pipes: [[4, 30], [142, 30]], gears: [[20, 8, 11, 1], [38, 14, 8, -1.4], [130, 8, 11, -1]] }, 31.9 * P, 15.6 * P);
    putB(m, { w: 92, wallH: 70, roofH: 44, wall: '#6d5a78', roof: '#3a4a50', floors: 2, door: 62, shop: [8, 44], awn: [5, 50, '#3b6f7a'], sign: [58, 'relogio', '#2b2238'], chim: [66], cols: 3, seed: 7, goods: (g, x, y, w) => { for (let i = 6; i < w; i += 11) { ell(g, '#7a4d1e', x + i, y + 9, 4, 4); ell(g, '#fff4dc', x + i, y + 9, 3, 3); R(g, '#1b1126', x + i, y + 7, 1, 3); } gear(g, x + 12, y + 18, 4, 0, '#d29a45', 8); gear(g, x + 30, y + 18, 4, 0, '#d29a45', 8); } }, 47 * P, 20.5 * P);
    putB(m, { w: 78, wallH: 82, roofH: 38, wall: '#9a5a4c', roof: '#44506a', floors: 2, door: 30, chim: [8, 58], cols: 3, flowers: 1, seed: 8 }, 53.4 * P, 20.5 * P);
    putB(m, { w: 148, wallH: 62, roofH: 56, wall: '#7a5c48', roof: '#5a4a50', plank: 0, sky: 1, door: 56, doorW: 36, doorH: 38, doorC: '#4f6472', sign: [100, 'engre', '#5a2f28'], chim: [14, 118], stack: 1, cols: 5, lit: 1, seed: 9, pipes: [[8, 6], [136, 6]], gears: [[24, -8, 13, 1], [44, -2, 8, -1.6]] }, 59.4 * P, 20.5 * P); m.shopDoor = [59.4 * P + 74, 20.5 * P];
    for (const x of [3.2, 10.8, 17, 25.6, 46.2, 53, 58.8]) put(m, Props.bush(x * 10), x * P - 13, 21.2 * P, null);
    // estação
    putB(m, { w: 138, wallH: 48, roofH: 44, wall: '#8f5648', roof: '#2f4f5a', floors: 1, door: 57, doorW: 24, sign: [100, 'trem', '#2c4a4f'], chim: [], cols: 5, lit: 1, seed: 12, clock: 0, trim: '#b9b0a0' }, 5 * P, 34.4 * P);
    const tr = put(m, Props.train(2), 2 * P, 41 * P, null, { train: 1 }); m.train = tr; m.solid.push([0, 38 * P, 25 * P, 48]); m.smoke.push([2 * P + 2 + 208 + 89, 41 * P - 72, 2]);
    m.solid.push([0, 41 * P, 27 * P, 7 * P], [27 * P, 42.7 * P, 47 * P, 6 * P]);
    for (let x = 0; x < 27; x += 2.4) put(m, x % 3 < 1.4 ? Props.tree(500 + x * 10, ['#3f5f4c', '#557f58', '#86a862']) : Props.bush(x * 31), x * P - 6, 44.6 * P + (x * 17) % 14, null);
    // quadra sul
    putB(m, { w: 120, wallH: 60, roofH: 48, wall: '#a5604a', roof: '#4a3852', floors: 2, door: 20, chim: [84], cols: 4, seed: 14, flowers: 1 }, 45 * P, 37 * P);
    putB(m, { w: 104, wallH: 74, roofH: 40, wall: '#6f7a80', roof: '#6b3a40', floors: 2, door: 70, chim: [16], cols: 4, seed: 15, pipes: [[94, 8]] }, 53.4 * P, 37 * P);
    putB(m, { w: 130, wallH: 62, roofH: 46, wall: '#8a7466', roof: '#38505a', floors: 2, door: 54, shop: [8, 38], sign: [84, 'livro', '#3a2a4a'], chim: [100], cols: 5, seed: 16, goods: (g, x, y, w, r) => { for (let j = 0; j < 2; j++) for (let i = 2; i < w - 3; i += 3) R(g, pick(r, ['#a8483f', '#3b6f7a', '#5a4a8a', '#4f7a55']), x + i, y + 3 + j * 10, 2, 7); } }, 61.4 * P, 37 * P);
    m.solid.push([44.4 * P, 29.6 * P, 26 * P, 7 * P]); for (let x = 45; x < 70; x += 3.1) put(m, Props.tree(700 + x * 10, x % 2 < 1 ? ['#3f5f4c', '#557f58', '#86a862'] : undefined), x * P, 30.6 * P, null);
    // parque
    for (const [x, y, s] of [[18, 30.8, 1], [25, 31, 2], [18.3, 35.4, 3], [25.4, 35.6, 4]]) put(m, Props.tree(s, s % 2 ? undefined : ['#7a3f38', '#b0603c', '#dc9448']), x * P - 12, y * P, [24, 12, 8]);
    put(m, Props.statue(), 21.5 * P - 9, 31.4 * P, [3, 28, 12]); m.lights.push({ x: 21.9 * P, y: 28.6 * P, r: 44, c: '#6fe4ff' });
    for (const [x, y] of [[18.5, 32.1], [24.2, 32.1]]) put(m, Props.bench(), x * P, y * P, [1, 34, 7]);
    // praça
    put(m, Props.fountain(), 36.5 * P - 46, 27.6 * P, null); m.solid.push([36.5 * P - 40, 24.6 * P, 80, 34]); m.lights.push({ x: 36.5 * P, y: 23.4 * P, r: 110, c: '#5fdcff' });
    m.qlamps = [[30, 20.6], [43, 20.6], [43, 31]].map(([x, y]) => ({ x: x * P, y: y * P, l: putLamp(m, x * P, y * P, 1) })); putLamp(m, 30 * P, 31 * P, 1);
    for (const [x, y] of [[2.4, 22.6], [10.8, 22.6], [18, 22.6], [25.4, 22.6], [47.4, 22.6], [54, 22.6], [60, 22.6], [70.6, 22.6], [5, 28], [13, 28], [48, 28], [57, 28], [66, 28], [30, 40.6], [44.6, 40.8], [54, 40.8], [64, 40.8], [3, 36.8], [15.6, 36.8], [24.4, 36.4]]) putLamp(m, x * P, y * P);
    put(m, Props.stall('#3b6f7a'), 30 * P, 30 * P - 6, [2, 56, 18]); put(m, Props.stall('#c0503f'), 40.2 * P, 30.4 * P, [2, 56, 18]);
    put(m, Props.bench(), 31 * P, 21.4 * P, [1, 34, 7]); put(m, Props.bench(), 39.6 * P, 21.4 * P, [1, 34, 7]);
    for (const [x, y] of [[1.4, 34.6], [2.4, 35], [57.6, 21.2], [69.4, 21], [44.2, 37.6]]) put(m, Props.barrel(), x * P, y * P, [2, 12, 8]);
    for (const [x, y] of [[14.4, 34.4], [15.6, 34.8], [58.2, 22.3], [70.4, 21.6], [71.5, 21.7], [70, 37.8]]) put(m, Props.crate(), x * P, y * P, [1, 18, 12]);
    put(m, Props.boiler(), 56.3 * P, 21.1 * P, [3, 28, 12]); put(m, Props.cart(), 66 * P, 28.7 * P, [4, 32, 9]); put(m, Props.hydrant(), 15.8 * P, 22.5 * P, [3, 8, 6]); put(m, Props.hydrant(), 49.6 * P, 28.6 * P, [3, 8, 6]); put(m, Props.sign(), 27.2 * P, 22.8 * P, [12, 6, 4]); put(m, Props.sign(), 67.6 * P, 22.9 * P, [12, 6, 4]);
    // portão da fundição
    { const c = mk(34, 128), g = c.g; for (const y of [22, 96]) { bricks(g, 4, y, 20, 30, '#7d5a4c', rng(y)); R(g, '#d29a45', 2, y - 3, 24, 4); ell(g, '#ffc45e', 14, y - 7, 5, 5); } outline(c); put(m, c, 72 * P - 6, 28.2 * P, null); m.solid.push([72 * P, 19 * P, 24, 3.2 * P], [72 * P, 27.4 * P, 24, 16 * P]); }
    for (let x = 27; x < 74; x += 1.5) { const c = mk(25, 16), g = c.g; R(g, '#5a4a5e', 1, 2, 2, 13); R(g, '#d29a45', 0, 0, 4, 3); R(g, '#7a6a80', 2, 4, 23, 2); R(g, '#7a6a80', 2, 9, 23, 1); put(m, c, x * P, 42.7 * P, null); }
    m.water = [27 * P, 43.8 * P, 47 * P, 4.2 * P]; m.fount = [36.5 * P, 26.5 * P]; m.leaves = 1;
    m.vents = [[28.5 * P, 24 * P], [51 * P, 26.4 * P], [62 * P, 24.4 * P], [36 * P, 39 * P], [14 * P, 25.5 * P]];
    return m;
  },
  home() {
    const m = newMap(20, 14, ' '); m.id = 'home'; m.seed = 21; fillT(m, 'w', 1, 4, 18, 9); const r = rng(77);
    m.paint = g => {
      for (let y = 1 * T; y < 4 * T; y++) for (let x = T; x < 19 * T; x++) R(g, (x + Math.floor(y / 8) * 6) % 12 < 2 ? '#5a3a4a' : '#6b4656', x, y, 1, 1); for (let x = T; x < 19 * T; x += 12) for (let y = T + 4; y < 3 * T; y += 12) { R(g, '#8a5e5a', x + 6, y, 2, 3); R(g, '#a5785a', x + 6, y + 1, 1, 1); }
      R(g, '#5a3622', T, 3 * T, 18 * T, 14); for (let x = T; x < 19 * T; x += 16) { R(g, '#7a4d2a', x + 1, 3 * T + 2, 14, 10); R(g, '#96633a', x + 1, 3 * T + 2, 14, 1); } R(g, '#d29a45', T, 3 * T - 1, 18 * T, 2); R(g, 'rgba(20,10,36,.35)', T, 4 * T - 2, 18 * T, 6);
      R(g, '#2b1a26', T - 4, T - 6, 18 * T + 8, 6); R(g, '#8f5c36', T - 4, T - 6, 18 * T + 8, 2); for (const x of [T - 4, 19 * T]) { R(g, '#2b1a26', x, T - 6, 4, 12.5 * T); R(g, '#8f5c36', x, T - 6, 1, 12.5 * T); } R(g, '#2b1a26', T - 4, 13 * T, 18 * T + 8, 6); R(g, '#8f5c36', T - 4, 13 * T, 18 * T + 8, 2);
      R(g, '#1b1126', 9 * T - 2, 13 * T, 36, 8); R(g, '#c98a50', 9 * T, 13 * T - 4, 32, 9);
      for (const x of [8.5, 16.4]) { windowArt(g, x * T, 1.35 * T, 16, 24, true, r); }
      pipeH(g, 15 * T, T + 5, 4 * T); pipeH(g, T, T + 5, 3 * T);
      ell(g, '#5a2030', 10 * T, 9.3 * T, 62, 34); ell(g, '#a8483f', 10 * T, 9.3 * T, 59, 32); ell(g, '#e0b05a', 10 * T, 9.3 * T, 53, 28); ell(g, '#7a2f3d', 10 * T, 9.3 * T, 51, 27); ell(g, '#3b5f6a', 10 * T, 9.3 * T, 26, 13); gear(g, 10 * T, 9.3 * T, 10, 0, '#d29a45', 10);
      for (const [x, y, a] of [[9.9, 1.9, '#3b6f7a'], [14, 1.4, '#c9783a'], [15.2, 1.8, '#5a4a8a']]) { R(g, '#d29a45', x * T, y * T, 16, 14); R(g, a, x * T + 2, y * T + 2, 12, 10); ell(g, '#f3c9a0', x * T + 8, y * T + 6, 3, 3); R(g, '#1b1126', x * T + 5, y * T + 9, 6, 3); }
    };
    put(m, Props.stove(), 1.4 * T, 5.2 * T, [2, 34, 20]); put(m, Props.shelf(1), 4 * T - 4, 4.9 * T, [1, 38, 14]); put(m, Props.clock(), 7 * T, 4.9 * T, [2, 16, 12]); put(m, Props.shelf(2), 11.8 * T - 12, 4.9 * T, [1, 38, 14]); put(m, Props.bench2(), 14.6 * T, 5.3 * T, [1, 62, 20]);
    put(m, Props.bed('#3b6f7a'), 1.3 * T, 11 * T, [1, 28, 34]); put(m, Props.bed('#c9822f'), 3.6 * T, 11 * T, [1, 28, 34]); put(m, Props.table(), 8.4 * T, 10 * T, [1, 50, 22]); put(m, Props.chair(), 7.2 * T, 9.6 * T, [2, 12, 8]); put(m, Props.chair(), 11.9 * T, 9.6 * T, [2, 12, 8]);
    put(m, Props.sofa(), 14.8 * T, 9.8 * T, [1, 48, 18]); put(m, Props.plant(), 17.4 * T, 12.7 * T, [4, 14, 8]); put(m, Props.plant(), 1.3 * T, 12.8 * T, [4, 14, 8]); put(m, Props.crate(), 17.6 * T, 7.2 * T, [1, 18, 12]);
    m.solid.push([0, 0, 20 * T, 4 * T + 2], [0, 0, T, 14 * T], [19 * T, 0, T, 14 * T], [0, 13 * T, 9 * T, T], [11 * T, 13 * T, 9 * T, T], [0, 13.9 * T, 20 * T, T]);
    m.lights = [{ x: 2.6 * T, y: 4.6 * T, r: 62, c: '#ff9a45', lamp: 1 }, { x: 9 * T, y: 2.4 * T, r: 60, c: '#ffc070' }, { x: 16.9 * T, y: 2.4 * T, r: 60, c: '#ffc070' }, { x: 10 * T, y: 7.6 * T, r: 120, c: '#ffd08a', lamp: 1 }, { x: 18 * T, y: 4.4 * T, r: 50, c: '#6fe4ff' }, { x: 4 * T, y: 9 * T, r: 80, c: '#ffc070' }, { x: 16.5 * T, y: 9 * T, r: 80, c: '#ffc070' }];
    m.exit = [10 * T, 13.2 * T]; return m;
  },
  yard() {
    const m = newMap(52, 30, 't'), P = T; m.id = 'yard'; m.seed = 31; m.outdoor = 1;
    fillT(m, 'm', 9, 11, 22, 10); fillT(m, 's', 0, 14, 9, 4); fillT(m, 'r', 0, 24, 40, 2); fillT(m, 'g', 40, 0, 12, 30); fillT(m, 'p', 31, 15, 15, 3); fillT(m, 'p', 42, 11, 6, 9); fillT(m, ' ', 49, 0, 3, 30);
    m.paint = (g, r) => {
      rails(g, 0, 24.2 * P, 40 * P); R(g, '#e8c35a', 9 * P, 11 * P, 22 * P, 3); R(g, '#e8c35a', 9 * P, 21 * P - 3, 22 * P, 3); for (let i = 0; i < 22 * P; i += 12) { R(g, '#2b2433', 9 * P + i, 11 * P, 6, 3); R(g, '#2b2433', 9 * P + i, 21 * P - 3, 6, 3); }
      ell(g, '#3a3346', 20 * P, 16 * P, 56, 38); ell(g, '#c98f3c', 20 * P, 16 * P, 54, 36); ell(g, '#454456', 20 * P, 16 * P, 51, 34); gear(g, 20 * P, 16 * P, 22, 0, '#6a6478', 12);
      const S = mk(3 * P, 30 * P); skyBands(S.g, ['#2a1f4a', '#5a2f62', '#a8485a', '#e88a52', '#ffc878'], 3 * P, 30 * P); g.drawImage(S, 49 * P, 0); for (let y = 0; y < 30 * P; y += 4) { R(g, pick(r, ['#5b5466', '#6d6575', '#4a4456']), 49 * P - 4 + r() * 5, y, 8, 5); }
    };
    putB(m, { w: 250, wallH: 74, roofH: 60, wall: '#6d4a44', roof: '#3a3a4c', floors: 2, sky: 1, door: 106, doorW: 40, doorH: 44, doorC: '#3f3648', chim: [18, 60, 180, 216], stack: 1, cols: 9, lit: 1, seed: 60, pipes: [[6, 8], [94, 8], [150, 8], [240, 8]], gears: [[60, 4, 16, .7], [84, 14, 10, -1.1], [190, 4, 16, -.7]] }, 11.6 * P, 10.6 * P);
    putB(m, { w: 120, wallH: 60, roofH: 44, wall: '#5c5262', roof: '#4a3038', floors: 1, door: 20, doorW: 26, doorH: 34, chim: [80], stack: 1, cols: 4, lit: 1, seed: 61 }, 2.4 * P, 10.2 * P); putB(m, { w: 130, wallH: 56, roofH: 48, wall: '#74504a', roof: '#38424e', floors: 1, chim: [20, 96], stack: 1, cols: 5, lit: 1, seed: 62 }, 28.6 * P, 10.2 * P);
    m.solid.push([0, 0, 40 * P, 10 * P], [40 * P, 0, 12 * P, 9 * P], [48 * P, 0, 60, 30 * P], [0, 23.4 * P, 52 * P, 7 * P], [0, 9 * P, 6, 4.4 * P], [0, 18.6 * P, 6, 6 * P]);
    put(m, Props.crane(), 31.4 * P, 14.4 * P, [4, 38, 12]); put(m, Props.coal(), 4 * P, 21.6 * P, [2, 48, 14]); put(m, Props.coal(), 33.6 * P, 22.8 * P, [2, 48, 14]);
    for (const [x, y] of [[8, 12.2], [9.4, 12], [29.6, 21.8], [31, 22.2], [38, 13.4]]) put(m, Props.crate(), x * P, y * P, [1, 18, 12]); for (const [x, y] of [[2, 12.4], [3.2, 12.7], [28, 22.4], [37, 22], [39, 20]]) put(m, Props.barrel(), x * P, y * P, [2, 12, 8]);
    put(m, Props.boiler(), 36 * P, 13 * P, [3, 28, 12]); put(m, Props.boiler(), 10.2 * P, 22.9 * P, [3, 28, 12]); put(m, Props.cart(), 16 * P, 22.8 * P, [4, 32, 9]);
    for (const [x, y, s] of [[40, 11, 1], [45, 9.8, 2], [40.6, 22, 3], [45, 23, 4]]) put(m, Props.tree(s + 90, s % 2 ? undefined : ['#7a3f38', '#b0603c', '#dc9448']), x * P, y * P, [24, 12, 8]);
    for (const [x, y] of [[6.6, 13.2], [6.6, 19], [32, 19.2], [41.4, 14.2], [41.4, 19.6]]) putLamp(m, x * P, y * P);
    for (let y = 9.4; y < 24; y += 1) { const c = mk(8, 22), g = c.g; R(g, '#5a4a5e', 2, 2, 3, 19); R(g, '#d29a45', 1, 0, 5, 3); R(g, '#7a6a80', 3, 5, 1, 17); put(m, c, 48 * P - 4, y * P + 10, null); }
    put(m, Props.lever(), 45.6 * P, 14.4 * P, [5, 16, 8]); m.lever = [46.4 * P, 14.4 * P]; put(m, Props.bench(), 43.4 * P, 19.6 * P, [1, 34, 7]);
    m.lights.push({ x: 20 * P, y: 9.6 * P, r: 100, c: '#ff8a3a', lamp: 1 }, { x: 37 * P, y: 12 * P, r: 40, c: '#ff8a3a', lamp: 1 }, { x: 11.2 * P, y: 22 * P, r: 40, c: '#ff8a3a', lamp: 1 }); m.vents = [[12 * P, 13 * P], [28 * P, 19 * P], [26 * P, 12.6 * P], [5 * P, 19 * P]];
    return m;
  },
};
