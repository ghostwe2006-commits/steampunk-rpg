// Motor: tela, entrada, diálogos, mapa, movimento e luz.
const $ = id => document.getElementById(id);
const G = { mode: 'title', W: 480, H: 270, t: 0, scene: null, hero: { x: 0, y: 0, dir: 0, walk: 0, path: null, goal: null }, npcs: [], followers: [], trail: [], parts: [], maps: {}, map: null, cam: [0, 0], busy: 0, shake: 0, flash: 0, keys: {}, onKey: null, onTap: null };
const NEW = () => ({ nome: '', look: { skin: 1, hair: 1, style: 0, coat: 0 }, q: 0, map: 'city', x: 26 * 16, y: 36 * 16, lamps: [0, 0, 0], inv: { tonico: 2, cha: 1 }, flags: {}, lv: 1 });
let S = NEW();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const tela = $('tela'), view = tela.getContext('2d');
let lightC = mk(8, 8);

function resize() {
  const d = window.devicePixelRatio || 1, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d), s = Math.max(1, Math.round(Math.max(Math.min(w / 440, h / 250), Math.min(w, h) / 270)));
  G.S = s / d; G.W = Math.ceil(w / s); G.H = Math.ceil(h / s); tela.width = G.W; tela.height = G.H; tela.style.width = G.W * G.S + 'px'; tela.style.height = G.H * G.S + 'px'; tela.style.margin = 0; view.imageSmoothingEnabled = false; lightC = mk(G.W, G.H);
}
addEventListener('resize', resize); resize();

/* ---------- Entrada ---------- */
const OK = ['Enter', ' ', 'e', 'E'];
const DIRK = { ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; Sound.start();
  if (DIRK[e.key]) { G.keys[DIRK[e.key]] = 1; G.hero.path = null; G.hero.goal = null; } if (e.key === 'Shift') G.keys.run = 1;
  if (DIRK[e.key] || OK.includes(e.key)) { if (!(e.target.tagName === 'BUTTON' && !G.onKey)) e.preventDefault(); }
  if (e.repeat && OK.includes(e.key)) return;
  if (G.onKey) return G.onKey(e.key);
  if (G.mode === 'world' && !G.busy) { if (OK.includes(e.key) && e.target.tagName !== 'BUTTON') tryTalk(); if ('iI'.includes(e.key) || e.key === 'Escape') openBag(); }
});
addEventListener('keyup', e => { if (DIRK[e.key]) G.keys[DIRK[e.key]] = 0; if (e.key === 'Shift') G.keys.run = 0; });
addEventListener('blur', () => { G.keys = {}; });
let held = null;
const toView = e => [e.clientX / G.S, e.clientY / G.S];
tela.addEventListener('pointerdown', e => {
  Sound.start(); const [x, y] = toView(e); if (G.onTap) return G.onTap(x, y); if (G.mode !== 'world' || G.busy) return;
  const wx = x + G.cam[0], wy = y + G.cam[1], hit = spots().filter(s => Math.abs(s.x - wx) < 14 && wy > s.y - 34 && wy < s.y + 8).sort((a, b) => Math.hypot(a.x - wx, a.y - wy) - Math.hypot(b.x - wx, b.y - wy))[0];
  if (hit) { if (near(hit)) return doTalk(hit); G.hero.path = findPath(hit.x, hit.y); G.hero.goal = hit; } else { held = [x, y]; G.hero.path = findPath(wx, wy); G.hero.goal = null; }
});
tela.addEventListener('pointermove', e => { if (held) held = toView(e); });
addEventListener('pointerup', () => { held = null; }); addEventListener('pointercancel', () => { held = null; });

