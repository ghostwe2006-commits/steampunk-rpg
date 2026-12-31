// Motor: entrada, diálogos, mapa, movimento e marcadores.
const $ = id => document.getElementById(id);
const G = { mode: 'title', W: 480, H: 270, t: 0, scene: null, hero: { x: 0, y: 0, dir: 0, walk: 0, path: null, goal: null }, npcs: [], followers: [], trail: [], parts: [], maps: {}, map: null, busy: 0, shake: 0, flash: 0, keys: {}, onKey: null, onTap: null };
const NEW = () => ({ nome: '', look: { skin: 1, hair: 6, style: 4, coat: 6 }, q: 0, map: 'city', x: 26 * 16, y: 36 * 16, lamps: [0, 0, 0], inv: { tonico: 2, cha: 1 }, flags: {}, lv: 1, tem: [], grupo: [], v: [0, 0, 0] });
let S = NEW();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const tela = $('tela'), view = tela.getContext('2d');

// A camada 2D usa unidades próprias (G.W x G.H) e é desenhada na resolução real da tela.
function resize() {
  const d = Math.min(1.5, devicePixelRatio || 1), w = innerWidth, h = innerHeight, s = Math.max(.6, Math.max(Math.min(w / 440, h / 250), Math.min(w, h) / 270)); G.S = s; G.W = w / s; G.H = h / s; G.K = d * s; tela.width = Math.round(w * d); tela.height = Math.round(h * d); Stage.resize();
}
addEventListener('resize', resize); resize();
if (window.ResizeObserver) { let a = innerWidth + 'x' + innerHeight; new ResizeObserver(() => { const b = innerWidth + 'x' + innerHeight; if (b !== a) { a = b; resize(); } }).observe(document.documentElement); }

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
  const [wx, wy] = Stage.toMap(x, y), hit = spots().map(s => { const a = Stage.toView(s.x, s.y, 0), b = Stage.toView(s.x, s.y, (s.h || 32) / 17); return { s, d: Math.abs(x - a[0]), u: a[1] - b[1], ok: y < a[1] + 8 && y > b[1] - 6 }; }).filter(q => q.ok && q.d < Math.max(12, q.u * .4)).sort((a, b) => a.d - b.d).map(q => q.s)[0];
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
    G.busy++; const p = who && CAST[who], d = $('dlg'); d.hidden = false; G.fala = p || null; d.className = p ? '' : 'nar';
    if (p) { const f = $('face').getContext('2d'); f.drawImage(portrait(p), 0, 0, 176, 176); $('who').textContent = who === 'hero' ? S.nome : p.name; }
    let i = 0; const el = $('txt'); el.textContent = ''; const done = () => { clearInterval(typing); el.textContent = text; i = text.length; d.className = (p ? '' : 'nar ') + 'fim'; };
    typing = setInterval(() => { i += 1; el.textContent = text.slice(0, i); if (i % 3 === 0 && p) Sound.fx('fala'); if (i >= text.length) done(); }, 17);
    const prev = G.onKey, pt = G.onTap, adv = () => { if (i < text.length) return done(); G.onKey = prev; G.onTap = pt; d.onclick = null; d.hidden = true; G.fala = null; G.busy--; res(); };
    G.onKey = k => { if (OK.includes(k)) adv(); }; G.onTap = adv; d.onclick = adv;
  });
}
async function choose(...labels) {
  G.busy++; const el = $('opts'); el.hidden = false; const pt = G.onTap; G.onTap = () => {}; const d = $('dlg'); d.hidden = false; d.onclick = null; el.style.setProperty('--od', d.offsetHeight + 20 + 'px');
  const i = await pickList(el, labels.map(label => ({ label }))); el.hidden = true; d.hidden = true; G.onTap = pt; G.busy--; return i;
}
let toastT;
function toast(s) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
async function fade(on, ms = 450) { const f = $('fade'); f.style.transitionDuration = ms + 'ms'; f.style.opacity = on ? 1 : 0; await wait(ms + 30); }
function give(k, n = 1) { S.inv[k] = (S.inv[k] || 0) + n; Sound.fx('item'); toast(`Você recebeu: ${ITEMS[k].name}${n > 1 ? ' x' + n : ''}`); }

