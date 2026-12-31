// Os três mapas: tipos de chão, prédios, objetos, colisões e luzes. O visual 3D de cada peça está em build.js.
// Medidas em pixels de mapa: 16 pixels valem 1 metro no jogo.
const D = (k, width, height, ...a) => ({ k, width, height, a });
const Props = {
  lamp: b => D('lampada', 18, 50, b), bench: () => D('banco', 36, 20), barrel: () => D('barril', 16, 22), crate: (s = 18) => D('caixa', s + 2, s + 4, s), tree: (s, c) => D('arvore', 58, 74, s, c), bush: s => D('arbusto', 26, 20, s), hydrant: () => D('hidrante', 14, 20), boiler: () => D('caldeira', 34, 52), stall: c => D('barraca', 60, 52, c), cart: () => D('carroca', 40, 28), fountain: () => D('fonte', 92, 84), train: n => D('trem', 126 + 104 * n, 72, n), crane: () => D('guindaste', 96, 130), coal: () => D('carvao', 54, 28), bed: c => D('cama', 30, 46, c), table: () => D('mesa', 52, 36), chair: () => D('cadeira', 16, 22), shelf: s => D('estante', 40, 50, s), stove: () => D('fogao', 38, 58), sofa: () => D('sofa', 50, 32), clock: () => D('relogio', 20, 56), plant: () => D('planta', 22, 34), bench2: () => D('bancada', 64, 44), sign: () => D('placa', 30, 34), chest: () => D('bau', 20, 18), cat: () => D('gato', 18, 16), lever: () => D('alavanca', 26, 46), statue: () => D('estatua', 34, 62),
};

/* ---------- Montagem dos mapas ---------- */
function newMap(w, h, fill) { return { w, h, t: Array.from({ length: h }, () => Array(w).fill(fill)), obj: [], solid: [], lights: [], smoke: [], gears: [], vents: [], plaza: [], bld: [] }; }
function fillT(m, k, x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m.t[j] && i >= 0 && i < m.w) m.t[j][i] = k; }
function put(m, img, x, base, solid, extra) { // x e base em pixels; solid = [dx, largura, altura]
  const o = { img, x: x | 0, y: (base - img.height) | 0, base, ...extra }; m.obj.push(o);
  if (solid) m.solid.push([x + solid[0], base - solid[2], solid[1], solid[2]]); return o;
}
const WS = 1.32; // as paredes ganham altura para combinar com pessoas em escala real
function putB(m, spec, x, base) {
  const pf = spec.fundo || spec.wallH + spec.roofH * .55, dp = Math.min(5.4, pf / T - .2); m.bld.push({ ...spec, X: (x + spec.w / 2) / T, Z: base / T - .12, dp }); m.solid.push([x, base - pf, spec.w, pf]);
  if (spec.shop) m.lights.push({ x: x + spec.shop[0] + spec.shop[1] / 2, y: base + 14, h: 1.3, r: 50, c: '#ffa850', chao: 1 }); if (spec.door != null && spec.lit !== 0) m.lights.push({ x: x + spec.door + (spec.doorW || 18) / 2, y: base + 12, h: 2.2, r: 30, c: '#ff9a45', chao: 1 });
  for (const q of spec.chim || []) m.smoke.push([x + q + (spec.stack ? 7 : 5), base - dp * 8, spec.wallH * WS / T + spec.roofH / T + 1.6, spec.stack ? 2 : 1]);
}
function putLamp(m, x, base, blue) { put(m, blue ? Props.lamp(1) : Props.lamp(0), x - 9, base, [6, 6, 4]); const l = { x, y: base, h: 2.95, r: blue ? 74 : 62, c: blue ? '#6fe4ff' : '#ffb25a', lamp: 1 }; m.lights.push(l); return l; }

