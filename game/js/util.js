// Ferramentas básicas compartilhadas por todos os arquivos.
const T = 16; // pixels de mapa por metro

function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.g = c.getContext('2d'); return c; }
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (r, a) => a[(r() * a.length) | 0];
const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgbHex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function mix(a, b, t) { const p = hexRgb(a), q = hexRgb(b); return rgbHex(p.map((v, i) => lerp(v, q[i], t))); }
// Clareia puxando para o amarelo e escurece puxando para o violeta.
const shadeMemo = {};
function shade(c, k) { if (c.hex) c = c.hex; const id = c + k; return shadeMemo[id] || (shadeMemo[id] = k >= 0 ? mix(c, '#fff0c0', k) : mix(c, '#150d24', -k)); }
// Formas da camada 2D que fica por cima do 3D (marcadores, números de dano, faíscas).
function R(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function ell(g, c, x, y, rx, ry) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 6.2832); g.fill(); }
function poly(g, c, pts) { g.fillStyle = c; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); }
const lightMemo = {};
function lightSprite(col, r) { r = Math.max(4, Math.round(r)); const id = col + r; if (lightMemo[id]) return lightMemo[id]; const c = mk(r * 2, r * 2), q = c.g.createRadialGradient(r, r, 0, r, r, r), n = hexRgb(col).join(','); q.addColorStop(0, `rgba(${n},1)`); q.addColorStop(.35, `rgba(${n},.45)`); q.addColorStop(1, `rgba(${n},0)`); c.g.fillStyle = q; c.g.fillRect(0, 0, r * 2, r * 2); return lightMemo[id] = c; }
const wait = ms => new Promise(r => setTimeout(r, ms));