/* ---------- Mapa ---------- */
function getMap(id) {
  if (G.maps[id]) return G.maps[id]; const m = Maps[id](); const gw = m.w * 2, gh = m.h * 2; m.gw = gw; m.gh = gh; m.grid = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const px = x * 8 + 4, py = y * 8 + 6; if (m.solid.some(([a, b, w, h]) => px + 5 > a && px - 5 < a + w && py > b && py - 5 < b + h)) m.grid[y * gw + x] = 1; }
  return G.maps[id] = m;
}
function blocked(x, y) { const m = G.map; if (x < 8 || y < 8 || x > m.w * T - 8 || y > m.h * T - 4) return true; for (const [a, b, w, h] of m.solid) if (x + 5 > a && x - 5 < a + w && y > b && y - 5 < b + h) return true; for (const n of G.npcs) if (!n.path && !n.ghost && Math.abs(n.x - x) < 10 && Math.abs(n.y - y) < 7) return true; return false; }
function findPath(tx, ty) {
  const m = G.map, { gw, gh, grid } = m, busy = new Uint8Array(grid); for (const n of G.npcs) if (!n.path && !n.ghost) for (let j = -1; j < 1; j++) for (let i = -1; i < 2; i++) { const a = (n.x / 8 | 0) + i, b = (n.y / 8 | 0) + j; if (a >= 0 && b >= 0 && a < gw && b < gh) busy[b * gw + a] = 1; }
  let sx = clamp(G.hero.x / 8 | 0, 0, gw - 1), sy = clamp((G.hero.y - 2) / 8 | 0, 0, gh - 1), ex = clamp(tx / 8 | 0, 0, gw - 1), ey = clamp((ty - 2) / 8 | 0, 0, gh - 1);
  const from = new Int32Array(gw * gh).fill(-1), q = [sy * gw + sx]; from[q[0]] = q[0]; let best = q[0], bd = 1e9;
  for (let h = 0; h < q.length; h++) { const c = q[h], x = c % gw, y = c / gw | 0, d = Math.hypot(x - ex, y - ey); if (d < bd) { bd = d; best = c; if (d === 0) break; } for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const a = x + i, b = y + j, n = b * gw + a; if (a < 0 || b < 0 || a >= gw || b >= gh || from[n] >= 0 || busy[n]) continue; if (i && j && (busy[y * gw + a] || busy[b * gw + x])) continue; from[n] = c; q.push(n); } }
  const p = []; for (let c = best; from[c] !== c; c = from[c]) p.unshift([c % gw * 8 + 4, (c / gw | 0) * 8 + 6]);
  const livre = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let i = 1; i <= n; i++) { const x = lerp(a[0], b[0], i / n) / 8 | 0, y = (lerp(a[1], b[1], i / n) - 2) / 8 | 0; if (busy[y * gw + x]) return false; } return true; }, o = []; let a = [G.hero.x, G.hero.y]; for (let i = 0; i < p.length;) { let j = Math.min(p.length - 1, i + 40); while (j > i && !livre(a, p[j])) j--; o.push(a = p[j]); i = j + 1; } return o;
}
const spots = () => [...G.npcs.filter(n => n.talk), ...(G.spots || [])];
const near = s => Math.hypot(s.x - G.hero.x, (s.y - G.hero.y) * 1.05) < (s.r || 28);
const nearest = () => spots().filter(near).sort((a, b) => Math.hypot(a.x - G.hero.x, a.y - G.hero.y) - Math.hypot(b.x - G.hero.x, b.y - G.hero.y))[0];
async function run(fn) { if (G.busy) return; G.busy++; G.hero.path = null; G.hero.goal = null; held = null; try { await fn(); } finally { G.busy--; } refresh(); save(); }
function doTalk(s) { const h = G.hero; if (s.spec) { const dx = h.x - s.x, dy = h.y - s.y; s.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; s.hold = 1; } const dx = s.x - h.x, dy = s.y - h.y; h.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; h.olhar = Math.atan2(dx, dy); if (s.spec) s.olhar = Math.atan2(-dx, -dy); run(async () => { await s.talk(s); s.hold = 0; s.olhar = undefined; }); }
function tryTalk() { const s = nearest(); if (s) doTalk(s); }
async function goMap(id, x, y, dir = 0) { G.busy++; Sound.fx('porta'); await fade(1, 280); enter(id, x, y, dir); await fade(0, 280); G.busy--; }
function enter(id, x, y, dir = 0) { G.map = getMap(id); S.map = id; Object.assign(G.hero, { x, y, dir, path: null, goal: null, walk: 0, vx: 0, vy: 0, olhar: undefined }); G.trail = []; G.followers.forEach((f, i) => { const m = G.map, fx = x + (i ? 15 : -15), fy = y - (dir ? -3 : 5), livre = fx > 0 && fy > 0 && !m.grid[((fy - 2) / 8 | 0) * m.gw + (fx / 8 | 0)]; f.x = livre ? fx : x; f.y = livre ? fy : y; }); G.parts = []; G.mode = 'world'; refresh(); }
function stepTo(o, tx, ty, v) { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d <= v) { o.x = tx; o.y = ty; return true; } o.x += dx / d * v; o.y += dy / d * v; o.dir = Math.abs(dx) > Math.abs(dy) * .9 ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; o.olhar = undefined; return false; }
async function walkTo(o, x, y, sp = 78) { return new Promise(r => { o.auto = { x, y, sp, r }; }); }