/* ---------- Interface ---------- */
// Lista navegável por teclado e mouse. Resolve com o índice, ou -1 ao voltar.
function pickList(el, opts, { back = false, hover, start = 0, keys = 0 } = {}) {
  return new Promise(res => {
    el.innerHTML = ''; let k = Math.max(0, opts.findIndex((o, i) => i >= start && !o.off));
    const bs = opts.map((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'op'; b.disabled = !!o.off; b.tabIndex = -1; const s = document.createElement('span'); s.textContent = o.label; b.append(s); if (keys) { const n = document.createElement('kbd'); n.textContent = i + 1; b.append(n); } if (o.sub) { const q = document.createElement('small'); q.textContent = o.sub; b.append(q); } if (o.cost) { const m = document.createElement('em'); m.textContent = o.cost; if (o.kind) m.className = o.kind; b.append(m); } b.onpointerenter = e => { if (!o.off && e.pointerType === 'mouse') { k = i; mark(); } }; b.onclick = () => { if (!o.off) end(i); }; el.append(b); return b; });
    if (back) { const b = document.createElement('button'); b.type = 'button'; b.className = 'op volta'; b.tabIndex = -1; b.textContent = 'Voltar'; b.onclick = () => end(-1); b.onpointerenter = e => { if (e.pointerType === 'mouse') { k = opts.length; mark(); } }; el.append(b); bs.push(b); }
    const mark = () => { bs.forEach((b, i) => b.classList.toggle('on', i === k)); bs[k].scrollIntoView({ block: 'nearest' }); hover && hover(opts[k], k); };
    const prev = G.onKey, end = i => { G.onKey = prev; el.innerHTML = ''; hover && hover(null, -1); Sound.fx(i < 0 ? 'move' : 'ok'); res(i); }; el.cancelPick = end;
    G.onKey = key => { const d = DIRK[key], nk = keys ? +key : 0; if (nk && nk <= opts.length) { if (!opts[nk - 1].off) end(nk - 1); return; } if ((d === 'l' || d === 'r') && el.classList.contains('cards')) { const j = d === 'r' ? k + 3 : k - 3; if (bs[j] && !bs[j].disabled && j < opts.length) { k = j; Sound.fx('move'); mark(); } return; } if (d === 'u' || d === 'd') { do k = (k + (d === 'd' ? 1 : bs.length - 1)) % bs.length; while (bs[k].disabled); Sound.fx('move'); mark(); } else if (OK.includes(key)) bs[k].click(); else if (back && (key === 'Escape' || key === 'Backspace')) end(-1); };
    mark();
  });
}
let typing = null;
function say(who, text) { // who: chave de CAST, ou null para narração
  return new Promise(res => {
    G.busy++; const p = who && CAST[who], d = $('dlg'); d.hidden = false; d.className = p ? '' : 'nar';
    if (p) { const f = $('face').getContext('2d'); f.drawImage(portrait(p), 0, 0); $('who').textContent = who === 'hero' ? S.nome : p.name; }
    let i = 0; const el = $('txt'); el.textContent = ''; const done = () => { clearInterval(typing); el.textContent = text; i = text.length; d.className = (p ? '' : 'nar ') + 'fim'; };
    typing = setInterval(() => { i += 1; el.textContent = text.slice(0, i); if (i % 3 === 0 && p) Sound.fx('fala'); if (i >= text.length) done(); }, 17);
    const prev = G.onKey, pt = G.onTap, adv = () => { if (i < text.length) return done(); G.onKey = prev; G.onTap = pt; d.onclick = null; d.hidden = true; G.busy--; res(); };
    G.onKey = k => { if (OK.includes(k)) adv(); }; G.onTap = adv; d.onclick = adv;
  });
}
async function choose(...labels) {
  G.busy++; const el = $('opts'); el.hidden = false; const pt = G.onTap; G.onTap = () => {}; const d = $('dlg'); d.hidden = false; d.onclick = null; el.style.bottom = d.offsetHeight + 34 + 'px';
  const i = await pickList(el, labels.map(label => ({ label }))); el.hidden = true; d.hidden = true; G.onTap = pt; G.busy--; return i;
}
let toastT;
function toast(s) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
async function fade(on, ms = 450) { const f = $('fade'); f.style.transitionDuration = ms + 'ms'; f.style.opacity = on ? 1 : 0; await wait(ms + 30); }
function give(k, n = 1) { S.inv[k] = (S.inv[k] || 0) + n; Sound.fx('item'); toast(`Você recebeu: ${ITEMS[k].name}${n > 1 ? ' x' + n : ''}`); }

