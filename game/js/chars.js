// Personagens: sprites do mapa, figuras de combate e retratos de diálogo.
const SKINS = ['#f3c9a0', '#dba274', '#b07848', '#7d4e30', '#55341f'];
const HAIRS = ['#2b1d28', '#6b3a24', '#b5622b', '#e0b45c', '#8d93a8', '#7c2f4a'];
const COATS = ['#2f5d73', '#7a2f3d', '#4c4a7c', '#3f6148', '#8a5a2b', '#3a3442'];
const STYLES = ['curto', 'longo', 'coque', 'cacheado'];

const CAST = {
  hero: { name: 'Você', skin: SKINS[1], hair: HAIRS[1], style: 'curto', coat: COATS[0], shirt: '#d9c7a3', pants: '#3b3148', boots: '#4a2d22', scarf: '#c9822f' },
  mae: { name: 'Mãe', skin: '#dba274', hair: '#6b3a24', style: 'coque', coat: '#a8483f', shirt: '#f0dcb8', skirt: '#71323d', boots: '#3c2520', apron: '#eadfc6' },
  pai: { name: 'Pai', skin: '#cf9566', hair: '#5a4038', style: 'curto', coat: '#5e4a3a', shirt: '#b9a27c', pants: '#3a3442', boots: '#2c2028', beard: 1, hat: 'boina', hatc: '#4a5560', old: 1 },
  teo: { name: 'Téo', skin: '#dba274', hair: '#8a4a26', style: 'cacheado', coat: '#d08a35', shirt: '#f0dcb8', pants: '#46506a', boots: '#4a2d22', goggles: 1, kid: 1 },
  darian: { name: 'Darian', skin: '#7d4e30', hair: '#231820', style: 'cacheado', coat: '#9c5a2c', shirt: '#e2c99b', pants: '#35404f', boots: '#2c2028', apron: '#6b4630', goggles: 1 },
  elyra: { name: 'Elyra', skin: '#f3c9a0', hair: '#b5432b', style: 'longo', coat: '#3b4d8f', shirt: '#e9e2f2', skirt: '#2c3568', boots: '#2b2238', gem: '#7ef0ff' },
  chefe: { name: 'Chefe da estação', skin: '#e8b98c', hair: '#c9c6cc', style: 'curto', coat: '#2c4a4f', shirt: '#f0e8d8', pants: '#22303a', boots: '#1f1a26', hat: 'quepe', hatc: '#233a40', beard: 1, old: 1 },
  padeira: { name: 'Padeira', skin: '#b07848', hair: '#3a2430', style: 'coque', coat: '#c06a7a', shirt: '#fff0dc', skirt: '#8a3f55', boots: '#3c2520', apron: '#fff4e0' },
  velho: { name: 'Relojoeiro', skin: '#e8b98c', hair: '#d9d6da', style: 'curto', coat: '#5a3a5e', shirt: '#d9c7a3', pants: '#2f2a3a', boots: '#241c28', hat: 'cartola', hatc: '#33243c', beard: 1, glasses: 1, old: 1 },
  menina: { name: 'Lina', skin: '#55341f', hair: '#1f1720', style: 'coque', coat: '#5b9a8b', shirt: '#f0dcb8', skirt: '#3f7a72', boots: '#4a2d22', kid: 1 },
  guarda: { name: 'Guarda', skin: '#b07848', hair: '#2b1d28', style: 'curto', coat: '#7a2f3d', shirt: '#d8b45a', pants: '#2b2736', boots: '#17131c', hat: 'quepe', hatc: '#5a2030' },
  dama: { name: 'Moradora', skin: '#f3c9a0', hair: '#2b1d28', style: 'coque', coat: '#6b4a8a', shirt: '#f0dcb8', skirt: '#4a3268', boots: '#2b2238', hat: 'cartola', hatc: '#3b2850' },
  operario: { name: 'Operário', skin: '#dba274', hair: '#4a3028', style: 'curto', coat: '#6d6a5c', shirt: '#b9a27c', pants: '#454038', boots: '#241c20', hat: 'boina', hatc: '#5a4a38', beard: 1 },
  operaria: { name: 'Operária', skin: '#7d4e30', hair: '#2b1d28', style: 'coque', coat: '#4f6472', shirt: '#d9c7a3', pants: '#3a3442', boots: '#241c20', goggles: 1 },
};

