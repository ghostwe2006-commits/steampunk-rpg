// Cenas ilustradas: título, introdução, catástrofe e fundos de combate.
const Scenes = {};
{
  const memo = {};
  const cached = (id, W, H, f) => { const k = id + W + 'x' + H; if (!memo[k]) { for (const q in memo) if (q.startsWith(id.replace(/\d+-$/, '')) && q !== k) delete memo[q]; const c = mk(W, H); f(c.g, W, H); memo[k] = c; } return memo[k]; };
  function towers(g, W, base, r, col, win, minH, maxH, dens) {
    let x = -10;
    while (x < W + 10) {
      const w = 18 + r() * 26 | 0, h = minH + r() * (maxH - minH) | 0, y = base - h, k = r();
      R(g, col, x, y, w, h + 200); R(g, shade(col, .12), x, y, 2, h);
      if (k < .3) { poly(g, col, [[x - 2, y], [x + w / 2, y - w * .9], [x + w + 2, y]]); R(g, col, x + w / 2, y - w * .9 - 8, 1, 9); }
      else if (k < .5) { ell(g, col, x + w / 2, y, w / 2, w / 2.4); R(g, col, x + w / 2 - 1, y - w / 2 - 8, 2, 12); }
      else if (k < .75) { R(g, col, x + 4, y - 16, 6, 18); R(g, col, x + 3, y - 18, 8, 3); if (w > 28) { R(g, col, x + 16, y - 10, 5, 12); R(g, col, x + 15, y - 12, 7, 3); } }
      else gear(g, x + w / 2, y, w * .36, r(), shade(col, .1), 10);
      for (let j = y + 6; j < base + 60; j += 8) for (let i = x + 4; i < x + w - 4; i += 6) if (r() < dens) R(g, pick(r, win), i, j, 2, 4);
      x += w + (r() * 5 | 0) - 1;
    }
  }
  function cloud(g, x, y, s, c) { for (const [a, b, w, h] of [[0, 0, 26, 4], [-14, 2, 18, 3], [16, 2, 22, 3], [4, -3, 14, 4]]) ell(g, c, x + a * s, y + b * s, w * s, h * s); }
  Scenes.airship = cached('ship', 92, 46, g => { const c = g.canvas; for (let j = 0; j < 24; j++) { const w = Math.sqrt(1 - ((j - 12) / 12) ** 2) * 42; R(g, shade('#a8584a', .25 - Math.abs(j - 7) * .045), 46 - w, 3 + j, w * 2, 1); } for (const x of [22, 36, 52, 68]) R(g, '#6a2f34', x, 4, 1, 22); R(g, '#d29a45', 5, 14, 82, 2); poly(g, '#6a2f34', [[2, 4], [12, 11], [12, 18], [2, 25]]); R(g, '#5a3622', 30, 30, 32, 8); R(g, '#8f5c36', 30, 30, 32, 2); for (let i = 33; i < 60; i += 6) R(g, '#ffd76a', i, 33, 3, 3); for (const x of [32, 45, 58]) R(g, '#2b1a26', x, 26, 1, 4); gear(g, 25, 34, 4, 0, '#d29a45', 6); outline(c); });

  // tear: 0 a 1, quanto a ruptura já se abriu no céu
  Scenes.skyline = (g, W, H, t, tear = 0) => {
    const hz = H * .72 | 0, r = rng(4), night = tear > 0;
    g.drawImage(cached(night ? 'skN' : 'sk', W, H, (q) => { skyBands(q, night ? ['#0d0b22', '#1a1238', '#3a1a52', '#7a2458', '#c0405a', '#f08060'] : ['#191636', '#2c2052', '#5a2f6a', '#a04468', '#e2745a', '#ffb56a', '#ffe0a0'], W, hz + 20); for (let i = 0; i < W * .3; i++) R(q, i % 4 ? '#8a7ab8' : '#fff', r() * W, r() * H * .32, 1, 1); if (!night) { ell(q, '#ffc070', W * .7, hz - 22, 30, 30); ell(q, '#ffe8b0', W * .7, hz - 22, 25, 25); } }), 0, 0);
    for (let i = 0; i < 6; i++) cloud(g, ((i * 131 + t * (2 + i % 3)) % (W + 120)) - 60, H * (.14 + (i % 4) * .1), 1 + (i % 3) * .3, night ? '#4a1f56' : ['#7a3a6e', '#c05a68', '#e88a66'][i % 3]);
    g.drawImage(cached(night ? 'farN' : 'far', W, H, q => { const a = rng(8); towers(q, W, hz, a, night ? '#4a2350' : '#8a4468', ['#ffb870', '#ff9a5a'], 20, 84, .12); }), 0, 0);
    if (tear > 0) {
      const cx = W * .52, cy = H * .3, a = rng(66), n = 22, L = Math.min(W * .48, 260) * tear, wd = (6 + 34 * tear * tear) * (1 + Math.sin(t * 7) * .06), up = [], dn = [];
      for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, x = cx + u * L, y = cy + u * 34 * -1 + (a() - .5) * 26, w = wd * (1 - Math.abs(u)) * (.6 + a() * .7) + 1; up.push([x, y - w]); dn.unshift([x, y + w]); }
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * tear; const gl = lightSprite('#c04ad8', Math.round(80 + 100 * tear)); g.drawImage(gl, cx - gl.width / 2, cy - gl.height / 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const grow = (p, k) => p.map(([x, y]) => [cx + (x - cx) * (1 + k * .01), y + Math.sign(y - (cy - (x - cx) / L * 34)) * k]);
      poly(g, '#ff5ac8', grow([...up, ...dn], 4)); poly(g, '#7ef0ff', grow([...up, ...dn], 2)); poly(g, '#120820', [...up, ...dn]);
      for (let i = 0; i < 26 * tear; i++) { const u = a() * 1.4 - .7, y = cy - u * 34 + (a() - .5) * wd; R(g, pick(a, ['#7ef0ff', '#ff5ac8', '#fff', '#8a6af0']), cx + u * L + Math.sin(t * 2 + i) * 3, y, 2, 2); }
      for (let i = 0; i < 7; i++) if (Math.sin(t * 9 + i * 4) > .35) { let x = cx + (i / 6 * 2 - 1) * L * .8, y = cy - (i / 6 * 2 - 1) * 34; const b = rng((t * 9 | 0) + i * 50); for (let k = 0; k < 9; k++) { const X = x + (b() - .5) * 22, Y = y + 6 + b() * 10; if (Y > hz) break; line(g, k % 2 ? '#fff' : '#d8a0ff', x, y, X, Y); x = X; y = Y; } }
    }
    g.drawImage(cached(night ? 'midN' : 'mid', W, H, q => { const a = rng(15); towers(q, W, hz + 12, a, night ? '#2b1638' : '#4f2c56', ['#ffd070', '#ffb050', '#7ef0ff'], 18, 62, .3); }), 0, 0);
    if (!night) { const x = ((t * 7) % (W + 200)) - 100; g.drawImage(Scenes.airship, x, H * .2 + Math.sin(t * .8) * 3 | 0); }
    if (tear > .35) { const a = rng(91); for (let i = 0; i < 34; i++) { const s = 2 + a() * 9 * tear, y = hz - ((t * (10 + a() * 22) + a() * 200) % (H * .6)) * tear; R(g, i % 3 ? '#1d0f2a' : '#5a2a5a', a() * W, y, s, s * .7); } }
    g.drawImage(cached(night ? 'nearN' : 'near', W, H, q => { const a = rng(23); towers(q, W, H * .9, a, night ? '#150b20' : '#2a1836', ['#ffc45e', '#ffdf90', '#ff9a4a'], 16, 52, .34); }), 0, 0);
    for (let i = 0; i < 5; i++) { const sx = (i + .5) * W / 5 + 9; for (let k = 0; k < 7; k++) { const a = (t * .25 + k / 7 + i * .13) % 1; g.globalAlpha = (1 - a) * .3; ell(g, night ? '#7a3a6a' : '#d8a0a0', sx + a * 34, H * .8 - a * 74, 3 + a * 11, 2 + a * 8); } } g.globalAlpha = 1;
  };
  Scenes.rail = (g, W, H) => { // mirante em primeiro plano
    const y = H - 34; R(g, '#0d0716', 0, H - 8, W, 8); R(g, '#1d1228', 0, y, W, 5); R(g, '#5a3a4a', 0, y, W, 1); R(g, '#1d1228', 0, y + 14, W, 2); for (let x = -6; x < W; x += 26) { R(g, '#1d1228', x, y - 5, 5, 40); ell(g, '#1d1228', x + 2.5, y - 7, 4, 4); R(g, '#7a4a5a', x, y - 5, 1, 34); }
  };
  Scenes.train = (g, W, H, t) => {
    const hz = H * .6 | 0;
    g.drawImage(cached('tr', W, H, q => { skyBands(q, ['#3a2f66', '#74447a', '#c25f6c', '#f09a62', '#ffd48a'], W, H); ell(q, '#fff0c0', W * .3, hz - 26, 24, 24); const a = rng(5); for (const [c, h, o] of [['#a85a72', 60, 0], ['#7a4468', 38, 20]]) { let x = -30; while (x < W + 40) { const w = 60 + a() * 70, k = h * (.6 + a() * .6); poly(q, c, [[x, hz + 26 + o], [x + w * .5, hz - k + 26 + o * .6], [x + w, hz + 26 + o]]); x += w * .55; } } R(q, '#4a3058', 0, hz + 24, W, H); for (let i = 0; i < W * 1.2; i++) { const y = hz + 26 + a() * (H - hz); ell(q, pick(a, ['#5a3a62', '#3f2a4e', '#6e4666', '#8a5262']), a() * W, y, 6 + a() * 9, 3 + a() * 4); } }), 0, 0);
    for (let i = 0; i < 4; i++) cloud(g, ((i * 170 - t * 4) % (W + 160) + W + 160) % (W + 160) - 80, H * (.1 + i * .09), 1.2, i % 2 ? '#e0846c' : '#a8587a');
    const by = hz + 8, off = (t * 60) % 80; for (let x = -off - 80; x < W + 80; x += 80) { R(g, '#5a3a3f', x, by, 14, H); R(g, '#7a4f4c', x, by, 4, H); for (let y = by + 6; y < H; y += 6) R(g, '#472c36', x, y, 14, 1); for (let i = 0; i < 66; i++) { const h = Math.sqrt(1 - ((i - 33) / 33) ** 2) * 30; R(g, '#6a444a', x + 14 + i, by, 1, 36 - h); } } R(g, '#8f5f56', 0, by - 4, W, 5); R(g, '#c98a66', 0, by - 4, W, 1); R(g, '#3a2630', 0, by - 6, W, 2);
    const tr = Scenes._tr || (Scenes._tr = Props.train(3)), x = W * .5 - 210 + Math.sin(t * .4) * 18 | 0; for (let k = 0; k < 14; k++) { const a = (t * .5 + k / 14) % 1; g.globalAlpha = (1 - a) * .75; ell(g, k % 2 ? '#f0d0c0' : '#c8a0a8', x + 402 - a * 230, by - 74 - Math.sin(a * 2) * 34, 5 + a * 20, 4 + a * 14); } g.globalAlpha = 1; g.drawImage(tr, x, by - 75 + (Math.sin(t * 16) > .6 ? 1 : 0));
  };
  Scenes.mural = (g, W, H, t) => {
    g.drawImage(cached('mu', W, H, q => { bricks(q, 0, 0, W, H, '#4a4460', rng(2)); for (let i = 0; i < 260; i++) R(q, 'rgba(12,6,24,.25)', rng(i)() * W, rng(i + 999)() * H, 9, 3); for (let k = 0; k < 16; k++) { q.fillStyle = 'rgba(8,4,20,.05)'; q.fillRect(0, 0, k * 6, H); q.fillRect(W - k * 6, 0, k * 6, H); } }), 0, 0);
    const cx = W / 2, cy = H * .4, Q = Math.min(W * .36, H * .3, 104), pul = i => .6 + Math.sin(t * 1.6 + i * 1.3) * .4;
    for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283 + t * .04; R(g, i % 6 ? '#8a6434' : '#ffd890', cx + Math.cos(a) * Q, cy + Math.sin(a) * Q * .92, i % 6 ? 2 : 3, 2); } for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 - t * .1; R(g, '#a5783e', cx + Math.cos(a) * Q * .4, cy + Math.sin(a) * Q * .37, 2, 2); }
    const E = [['#b48aff', 0], ['#5fdcff', 1], ['#ffe08a', 2], ['#ff4a5a', 3], ['#a8b8a0', 4]];
    for (const [c, i] of E) {
      const a = -Math.PI / 2 + i * 6.2832 / 5, x = Math.round(cx + Math.cos(a) * Q), y = Math.round(cy + Math.sin(a) * Q * .92), dk = shade(c, -.5); line(g, '#7a5a34', cx + Math.cos(a) * Q * .42, cy + Math.sin(a) * Q * .39, x, y);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .45 * pul(i); const l = lightSprite(c, 44); g.drawImage(l, x - 44, y - 44); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      ell(g, '#1b1126', x, y, 20, 20); ell(g, '#c98f3c', x, y, 19, 19); ell(g, '#2a2040', x, y, 17, 17);
      if (i === 0) for (let k = 0; k < 46; k++) { const b = k / 46 * 11 + t, q = k * .28; R(g, k > 30 ? '#e8d8ff' : c, x + Math.cos(b) * q, y + Math.sin(b) * q, 2, 2); }
      if (i === 1) { poly(g, dk, [[x, y - 13], [x + 8, y - 2], [x + 4, y + 12], [x - 4, y + 12], [x - 8, y - 2]]); poly(g, c, [[x, y - 12], [x + 1, y + 11], [x - 4, y + 11], [x - 7, y - 2]]); R(g, '#fff', x - 3, y - 4, 1, 5); }
      if (i === 2) { poly(g, c, [[x - 13, y], [x, y - 8], [x + 13, y], [x, y + 8]]); ell(g, '#2a2040', x, y, 6, 6); ell(g, '#fff4d0', x, y, 3, 3); }
      if (i === 3) { poly(g, c, [[x, y - 13], [x + 7, y + 2], [x - 7, y + 2]]); ell(g, c, x, y + 4, 7, 7); R(g, '#ffc0c0', x - 4, y + 3, 2, 4); }
      if (i === 4) { ell(g, c, x, y - 3, 9, 8); R(g, c, x - 5, y + 3, 10, 7); ell(g, '#1b1126', x - 4, y - 2, 2, 3); ell(g, '#1b1126', x + 4, y - 2, 2, 3); for (const k of [-3, 0, 3]) R(g, '#1b1126', x + k, y + 6, 1, 4); }
    }
  };
  Scenes.luminise = (g, W, H, t) => {
    g.drawImage(cached('lu', W, H, q => { skyBands(q, ['#101428', '#1a2640', '#28405c', '#4a5a66'], W, H); bricks(q, 0, H * .72, W, H, '#3a3448', rng(6)); for (const y of [16, 30]) pipeH(q, 0, y, W); for (let x = 20; x < W; x += 92) pipeV(q, x, 30, H, '#8a5a3a'); }), 0, 0);
    const cx = W / 2, cy = H * .38; gear(g, cx - 92, cy + 10, 44, t * .5, '#a5702c', 14); gear(g, cx + 94, cy - 4, 52, -t * .42, '#a5702c', 16); gear(g, cx - 40, cy - 52, 22, -t, '#8d8494', 10); gear(g, cx + 40, cy + 58, 24, t * .9, '#8d8494', 10);
    R(g, '#1b1126', cx - 28, cy + 44, 56, H); R(g, '#7a4d1e', cx - 26, cy + 46, 52, H); R(g, '#d29a45', cx - 26, cy + 46, 52, 3);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6 + Math.sin(t * 2) * .15; const l = lightSprite('#3fb8e8', 120); g.drawImage(l, cx - 120, cy - 120); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const y = cy + Math.sin(t * 1.4) * 3 | 0;
    poly(g, '#124a6e', [[cx, y - 52], [cx + 26, y - 8], [cx + 14, y + 40], [cx - 14, y + 40], [cx - 26, y - 8]]); poly(g, '#3fb8e8', [[cx, y - 50], [cx + 7, y - 6], [cx, y + 38], [cx - 13, y + 38], [cx - 24, y - 8]]); poly(g, '#a8f0ff', [[cx - 1, y - 46], [cx + 5, y - 6], [cx - 20, y - 8]]); poly(g, '#fff', [[cx - 3, y - 32], [cx - 1, y - 12], [cx - 12, y - 12]]); poly(g, '#1f7aa8', [[cx + 7, y - 6], [cx + 24, y - 8], [cx + 13, y + 38], [cx + 1, y + 38]]);
    for (let i = 0; i < 26; i++) { const a = (t * .2 + i / 26) % 1; R(g, i % 3 ? '#7ef0ff' : '#fff', cx + Math.sin(i * 9 + t) * 70 * a, cy + 40 - a * 120, 2, 2); }
  };
  Scenes.black = (g, W, H, t) => { R(g, '#07040c', 0, 0, W, H); for (let i = 0; i < 40; i++) { const a = (t * .06 + i * .37) % 1; g.globalAlpha = Math.sin(a * 3.14) * .5; R(g, i % 5 ? '#6a5a70' : '#d08a5a', (i * 97) % W, H - a * H, 2, 2); } g.globalAlpha = 1; };
  // fundos de combate
  Scenes.battle = (g, W, H, t, kind, fl = H * .46 | 0) => {
    g.drawImage(cached('b' + kind + fl + '-', W, H, q => {
      const a = rng(12);
      if (kind === 'oficina') {
        bricks(q, 0, 0, W, fl, '#6a4a40', a); for (let x = -10; x < W; x += 96) { R(q, '#3a2630', x, 0, 9, fl); R(q, '#6a4838', x, 0, 3, fl); } pipeH(q, 0, 12, W); pipeH(q, 0, 22, W, '#8d8494'); for (let x = 30; x < W; x += 96) { windowArt(q, x, 34, 22, 36, true, a); q.drawImage(Props.shelf(x), x + 32, fl - 48); } for (let x = 6; x < W; x += 140) gear(q, x + 80, 46, 14, x, '#a5702c', 10);
        for (let y = fl, j = 0; y < H; y += 9 + j, j++) for (let x = -(j % 2) * 30; x < W; x += 60) { R(q, pick(a, ['#7a5238', '#84592f', '#8f5f3a', '#6f4a30']), x, y, 59, 8 + j); R(q, '#a9713f', x, y, 59, 1); } q.drawImage(Props.bench2(), 14, fl - 22); q.drawImage(Props.barrel(), W - 40, fl - 10); q.drawImage(Props.crate(), W - 64, fl - 12);
      } else if (kind === 'rua') {
        skyBands(q, ['#14122c', '#241c44', '#4a2c5c', '#8a4460'], W, fl); let x = -30, i = 0; while (x < W) { const b = building({ w: 110, wallH: 74, roofH: 34, wall: ['#7a5a68', '#6a5a78', '#8a6058'][i % 3], roof: ['#3b4a5e', '#4a3852', '#38505a'][i % 3], floors: 2, door: 46, cols: 4, lit: .75, seed: 80 + i, flowers: 1 }); q.drawImage(b.img, x, fl - b.img.height + 6); x += 116; i++; }
        for (let y = fl + 6, j = 0; y < H; y += 5 + (j >> 2), j++) for (let x = (j % 2) * -7; x < W; x += 13 + j) { const c = pick(a, GROUND.s); R(q, c, x, y, 12 + j, 4 + (j >> 2)); R(q, shade(c, .16), x, y, 11 + j, 1); } R(q, '#8f8792', 0, fl + 1, W, 5); R(q, '#c8bcc4', 0, fl + 1, W, 1); for (let x = 26; x < W; x += 170) q.drawImage(Props.lamp(x % 2), x, fl - 40);
      } else {
        bricks(q, 0, 0, W, fl, '#4a3440', a); for (let x = 10; x < W; x += 130) { R(q, '#1b1126', x, 26, 74, fl - 26); ell(q, '#1b1126', x + 37, 28, 37, 20); R(q, '#ff7a2a', x + 6, 34, 62, fl - 34); ell(q, '#ff7a2a', x + 37, 34, 31, 15); R(q, '#ffb84a', x + 14, 56, 46, fl - 56); R(q, '#ffe49a', x + 22, 76, 30, fl - 76); for (let i = 6; i < 70; i += 12) R(q, '#2b1a26', x + i, 22, 3, fl - 22); } pipeH(q, 0, 8, W); pipeH(q, 0, 17, W, '#8d8494'); for (let x = 96; x < W; x += 130) pipeV(q, x, 0, fl);
        for (let y = fl, j = 0; y < H; y += 12 + j * 2, j++) for (let x = -(j % 2) * 20; x < W; x += 44 + j * 4) { const c = pick(a, GROUND.m); R(q, c, x, y, 43 + j * 4, 11 + j * 2); R(q, shade(c, .2), x, y, 43 + j * 4, 1); R(q, '#85859a', x + 3, y + 3); R(q, '#85859a', x + 38 + j * 4, y + 3); } R(q, '#e8c35a', 0, fl, W, 3); for (let x = 0; x < W; x += 14) R(q, '#2b2433', x, fl, 7, 3);
      }
      q.globalCompositeOperation = 'multiply'; for (let i = 0; i < 14; i++) R(q, '#f0e8f4', 0, fl + i * i * .8, W, H); q.globalCompositeOperation = 'source-over';
    }), 0, 0);
    if (kind === 'fundicao') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .28 + Math.sin(t * 5) * .06; for (let x = 47; x < W; x += 130) { const l = lightSprite('#ff7a2a', 90); g.drawImage(l, x - 90, fl - 100); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 30; i++) { const a = (t * .2 + i * .31) % 1; g.globalAlpha = 1 - a; R(g, i % 2 ? '#ffb84a' : '#ff6a2a', (i * 71 + Math.sin(t + i) * 9) % W, H - a * H, 2, 2); } g.globalAlpha = 1; }
  };
}