function updateWorld(dt) {
  const h = G.hero, k = G.keys, vm = k.run ? 142 : 92;
  for (const n of [...G.npcs, ...G.followers, h]) if (n.auto) { n.av = lerp(n.av || 0, n.auto.sp, 1 - Math.exp(-dt * 8)); if (stepTo(n, n.auto.x, n.auto.y, n.av * dt)) { const r = n.auto.r; n.auto = null; n.av = 0; r(); } }
  if (!G.busy && !h.auto) {
    if (held && G.t % .2 < dt) { const p = findPath(...Stage.toMap(held[0], held[1])); if (p.length) h.path = p; h.goal = null; }
    let dx = (k.r ? 1 : 0) - (k.l ? 1 : 0), dy = (k.d ? 1 : 0) - (k.u ? 1 : 0), tx = 0, ty = 0; const ox = h.x, oy = h.y;
    if (dx || dy) { const n = Math.hypot(dx, dy); tx = dx / n * vm; ty = dy / n * vm; }
    else if (h.path && h.path.length) {
      let [x, y] = h.path[0], d = Math.hypot(x - h.x, y - h.y); const fimP = h.path.length === 1; if (d < (fimP ? 2 : 7)) { h.path.shift(); if (h.path.length) { [x, y] = h.path[0]; d = Math.hypot(x - h.x, y - h.y); } else d = 0; } if (d > .01 && h.path.length) { const v = fimP ? Math.min(vm, 24 + d * 7) : vm; tx = (x - h.x) / d * v; ty = (y - h.y) / d * v; }
      if (h.goal && near(h.goal)) { const g = h.goal; h.goal = null; h.path = null; h.vx = h.vy = 0; doTalk(g); return; }
      h.preso = Math.hypot(h.vx || 0, h.vy || 0) < 14 ? (h.preso || 0) + dt : 0; if (h.preso > .5) { h.preso = 0; h.path = h.goal && !h.tentou ? findPath(h.goal.x, h.goal.y) : null; h.tentou = !h.tentou; }
    }
    const q = 1 - Math.exp(-dt * (tx || ty ? 13 : 17)); h.vx = lerp(h.vx || 0, tx, q); h.vy = lerp(h.vy || 0, ty, q); if (!tx && !ty && Math.hypot(h.vx, h.vy) < 5) h.vx = h.vy = 0;
    const mx = h.vx * dt, my = h.vy * dt, dentro = blocked(h.x, h.y); if (mx) { if (!blocked(h.x + mx, h.y) || dentro) h.x += mx; else h.vx *= .5; } if (my) { if (!blocked(h.x, h.y + my) || dentro) h.y += my; else h.vy *= .5; }
    const mv = Math.hypot(h.x - ox, h.y - oy); if (mv > .05) { h.dir = Math.abs(h.vx) > Math.abs(h.vy) ? (h.vx > 0 ? 2 : 3) : h.vy > 0 ? 0 : 1; h.olhar = Math.atan2(h.vx, h.vy); const a = G.trail[0]; if (!a || Math.hypot(a[0] - h.x, a[1] - h.y) > 3) { G.trail.unshift([h.x, h.y]); if (G.trail.length > 60) G.trail.pop(); } }
    for (const z of G.zones || []) if (Math.abs(h.x - z.x) < z.w && Math.abs(h.y - z.y) < z.h) { run(z.go); break; }
  } else if (!h.auto) h.vx = h.vy = 0;
  // companheiros seguem o rastro, acelerando quando ficam para trás
  G.followers.forEach((f, i) => { if (f.auto) return; const p = G.trail[Math.min(G.trail.length - 1, 7 * (i + 1))], d = p ? Math.hypot(p[0] - f.x, p[1] - f.y) : 0, alvo = p && d > 5 ? Math.min(165, d * 5.2) : 0; f.fv = lerp(f.fv || 0, alvo, 1 - Math.exp(-dt * 9)); if (p && d > 1.5 && f.fv > 6) { stepTo(f, p[0], p[1], f.fv * dt); f.olhar = undefined; } });
  for (const n of G.npcs) if (n.path && !n.hold && !n.auto) { const [x, y] = n.path[n.pi || 0], perto = Math.hypot(h.x - n.x, h.y - n.y) < 17; n.pv0 = lerp(n.pv0 || 0, perto || n.pausa > 0 ? 0 : n.sp || 26, 1 - Math.exp(-dt * 6)); if (n.pausa > 0) { n.pausa -= dt; continue; } if (n.pv0 > 1 && stepTo(n, x, y, n.pv0 * dt)) { n.pi = ((n.pi || 0) + 1) % n.path.length; n.pausa = 1 + Math.random() * 2.5; } }
}