const CW = 20, CH = 32;
function drawChar(p, dir, f) { // dir: 0 baixo, 1 cima, 2 lado direito. f: 0 parado, 1 e 2 passos, 3 ataque
  const c = mk(CW, CH), g = c.g, kid = p.kid ? 1 : 0, base = 30, legH = kid ? 4 : 6, torH = kid ? 7 : 10, cx = 10;
  const lt = base - legH, tt = lt - torH + 1, ht = tt - 10, step = f === 1 ? 1 : f === 2 ? -1 : 0, bob = f === 1 || f === 2 ? 1 : 0;
  const cD = shade(p.coat, -.32), cL = shade(p.coat, .22), sD = shade(p.skin, -.22), hD = shade(p.hair, -.35), hL = shade(p.hair, .28), leg = p.pants || '#33283a';
  const side = dir === 2, Y = v => v + bob;
  // pernas
  if (side) {
    const s = f === 3 ? 3 : step * 3;
    R(g, shade(leg, -.3), cx - 2 - s, lt, 3, legH - 2); R(g, shade(p.boots, -.3), cx - 2 - s, base - 2, 4, 2);
    R(g, leg, cx - 1 + s, lt, 3, legH - 2); R(g, p.boots, cx - 1 + s, base - 2, 4, 2);
  } else {
    const a = step === 1 ? 1 : 0, b = step === -1 ? 1 : 0;
    R(g, leg, cx - 4, lt, 3, legH - 2 - a); R(g, p.boots, cx - 4, base - 2 - a, 3, 2);
    R(g, shade(leg, -.2), cx + 1, lt, 3, legH - 2 - b); R(g, shade(p.boots, -.2), cx + 1, base - 2 - b, 3, 2);
  }
  // cabelo longo atrás
  if (p.style === 'longo' && dir !== 1) { side ? R(g, hD, cx - 6, Y(ht + 4), 4, 12) : (R(g, hD, cx - 6, Y(ht + 4), 12, 11)); }
  // tronco
  const w = side ? 7 : 10, x = side ? cx - 4 : cx - 5;
  R(g, p.coat, x, Y(tt), w, torH); R(g, cD, x + w - 2, Y(tt), 2, torH); R(g, cL, x, Y(tt), 1, torH - 2); R(g, cL, x + 1, Y(tt), w - 3, 1);
  if (p.skirt) { R(g, p.skirt, x - 1, Y(lt - 3), w + 2, legH + 1); R(g, shade(p.skirt, -.3), x + w - 1, Y(lt - 3), 2, legH + 1); R(g, shade(p.skirt, .2), x + 1, Y(lt - 2), 1, legH - 1); R(g, shade(p.skirt, -.3), x + 4, Y(lt - 1), 1, legH - 1); }
  else { R(g, p.coat, x - (side ? 0 : 1), Y(lt - 1), w + (side ? 0 : 2), 3); R(g, cD, x + w - 1, Y(lt - 1), side ? 1 : 2, 3); if (dir === 0) R(g, leg, cx - 1, Y(lt), 2, 2); }
  if (dir === 0) {
    R(g, p.shirt, cx - 1, Y(tt), 3, 4); R(g, cD, cx - 2, Y(tt), 1, 5); R(g, cD, cx + 2, Y(tt), 1, 5);
    if (p.apron) { R(g, p.apron, cx - 3, Y(tt + 3), 6, torH - 1); R(g, shade(p.apron, -.2), cx + 2, Y(tt + 3), 1, torH - 1); }
    else { R(g, '#d8a13f', cx, Y(tt + 5)); R(g, '#d8a13f', cx, Y(tt + 7)); }
  }
  R(g, '#3a2320', x, Y(lt - 3), w, 1); if (dir !== 1) R(g, '#f0c25a', side ? cx + 1 : cx - 1, Y(lt - 3), 2, 1);
  if (dir === 1) R(g, cD, cx, Y(tt + 2), 1, torH - 3);
  // braços
  const aL = torH - 3;
  if (side) {
    if (f === 3) { R(g, p.coat, cx, Y(tt + 2), 7, 3); R(g, cD, cx, Y(tt + 4), 7, 1); R(g, p.skin, cx + 7, Y(tt + 2), 2, 3); }
    else { const s = -step * 2; R(g, cD, cx - 2 + s, Y(tt + 1), 3, aL); R(g, p.coat, cx - 2 + s, Y(tt + 1), 2, aL); R(g, p.skin, cx - 2 + s, Y(tt + 1 + aL), 3, 2); }
  } else {
    R(g, p.coat, cx - 7, Y(tt + 1), 2, aL + (step > 0 ? -1 : 0)); R(g, cL, cx - 7, Y(tt + 1), 1, aL - 2); R(g, p.skin, cx - 7, Y(tt + 1 + aL + (step > 0 ? -1 : 0)), 2, 2);
    R(g, cD, cx + 5, Y(tt + 1), 2, aL + (step < 0 ? -1 : 0)); R(g, sD, cx + 5, Y(tt + 1 + aL + (step < 0 ? -1 : 0)), 2, 2);
  }
  // cabeça
  const hx = side ? cx - 4 : cx - 5, hw = side ? 9 : 10, hy = Y(ht);
  R(g, p.skin, hx, hy + 2, hw, 8); R(g, p.skin, hx + 1, hy + 1, hw - 2, 10); R(g, sD, hx + 1, hy + 10, hw - 2, 1);
  if (dir === 0) {
    R(g, sD, hx + hw - 1, hy + 3, 1, 7);
    for (const ex of [cx - 3, cx + 1]) { R(g, '#fff6e8', ex, hy + 6, 2, 2); R(g, '#241628', ex + (ex < cx ? 1 : 0), hy + 6, 1, 2); }
    R(g, hD, cx - 3, hy + 5, 2, 1); R(g, hD, cx + 1, hy + 5, 2, 1); R(g, shade(p.skin, -.35), cx - 1, hy + 9, 2, 1);
    R(g, shade(p.skin, .25), hx + 1, hy + 8, 1, 1);
  } else if (side) {
    R(g, p.skin, hx + hw, hy + 6, 1, 2); R(g, '#fff6e8', hx + 6, hy + 5, 2, 2); R(g, '#241628', hx + 7, hy + 5, 1, 2); R(g, shade(p.skin, -.35), hx + 6, hy + 9, 2, 1); R(g, sD, hx + 3, hy + 6, 1, 2);
  }
  if (p.beard && dir !== 1) side ? R(g, p.hair, hx + 4, hy + 8, 5, 3) : (R(g, p.hair, hx + 1, hy + 8, hw - 2, 3), R(g, shade(p.skin, -.35), cx - 1, hy + 9, 2, 1));
  // cabelo
  const big = p.style === 'cacheado' ? 1 : 0;
  if (dir === 1) {
    R(g, p.hair, hx - big, hy + 1, hw + big * 2, 8 + big); R(g, p.hair, hx + 1, hy - big, hw - 2, 10); R(g, hL, hx + 2, hy + 1, 4, 1); R(g, hD, hx + hw - 2 + big, hy + 2, 2, 7); R(g, hD, hx + 1, hy + 9, hw - 2, 1);
    if (p.style === 'longo') { R(g, p.hair, hx, hy + 8, hw, 9); R(g, hD, hx + hw - 2, hy + 8, 2, 9); R(g, hD, cx - 1, hy + 9, 1, 8); }
  } else {
    R(g, p.hair, hx + 1, hy - big, hw - 2, 3 + big); R(g, p.hair, hx - big, hy + 1, hw + big * 2, 3); R(g, hL, hx + 2, hy, hw - 6, 1);
    if (side) { R(g, p.hair, hx - big, hy + 1, 4, 7 + big); R(g, hD, hx - big, hy + 5, 2, 3); }
    else { R(g, p.hair, hx - big, hy + 2, 2, 5); R(g, hD, hx + hw - 1 + big - 1, hy + 2, 2, 5); R(g, p.hair, cx - 4, hy + 3, 3, 1); R(g, p.hair, cx - 4, hy + 4, 1, 1); }
    if (p.style === 'longo' && !side) { R(g, p.hair, hx - 1, hy + 4, 2, 11); R(g, hD, hx + hw - 1, hy + 4, 2, 11); }
    if (big) { for (let i = 0; i < 5; i++) R(g, i % 2 ? hL : p.hair, hx + i * 2, hy - 2 + (i % 2), 2, 2); }
  }
  if (p.style === 'coque') { ell(g, hD, side ? hx + 1 : cx, hy - 1, 3, 3); ell(g, p.hair, side ? hx : cx, hy - 1.5, 2, 2); }
  // acessórios
  if (p.goggles) { R(g, '#3a2320', hx - 1, hy + 2, hw + 2, 1); if (dir === 0) { R(g, '#d8a13f', cx - 4, hy + 1, 3, 3); R(g, '#7ef0ff', cx - 3, hy + 2); R(g, '#d8a13f', cx + 1, hy + 1, 3, 3); R(g, '#7ef0ff', cx + 2, hy + 2); } else if (side) { R(g, '#d8a13f', hx + 6, hy + 1, 3, 3); R(g, '#7ef0ff', hx + 7, hy + 2); } }
  if (p.glasses && dir !== 1) { if (dir === 0) { R(g, '#d8a13f', cx - 4, hy + 5, 8, 1); R(g, '#d8a13f', cx - 1, hy + 6, 1, 1); } else R(g, '#d8a13f', hx + 5, hy + 4, 4, 1); }
  if (p.hat) {
    const H = p.hatc, HD = shade(H, -.35), HL = shade(H, .25);
    if (p.hat === 'cartola') { R(g, H, hx + 1, hy - 7, hw - 2, 8); R(g, HL, hx + 1, hy - 7, 1, 7); R(g, HD, hx + hw - 3, hy - 7, 2, 8); R(g, '#d8a13f', hx + 1, hy - 1, hw - 2, 1); R(g, H, hx - 1, hy + 1, hw + 2, 1); }
    if (p.hat === 'boina') { R(g, H, hx, hy - 1, hw, 3); R(g, HL, hx + 1, hy - 2, hw - 3, 1); R(g, HD, hx + (side ? 5 : 0), hy + 2, side ? 6 : hw, 1); }
    if (p.hat === 'quepe') { R(g, H, hx - 1, hy - 3, hw + 2, 3); R(g, H, hx, hy, hw, 2); R(g, HL, hx, hy - 3, hw - 2, 1); R(g, '#d8a13f', hx, hy, hw, 1); if (dir !== 1) R(g, '#17131c', hx + (side ? 5 : 1), hy + 2, side ? 6 : hw - 2, 1); if (dir === 0) R(g, '#f6dc83', cx - 1, hy - 2, 2, 2); }
  }
  if (p.scarf) { R(g, p.scarf, x, Y(tt - 1), w, 2); R(g, shade(p.scarf, -.3), x + w - 3, Y(tt), 3, 1); if (dir === 1) R(g, p.scarf, cx + 1, Y(tt + 1), 2, 6); else if (side) R(g, p.scarf, x - 2 - (step ? 1 : 0), Y(tt), 3, 5); else R(g, p.scarf, cx - 4, Y(tt + 1), 2, 5); }
  if (p.gem && dir === 0) { R(g, '#d8a13f', cx - 1, Y(tt + 2), 3, 2); R(g, p.gem, cx, Y(tt + 2), 1, 2); }
  return outline(c);
}
const sheetMemo = new Map();
function sheet(p) { // [baixo, cima, direita, esquerda][quadro]
  if (sheetMemo.has(p)) return sheetMemo.get(p);
  const s = [0, 1, 2].map(d => [0, 1, 2, 3].map(f => drawChar(p, d, f))); s.push(s[2].map(flip));
  s.big = s[2].map(scale2x); s.bigL = s.big.map(flip); sheetMemo.set(p, s); return s;
}

