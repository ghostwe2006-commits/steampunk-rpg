// Personagens de costas, em tamanho e proporção de pessoa adulta, para a câmera de combate.
const FW = 150, FH = 280, FX = 70, FY = 272; // tela da figura e ponto dos pés
CAST.hero.arma = 'sabre'; CAST.darian.arma = 'chave'; CAST.elyra.arma = 'cajado';
const FIG = {};
{
  // membro com volume: luz à esquerda, sombra à direita
  const limb = (g, c, x0, y0, x1, y1, w0, w1) => {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), q = (k0, k1, col) => poly(g, col, [[x0 + nx * w0 * k0, y0 + ny * w0 * k0], [x1 + nx * w1 * k0, y1 + ny * w1 * k0], [x1 + nx * w1 * k1, y1 + ny * w1 * k1], [x0 + nx * w0 * k1, y0 + ny * w0 * k1]]);
    const s = nx < 0 ? 1 : -1; ell(g, c, x0, y0, w0, w0); ell(g, c, x1, y1, w1, w1); q(-1, 1, c); q(-s, -s * .25, shade(c, -.32)); q(s * .55, s, shade(c, .2));
  };
  const hand = (g, c, x, y) => { ell(g, shade(c, -.25), x + 1, y + 1, 5, 5); ell(g, c, x, y, 5, 5); ell(g, shade(c, .25), x - 1, y - 1, 2, 2); };
  function weapon(g, k, x, y, a) { // ângulo a: direção da ponta
    const cs = Math.cos(a), sn = Math.sin(a), at = d => [x + cs * d, y + sn * d], ln = (d0, d1, w, c) => { const [a0, b0] = at(d0), [a1, b1] = at(d1), nx = -sn * w, ny = cs * w; poly(g, c, [[a0 + nx, b0 + ny], [a1 + nx, b1 + ny], [a1 - nx, b1 - ny], [a0 - nx, b0 - ny]]); };
    if (k === 'sabre') { ln(-11, 6, 2.5, '#5a3622'); ln(5, 9, 7, '#8a5a1e'); ln(5, 8, 6, '#e0a83f'); ln(8, 62, 3.4, '#6f7a96'); ln(8, 60, 1.6, '#e6eef8'); ln(12, 46, .8, '#8a6af0'); const [p, q] = at(66); ln(60, 68, 1.4, '#c8d4e8'); R(g, '#fff', p, q, 1, 1); const [m, n] = at(7); ell(g, '#8a6af0', m, n, 2.5, 2.5); }
    if (k === 'chave') { ln(-14, 46, 4, '#565268'); ln(-14, 46, 1.6, '#a39fb8'); ln(-15, -8, 5, '#a83f35'); ln(-4, 6, 5, '#5a3622'); const [m, n] = at(52); ell(g, '#565268', m, n, 12, 12); ell(g, '#8d8aa2', m - 1, n - 1, 10, 10); const [p, q] = at(62); ell(g, '#1b1126', p, q, 6, 6); gear(g, m, n, 6, a, '#d29a45', 8); }
    if (k === 'cajado') { ln(-46, 58, 2.6, '#5a3622'); ln(-46, 58, 1, '#a9713f'); for (const d of [-30, 10, 44]) ln(d, d + 4, 4, '#d29a45'); const [m, n] = at(68), P = (u, v) => [m + cs * u - sn * v, n + sn * u + cs * v]; poly(g, '#8a5a1e', [P(-12, 0), P(-4, 11), P(8, 13), P(-2, 0), P(8, -13), P(-4, -11)]); poly(g, '#1f6f96', [P(-9, 0), P(0, 7), P(15, 0), P(0, -7)]); poly(g, '#7ef0ff', [P(-8, 0), P(0, 4), P(14, 0), P(0, -3)]); poly(g, '#e8fdff', [P(-3, 0), P(1, 2), P(9, 0)]); }
  }
  // poses: parado, corre1, corre2, golpe1 (arma erguida), golpe2 (corte), magia, guarda
  const POSE = {
    parado: { r: [96, 78, 104, 104], l: [40, 82, 36, 108], a: -1.15 }, corre1: { r: [98, 76, 112, 66], l: [38, 80, 28, 96], a: -.9, leg: 1, up: -4 }, corre2: { r: [96, 82, 106, 98], l: [40, 78, 30, 72], a: -.5, leg: 2, up: -4 },
    golpe1: { r: [104, 40, 96, 16], l: [44, 74, 58, 62], a: -2.3 }, golpe2: { r: [102, 78, 78, 96], l: [40, 78, 48, 100], a: 2.75, leg: 1, up: 4 }, magia: { r: [104, 48, 118, 24], l: [38, 66, 24, 44], a: -1.75 }, guarda: { r: [98, 70, 84, 52], l: [42, 72, 58, 54], a: -2.7, up: 5 },
  };
  function draw(p, pose, k, rim) {
    const c = mk(FW, FH), g = c.g; g.translate(0, 66); const P = POSE[pose], cx = FX, up = P.up || 0, br = Math.round(k * .8), Y = v => v + up + br;
    const co = p.coat, cD = shade(co, -.34), cDD = shade(co, -.55), cL = shade(co, .18), pn = p.pants || shade(p.skirt, -.3), bt = p.boots, sway = k * 3 + (P.leg ? -7 : 0), w = p.arma, apr = p.arma === 'chave';
    const armR = front => { const [ex, ey, hx, hy] = P.r; if (w) weapon(g, w, hx, Y(hy), P.a); limb(g, apr ? p.shirt : co, 90, Y(56), ex, Y(ey), 8, 7); limb(g, apr ? p.skin : co, ex, Y(ey), hx, Y(hy), 6.5, 5); if (!apr) { const a = Math.atan2(hy - ey, hx - ex); limb(g, '#4a2d22', hx - Math.cos(a) * 9, Y(hy) - Math.sin(a) * 9, hx - Math.cos(a) * 4, Y(hy) - Math.sin(a) * 4, 6, 6); } else limb(g, '#4a3028', lerp(ex, hx, .5), Y(lerp(ey, hy, .5)), lerp(ex, hx, .8), Y(lerp(ey, hy, .8)), 6, 6); hand(g, apr ? '#6b4630' : p.skin, hx, Y(hy)); };
    const raised = P.r[3] < 60; if (raised) armR();
    // pernas
    const foot = (x, y, s) => { poly(g, shade(bt, -.3), [[x - 8, y - 30], [x + 8, y - 30], [x + 9, y - 4], [x + 11 * s, y], [x - 9, y]]); poly(g, bt, [[x - 8, y - 30], [x + 3, y - 30], [x + 4, y], [x - 9, y]]); R(g, shade(bt, .25), x - 7, y - 28, 2, 24); R(g, '#d29a45', x - 8, y - 27, 16, 2); R(g, '#d29a45', x - 7, y - 14, 14, 1); R(g, '#17101c', x - 10, y - 3, 20, 3); };
    const LG = P.leg === 1 ? [[58, 150, 50, 206], [84, 146, 88, 184]] : P.leg === 2 ? [[56, 146, 52, 184], [84, 150, 92, 206]] : [[56, 152, 52, 206], [84, 152, 90, 206]];
    LG.forEach(([kx, ky, fx, fy], i) => { limb(g, i ? shade(pn, -.18) : pn, cx + (i ? 9 : -9), Y(112), kx, ky, 11, 9); limb(g, i ? shade(pn, -.18) : pn, kx, ky, fx, fy - 26, 8.5, 7); foot(fx, fy, 1); });
    // saia ou abas do casaco
    if (p.skirt) { const s = p.skirt; poly(g, shade(s, -.3), [[50, Y(98)], [92, Y(98)], [112 + sway, 184], [100 + sway, 190], [38 + sway, 190], [28 + sway, 182]]); poly(g, s, [[50, Y(98)], [82, Y(98)], [92 + sway, 189], [40 + sway, 190], [28 + sway, 182]]); for (const [a, b] of [[56, 42], [64, 58], [73, 74], [82, 92]]) { line(g, shade(s, -.45), a, Y(106), b + sway, 188, 2); line(g, shade(s, .22), a - 3, Y(110), b - 5 + sway, 186); } poly(g, '#d8a13f', [[29 + sway, 179], [39 + sway, 186], [100 + sway, 186], [111 + sway, 180], [111 + sway, 182], [100 + sway, 189], [39 + sway, 189], [29 + sway, 182]]); }
    else if (!apr) { const e = 166; poly(g, cD, [[50, Y(96)], [92, Y(96)], [104 + sway, e - 4], [86 + sway, e + 4], [72, Y(122)], [56 + sway, e + 6], [36 + sway, e - 2]]); poly(g, co, [[50, Y(96)], [71, Y(96)], [71, Y(120)], [55 + sway, e + 4], [37 + sway, e - 3]]); poly(g, shade(co, -.12), [[74, Y(100)], [86, Y(98)], [94 + sway, e - 2], [85 + sway, e + 2]]); line(g, cL, 53, Y(102), 42 + sway, e - 6, 2); line(g, cDD, 62, Y(104), 52 + sway, e, 1); line(g, cDD, 82, Y(104), 92 + sway, e - 4, 1); line(g, '#b07a35', 37 + sway, e - 3, 55 + sway, e + 4, 1); line(g, '#b07a35', 86 + sway, e + 2, 103 + sway, e - 5, 1); }
    else { poly(g, shade(p.apron, -.25), [[50, Y(100)], [58, Y(100)], [50 + sway * .5, 150], [42 + sway * .5, 146]]); poly(g, shade(p.apron, -.4), [[84, Y(100)], [92, Y(100)], [100 + sway * .5, 146], [90 + sway * .5, 150]]); }
    // braço esquerdo atrás
    { const [ex, ey, hx, hy] = P.l; limb(g, apr ? p.shirt : co, 51, Y(56), ex, Y(ey), 8, 7); limb(g, apr ? p.skin : co, ex, Y(ey), hx, Y(hy), 6.5, 5); hand(g, p.skin, hx, Y(hy)); if (!apr) { const a = Math.atan2(hy - ey, hx - ex); limb(g, '#4a2d22', hx - Math.cos(a) * 9, Y(hy) - Math.sin(a) * 9, hx - Math.cos(a) * 5, Y(hy) - Math.sin(a) * 5, 6, 6); } }
    // tronco
    const T0 = apr ? p.shirt : co, tD = shade(T0, -.3), tL = shade(T0, .18);
    poly(g, tD, [[60, Y(44)], [82, Y(44)], [97, Y(52)], [98, Y(62)], [90, Y(98)], [50, Y(98)], [43, Y(62)], [44, Y(52)]]); poly(g, T0, [[60, Y(44)], [74, Y(44)], [80, Y(60)], [77, Y(98)], [50, Y(98)], [43, Y(62)], [44, Y(52)]]); poly(g, tL, [[58, Y(46)], [66, Y(46)], [54, Y(58)], [51, Y(80)], [46, Y(64)], [46, Y(53)]]); line(g, tD, 71, Y(48), 70, Y(96)); line(g, shade(T0, -.42), 58, Y(66), 64, Y(92)); line(g, shade(T0, -.42), 86, Y(64), 82, Y(90));
    if (apr) { const s = p.apron; for (const [a, b, d, e] of [[50, 48, 86, 98], [90, 48, 54, 98]]) { line(g, shade(s, -.3), a, Y(b), d, Y(e), 5); line(g, shade(s, .1), a, Y(b), d, Y(e), 2); } ell(g, '#8a5a1e', 71, Y(76), 6, 6); gear(g, 71, Y(76), 5, 0, '#e0a83f', 8); }
    else if (p.skirt) { R(g, '#d8a13f', 56, Y(56), 1, 38); R(g, '#d8a13f', 85, Y(56), 1, 38); for (let y = 58; y < 94; y += 7) { line(g, '#e6d8b0', 67, Y(y), 75, Y(y + 5)); line(g, '#e6d8b0', 75, Y(y), 67, Y(y + 5)); } }
    else { line(g, '#3a2320', 48, Y(54), 88, Y(94), 5); line(g, '#7a4d2a', 48, Y(54), 88, Y(94), 2); R(g, '#e0a83f', 66, Y(72), 6, 6); R(g, '#3a2320', 68, Y(74), 2, 2); }
    // cinto e bolsas
    R(g, '#2f1c1c', 49, Y(96), 43, 7); R(g, '#6b4226', 49, Y(96), 43, 5); R(g, '#96633a', 49, Y(96), 34, 1); for (let x = 53; x < 90; x += 8) R(g, '#e0a83f', x, Y(98), 2, 2); for (const x of [51, 80]) { R(g, '#3a2320', x, Y(100), 12, 14); R(g, '#7a4d2a', x + 1, Y(101), 10, 12); R(g, '#96633a', x + 1, Y(101), 10, 4); R(g, '#e0a83f', x + 5, Y(104), 2, 3); } if (apr) { line(g, '#8d8aa2', 72, Y(100), 70, Y(120), 3); R(g, '#a83f35', 71, Y(97), 5, 9); }
    // ombreira do braço direito, gola e pescoço
    if (!apr) { ell(g, cDD, 91, Y(55), 11, 9); ell(g, co, 90, Y(54), 10, 8); ell(g, cL, 87, Y(51), 5, 3); for (let i = 0; i < 4; i++) R(g, '#e0a83f', 83 + i * 5, Y(61 - (i % 3 ? 0 : 2)), 2, 2); }
    if (!raised) armR();
    R(g, shade(p.skin, -.25), 64, Y(34), 15, 13); R(g, p.skin, 64, Y(34), 9, 12);
    poly(g, tD, [[56, Y(48)], [60, Y(39)], [83, Y(39)], [88, Y(48)], [72, Y(52)]]); poly(g, tL, [[56, Y(48)], [60, Y(39)], [70, Y(39)], [70, Y(51)]]); R(g, '#b07a35', 60, Y(38), 23, 1);
    if (p.scarf) { const s = p.scarf, sD = shade(s, -.32), sL = shade(s, .25), f = k * 5 + (P.leg ? -12 : 0); poly(g, sD, [[54, Y(50)], [57, Y(36)], [86, Y(36)], [90, Y(50)], [72, Y(57)]]); poly(g, s, [[54, Y(50)], [57, Y(36)], [80, Y(36)], [80, Y(52)], [70, Y(55)]]); line(g, sL, 59, Y(39), 76, Y(41), 2); line(g, sD, 57, Y(45), 80, Y(48)); poly(g, sD, [[58, Y(50)], [68, Y(52)], [52 + f, Y(104)], [36 + f, Y(100)]]); poly(g, s, [[57, Y(50)], [65, Y(52)], [47 + f, Y(102)], [35 + f, Y(98)]]); line(g, sL, 58, Y(54), 40 + f, Y(94), 2); for (let i = 0; i < 4; i++) R(g, sD, 36 + f + i * 4, Y(99 + i), 2, 5); }
    // cabeça
    const hx = 71, hy = Y(23), h = p.hair, hD = shade(h, -.38), hL = shade(h, .26); ell(g, shade(p.skin, -.2), hx + 13, hy + 4, 3, 5); ell(g, p.skin, hx - 12, hy + 4, 3, 5); ell(g, p.skin, hx, hy + 2, 12, 15);
    if (p.style === 'cacheado') { for (const [x, y, r] of [[-9, -7, 8], [0, -11, 9], [9, -7, 8], [-12, 2, 7], [12, 2, 7], [-6, 8, 8], [6, 8, 8], [0, 0, 12]]) ell(g, hD, hx + x, hy + y + 1, r, r); const r = rng(5); for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 16, x = Math.cos(a) * d, y = Math.sin(a) * d * .95 - 1; ell(g, x + y < -8 ? hL : x > 7 ? hD : h, hx + x, hy + y, 2.4, 2); } }
    else {
      ell(g, hD, hx, hy, 14, 16); ell(g, h, hx - 1.5, hy - 1, 12, 14); poly(g, h, [[hx - 12, hy + 6], [hx + 8, hy + 6], [hx + 5, hy + 15], [hx - 8, hy + 15]]); poly(g, hD, [[hx + 4, hy + 6], [hx + 13, hy + 4], [hx + 8, hy + 15], [hx + 3, hy + 15]]); poly(g, hL, [[hx - 9, hy - 7], [hx - 1, hy - 12], [hx + 4, hy - 11], [hx - 6, hy - 3]]); for (const x of [-8, -4, 0, 4, 8]) line(g, hD, hx + x * .5, hy - 11, hx + x, hy + 12);
      if (p.style === 'curto') for (let i = 0; i < 6; i++) poly(g, i > 3 ? hD : h, [[hx - 10 + i * 3.4, hy + 11], [hx - 5 + i * 3.4, hy + 11], [hx - 8 + i * 3.4, hy + 18]]);
      if (p.style === 'longo') { const f = k * 3 + (P.leg ? -5 : 0); poly(g, hD, [[hx - 14, hy], [hx + 14, hy], [hx + 18, Y(62)], [hx + 12 + f, Y(92)], [hx - 13 + f, Y(94)], [hx - 18, Y(62)]]); poly(g, h, [[hx - 13, hy], [hx + 8, hy], [hx + 9, Y(62)], [hx + 4 + f, Y(92)], [hx - 13 + f, Y(94)], [hx - 17, Y(62)]]); for (const x of [-9, -3, 3, 9]) { line(g, hD, hx + x, hy + 4, hx + x * 1.2 + f, Y(90)); line(g, hL, hx + x - 3, hy + 8, hx + x * 1.2 - 3 + f * .6, Y(70)); } line(g, hL, hx - 11, hy - 1, hx + 4, hy - 1, 2); ell(g, '#d8a13f', hx, Y(50), 5, 4); ell(g, p.gem || '#7ef0ff', hx, Y(50), 2, 2); }
      if (p.style === 'coque') { ell(g, hD, hx + 1, hy - 14, 10, 9); ell(g, h, hx, hy - 15, 8, 7); ell(g, hL, hx - 3, hy - 18, 4, 2); R(g, '#d8a13f', hx - 6, hy - 8, 13, 2); line(g, '#d8a13f', hx - 12, hy - 20, hx + 12, hy - 11); }
    }
    if (p.goggles) { line(g, '#3a2320', hx - 16, hy - 2, hx + 16, hy - 2, 4); R(g, '#e0a83f', hx - 4, hy - 3, 7, 6); R(g, '#3a2320', hx - 2, hy - 1, 3, 2); }
    outline(c);
    // luz de contorno vinda da arena
    const d = g.getImageData(0, 0, FW, FH), a = d.data, [rr, gg, bb] = hexRgb(rim), al = (x, y) => x < 0 || y < 0 || x >= FW || y >= FH ? 0 : a[(y * FW + x) * 4 + 3];
    const mark = []; for (let y = 1; y < FH - 1; y++) for (let x = 2; x < FW - 3; x++) if (al(x, y) && (!al(x + 2, y) || !al(x + 1, y - 2)) && al(x + 1, y)) mark.push((y * FW + x) * 4); for (const i of mark) { a[i] = a[i] * .35 + rr * .65; a[i + 1] = a[i + 1] * .35 + gg * .65; a[i + 2] = a[i + 2] * .35 + bb * .65; } g.putImageData(d, 0, 0); return c;
  }
  const memo = new Map();
  FIG.get = (p, pose, t, rim) => { const k = Math.round(Math.sin(t * 2.1) * 2) / 2, id = pose + k + rim; let m = memo.get(p); if (!m) memo.set(p, m = {}); return m[id] || (m[id] = draw(p, pose, k, rim)); };
}
// Vigia de latão visto de frente
Foes.cao = (t, hurt) => {
  const c = mk(76, 84), g = c.g, k = '#a8683a', d = shade(k, -.45), l = shade(k, .32), st = '#7d7a90', s = Math.sin(t * 4) * 1.5 | 0, e = hurt ? '#fff' : '#ff4ad0';
  ell(g, d, 46, 40 + s, 20, 18); ell(g, shade(k, -.2), 45, 38 + s, 18, 16); for (const x of [40, 48, 56]) line(g, d, x, 24 + s, x + 3, 52 + s, 2); line(g, st, 60, 28 + s, 71, 8 + s * 2, 3); ell(g, '#d29a45', 71, 8 + s * 2, 3, 3);
  for (const [x, o] of [[22, 0], [44, 1]]) { gear(g, x + 3, 48 + s, 8, t * (o ? 1 : -1), '#d29a45', 8); line(g, d, x, 50 + s, x - 2, 66, 8); line(g, k, x, 50 + s, x - 2, 66, 5); line(g, st, x, 64, x + 1, 78, 6); R(g, d, x - 5, 76, 17, 7); R(g, k, x - 5, 76, 17, 3); for (let i = 0; i < 3; i++) poly(g, '#e6dfe4', [[x - 4 + i * 5, 80], [x + i * 5, 80], [x - 3 + i * 5, 84]]); }
  ell(g, d, 33, 44 + s, 15, 12); ell(g, k, 32, 42 + s, 13, 10); line(g, e, 24, 40 + s, 30, 46 + s); line(g, e, 30, 46 + s, 40, 41 + s); poly(g, d, [[12, 22 + s], [10, 0 + s], [26, 12 + s]]); poly(g, k, [[14, 20 + s], [12, 4 + s], [23, 13 + s]]); poly(g, d, [[54, 22 + s], [56, 0 + s], [40, 12 + s]]); poly(g, k, [[51, 20 + s], [54, 4 + s], [43, 13 + s]]);
  ell(g, d, 33, 25 + s, 21, 17); ell(g, k, 32, 24 + s, 19, 15); ell(g, l, 28, 16 + s, 11, 4); line(g, d, 33, 9 + s, 33, 24 + s, 1); for (const x of [18, 47]) R(g, '#ffd68a', x, 30 + s, 2, 2); for (const x of [23, 43]) { ell(g, '#1b1126', x, 22 + s, 6, 5); ell(g, e, x, 22 + s, 4, 3); R(g, '#fff', x - 1, 20 + s, 2, 2); }
  poly(g, d, [[23, 28 + s], [43, 28 + s], [47, 42 + s], [19, 42 + s]]); poly(g, k, [[24, 27 + s], [42, 27 + s], [44, 34 + s], [22, 34 + s]]); R(g, '#1b1126', 29, 27 + s, 8, 4); R(g, '#1b1126', 21, 35 + s, 24, 7); for (let i = 0; i < 6; i++) poly(g, '#f0e8ee', [[21 + i * 4, 35 + s], [25 + i * 4, 35 + s], [23 + i * 4, 40 + s]]); return outline(c);
};