/* ---------- Mapa ---------- */
function getMap(id) {
  if (G.maps[id]) return G.maps[id]; const m = Maps[id](); m.ground = paintGround(m); const gw = m.w * 2, gh = m.h * 2; m.gw = gw; m.gh = gh; m.grid = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const px = x * 8 + 4, py = y * 8 + 6; if (m.solid.some(([a, b, w, h]) => px + 5 > a && px - 5 < a + w && py > b && py - 5 < b + h)) m.grid[y * gw + x] = 1; }
  return G.maps[id] = m;
}
function blocked(x, y) { const m = G.map; if (x < 8 || y < 8 || x > m.w * T - 8 || y > m.h * T - 4) return true; for (const [a, b, w, h] of m.solid) if (x + 5 > a && x - 5 < a + w && y > b && y - 5 < b + h) return true; for (const n of G.npcs) if (!n.path && !n.ghost && Math.abs(n.x - x) < 10 && Math.abs(n.y - y) < 7) return true; return false; }
function findPath(tx, ty) {
  const m = G.map, { gw, gh, grid } = m, busy = new Uint8Array(grid); for (const n of G.npcs) if (!n.path && !n.ghost) for (let j = -1; j < 1; j++) for (let i = -1; i < 2; i++) { const a = (n.x / 8 | 0) + i, b = (n.y / 8 | 0) + j; if (a >= 0 && b >= 0 && a < gw && b < gh) busy[b * gw + a] = 1; }
  let sx = clamp(G.hero.x / 8 | 0, 0, gw - 1), sy = clamp((G.hero.y - 2) / 8 | 0, 0, gh - 1), ex = clamp(tx / 8 | 0, 0, gw - 1), ey = clamp((ty - 2) / 8 | 0, 0, gh - 1);
  const from = new Int32Array(gw * gh).fill(-1), q = [sy * gw + sx]; from[q[0]] = q[0]; let best = q[0], bd = 1e9;
  for (let h = 0; h < q.length; h++) { const c = q[h], x = c % gw, y = c / gw | 0, d = Math.hypot(x - ex, y - ey); if (d < bd) { bd = d; best = c; if (d === 0) break; } for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const a = x + i, b = y + j, n = b * gw + a; if (a < 0 || b < 0 || a >= gw || b >= gh || from[n] >= 0 || busy[n]) continue; if (i && j && (busy[y * gw + a] || busy[b * gw + x])) continue; from[n] = c; q.push(n); } }
  const p = []; for (let c = best; from[c] !== c; c = from[c]) p.unshift([c % gw * 8 + 4, (c / gw | 0) * 8 + 6]); return p;
}
const spots = () => [...G.npcs.filter(n => n.talk), ...(G.spots || [])];
const near = s => Math.hypot(s.x - G.hero.x, (s.y - G.hero.y) * 1.2) < (s.r || 26);
const nearest = () => spots().filter(near).sort((a, b) => Math.hypot(a.x - G.hero.x, a.y - G.hero.y) - Math.hypot(b.x - G.hero.x, b.y - G.hero.y))[0];
async function run(fn) { if (G.busy) return; G.busy++; G.hero.path = null; G.hero.goal = null; held = null; try { await fn(); } finally { G.busy--; } refresh(); save(); }
function doTalk(s) { const h = G.hero; if (s.spec) { const dx = h.x - s.x, dy = h.y - s.y; s.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; s.hold = 1; } const dx = s.x - h.x, dy = s.y - h.y; h.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; h.walk = 0; run(async () => { await s.talk(s); s.hold = 0; }); }
function tryTalk() { const s = nearest(); if (s) doTalk(s); }
async function goMap(id, x, y, dir = 0) { G.busy++; Sound.fx('porta'); await fade(1, 280); enter(id, x, y, dir); await fade(0, 280); G.busy--; }
function enter(id, x, y, dir = 0) { G.map = getMap(id); S.map = id; Object.assign(G.hero, { x, y, dir, path: null, goal: null, walk: 0 }); G.trail = []; G.followers.forEach(f => { f.x = x; f.y = y; }); G.parts = []; G.mode = 'world'; refresh(); }
function stepTo(o, tx, ty, v) { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d <= v) { o.x = tx; o.y = ty; return true; } o.x += dx / d * v; o.y += dy / d * v; o.dir = Math.abs(dx) > Math.abs(dy) * .9 ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; o.walk = (o.walk || 0) + v; return false; }
async function walkTo(o, x, y, sp = 78) { return new Promise(r => { o.auto = { x, y, sp, r }; }); }

