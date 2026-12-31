// Ferramentas básicas de desenho em pixel art, compartilhadas por todos os arquivos.
const T = 16; // tamanho de um tile

function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0);
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  c.g = g; return c;
}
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
// Clareia puxando para o amarelo e escurece puxando para o violeta, como em paletas feitas à mão.
const shadeMemo = {};
function shade(c, k) {
  const id = c + k; if (shadeMemo[id]) return shadeMemo[id];
  return shadeMemo[id] = k >= 0 ? mix(c, '#fff0c0', k) : mix(c, '#150d24', -k);
}
function R(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
function ell(g, c, cx, cy, rx, ry) {
  g.fillStyle = c;
  for (let y = -Math.ceil(ry); y <= ry; y++) {
    const k = 1 - (y * y) / (ry * ry); if (k < 0) continue;
    const w = Math.round(rx * Math.sqrt(k)); if (w > 0) g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1);
  }
}
function poly(g, c, pts) {
  g.fillStyle = c;
  const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y < y1; y++) {
    const xs = [], yy = y + .5;
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) xs.push(ax + (yy - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) g.fillRect(a, y, b - a, 1); }
  }
}
function line(g, c, x0, y0, x1, y1, w = 1) {
  g.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), w, w);
}
function outline(c, col = '#1b1126') {
  const g = c.g, w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), s = new Uint8Array(w * h), [r, gg, b] = hexRgb(col);
  for (let i = 0; i < w * h; i++) s[i] = d.data[i * 4 + 3] > 100 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (s[i]) continue;
    if ((x && s[i - 1]) || (x < w - 1 && s[i + 1]) || (y && s[i - w]) || (y < h - 1 && s[i + w])) { d.data[i * 4] = r; d.data[i * 4 + 1] = gg; d.data[i * 4 + 2] = b; d.data[i * 4 + 3] = 255; }
  }
  g.putImageData(d, 0, 0); return c;
}
function flip(c) { const o = mk(c.width, c.height); o.g.translate(c.width, 0); o.g.scale(-1, 1); o.g.drawImage(c, 0, 0); return o; }
// Dobra o sprite suavizando as diagonais (Scale2x), para as figuras de combate.
function scale2x(c) {
  const w = c.width, h = c.height, s = new Uint32Array(c.g.getImageData(0, 0, w, h).data.buffer), o = mk(w * 2, h * 2), im = o.g.createImageData(w * 2, h * 2), d = new Uint32Array(im.data.buffer);
  const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = at(x, y), a = at(x, y - 1), b = at(x + 1, y), cc = at(x - 1, y), e = at(x, y + 1), i = (y * 2) * w * 2 + x * 2;
    d[i] = cc === a && cc !== e && a !== b ? a : p; d[i + 1] = a === b && a !== cc && b !== e ? b : p;
    d[i + w * 2] = e === cc && e !== b && cc !== a ? cc : p; d[i + w * 2 + 1] = b === e && b !== a && e !== cc ? e : p;
  }
  o.g.putImageData(im, 0, 0); return o;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
function skyBands(g, stops, w, h) { // degradê com pontilhado
  const im = g.createImageData(w, h), cols = stops.map(hexRgb), n = cols.length - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const f = y / h * n, k = clamp(Math.floor(f + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .9), 0, n), i = (y * w + x) * 4;
    im.data[i] = cols[k][0]; im.data[i + 1] = cols[k][1]; im.data[i + 2] = cols[k][2]; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
const lightMemo = {};
function lightSprite(col, r) { // luz circular em degraus pontilhados
  r = Math.round(r); const id = col + r; if (lightMemo[id]) return lightMemo[id];
  const c = mk(r * 2, r * 2), im = c.g.createImageData(r * 2, r * 2), [a, b, d] = hexRgb(col);
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
    const q = 1 - Math.hypot(x - r + .5, (y - r + .5) * 1.15) / r; if (q <= 0) continue;
    const v = Math.floor(q * q * 7 + BAYER[(y & 3) * 4 + (x & 3)] * .9) / 7, i = (y * r * 2 + x) * 4;
    im.data[i] = a; im.data[i + 1] = b; im.data[i + 2] = d; im.data[i + 3] = clamp(v, 0, 1) * 255;
  }
  c.g.putImageData(im, 0, 0); return lightMemo[id] = c;
}
function gear(g, cx, cy, r, a, col, teeth = 8) {
  const dk = shade(col, -.45), lt = shade(col, .3);
  for (let i = 0; i < teeth; i++) { const q = a + i / teeth * Math.PI * 2; const s = Math.max(2, r / 3.4) | 0; R(g, i % 2 ? col : dk, Math.round(cx + Math.cos(q) * r - s / 2), Math.round(cy + Math.sin(q) * r - s / 2), s, s); }
  ell(g, dk, cx, cy, r, r); ell(g, col, cx, cy, r - 1, r - 1); ell(g, lt, cx - 1, cy - 1, r * .62, r * .62); ell(g, col, cx, cy, r * .55, r * .55);
  for (let i = 0; i < 4; i++) { const q = a + i * Math.PI / 2; line(g, dk, cx + Math.cos(q) * r * .3, cy + Math.sin(q) * r * .3, cx + Math.cos(q) * r * .62, cy + Math.sin(q) * r * .62); }
  ell(g, dk, cx, cy, Math.max(1, r * .22), Math.max(1, r * .22));
}
const wait = ms => new Promise(r => setTimeout(r, ms));