/* ---------- Inimigos ---------- */
const Foes = {
  automato(t, hurt) { // boneco de treino
    const c = mk(76, 92), g = c.g, b = Math.sin(t * 3) * 1.5 | 0, br = '#c0803c', d = shade(br, -.4), l = shade(br, .35), st = '#7d7a90';
    R(g, shade(st, -.4), 22, 62, 9, 20); R(g, st, 22, 62, 4, 20); R(g, shade(st, -.4), 45, 62, 9, 20); R(g, st, 45, 62, 4, 20); R(g, d, 16, 80, 18, 9); R(g, br, 16, 80, 18, 4); R(g, d, 42, 80, 18, 9); R(g, br, 42, 80, 18, 4);
    for (let i = 0; i < 40; i++) { const h = Math.sqrt(1 - ((i - 20) / 22) ** 2) * 19; R(g, shade(br, .3 - Math.abs(i - 12) * .026), 18 + i, 46 - h + b, 1, h * 2); } R(g, d, 18, 58 + b, 40, 3); R(g, l, 20, 31 + b, 30, 1); ell(g, '#1b1126', 38, 46 + b, 10, 10); ell(g, '#fff0c4', 38, 46 + b, 8, 8); line(g, '#c03a2a', 38, 46 + b, 38 + Math.cos(t * 2) * 6, 41 + b, 2); for (let i = 0; i < 7; i++) R(g, '#1b1126', 38 + Math.cos(3.4 + i * .42) * 7, 46 + b + Math.sin(3.4 + i * .42) * 7, 1, 1);
    R(g, d, 27, 8 + b, 24, 19); R(g, br, 27, 8 + b, 20, 17); R(g, l, 27, 8 + b, 20, 2); R(g, '#1b1126', 28, 14 + b, 19, 7); R(g, hurt ? '#ff5a4a' : '#7ef0ff', 31, 15 + b, 5, 5); R(g, hurt ? '#ff5a4a' : '#7ef0ff', 40, 15 + b, 5, 5); R(g, '#fff', 32, 16 + b, 2, 2); R(g, '#fff', 41, 16 + b, 2, 2); R(g, st, 36, 2 + b, 5, 6); ell(g, '#e0a83f', 38.5, 2 + b, 3, 2);
    gear(g, 14, 38 + b, 9, t, '#d29a45', 8); gear(g, 62, 38 + b, 9, -t, '#d29a45', 8); R(g, st, 6, 44 + b, 7, 20); R(g, shade(st, .3), 6, 44 + b, 2, 20); R(g, st, 63, 44 + b, 7, 20); ell(g, d, 9, 67 + b, 8, 7); ell(g, br, 8, 66 + b, 7, 6); ell(g, d, 67, 67 + b, 8, 7); ell(g, br, 66, 66 + b, 7, 6); return outline(c);
  },
  cao(t, hurt) { // vigia de latão
    const c = mk(84, 60), g = c.g, k = '#a8683a', d = shade(k, -.45), l = shade(k, .35), s = Math.sin(t * 5), e = '#ff4ad0';
    for (const [x, q] of [[52, s], [22, -s]]) { line(g, d, x, 34, x + q * 3, 46, 4); line(g, d, x + q * 3, 46, x - 3, 56, 3); R(g, d, x - 6, 55, 8, 3); } for (const [x, q] of [[60, -s], [30, s]]) { line(g, k, x, 34, x + q * 3, 46, 5); line(g, k, x + q * 3, 46, x - 3, 56, 4); R(g, '#7d7a90', x - 7, 55, 10, 3); gear(g, x + 2, 35, 6, t, '#d29a45', 7); }
    ell(g, d, 45, 28, 26, 11); ell(g, k, 44, 26, 25, 10); ell(g, l, 40, 21, 15, 3); for (const x of [34, 44, 54]) { R(g, d, x, 17, 2, 20); R(g, '#ffd68a', x, 20); R(g, '#ffd68a', x, 30); } line(g, '#7d7a90', 68, 22, 80, 10 + s * 3, 2); ell(g, '#d29a45', 80, 9 + s * 3, 2, 2);
    ell(g, d, 18, 19, 13, 11); ell(g, k, 17, 18, 12, 10); poly(g, k, [[22, 9], [27, 0], [30, 12]]); poly(g, d, [[25, 9], [28, 2], [30, 12]]); poly(g, d, [[2, 18], [14, 14], [14, 28], [4, 27]]); poly(g, k, [[2, 17], [14, 13], [14, 22], [3, 22]]); for (let i = 3; i < 14; i += 3) poly(g, '#e6dfe4', [[i, 22], [i + 3, 22], [i + 1, 26]]); ell(g, '#1b1126', 17, 14, 4, 4); ell(g, hurt ? '#fff' : e, 17, 14, 3, 3); R(g, '#fff', 16, 13, 1, 1); line(g, e, 36, 25, 42, 22); line(g, e, 42, 22, 48, 27); line(g, e, 48, 27, 58, 23); return outline(c);
  },
  colosso(t, hurt, rage) { // máquina de carga da fundição
    const W = 158, H = 164, c = mk(W, H), g = c.g, b = Math.sin(t * 1.8) * 2 | 0, st = '#5a566e', k = '#8f4f38', br = '#d29a45', e = rage ? '#ff4ad0' : '#ff9a3a', e2 = rage ? '#ffc0f0' : '#ffe49a';
    for (const x of [46, 88]) { R(g, shade(st, -.4), x, 104, 24, 46); R(g, st, x, 104, 15, 46); R(g, shade(st, .3), x, 104, 3, 46); gear(g, x + 12, 124, 11, t * .5, br, 9); R(g, shade(k, -.4), x - 10, 146, 42, 16); R(g, k, x - 10, 146, 42, 8); R(g, shade(k, .3), x - 10, 146, 42, 2); }
    for (const x of [52, 98]) { R(g, '#3a3346', x, 2, 13, 34); R(g, '#6a607a', x, 2, 4, 34); R(g, br, x - 2, 1, 17, 4); }
    for (let i = 0; i < 88; i++) { const h = Math.sqrt(1 - ((i - 44) / 48) ** 2) * 44; R(g, shade(k, .28 - Math.abs(i - 26) * .011), 35 + i, 72 - h + b, 1, h * 2); } for (const y of [40, 62, 98]) { const w = Math.sqrt(1 - ((y - 72) / 48) ** 2) * 44; R(g, '#3a2630', 79 - w, y + b, w * 2, 4); for (let x = 79 - w + 4; x < 79 + w - 2; x += 8) R(g, '#ffd68a', x, y + 1 + b, 2, 2); }
    R(g, '#1b1126', 54, 70 + b, 50, 24); R(g, shade(e, -.25), 56, 72 + b, 46, 20); R(g, e, 58, 78 + b, 42, 14); for (let i = 0; i < 6; i++) { const h = 6 + Math.sin(t * 8 + i * 2) * 4; R(g, e2, 60 + i * 7, 92 - h + b, 4, h); } for (let x = 60; x < 102; x += 8) R(g, '#1b1126', x, 70 + b, 3, 24);
    R(g, '#3a3346', 60, 26 + b, 38, 26); R(g, st, 60, 26 + b, 32, 24); R(g, shade(st, .35), 60, 26 + b, 32, 2); R(g, '#1b1126', 60, 34 + b, 36, 9); ell(g, hurt ? '#fff' : e, 70, 38 + b, 5, 4); ell(g, e2, 69, 37 + b, 2, 2); ell(g, hurt ? '#fff' : e, 87, 38 + b, 5, 4); ell(g, e2, 86, 37 + b, 2, 2); for (let x = 63; x < 94; x += 5) R(g, '#1b1126', x, 46 + b, 2, 5);
    const a = Math.sin(t * 1.8 + 1) * 3 | 0; for (const s of [-1, 1]) { const x = 79 + s * 50; ell(g, '#3a3346', x, 52 + b, 17, 15); ell(g, st, x - 1, 50 + b, 15, 13); ell(g, shade(st, .3), x - 5, 45 + b, 6, 4); gear(g, x, 52 + b, 9, s * t * .6, br, 8); R(g, '#3a3346', x + s * 6 - 7, 62 + b, 15, 40 + a * s); R(g, '#8d8494', x + s * 6 - 5, 62 + b, 5, 40 + a * s); pipeV(g, x + s * 6 + 2, 60 + b, 36 + a * s); const y = 106 + a * s + b; ell(g, shade(k, -.4), x + s * 6, y, 17, 14); ell(g, k, x + s * 6 - 1, y - 1, 15, 12); R(g, br, x + s * 6 - 14, y - 6, 28, 3); for (const q of [-9, 0, 9]) { R(g, '#3a3346', x + s * 6 + q - 3, y + 9, 7, 13); R(g, st, x + s * 6 + q - 3, y + 9, 3, 12); } }
    if (rage) { const r = rng(4); for (let i = 0; i < 7; i++) { let x = 42 + r() * 74, y = 40 + r() * 60 + b; for (let j = 0; j < 4; j++) { const X = x + (r() - .5) * 18, Y = y + (r() - .3) * 12; line(g, j % 2 ? '#7ef0ff' : '#ff4ad0', x, y, X, Y); x = X; y = Y; } } } return outline(c);
  },
};