function updateWorld(dt) {
  const h = G.hero, k = G.keys, v = (k.run ? 140 : 96) * dt;
  for (const n of [...G.npcs, ...G.followers, h]) if (n.auto && stepTo(n, n.auto.x, n.auto.y, n.auto.sp * dt)) { const r = n.auto.r; n.auto = null; n.walk = 0; r(); }
  if (!G.busy && !h.auto) {
    if (held && G.t % .25 < dt) { h.path = findPath(held[0] + G.cam[0], held[1] + G.cam[1]); h.goal = null; }
    let dx = (k.r ? 1 : 0) - (k.l ? 1 : 0), dy = (k.d ? 1 : 0) - (k.u ? 1 : 0), ox = h.x, oy = h.y;
    if (dx || dy) { const n = Math.hypot(dx, dy); dx *= v / n; dy *= v / n; if (!blocked(h.x + dx, h.y) || blocked(h.x, h.y)) h.x += dx; if (!blocked(h.x, h.y + dy) || blocked(h.x, h.y)) h.y += dy; h.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; }
    else if (h.path && h.path.length) { const [x, y] = h.path[0]; if (stepTo(h, x, y, v)) h.path.shift(); if (h.goal && near(h.goal)) { const g = h.goal; h.goal = null; h.path = null; doTalk(g); return; } }
    const mv = Math.hypot(h.x - ox, h.y - oy); h.walk = mv > .05 ? h.walk + (h.path && h.path.length ? 0 : mv) : 0;
    if (mv > .05) { G.trail.unshift([h.x, h.y]); if (G.trail.length > 90) G.trail.pop(); }
    for (const z of G.zones || []) if (Math.abs(h.x - z.x) < z.w && Math.abs(h.y - z.y) < z.h) { run(z.go); break; }
  }
  G.followers.forEach((f, i) => { if (f.auto) return; const p = G.trail[Math.min(G.trail.length - 1, 13 * (i + 1))]; if (p && Math.hypot(p[0] - f.x, p[1] - f.y) > 3 && Math.hypot(h.x - f.x, h.y - f.y) > 17) stepTo(f, p[0], p[1], Math.max(v, 1)); else f.walk = 0; });
  for (const n of G.npcs) if (n.path && !n.hold && !n.auto) { const [x, y] = n.path[n.pi || 0]; if (Math.hypot(h.x - n.x, h.y - n.y) < 15) { n.walk = 0; continue; } if (stepTo(n, x, y, 34 * dt)) n.pi = ((n.pi || 0) + 1) % n.path.length; } else if (n.hold) n.walk = 0;
}

