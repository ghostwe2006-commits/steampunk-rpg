// Arena de combate em profundidade: chão, paredes e câmera, desenhados coluna a coluna em pixel art.
const Arena = {};
{
  const SETS = {}, XS = 6.6; let cam = null, set = null, img = null, W = 0, H = 0;
  const strip = (w, h, f) => { const c = mk(w, h); f(c.g, w, h); return c; };
  const DEF = {
    rua: { zb: 13, hw: 8.2, px: 21, fog: '#2a1c44', far: 15, sky: 1, floor: g => { const a = rng(3); for (let y = 0, j = 0; y < 128; y += 8, j++) for (let x = -(j % 2) * 6; x < 128; x += 13) { const c = pick(a, ['#5d5672', '#504a64', '#6b6280', '#575069']); R(g, shade(c, -.45), x, y, 13, 8); R(g, c, x, y, 12, 7); R(g, shade(c, .16), x, y, 11, 1); R(g, shade(c, -.2), x + 1, y + 6, 11, 1); } } },
    oficina: { zb: 9.5, hw: 5.6, px: 21, fog: '#24141c', far: 17, floor: g => { const a = rng(4); for (let x = 0; x < 128; x += 16) for (let y = -((x / 16 % 2) * 32); y < 128; y += 64) { const c = pick(a, ['#7a5238', '#84592f', '#8f5f3a', '#6f4a30']); R(g, c, x, y, 15, 63); R(g, shade(c, -.5), x + 15, y, 1, 64); R(g, shade(c, -.5), x, y + 63, 16, 1); R(g, shade(c, .12), x, y, 1, 63); for (let k = 0; k < 4; k++) R(g, shade(c, -.14), x + 2 + a() * 11, y + a() * 40, 1, 16); } } },
    fundicao: { zb: 12, hw: 7.4, px: 19, fog: '#2a0f1c', far: 17, floor: g => { const a = rng(5); for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) { const c = pick(a, ['#4c4c5e', '#454456', '#56566a', '#4a495c']); R(g, '#1f1b2a', x, y, 32, 32); R(g, c, x, y, 31, 31); R(g, shade(c, .2), x, y, 31, 1); for (const [i, j] of [[3, 3], [26, 3], [3, 26], [26, 26]]) R(g, '#9a9ab0', x + i, y + j, 2, 2); for (let k = 0; k < 9; k++) R(g, shade(c, .12), x + 7 + (k % 3) * 7, y + 8 + (k / 3 | 0) * 6, 4, 1); if (a() < .3) line(g, '#c9602a', x + 8, y + 4, x + 20, y + 26); } } },
  };
  function wall(kind, d) {
    const h = Math.round(d.hw * d.px), a = rng(12);
    if (kind === 'rua') return strip(464, h, g => { for (let i = 0; i < 4; i++) { const b = building({ w: 104, wallH: 88 + (i % 2) * 14, roofH: 30, wall: ['#8a6070', '#6f628a', '#97685c', '#5f6f86'][i], roof: ['#3b4a5e', '#4a3852', '#38505a', '#5a3a44'][i], floors: 2, door: [44, 14, 70, 44][i], cols: 4, lit: .8, seed: 80 + i, flowers: 1, chim: [16], gears: [], shop: i === 2 ? [6, 52] : null, awn: i === 2 ? [3, 58, '#c0503f'] : null, pipes: [[97, 8]] }); g.drawImage(b.img, i * 116, h - b.img.height); } });
    if (kind === 'oficina') return strip(384, h, (g, w) => { bricks(g, 0, 0, w, h, '#7a5446', a); for (let x = 0; x < w; x += 96) { R(g, '#3a2630', x, 0, 11, h); R(g, '#6a4838', x, 0, 4, h); R(g, '#96633a', x, 0, 1, h); windowArt(g, x + 40, 30, 26, 38, true, a); gear(g, x + 84, 28, 12, x, '#a5702c', 10); } pipeH(g, 0, 10, w); pipeH(g, 0, 18, w, '#8d8494'); g.drawImage(Props.shelf(3), 14, h - 48); g.drawImage(Props.bench2(), 112, h - 38); g.drawImage(Props.boiler(), 206, h - 50); g.drawImage(Props.shelf(8), 244, h - 48); g.drawImage(Props.barrel(), 304, h - 20); g.drawImage(Props.crate(), 322, h - 21); g.drawImage(Props.clock(), 352, h - 55); });
    return strip(390, h, (g, w) => { bricks(g, 0, 0, w, h, '#5a3c48', a); for (let x = 12; x < w; x += 130) { R(g, '#1b1126', x, 40, 82, h); ell(g, '#1b1126', x + 41, 42, 41, 26); R(g, '#d8501f', x + 7, 48, 68, h); ell(g, '#d8501f', x + 41, 48, 34, 19); R(g, '#ff8a2a', x + 13, 62, 56, h); R(g, '#ffc04a', x + 20, 84, 42, h); R(g, '#fff0b0', x + 28, 108, 26, h); for (let i = 8; i < 78; i += 12) { R(g, '#1b1126', x + i, 28, 4, h); R(g, '#5a3040', x + i, 28, 1, h); } R(g, '#d29a45', x - 3, 68, 88, 3); pipeV(g, x + 100, 0, h); } pipeH(g, 0, 8, w); pipeH(g, 0, 18, w, '#8d8494'); });
  }
  function build(kind) {
    const d = DEF[kind], f = mk(128, 128); d.floor(f.g); const px = f.g.getImageData(0, 0, 128, 128).data, fog = hexRgb(d.fog), tab = [];
    for (let l = 0; l < 16; l++) { const t = new Uint32Array(16384), k = l / 15; for (let i = 0; i < 16384; i++) { const m = c => Math.round(lerp(px[i * 4 + c], fog[c], k)); t[i] = 0xff000000 | m(2) << 16 | m(1) << 8 | m(0); } tab.push(t); }
    return { ...d, wall: wall(kind, d), tab, fogs: Array.from({ length: 17 }, (_, i) => `rgba(${fog},${i / 16})`), kind };
  }
  Arena.load = k => { set = SETS[k] || (SETS[k] = build(k)); };
  Arena.snap = () => { cam = null; };
  Arena.follow = (to, dt, v) => { if (!cam) cam = { ...to }; const k = 1 - Math.exp(-dt * v); for (const q of ['x', 'z', 'h', 'yaw', 'F']) cam[q] = lerp(cam[q], to[q], k); cam.hor = to.hor; return cam; };
  Arena.at = (X, Y, Z) => { const dx = X - cam.x, dz = Z - cam.z, c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), d = dx * s + dz * c, q = cam.F / Math.max(.05, d); return { x: G.W / 2 + (dx * c - dz * s) * q, y: cam.hor + (cam.h - Y) * q, d, s: q }; };
  Arena.draw = (g, w, h, t) => {
    if (w !== W || h !== H || !img) { W = w; H = h; img = null; }
    const sway = calm ? 0 : Math.sin(t * .7) * .012, yaw = cam.yaw + sway * .4, c = Math.cos(yaw), s = Math.sin(yaw), hor = cam.hor, F = cam.F, cx = cam.x, cz = cam.z, D = set, T = D.wall, tw = T.width;
    if (D.sky) { const sw = Math.round(W * 1.5), id = sw + 'x' + hor; if (D.skyId !== id) { D.skyId = id; D.skyC = mk(sw, hor + 40); Scenes.skyline(D.skyC.g, sw, Math.round((hor + 40) * 1.12), 9); D.skyC.g.globalAlpha = .45; R(D.skyC.g, '#1c1440', 0, 0, sw, hor + 40); D.skyC.g.globalAlpha = 1; } g.drawImage(D.skyC, Math.round(-W * .25 - yaw * F * .7), 0); }
    else { R(g, '#120a14', 0, 0, W, hor + 10); for (let z = 2; z < D.zb; z += 2.4) { const a = Arena.at(-XS, D.hw, cz + z), b = Arena.at(XS, D.hw, cz + z); if (a.d > .4) { const k = Math.max(2, a.s * .22) | 0; line(g, '#2a1a20', a.x, a.y - k, b.x, b.y - k, k); line(g, '#4a3028', a.x, a.y, b.x, b.y, 1); } } }
    // paredes
    for (let x = 0; x < W; x++) {
      const a = (x - W / 2) / F, dx = a * c + s, dz = -a * s + c; let k = 1e9, u = 0, side = 0; if (dz > .01) { k = (D.zb - cz) / dz; u = cx + k * dx + XS; } const ks = dx > .001 ? (XS - cx) / dx : dx < -.001 ? (-XS - cx) / dx : 1e9; if (ks > 0 && ks < k) { k = ks; u = cz + k * dz + (dx > 0 ? 40 : 60); side = 1; } if (k > 60) continue;
      const q = F / k, y0 = hor - (D.hw - cam.h) * q, y1 = hor + cam.h * q; let tx = Math.floor(u * D.px) % tw; if (tx < 0) tx += tw; g.drawImage(T, tx, 0, 1, T.height, x, Math.round(y0), 1, Math.ceil(y1 - y0) + 1); const f = clamp(Math.round(((k - 3) / D.far + (side ? .12 : 0)) * 13), 1, 11); g.fillStyle = D.fogs[f]; const top = D.sky ? Math.max(0, y0 + 40 * q / D.px) : Math.max(0, y0); g.fillRect(x, Math.round(top), 1, Math.ceil(y1 - top) + 1);
    }
    // chão
    const fy = hor + 1, fh = H - fy; if (!img) { img = g.createImageData(W, fh); img.b = new Uint32Array(img.data.buffer); img.c = mk(W, fh); } const B = img.b; let i = 0;
    for (let y = 0; y < fh; y++) { const k = F * cam.h / (y + 1.5), lv = (k - 2.2) / D.far * 15; let X = (cx + k * (-W / 2 / F * c + s)) * 34 + 6400, Z = (cz + k * (W / 2 / F * s + c)) * 34 + 6400; const ix = k / F * c * 34, iz = -k / F * s * 34, r = (y & 3) * 4, l0 = [0, 1, 2, 3].map(m => D.tab[clamp(Math.floor(lv + BAYER[r + m]), 0, 14)]); for (let x = 0; x < W; x++) { B[i++] = l0[x & 3][((Z & 127) << 7) | (X & 127)]; X += ix; Z += iz; } }
    img.c.g.putImageData(img, 0, 0); // só cobre o que está à frente das paredes
    const e = [0, W - 1].map(x => { const a = (x - W / 2) / F, dx = a * c + s, dz = -a * s + c, k1 = dz > .01 ? (D.zb - cz) / dz : 1e9, k2 = dx > .001 ? (XS - cx) / dx : dx < -.001 ? (-XS - cx) / dx : 1e9; return hor + cam.h * F / Math.min(k1, k2 > 0 ? k2 : 1e9); });
    g.save(); g.beginPath(); g.moveTo(0, Math.round(e[0])); for (const X of [-XS, XS]) { const q = Arena.at(X, 0, D.zb); if (q.d > 0 && q.x > 0 && q.x < W) g.lineTo(q.x, q.y); } g.lineTo(W, Math.round(e[1])); g.lineTo(W, H); g.lineTo(0, H); g.clip(); g.drawImage(img.c, 0, fy); g.restore();
    // luzes
    const glow = (X, Y, Z, col, m, al) => { const q = Arena.at(X, Y, Z); if (q.d < .6) return; const r = clamp(Math.round(q.s * m), 6, 130) & ~3; if (q.x < -r || q.x > W + r) return; const l = lightSprite(col, r); g.globalAlpha = al; g.drawImage(l, Math.round(q.x - r), Math.round(q.y - r)); g.globalAlpha = 1; };
    if (D.kind === 'rua') for (const [X, Z, b] of [[-4.6, 3.6, 1], [4.6, 5.4, 0], [-4.6, 9.4, 0], [4.6, 10.6, 1]]) { const q = Arena.at(X, 0, Z); if (q.d > 1) { const im = D['l' + b] || (D['l' + b] = Props.lamp(b)), k = q.s * 3 / 50; g.drawImage(im, Math.round(q.x - 9 * k), Math.round(q.y - 50 * k), Math.round(18 * k), Math.round(50 * k)); } }
    g.globalCompositeOperation = 'lighter';
    if (D.kind === 'rua') for (const [X, Z, b] of [[-4.6, 3.6, 1], [4.6, 5.4, 0], [-4.6, 9.4, 0], [4.6, 10.6, 1]]) { glow(X, 2.4, Z, b ? '#4fc8ff' : '#ffb25a', 1.5, .6); glow(X * .92, 0, Z, b ? '#2a6a9a' : '#9a5a2a', 1.8, .4); }
    if (D.kind === 'oficina') { glow(0, 4.4, 6, '#ffb060', 3.4, .42 + Math.sin(t * 6) * .02); glow(-4, 3, 9, '#ff9a4a', 2, .3); glow(4, 3, 9, '#ff9a4a', 2, .3); }
    if (D.kind === 'fundicao') for (const X of [-5, 0, 5.4]) { glow(X, 1.6, 11.6, '#ff7a2a', 3.4, .5 + Math.sin(t * 5 + X) * .07); glow(X, 0, 10, '#a83a1a', 3, .4); }
    g.globalCompositeOperation = 'source-over';
    // poeira, brasas e névoa
    for (let n = 0; n < 34; n++) { const p = (t * (.05 + n % 5 * .012) + n * .137) % 1, q = Arena.at(((n * 2.9) % 12) - 6 + Math.sin(t + n) * .3, D.kind === 'rua' ? 3.4 - p * 3.4 : p * 4.5, 1 + (n * 1.7) % 9); if (q.d < 1) continue; g.globalAlpha = Math.sin(p * 3.14) * .8; const z = clamp(q.s * .025, 1, 4) | 0; R(g, D.kind === 'rua' ? (n % 2 ? '#d88a4a' : '#a85a3a') : D.kind === 'fundicao' ? (n % 2 ? '#ffb84a' : '#ff6a2a') : '#ffe0a0', q.x, q.y, D.kind === 'rua' ? z + 1 : z, z); } g.globalAlpha = 1;
  };
  let vig = null; Arena.over = (g, w, h) => { if (!vig || vig.width !== w || vig.height !== h) { vig = mk(w, h); const im = vig.g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x / w - .5) * 1.5, (y / h - .5) * 1.7), v = clamp((d - .56) * 1.5, 0, .72); im.data[(y * w + x) * 4 + 3] = Math.floor(v * 7 + BAYER[(y & 3) * 4 + (x & 3)] * .9) / 7 * 255; } vig.g.putImageData(im, 0, 0); } g.drawImage(vig, 0, 0); };
}