const Maps = {
  city() {
    const m = newMap(74, 48, 'p'), P = T; m.id = 'city'; m.seed = 11; m.top = 3.2 * T; m.outdoor = 1;
    fillT(m, 'g', 0, 0, 74, 20); fillT(m, 's', 0, 23, 74, 4); fillT(m, 's', 34, 15, 5, 26); fillT(m, 's', 27, 37, 47, 3); fillT(m, 'g', 17, 28, 11, 8); fillT(m, 'p', 21, 28, 2, 9); fillT(m, 'p', 17, 32, 11, 1);
    fillT(m, 'p', 0, 33, 17, 5); fillT(m, 'r', 0, 38, 25, 3); fillT(m, 'g', 0, 41, 27, 7); fillT(m, 'a', 27, 43, 47, 5); fillT(m, 'p', 25, 36, 2, 5);
    m.plaza = [[36.5 * P, 25 * P, 134]];
    m.rails = [[0, 39.4, 25]];
    // fundo de telhados
    const back = [[0, 92, '#6a4552', '#3b4a5e'], [6.2, 84, '#5c4a62', '#4a3852'], [12, 100, '#74504a', '#38505a'], [18.6, 88, '#5a4a58', '#5a3a44'], [24.6, 96, '#6a4a4a', '#3b4a5e'], [43.6, 98, '#5c4a62', '#38505a'], [50.2, 90, '#74504a', '#4a3852'], [56.2, 104, '#5a4a58', '#5a3a44'], [63, 92, '#6a4552', '#3b4a5e'], [69, 90, '#5c4a62', '#38505a']];
    back.forEach(([x, w, a, b], i) => putB(m, { w, wallH: 60, roofH: 34, wall: a, roof: b, floors: 2, chim: [12, w - 26], lit: .55, seed: 40 + i, stack: i % 4 === 1 }, x * P, 11.6 * P));
    for (let x = 0; x < 74; x += 3) if (x < 29 || x > 43) { put(m, Props.tree(200 + x, x % 2 ? ['#7a3f38', '#b0603c', '#dc9448'] : undefined), x * P - 8 + (x * 13) % 9, 14.4 * P + (x * 7) % 12, null); }
    m.solid.push([0, 0, 29.5 * P, 19.6 * P], [43.5 * P, 0, 31 * P, 19.6 * P], [29 * P, 0, 15 * P, 14.4 * P]);
    // fileira norte
    putB(m, { w: 104, wallH: 66, roofH: 50, wall: '#a5604a', roof: '#41586c', floors: 2, door: 42, chim: [14], dorm: [44], flowers: 1, lit: 1, cols: 4, seed: 3, doorC: '#3b6f7a', pipes: [[96, 12]] }, 4 * P, 20.5 * P); m.homeDoor = [4 * P + 51, 20.5 * P];
    putB(m, { w: 82, wallH: 78, roofH: 40, wall: '#8a7466', roof: '#6b3a40', floors: 2, door: 10, chim: [60], flowers: 1, cols: 3, seed: 4 }, 11.6 * P, 20.5 * P);
    putB(m, { w: 116, wallH: 64, roofH: 46, wall: '#b8806a', roof: '#4f3a58', floors: 2, door: 84, shop: [12, 58], awn: [8, 68, '#c0503f'], sign: [80, 'pao', '#5a2f28'], chim: [18, 86], cols: 4, seed: 5, goods: 'pao' }, 17.6 * P, 20.5 * P);
    putB(m, { w: 150, wallH: 100, roofH: 52, wall: '#7d8496', roof: '#2f5560', floors: 3, door: 63, doorW: 24, doorH: 34, clock: 1, gem: 1, cols: 5, lit: .9, seed: 6, trim: '#b9b0a0', pipes: [[4, 30], [142, 30]], gears: [[20, 8, 11, 1], [38, 14, 8, -1.4], [130, 8, 11, -1]] }, 31.9 * P, 15.6 * P);
    putB(m, { w: 92, wallH: 70, roofH: 44, wall: '#6d5a78', roof: '#3a4a50', floors: 2, door: 62, shop: [8, 44], awn: [5, 50, '#3b6f7a'], sign: [58, 'relogio', '#2b2238'], chim: [66], cols: 3, seed: 7, goods: 'relogio' }, 47 * P, 20.5 * P);
    putB(m, { w: 78, wallH: 82, roofH: 38, wall: '#9a5a4c', roof: '#44506a', floors: 2, door: 30, chim: [8, 58], cols: 3, flowers: 1, seed: 8 }, 53.4 * P, 20.5 * P);
    putB(m, { w: 148, wallH: 62, roofH: 56, wall: '#7a5c48', roof: '#5a4a50', plank: 0, sky: 1, door: 56, doorW: 36, doorH: 38, doorC: '#4f6472', sign: [100, 'engre', '#5a2f28'], chim: [14, 118], stack: 1, cols: 5, lit: 1, seed: 9, pipes: [[8, 6], [136, 6]], gears: [[24, -8, 13, 1], [44, -2, 8, -1.6]] }, 59.4 * P, 20.5 * P); m.shopDoor = [59.4 * P + 74, 20.5 * P];
    for (const x of [3.2, 10.8, 17, 25.6, 46.2, 53, 58.8]) put(m, Props.bush(x * 10), x * P - 13, 21.2 * P, null);
    // estação
    putB(m, { w: 138, wallH: 42, roofH: 34, wall: '#8f5648', roof: '#2f4f5a', floors: 1, fundo: 72, door: 57, doorW: 24, sign: [100, 'trem', '#2c4a4f'], chim: [], cols: 5, lit: 1, seed: 12, clock: 0, trim: '#b9b0a0' }, 5 * P, 34.4 * P);
    const tr = put(m, Props.train(2), 2 * P, 41 * P, null, { train: 1 }); m.train = tr; m.solid.push([0, 38 * P, 25 * P, 48]); m.smoke.push([2 * P + 2 + 208 + 89, 41 * P - 72, 2]);
    m.solid.push([0, 41 * P, 27 * P, 7 * P], [27 * P, 42.7 * P, 47 * P, 6 * P]);
    for (let x = 0; x < 27; x += 2.4) put(m, x % 3 < 1.4 ? Props.tree(500 + x * 10, ['#3f5f4c', '#557f58', '#86a862']) : Props.bush(x * 31), x * P - 6, 44.6 * P + (x * 17) % 14, null);
    // quadra sul
    putB(m, { w: 120, wallH: 40, roofH: 34, wall: '#a5604a', roof: '#4a3852', floors: 1, fundo: 86, door: 20, chim: [84], cols: 4, seed: 14, flowers: 1 }, 45 * P, 37 * P);
    putB(m, { w: 104, wallH: 42, roofH: 32, wall: '#6f7a80', roof: '#6b3a40', floors: 1, fundo: 90, door: 70, chim: [16], cols: 4, seed: 15, pipes: [[94, 8]] }, 53.4 * P, 37 * P);
    putB(m, { w: 130, wallH: 40, roofH: 34, wall: '#8a7466', roof: '#38505a', floors: 1, fundo: 87, door: 54, shop: [8, 38], sign: [84, 'livro', '#3a2a4a'], chim: [100], cols: 5, seed: 16, goods: 'livro' }, 61.4 * P, 37 * P);
    m.solid.push([44.4 * P, 29.6 * P, 26 * P, 7 * P]); for (let x = 45; x < 70; x += 3.1) put(m, Props.tree(700 + x * 10, x % 2 < 1 ? ['#3f5f4c', '#557f58', '#86a862'] : undefined), x * P, 30.6 * P, null);
    // parque
    for (const [x, y, s] of [[18, 30.8, 1], [25, 31, 2], [18.3, 35.4, 3], [25.4, 35.6, 4]]) put(m, Props.tree(s, s % 2 ? undefined : ['#7a3f38', '#b0603c', '#dc9448']), x * P - 12, y * P, [24, 12, 8]);
    put(m, Props.statue(), 21.5 * P - 9, 31.4 * P, [3, 28, 12]); m.lights.push({ x: 21.9 * P, y: 31.2 * P, h: 2.6, r: 44, c: '#6fe4ff' });
    for (const [x, y] of [[18.5, 32.1], [24.2, 32.1]]) put(m, Props.bench(), x * P, y * P, [1, 34, 7]);
    // praça
    put(m, Props.fountain(), 36.5 * P - 46, 27.6 * P, null); m.solid.push([36.5 * P - 40, 24.6 * P, 80, 34]); m.lights.push({ x: 36.5 * P, y: 25.8 * P, h: 3.4, r: 110, c: '#5fdcff' });
    m.qlamps = [[30, 20.6], [43, 20.6], [43, 31]].map(([x, y]) => ({ x: x * P, y: y * P, l: putLamp(m, x * P, y * P, 1) })); putLamp(m, 30 * P, 31 * P, 1);
    for (const [x, y] of [[2.4, 22.6], [10.8, 22.6], [18, 22.6], [25.4, 22.6], [47.4, 22.6], [54, 22.6], [60, 22.6], [70.6, 22.6], [5, 28], [13, 28], [48, 28], [57, 28], [66, 28], [30, 40.6], [44.6, 40.8], [54, 40.8], [64, 40.8], [3, 36.8], [15.6, 36.8], [24.4, 36.4]]) putLamp(m, x * P, y * P);
    put(m, Props.stall('#3b6f7a'), 30 * P, 30 * P - 6, [2, 56, 18]); put(m, Props.stall('#c0503f'), 40.2 * P, 30.4 * P, [2, 56, 18]);
    put(m, Props.bench(), 31 * P, 21.4 * P, [1, 34, 7]); put(m, Props.bench(), 39.6 * P, 21.4 * P, [1, 34, 7]);
    for (const [x, y] of [[1.4, 34.6], [2.4, 35], [57.6, 21.2], [69.4, 21], [44.2, 37.6]]) put(m, Props.barrel(), x * P, y * P, [2, 12, 8]);
    for (const [x, y] of [[14.4, 34.4], [15.6, 34.8], [58.2, 22.3], [70.4, 21.6], [71.5, 21.7], [70, 37.8]]) put(m, Props.crate(), x * P, y * P, [1, 18, 12]);
    put(m, Props.boiler(), 56.3 * P, 21.1 * P, [3, 28, 12]); put(m, Props.cart(), 66 * P, 28.7 * P, [4, 32, 9]); put(m, Props.hydrant(), 15.8 * P, 22.5 * P, [3, 8, 6]); put(m, Props.hydrant(), 49.6 * P, 28.6 * P, [3, 8, 6]); put(m, Props.sign(), 27.2 * P, 22.8 * P, [12, 6, 4]); put(m, Props.sign(), 67.6 * P, 22.9 * P, [12, 6, 4]);
    // portão da fundição
    put(m, D('portao', 34, 128), 72 * P - 6, 28.2 * P, null); m.solid.push([72 * P, 19 * P, 24, 3.2 * P], [72 * P, 27.4 * P, 24, 16 * P]);
    for (let x = 27; x < 74; x += 1.5) put(m, D('grade', 25, 16), x * P, 42.7 * P, null);
    m.water = [27 * P, 43.8 * P, 47 * P, 4.2 * P]; m.fount = [36.5 * P, 26.5 * P]; m.leaves = 1;
    m.vents = [[28.5 * P, 24 * P], [51 * P, 26.4 * P], [62 * P, 24.4 * P], [36 * P, 39 * P], [14 * P, 25.5 * P]];
    return m;
  },
  home() {
    const m = newMap(20, 14, ' '); m.id = 'home'; m.dentro = 1; m.seed = 21; fillT(m, 'w', 1, 4, 18, 9); 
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
    m.rails = [[0, 25, 40]];
    putB(m, { w: 250, wallH: 74, roofH: 60, wall: '#6d4a44', roof: '#3a3a4c', floors: 2, sky: 1, door: 106, doorW: 40, doorH: 44, doorC: '#3f3648', chim: [18, 60, 180, 216], stack: 1, cols: 9, lit: 1, seed: 60, pipes: [[6, 8], [94, 8], [150, 8], [240, 8]], gears: [[60, 4, 16, .7], [84, 14, 10, -1.1], [190, 4, 16, -.7]] }, 11.6 * P, 10.6 * P);
    putB(m, { w: 120, wallH: 60, roofH: 44, wall: '#5c5262', roof: '#4a3038', floors: 1, door: 20, doorW: 26, doorH: 34, chim: [80], stack: 1, cols: 4, lit: 1, seed: 61 }, 2.4 * P, 10.2 * P); putB(m, { w: 130, wallH: 56, roofH: 48, wall: '#74504a', roof: '#38424e', floors: 1, chim: [20, 96], stack: 1, cols: 5, lit: 1, seed: 62 }, 28.6 * P, 10.2 * P);
    m.solid.push([0, 0, 40 * P, 10 * P], [40 * P, 0, 12 * P, 9 * P], [48 * P, 0, 60, 30 * P], [0, 23.4 * P, 52 * P, 7 * P], [0, 9 * P, 6, 4.4 * P], [0, 18.6 * P, 6, 6 * P]);
    put(m, Props.crane(), 31.4 * P, 14.4 * P, [4, 38, 12]); put(m, Props.coal(), 4 * P, 21.6 * P, [2, 48, 14]); put(m, Props.coal(), 33.6 * P, 22.8 * P, [2, 48, 14]);
    for (const [x, y] of [[8, 12.2], [9.4, 12], [29.6, 21.8], [31, 22.2], [38, 13.4]]) put(m, Props.crate(), x * P, y * P, [1, 18, 12]); for (const [x, y] of [[2, 12.4], [3.2, 12.7], [28, 22.4], [37, 22], [39, 20]]) put(m, Props.barrel(), x * P, y * P, [2, 12, 8]);
    put(m, Props.boiler(), 36 * P, 13 * P, [3, 28, 12]); put(m, Props.boiler(), 10.2 * P, 22.9 * P, [3, 28, 12]); put(m, Props.cart(), 16 * P, 22.8 * P, [4, 32, 9]);
    for (const [x, y, s] of [[40, 11, 1], [45, 9.8, 2], [40.6, 22, 3], [45, 23, 4]]) put(m, Props.tree(s + 90, s % 2 ? undefined : ['#7a3f38', '#b0603c', '#dc9448']), x * P, y * P, [24, 12, 8]);
    for (const [x, y] of [[6.6, 13.2], [6.6, 19], [32, 19.2], [41.4, 14.2], [41.4, 19.6]]) putLamp(m, x * P, y * P);
    for (let y = 9.4; y < 24; y += 1) put(m, D('grade2', 8, 22), 48 * P - 4, y * P + 10, null);
    put(m, Props.lever(), 45.6 * P, 14.4 * P, [5, 16, 8]); m.lever = [46.4 * P, 14.4 * P]; put(m, Props.bench(), 43.4 * P, 19.6 * P, [1, 34, 7]);
    m.lights.push({ x: 20 * P, y: 9.6 * P, r: 100, c: '#ff8a3a', lamp: 1 }, { x: 37 * P, y: 12 * P, r: 40, c: '#ff8a3a', lamp: 1 }, { x: 11.2 * P, y: 22 * P, r: 40, c: '#ff8a3a', lamp: 1 }); m.vents = [[12 * P, 13 * P], [28 * P, 19 * P], [26 * P, 12.6 * P], [5 * P, 19 * P]];
    return m;
  },
};