/* ---------- Desenho do mapa ---------- */
const AMB = [[250, 212, 190], [236, 186, 176], [184, 138, 172], [150, 112, 168], [122, 104, 168], [116, 98, 164], [138, 84, 136], [138, 74, 130]];
function drawWorld(g, dt) {
  const { map: m, hero: h, W, H, t } = G, mw = m.w * T, mh = m.h * T, top = m.top || 0;
  let cx = Math.round(h.x - W / 2), cy = Math.round(h.y - 12 - H / 2); cx = mw < W ? Math.round((mw - W) / 2) : clamp(cx, 0, mw - W); cy = mh - top < H ? Math.round((mh + top - H) / 2) : clamp(cy, top, mh - H);
  G.cam = [cx, cy]; R(g, '#0c0712', 0, 0, W, H); g.save(); if (m.top) { g.beginPath(); g.rect(-cx, m.top - cy, mw, mh); g.clip(); } g.translate(-cx, -cy); g.drawImage(m.ground, 0, 0); if (m.water && cy + H > m.water[1]) waterFx(g, m, cx, cy);
  const list = []; for (const o of m.obj) if (o.x < cx + W && o.x + o.img.width > cx && o.y < cy + H && o.base > cy - 4) list.push(o);
  for (const q of m.gears) list.push({ base: q.base, draw: () => gear(g, q.x, q.y, q.r, t * q.s, '#d29a45', 10) });
  const actor = (n, spec) => list.push({ base: n.y, draw: () => { const s = sheet(spec)[n.dir || 0], f = n.walk ? [1, 0, 2, 0][(n.walk / 9 | 0) % 4] : 0; g.globalAlpha = .34; ell(g, '#0c0712', n.x, n.y - 1, 8, 3); g.globalAlpha = 1; g.drawImage(s[f], Math.round(n.x) - 10, Math.round(n.y) - 31); } });
  for (const n of G.npcs) n.spec ? actor(n, n.spec) : list.push({ base: n.y, draw: () => g.drawImage(n.img, n.x - n.img.width / 2 | 0, n.y - n.img.height | 0) });
  for (const f of G.followers) actor(f, f.spec); actor(h, CAST.hero); list.sort((a, b) => a.base - b.base);
  for (const o of list) o.draw ? o.draw() : (o.train ? g.drawImage(o.img, o.x, o.y + (Math.sin(t * 9) > .8 ? 1 : 0)) : g.drawImage(o.img, o.x, o.y));
  // fumaça e vapor
  if (!calm || G.parts.length < 1) { if (Math.random() < dt * 60 * .5) { const s = m.smoke.filter(q => q[0] > cx - 60 && q[0] < cx + W + 20 && q[1] > cy - 30 && q[1] < cy + H + 60); if (s.length) { const [x, y, z] = s[Math.random() * s.length | 0]; G.parts.push({ x, y, vx: 5 + Math.random() * 5, vy: -11 - Math.random() * 6, r: 2 + z * 1.4, gr: 3 + z, l: 1, d: .34, c: S.q >= 6 ? '#8a5a86' : '#cdbfca' }); } } for (const [x, y] of m.vents) if ((t + x) % 4 < 1.1 && Math.random() < dt * 24) G.parts.push({ x: x + Math.random() * 6 - 3, y, vx: Math.random() * 6 - 3, vy: -24 - Math.random() * 12, r: 2, gr: 6, l: 1, d: 1, c: '#e8e4ee' }); if (S.q >= 6 && m.outdoor && Math.random() < dt * 40) G.parts.push({ x: cx + Math.random() * W, y: cy + H, vx: 0, vy: -26 - Math.random() * 40, r: 1.2, gr: 0, l: 1, d: .22, c: Math.random() < .5 ? '#ff5ac8' : '#7ef0ff', px: 1 }); }
  G.parts = G.parts.filter(p => (p.l -= dt * p.d) > 0); for (const p of G.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.gr * dt; if (p.px) { R(g, p.c, p.x, p.y, 2, 2); continue; } g.globalAlpha = p.l * .5; ell(g, p.c, p.x, p.y, p.r, p.r * .8); } g.globalAlpha = 1; if (m.fount) { const [x, y] = m.fount; for (let i = 0; i < 22; i++) { const a = (t * .9 + i / 22) % 1, s = i % 2 ? 1 : -1, d = 13 + (i * 7 % 11); R(g, i % 3 ? '#8fe8f8' : '#fff', x + s * (6 + a * d), y - 26 - Math.sin(a * 3.14) * 9 + a * 26, 1, 2); } }
  g.restore(); if (m.outdoor && !calm) airFx(g, m, cx, cy);
  // luz
  const amb = m.id === 'home' ? [176, 142, 150] : AMB[S.q] || AMB[7], L = lightC.g, dark = 1 - (amb[0] + amb[1] + amb[2]) / 765; L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; L.fillStyle = `rgb(${amb})`; L.fillRect(0, 0, W, H); L.globalCompositeOperation = 'lighter';
  const off = S.q >= 6 && m.id !== 'home', vis = m.lights.filter(l => l.x + l.r > cx && l.x - l.r < cx + W && l.y + l.r > cy && l.y - l.r < cy + H);
  for (const l of vis) { let a = clamp(dark * 1.7, .12, .8); if (l.lamp) a *= .94 + Math.sin(t * 7 + l.x) * .05; if ((S.q === 3 && l.odd) || off) a *= Math.sin(t * 13 + l.x) + Math.sin(t * 31 + l.y) > .1 ? 1 : .25; l.a = a; L.globalAlpha = a; const s = lightSprite(l.c, l.r); L.drawImage(s, l.x - l.r - cx | 0, l.y - l.r - cy | 0); }
  L.globalAlpha = dark * .55; L.drawImage(lightSprite('#ffd8b0', 54), h.x - 54 - cx | 0, h.y - 68 - cy | 0);
  g.globalCompositeOperation = 'multiply'; g.drawImage(lightC, 0, 0); g.globalCompositeOperation = 'lighter';
  for (const l of vis) if (l.lamp || l.r > 80) { g.globalAlpha = l.a * .42; const r = l.lamp ? 20 : l.r * .4 | 0, s = lightSprite(l.c, r); g.drawImage(s, l.x - r - cx | 0, l.y - r - cy | 0); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (m.outdoor && S.q < 2) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .05; for (let i = 0; i < 5; i++) { const x = ((i * 173 - cx * .6) % (W + 260) + W + 260) % (W + 260) - 60, w = 26 + i % 3 * 16; poly(g, '#ffc070', [[x, -4], [x + w, -4], [x + w - H * .5, H], [x - H * .5 - 20, H]]); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  Arena.over(g, W, H); drawMarks(g, cx, cy);
}
function waterFx(g, m, cx, cy) { const [x0, y0, w, h] = m.water, t = G.t; for (let y = Math.max(0, cy - y0) | 0; y < h; y += 4) for (let i = 0; i < 26; i++) { const x = x0 + ((i * 61 + y * 37 + Math.sin(t * .7 + y) * 14 + t * (3 + y % 5)) % w); if (x < cx - 20 || x > cx + G.W) continue; const l = 5 + (i * 7 + y) % 13, f = Math.sin(t * 1.6 + i * 2 + y); if (f > -.1) R(g, f > .8 ? '#ffc070' : f > .5 ? '#5aa8c0' : '#2f6f8c', x, y0 + y, l, 1); } }
// folhas ao vento e pássaros
function airFx(g, m, cx, cy) {
  const { W, H, t } = G; if (m.leaves) for (let i = 0; i < 26; i++) { const v = 12 + i % 5 * 5, X = ((i * 97 + t * v - cx) % (W + 40) + W + 40) % (W + 40) - 20, Y = ((i * 59 + t * (9 + i % 4 * 4) + Math.sin(t * 1.4 + i) * 12 - cy) % (H + 30) + H + 30) % (H + 30) - 15, f = Math.sin(t * 5 + i * 2) > 0; R(g, ['#d07a35', '#a8502f', '#eeaa4a'][i % 3], X, Y, f ? 3 : 2, f ? 2 : 3); }
  if (S.q < 5) { const k = (t % 34) / 34; if (k < .5) for (let i = 0; i < 7; i++) { const x = -40 + k * 2 * (W + 160) - Math.abs(i - 3) * 11, y = H * .32 + (i - 3) * 9 - k * 60, w = Math.sin(t * 11 + i) > 0 ? 1 : -1; R(g, '#2a1c34', x, y, 2, 1); R(g, '#2a1c34', x - 3, y - w, 3, 1); R(g, '#2a1c34', x + 2, y - w, 3, 1); } }
}
function drawMarks(g, cx, cy) {
  if (G.busy) return; const { W, H, t, hero: h } = G, tg = G.target, b = Math.sin(t * 5) * 2 | 0;
  const n = nearest(); if (n) { const x = n.x - cx | 0, y = n.y - cy - (n.h || 40) + b; R(g, '#1b1126', x - 7, y - 7, 15, 14); R(g, '#f0c25a', x - 6, y - 6, 13, 12); R(g, '#fff0c4', x - 6, y - 6, 13, 1); poly(g, '#1b1126', [[x - 3, y + 7], [x + 4, y + 7], [x + .5, y + 11]]); const c = '#1b1126'; R(g, c, x - 2, y - 4, 2, 8); R(g, c, x - 2, y - 4, 6, 2); R(g, c, x - 2, y - 1, 5, 2); R(g, c, x - 2, y + 2, 6, 2); }
  if (h.path && h.path.length && !h.goal) { const [x, y] = h.path[h.path.length - 1]; ell(g, '#7ef0ff', x - cx, y - cy, 5 + b, 2); }
  if (tg && tg !== n) { const x = tg.x - cx, y = tg.y - cy - (tg.h || 40); if (x > 6 && x < W - 6 && y > 6 && y < H - 6) { poly(g, '#1b1126', [[x - 7, y - 9 + b], [x + 7, y - 9 + b], [x, y + 3 + b]]); poly(g, '#7ef0ff', [[x - 5, y - 8 + b], [x + 5, y - 8 + b], [x, y + b]]); } else { const a = Math.atan2(tg.y - h.y, tg.x - h.x), px = clamp(W / 2 + Math.cos(a) * W, 14, W - 14), py = clamp(H / 2 + Math.sin(a) * H, 40, H - 14), p = (r, o) => [px + Math.cos(a + o) * r, py + Math.sin(a + o) * r]; poly(g, '#1b1126', [p(11, 0), p(9, 2.4), p(9, -2.4)]); poly(g, '#7ef0ff', [p(8, 0), p(6, 2.4), p(6, -2.4)]); } }
}

let last = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; G.t += dt; const g = view, { W, H } = G; g.save(); if (G.shake > 0) { G.shake -= dt; if (!calm) g.translate((Math.random() * 5 | 0) - 2, (Math.random() * 5 | 0) - 2); }
  if (G.mode === 'world' && G.map) { updateWorld(dt); drawWorld(g, dt); } else if (G.mode === 'battle') Battle.draw(g, W, H, dt); else if (G.scene) G.scene(g, W, H, G.t);
  g.restore(); if (G.flash > 0) { g.globalAlpha = Math.min(1, G.flash) * (calm ? .35 : 1); R(g, '#fff', 0, 0, W, H); g.globalAlpha = 1; G.flash -= dt * 1.6; }
  requestAnimationFrame(frame);
}

/* ---------- Salvar ---------- */
const KEY = 'rpg-steampunk-1';
function save() { if (G.mode !== 'world' || S.q > 7) return; S.x = Math.round(G.hero.x); S.y = Math.round(G.hero.y); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sem armazenamento: o jogo segue sem salvar */ } }
function stored() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.nome && Maps[s.map] ? { ...NEW(), ...s } : null; } catch (e) { return null; } }