/* ---------- Marcadores por cima do 3D ---------- */
function drawMarks(g) {
  if (G.busy) return; const { W, H, t, hero: h } = G, tg = G.target, b = Math.sin(t * 5) * 2, up = q => (q.h || 40) / 16;
  const n = nearest(); if (n) { const [x, y0] = Stage.toView(n.x, n.y, up(n)), y = y0 - 6 + b; g.shadowColor = '#0008'; g.shadowBlur = 8; g.fillStyle = '#1b1126'; g.beginPath(); g.roundRect(x - 9, y - 9, 18, 18, 5); g.fill(); g.shadowBlur = 0; g.fillStyle = '#e9b550'; g.beginPath(); g.roundRect(x - 7.6, y - 7.6, 15.2, 15.2, 4); g.fill(); poly(g, '#1b1126', [[x - 4, y + 8.5], [x + 4, y + 8.5], [x, y + 13]]); g.fillStyle = '#1b1126'; g.font = '700 12px Texto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('E', x, y + .8); g.textBaseline = 'alphabetic'; }
  if (h.path && h.path.length && !h.goal) { const [x, y] = Stage.toView(...h.path[h.path.length - 1]); g.strokeStyle = '#7ef0ff'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, 7 + b, 4 + b * .5, 0, 0, 6.3); g.stroke(); }
  if (tg && tg !== n) { const [x, y0, ok] = Stage.toView(tg.x, tg.y, up(tg)), y = y0 - 4, inside = ok && x > 8 && x < W - 8 && y > 12 && y < H - 8; if (inside) { poly(g, '#1b1126', [[x - 8, y - 10 + b], [x + 8, y - 10 + b], [x, y + 3 + b]]); poly(g, '#7ef0ff', [[x - 5.6, y - 8.6 + b], [x + 5.6, y - 8.6 + b], [x, y + b]]); } else { const a = Math.atan2(tg.y - h.y, tg.x - h.x), px = clamp(W / 2 + Math.cos(a) * W, 16, W - 16), py = clamp(H / 2 + Math.sin(a) * H, 56, H - 16), p = (r, o) => [px + Math.cos(a + o) * r, py + Math.sin(a + o) * r]; poly(g, '#1b1126', [p(12, 0), p(10, 2.4), p(10, -2.4)]); poly(g, '#7ef0ff', [p(9, 0), p(7, 2.4), p(7, -2.4)]); } }
}

let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  Stage.pace(now - last); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; G.t += dt; const g = view, { W, H } = G; g.setTransform(G.K, 0, 0, G.K, 0, 0); g.clearRect(0, 0, W, H); if (G.shake > 0) G.shake -= dt;
  if (G.mode === 'world' && G.map) { updateWorld(dt); Stage.world(dt); drawMarks(g); } else if (G.mode === 'battle') Battle.draw(g, W, H, dt); else if (G.scene) G.scene(g, W, H, G.t, dt);
  if (G.flash > 0) { g.globalAlpha = Math.min(1, G.flash) * (calm ? .35 : 1); R(g, '#fff', 0, 0, W, H); g.globalAlpha = 1; G.flash -= dt * 1.6; }
}

/* ---------- Salvar ---------- */
const KEY = 'rpg-steampunk-1';
function save() { if (G.mode !== 'world' || S.q === 7) return; S.x = Math.round(G.hero.x); S.y = Math.round(G.hero.y); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sem armazenamento: o jogo segue sem salvar */ } }
function stored() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.nome && Maps[s.map] ? { ...NEW(), ...s } : null; } catch (e) { return null; } }