const faceMemo = new Map();
function portrait(p) {
  if (faceMemo.has(p)) return faceMemo.get(p);
  const S = 72, c = mk(S, S), g = c.g, cx = 36, k = p.kid ? 1 : 0, hy = 33 + k * 5;
  const sk = p.skin, sD = shade(sk, -.2), sDD = shade(sk, -.4), sL = shade(sk, .3), h = p.hair, hD = shade(h, -.38), hL = shade(h, .25), co = p.coat, cD = shade(co, -.35), cL = shade(co, .2);
  const rx = 13, ry = 16 - k * 2;
  // cabelo atrás
  if (p.style === 'longo') { poly(g, hD, [[20, 20], [52, 20], [58, 62], [50, 70], [22, 70], [14, 62]]); poly(g, h, [[20, 22], [26, 22], [23, 68], [16, 62]]); poly(g, hL, [[19, 34], [21, 34], [19, 58], [17, 56]]); }
  if (p.style === 'coque') { ell(g, hD, cx, 9 + k * 5, 9, 8); ell(g, h, cx - 1, 8 + k * 5, 7, 6); ell(g, hL, cx - 3, 6 + k * 5, 3, 2); }
  if (p.style === 'cacheado') for (const [x, y, r] of [[22, 22, 8], [50, 22, 8], [28, 13, 8], [44, 13, 8], [36, 10, 9], [20, 31, 6], [52, 31, 6]]) ell(g, hD, x, y + k * 5, r, r);
  // ombros
  poly(g, co, [[24, 54], [48, 54], [64, 61], [68, 72], [4, 72], [8, 61]]); poly(g, cD, [[46, 54], [64, 61], [68, 72], [50, 72]]); poly(g, cL, [[24, 55], [10, 61], [8, 65], [22, 58]]);
  R(g, sD, 30, 44, 12, 14); R(g, sDD, 30, 46 - k, 12, 5);
  poly(g, p.shirt, [[28, 54], [44, 54], [36, 70]]); poly(g, shade(p.shirt, -.25), [[36, 54], [44, 54], [36, 70]]);
  poly(g, cL, [[28, 53], [36, 70], [30, 72], [21, 58]]); poly(g, cD, [[44, 53], [36, 70], [42, 72], [51, 58]]);
  if (p.apron) { R(g, p.apron, 24, 66, 24, 6); R(g, shade(p.apron, -.3), 25, 56, 2, 10); R(g, shade(p.apron, -.3), 45, 56, 2, 10); }
  if (p.gem) { ell(g, '#8a5a1e', 36, 61, 5, 5); ell(g, '#f0c25a', 36, 61, 4, 4); ell(g, p.gem, 36, 61, 2, 3); R(g, '#fff', 35, 59, 1, 1); }
  if (p.scarf) { poly(g, shade(p.scarf, -.3), [[24, 50], [48, 50], [50, 60], [22, 60]]); poly(g, p.scarf, [[23, 50], [46, 50], [47, 56], [22, 58]]); R(g, shade(p.scarf, .3), 25, 51, 14, 1); poly(g, p.scarf, [[40, 57], [48, 57], [50, 71], [43, 71]]); R(g, shade(p.scarf, -.3), 45, 60, 1, 11); }
  // rosto
  ell(g, sD, cx - 13, hy + 2, 3, 4); ell(g, sDD, cx + 13, hy + 2, 3, 4);
  ell(g, sD, cx, hy, rx, ry); ell(g, sk, cx - 1, hy - 1, rx - 1, ry - 1); ell(g, sL, cx - 5, hy - 2, 4, 8); ell(g, sk, cx - 3, hy - 1, 5, 9);
  ell(g, mix(sk, '#e0604a', .28), cx - 8, hy + 6, 3, 2); ell(g, mix(sk, '#e0604a', .28), cx + 7, hy + 6, 3, 2);
  const eye = p.old ? '#5a6a70' : p.eye || '#3a7a80';
  for (const s of [-1, 1]) {
    const ex = cx + s * 6 - 3;
    R(g, '#fffaf0', ex, hy, 6, 4 + k); R(g, eye, ex + 2, hy, 3, 4 + k); R(g, '#1b1126', ex + 2, hy + 1, 2, 2); R(g, '#fff', ex + 2, hy, 1, 1);
    R(g, '#2a1826', ex - (s < 0 ? 1 : 0), hy - 1, 7, 1); R(g, sDD, ex + 1, hy + 4 + k, 4, 1); R(g, p.old ? h : hD, ex - (s < 0 ? 1 : 0), hy - 5, 7, p.old ? 2 : 1); R(g, hD, ex + (s < 0 ? 4 : -1), hy - 4, 2, 1);
  }
  R(g, sD, cx, hy + 1, 1, 6); R(g, sDD, cx - 1, hy + 7, 3, 1); R(g, sL, cx - 1, hy + 4, 1, 3);
  R(g, '#7c3438', cx - 4, hy + 10, 8, 1); R(g, '#c86a60', cx - 2, hy + 11, 4, 1); R(g, '#7c3438', cx + 4, hy + 9, 1, 1);
  if (p.old) { R(g, sDD, cx - 9, hy + 5, 3, 1); R(g, sDD, cx + 6, hy + 5, 3, 1); R(g, sD, cx - 5, hy - 9, 10, 1); }
  if (p.beard) { poly(g, h, [[cx - 13, hy + 2], [cx - 10, hy + 7], [cx - 5, hy + 8], [cx + 5, hy + 8], [cx + 10, hy + 7], [cx + 13, hy + 2], [cx + 11, hy + 14], [cx, hy + 21], [cx - 11, hy + 14]]); poly(g, hL, [[cx - 11, hy + 7], [cx - 8, hy + 9], [cx - 7, hy + 15], [cx - 10, hy + 13]]); poly(g, hD, [[cx + 5, hy + 9], [cx + 12, hy + 5], [cx + 10, hy + 14], [cx + 1, hy + 20]]); R(g, '#7c3438', cx - 4, hy + 11, 8, 1); }
  // cabelo na frente
  const t = hy - ry;
  if (p.style === 'cacheado') { for (const [x, y, r] of [[24, 4, 6], [32, 0, 7], [41, 0, 7], [49, 5, 6], [21, 11, 4], [52, 12, 4], [28, 5, 5], [37, 4, 5], [45, 6, 5]]) { ell(g, h, x, t + y, r, r - 1); ell(g, hL, x - 2, t + y - 2, 2, 1); } }
  else {
    poly(g, h, [[cx - 15, hy + 2], [cx - 16, t + 8], [cx - 10, t - 2], [cx, t - 5], [cx + 10, t - 2], [cx + 16, t + 8], [cx + 15, hy + 2], [cx + 12, hy - 5], [cx + 8, t + 8], [cx - 2, t + 10], [cx - 8, t + 7], [cx - 12, hy - 4]]);
    poly(g, hD, [[cx + 10, t - 2], [cx + 16, t + 8], [cx + 15, hy + 2], [cx + 12, hy - 5], [cx + 8, t + 6]]);
    poly(g, hL, [[cx - 11, t + 3], [cx - 3, t - 2], [cx + 3, t - 2], [cx - 5, t + 3]]); line(g, hD, cx - 4, t + 1, cx - 7, t + 7); line(g, hD, cx + 3, t, cx + 5, t + 7);
    if (p.style === 'longo') { poly(g, h, [[cx - 16, t + 8], [cx - 11, t + 8], [cx - 13, 60], [cx - 19, 58]]); poly(g, hD, [[cx + 12, t + 8], [cx + 17, t + 8], [cx + 20, 58], [cx + 14, 62]]); }
  }
  if (p.goggles) { R(g, '#3a2320', cx - 16, t + 4, 32, 4); for (const s of [-7, 7]) { ell(g, '#6b4018', cx + s, t + 5, 7, 6); ell(g, '#e0a83f', cx + s, t + 5, 6, 5); ell(g, '#246a80', cx + s, t + 5, 4, 4); ell(g, '#7ef0ff', cx + s - 1, t + 4, 2, 2); } R(g, '#e0a83f', cx - 1, t + 4, 3, 2); }
  if (p.glasses) for (const s of [-1, 1]) { const x = cx + s * 6; for (let a = 0; a < 24; a++) R(g, '#e0a83f', Math.round(x + Math.cos(a / 24 * 6.28) * 5), Math.round(hy + 2 + Math.sin(a / 24 * 6.28) * 5)); R(g, '#e0a83f', cx - 1, hy + 1, 3, 1); }
  if (p.hat) {
    const H = p.hatc, HD = shade(H, -.35), HL = shade(H, .2);
    if (p.hat === 'cartola') { poly(g, H, [[cx - 12, 0], [cx + 12, 0], [cx + 11, t + 4], [cx - 11, t + 4]]); poly(g, HD, [[cx + 5, 0], [cx + 12, 0], [cx + 11, t + 4], [cx + 5, t + 4]]); R(g, HL, cx - 10, 0, 2, t + 2); R(g, '#d8a13f', cx - 11, t, 23, 3); gear(g, cx - 7, t + 1, 4, .3, '#e0a83f', 6); ell(g, H, cx, t + 5, 20, 3); ell(g, HL, cx - 2, t + 4, 15, 1); }
    if (p.hat === 'boina') { ell(g, HD, cx + 1, t + 2, 18, 8); ell(g, H, cx - 1, t + 1, 16, 7); ell(g, HL, cx - 5, t - 2, 7, 2); poly(g, HD, [[cx - 13, t + 6], [cx + 13, t + 6], [cx + 9, t + 10], [cx - 9, t + 10]]); }
    if (p.hat === 'quepe') { ell(g, H, cx, t - 3, 20, 7); ell(g, HL, cx - 4, t - 6, 11, 2); R(g, HD, cx - 14, t, 28, 6); R(g, '#d8a13f', cx - 14, t + 4, 28, 2); ell(g, '#17131c', cx, t + 7, 13, 3); ell(g, '#f6dc83', cx, t - 1, 3, 4); R(g, '#a86a20', cx, t - 2, 1, 3); }
  }
  outline(c);
  // fundo
  const o = mk(S, S), b = o.g; skyBands(b, ['#1c2740', '#2c3e58', '#4a5a6a', '#8a6a58'], S, S);
  b.globalAlpha = .28; gear(b, 58, 18, 15, .2, '#c98f3c', 10); gear(b, 10, 48, 10, .5, '#c98f3c', 8); b.globalAlpha = 1;
  b.drawImage(c, 0, 0); faceMemo.set(p, o); return o;
}
