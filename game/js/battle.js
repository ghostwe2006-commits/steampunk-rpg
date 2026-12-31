// Combate por turnos com pressão de vapor e golpes no tempo certo.
const ITEMS = {
  tonico: { name: 'Tônico de campo', desc: 'Recupera 50 PV e reergue quem caiu.', pv: 50 },
  cha: { name: 'Chá da mãe', desc: 'Recupera 24 MN.', mn: 24 },
};
// to: um, todos (inimigos), aliado, grupo. pr: pressão causada.
const TECH = {
  faisca: { name: 'Faísca de Éter', mn: 6, dmg: 25, pr: 2, to: 'um', fx: 'eter', desc: 'Um disparo de Éter. Aumenta bem a pressão da máquina.' },
  fluxo: { name: 'Fluxo de Éter', mn: 11, dmg: 18, pr: 2, to: 'todos', fx: 'eter', desc: 'Atinge todos os inimigos.' },
  impeto: { name: 'Ímpeto', pd: 3, dmg: 40, pr: 3, to: 'um', fx: 'critico', desc: 'Um golpe com tudo o que você tem.' },
  veu: { name: 'Véu de Éter', mn: 8, sh: 34, to: 'aliado', fx: 'cura', desc: 'Um escudo que absorve 34 de dano.' },
  sangue: { name: 'Corte de Sangue', pv: 14, dmg: 28, pr: 1, to: 'um', drain: 1, fx: 'sangue', desc: 'Intenção. Custa PV e cura o mesmo valor do dano causado.' },
  valvula: { name: 'Soltar a válvula', pd: 1, dmg: 9, pr: 4, to: 'um', fx: 'vapor', desc: 'Pouco dano, muita pressão. Bom para parar máquinas.' },
  sobrecarga: { name: 'Sobrecarga', pd: 4, dmg: 54, pr: 3, to: 'um', fx: 'critico', desc: 'A chave inglesa no ponto exato.' },
  remendo: { name: 'Remendo', pd: 2, heal: 36, to: 'aliado', fx: 'cura', desc: 'Recupera 36 PV de alguém do grupo.' },
  raio: { name: 'Raio de Éter', mn: 8, dmg: 31, pr: 2, to: 'um', fx: 'eter', desc: 'Éter concentrado em um ponto.' },
  manto: { name: 'Manto de Éter', mn: 12, sh: 20, to: 'grupo', fx: 'cura', desc: 'Protege o grupo todo, absorvendo 20 de dano de cada um.' },
  foco: { name: 'Respirar', gmn: 16, gpd: 1, to: 'eu', fx: 'cura', desc: 'Recupera 16 MN e 1 PD.' },
};
const FOE = {
  automato: { name: 'Autômato de treino', art: 'automato', pv: 78, pm: 5, acts: [{ n: 'Soco de latão', d: 11 }, { n: 'Gancho', d: 13, ms: 760 }] },
  cao: { name: 'Vigia de latão', art: 'cao', pv: 66, pm: 5, acts: [{ n: 'Mordida', d: 14, ms: 720 }, { n: 'Bote duplo', d: 9, hits: 2, ms: 640 }] },
  colosso: { name: 'Colosso da fundição', art: 'colosso', pv: 470, pm: 11, acts: [{ n: 'Martelada', d: 22 }, { n: 'Varredura', d: 15, all: 1 }, { charge: 1 }, { n: 'Golpe duplo', d: 14, hits: 2, ms: 680 }] },
};
const Battle = {
  party: [], foes: [], pops: [], ring: null, fxs: [], cur: null, aim: null,
  member(id) {
    const B = { hero: { pv: 84 + S.lv * 8, mn: 38 + S.lv * 4, atk: 15, tech: ['faisca', 'fluxo', 'impeto', ...(S.flags.intencao === 1 ? ['sangue'] : S.flags.intencao === 0 ? ['veu'] : [])] }, darian: { pv: 112, mn: 0, atk: 18, tech: ['valvula', 'sobrecarga', 'remendo'] }, elyra: { pv: 78, mn: 56, atk: 10, tech: ['raio', 'manto', 'foco'] } }[id];
    let { pv, mn } = B, pd = 1; if (id === 'hero') { if (S.flags.irmao === 0) pv += 14; if (S.flags.irmao === 1) pd += 2; if (S.flags.irmao === 2) mn += 10; }
    return { id, name: id === 'hero' ? S.nome : CAST[id].name, pv, max: pv, mn, mmax: mn, pd, atk: B.atk, tech: B.tech, shield: 0, ox: 0, hit: 0, pose: 0 };
  },
  async run(o) {
    for (;;) {
      const inv = { ...S.inv }, r = await this.fight(o); if (r === 'win') return; S.inv = inv;
      $('bat').hidden = true; await say(null, 'A luta acabou antes da hora. Respire e tente de novo.');
    }
  },
  async fight({ foes, party, bg, song, intro, lesson, half }) {
    G.busy++; this.bg = bg; this.party = party.map(id => this.member(id)); this.foes = foes.map(k => ({ ...FOE[k], k, max: FOE[k].pv, p: 0, ox: 0, hit: 0, turn: 0, rage: 0 })); this.pops = []; this.fxs = []; this.ring = null; this.cur = null; this.aim = null; this.bh = 0;
    Sound.play(song || 'luta'); G.flash = .8; $('hud').hidden = true; G.mode = 'battle'; $('bat').hidden = false; $('cmd').innerHTML = ''; this.ui(); this.tip(''); await wait(500); if (intro) await intro(); this.ui();
    let round = 0, res;
    while (!res) {
      round++;
      for (const p of this.party) { if (p.pv <= 0) continue; p.guard = 0; if (round > 1) p.pd = Math.min(6, p.pd + 1); this.cur = p; this.ui(); if (lesson) await lesson(round, p); await this.turn(p); this.cur = null; this.ui(); if (!this.foes.some(f => f.pv > 0)) { res = 'win'; break; } if (half && !this.halfDone(half)) await this.rage(half); }
      if (res) break;
      for (const f of this.foes) { if (f.pv <= 0) continue; await this.foeTurn(f); this.ui(); if (!this.party.some(p => p.pv > 0) || this.party[0].id === 'hero' && this.party.length === 1 && this.party[0].pv <= 0) { res = 'lose'; break; } }
    }
    await wait(500); if (res === 'win') { Sound.stop(); Sound.fx('vitoria'); this.tip('Vitória!'); await wait(1300); } $('bat').hidden = true; G.busy--; return res;
  },
  halfDone() { const f = this.foes[0]; return f.rage || f.pv > f.max * .5; },
  async rage(cb) { const f = this.foes[0]; f.rage = 1; f.p = 0; f.st = 0; f.charging = 0; Sound.fx('ruptura'); G.shake = 1.1; G.flash = .9; await wait(900); await cb(); },
  tip(s) { $('tip').textContent = s; },
  ui() {
    $('party').innerHTML = this.party.map(p => `<div class="pc ${this.cur === p || this.aim === p ? 'on' : ''} ${p.pv <= 0 ? 'ko' : ''}"><b></b><div class="bar"><i style="width:${p.pv / p.max * 100}%"></i><span>PV ${p.pv}${p.shield ? '+' + p.shield : ''}</span></div>${p.mmax ? `<div class="bar mn"><i style="width:${p.mn / p.mmax * 100}%"></i><span>MN ${p.mn}</span></div>` : '<span></span>'}<div class="pd">PD ${Array.from({ length: 6 }, (_, i) => `<i class="${i < p.pd ? 'x' : ''}"></i>`).join('')}</div></div>`).join('');
    this.party.forEach((p, i) => { $('party').children[i].firstChild.textContent = p.name; });
  },
  async menu(opts, back, hover) { return pickList($('cmd'), opts, { back, hover: (o, i) => { this.tip(o ? o.desc || '' : ''); hover && hover(o, i); } }); },
  async target(kind) {
    const L = kind === 'um' ? this.foes.filter(f => f.pv > 0) : this.party; if (kind === 'um' && L.length === 1) return L[0];
    G.onTap = (x, y) => { if (kind !== 'um') return; const i = L.findIndex(f => Math.abs(f.sx - x) < 44 && y < f.sy && y > f.sy - 100); if (i >= 0) $('cmd').cancelPick(i); };
    const i = await this.menu(L.map((q, i) => ({ label: q.name + (kind === 'um' && L.length > 1 ? ' ' + 'AB'[this.foes.indexOf(q)] : ''), cost: 'PV ' + q.pv })), true, (o, i) => { this.aim = L[i] || null; if (kind !== 'um') this.ui(); }); G.onTap = null; this.aim = null; return i < 0 ? null : L[i];
  },
  async turn(p) {
    for (;;) {
      const items = Object.keys(ITEMS).filter(k => S.inv[k] > 0);
      const a = await this.menu([{ label: 'Atacar', desc: 'Golpe básico. Aperte no tempo certo para ganhar 1 PD.' }, { label: 'Técnicas', desc: 'Habilidades que gastam MN, PD ou PV.' }, { label: 'Itens', off: !items.length, desc: 'Usar algo da mochila.' }, { label: 'Defender', desc: 'Corta o dano pela metade e recupera 1 PD.' }]);
      if (a === 0) { const f = await this.target('um'); if (!f) continue; await this.strike(p, [f], { dmg: p.atk, pr: 1, fx: 'golpe', basic: 1 }); return; }
      if (a === 1) {
        const i = await this.menu(p.tech.map(k => { const t = TECH[k]; return { label: t.name, desc: t.desc, cost: t.mn ? t.mn + ' MN' : t.pd ? t.pd + ' PD' : t.pv ? t.pv + ' PV' : 'grátis', off: (t.mn || 0) > p.mn || (t.pd || 0) > p.pd || (t.pv || 0) >= p.pv }; }), true); if (i < 0) continue; const t = TECH[p.tech[i]];
        const tg = t.to === 'um' || t.to === 'aliado' ? await this.target(t.to) : 1; if (!tg) continue; p.mn -= t.mn || 0; p.pd -= t.pd || 0; p.pv -= t.pv || 0; this.ui();
        if (t.dmg) { await this.strike(p, t.to === 'um' ? [tg] : this.foes.filter(f => f.pv > 0), t); return; }
        this.tip(`${p.name}: ${t.name}`); Sound.fx(t.fx); for (const q of t.to === 'aliado' ? [tg] : t.to === 'grupo' ? this.party.filter(q => q.pv > 0) : [p]) { this.burst(q, '#7ef0ff'); if (t.sh) { q.shield = Math.max(q.shield, t.sh); this.pop(q, 'Escudo', '#7ef0ff'); } if (t.heal) this.heal(q, t.heal); if (t.gmn) { q.mn = Math.min(q.mmax, q.mn + t.gmn); q.pd = Math.min(6, q.pd + t.gpd); this.pop(q, '+' + t.gmn + ' MN', '#7ef0ff'); } } this.ui(); await wait(700); return;
      }
      if (a === 2) { const i = await this.menu(items.map(k => ({ label: ITEMS[k].name, cost: 'x' + S.inv[k], desc: ITEMS[k].desc })), true); if (i < 0) continue; const it = ITEMS[items[i]], q = await this.target('aliado'); if (!q) continue; S.inv[items[i]]--; this.burst(q, '#9ff0a0'); Sound.fx('cura'); if (it.pv) this.heal(q, it.pv); if (it.mn) { q.mn = Math.min(q.mmax, q.mn + it.mn); this.pop(q, '+' + it.mn + ' MN', '#7ef0ff'); } this.ui(); await wait(700); return; }
      p.guard = 1; p.pd = Math.min(6, p.pd + 1); this.pop(p, 'Defesa', '#ffe49a'); Sound.fx('bloqueio'); await wait(450); return;
    }
  },
  heal(q, n) { q.pv = Math.min(q.max, q.pv + n); this.pop(q, '+' + n, '#9ff0a0'); },
  async strike(p, fs, t) {
    this.tip(`${p.name}: ${t.name || 'Ataque'}. Aperte quando os círculos se encontrarem!`); const mel = t.fx === 'golpe' || t.fx === 'critico' || t.fx === 'vapor'; if (mel) await this.move(p, fs[0].sx - 52 - p.sx, 200); p.pose = 3;
    const k = await this.timing(fs[0], 760); if (t.fx) Sound.fx(t.fx); if (k === 2) Sound.fx('critico');
    for (const f of fs) { const d = Math.round(t.dmg * [1, 1.2, 1.5][k] * (f.st ? 1.5 : 1) * (.94 + Math.random() * .12)); f.pv = Math.max(0, f.pv - d); f.hit = .35; this.pop(f, d, k === 2 ? '#ffe49a' : '#fff', k === 2 ? 'Perfeito!' : k ? 'Bom!' : ''); this.burst(f, t.drain ? '#ff4a5a' : t.fx === 'eter' ? '#b48aff' : '#ffd76a'); G.shake = .16; if (t.drain) this.heal(p, d); if (!f.st && f.pv > 0) { f.p = Math.min(f.pm, f.p + t.pr + (k === 2 ? 1 : 0)); if (f.p >= f.pm) { f.st = 1; f.charging = 0; Sound.fx('vapor'); this.pop(f, 'Pressão máxima!', '#ff9a5a'); for (let i = 0; i < 4; i++) this.burst(f, '#f0e8f4'); } } }
    if (t.basic && k) p.pd = Math.min(6, p.pd + 1); await wait(420); p.pose = 0; if (mel) await this.move(p, 0, 200); this.ui(); await wait(180);
  },
  async foeTurn(f) {
    if (f.st) { this.tip(`${f.name} solta vapor e perde a vez.`); Sound.fx('vapor'); for (let i = 0; i < 3; i++) this.burst(f, '#f0e8f4'); await wait(1000); f.st = 0; f.p = 0; return; }
    let a = f.charging ? { n: 'Fornalha aberta', d: 30, all: 1, ms: 980 } : f.acts[f.turn++ % f.acts.length]; f.charging = 0;
    if (a.charge) { f.charging = 1; this.tip(`${f.name} acumula calor! Encha a pressão antes do próximo turno, ou defenda.`); Sound.fx('vapor'); this.burst(f, '#ff9a3a'); G.shake = .4; await wait(1700); return; }
    const live = this.party.filter(p => p.pv > 0), tg = a.all ? live : [live[Math.random() * live.length | 0]]; this.tip(`${f.name}: ${a.n}. Aperte no tempo certo para bloquear!`); await wait(350);
    for (let h = 0; h < (a.hits || 1); h++) {
      const alive = tg.filter(p => p.pv > 0); if (!alive.length) break; if (!a.all) await this.move(f, alive[0].sx + (f.k === 'colosso' ? 84 : 50) - f.sx, 220);
      const k = await this.timing(alive[0], a.ms || 860, 1); if (!a.all) f.ox -= 8;
      for (const p of alive) { let d = Math.round(a.d * (f.rage ? 1.15 : 1) * [1, .6, .22][k] * (p.guard ? .5 : 1) * (.92 + Math.random() * .16)); if (p.shield) { const s = Math.min(p.shield, d); p.shield -= s; d -= s; } p.pv = Math.max(0, p.pv - d); p.hit = .35; if (k === 2) p.pd = Math.min(6, p.pd + 1); this.pop(p, d || 'Escudo', k === 2 ? '#7ef0ff' : '#ff8a7a', k === 2 ? 'Bloqueio perfeito!' : k ? 'Bloqueio' : ''); this.burst(p, k === 2 ? '#7ef0ff' : '#ff8a5a'); if (p.pv <= 0) this.pop(p, 'Caiu', '#ff5a5a'); }
      Sound.fx(k ? 'bloqueio' : 'dano'); if (!k) G.shake = .25; this.ui(); await wait(380);
    } await this.move(f, 0, 240); await wait(160);
  },
  async move(u, to, ms) { const a = u.ox, n = Math.max(1, ms / 16 | 0); for (let i = 1; i <= n; i++) { u.ox = lerp(a, to, i / n); await wait(16); } },
  timing(u, ms, def) { // 2 perfeito, 1 bom, 0 erro
    if (S.flags.auto) return wait(ms * .7).then(() => 1);
    return new Promise(res => {
      const t0 = performance.now(), end = k => { G.onKey = pk; G.onTap = pt; clearTimeout(to); this.ring = null; $('bat').onpointerdown = null; res(k); }, pk = G.onKey, pt = G.onTap;
      const press = () => { const e = performance.now() - t0; if (e < 140) return; const q = Math.abs(e - ms); end(q < 75 ? 2 : q < 165 ? 1 : 0); }; this.ring = { u, t0, ms, def }; G.onKey = k => { if (OK.includes(k)) press(); }; G.onTap = press; $('bat').onpointerdown = press; const to = setTimeout(() => end(0), ms + 170);
    });
  },
  pop(u, s, c, note) { this.pops.push({ u, s: String(s), c, note, t: 0, k: this.pops.filter(p => p.u === u && p.t < .3).length }); },
  burst(u, c) { for (let i = 0; i < 16; i++) this.fxs.push({ x: (u.sx || 0) + u.ox, y: (u.sy || 0) - 30, vx: (Math.random() - .5) * 170, vy: (Math.random() - .7) * 150, l: .3 + Math.random() * .4, c }); },
  draw(g, W, H, dt) {
    const t = G.t; this.bh = Math.max(this.bh || 0, $('bat').offsetHeight); const free = H - this.bh / G.S - 8, fl = Math.min(H * .46, free - 44) & ~3, lo = Math.min(free, fl + 96) | 0, sp = Math.max(6, (lo - fl - 34) / 2); Scenes.battle(g, W, H, t, this.bg, fl);
    const all = []; const slots = [[.32, 1], [.21, 2], [.11, 0.3]];
    this.party.forEach((p, i) => { const [a, r] = this.party.length === 1 ? [.26, 1] : slots[i]; p.sx = Math.max(22, W * a | 0); p.sy = fl + 34 + r * sp | 0; all.push(p); });
    this.foes.forEach((f, i) => { const n = this.foes.length; f.sx = W * (n > 1 ? .66 + i * .18 : f.k === 'colosso' ? .74 : .72) | 0; f.sy = f.k === 'colosso' ? lo : n > 1 ? fl + 38 + i * sp * 1.5 | 0 : fl + 34 + sp * 1.2 | 0; all.push(f); }); all.sort((a, b) => a.sy - b.sy);
    for (const u of all) {
      const x = u.sx + u.ox | 0; if (u.hit > 0) u.hit -= dt; const jit = u.hit > 0 ? (Math.random() * 4 - 2 | 0) : 0;
      if (u.id) { const s = sheet(CAST[u.id]).big, dead = u.pv <= 0; g.globalAlpha = .4; ell(g, '#0c0712', x, u.sy - 1, 17, 5); g.globalAlpha = 1; if (dead) { g.save(); g.translate(x, u.sy - 8); g.rotate(-Math.PI / 2); g.globalAlpha = .75; g.drawImage(s[0], -20, -34); g.restore(); g.globalAlpha = 1; } else { const b = Math.sin(t * 3 + u.sx) > .4 ? 1 : 0; g.drawImage(s[u.pose || 0], x - 20 + jit, u.sy - 62 + b); if (u.shield) { g.globalAlpha = .4 + Math.sin(t * 5) * .12; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283 + t; R(g, '#7ef0ff', x + Math.cos(a) * 25, u.sy - 31 + Math.sin(a) * 35, 2, 2); } g.globalAlpha = 1; } if (this.cur === u) { const y = u.sy - 74 + Math.sin(t * 6) * 2; poly(g, '#1b1126', [[x - 7, y - 5], [x + 7, y - 5], [x, y + 6]]); poly(g, '#f0c25a', [[x - 5, y - 4], [x + 5, y - 4], [x, y + 4]]); } } }
      else { if (u.pv <= 0) { u.gone = (u.gone || 0) + dt; if (u.gone > .9) continue; g.globalAlpha = 1 - u.gone / .9; if (Math.random() < .5) this.burst(u, '#c8b8c8'); } const c = Foes[u.art](u.st ? 0 : t, u.hit > 0, u.rage); g.save(); const ga = g.globalAlpha; g.globalAlpha = ga * .4; ell(g, '#0c0712', x, u.sy - 2, c.width * .42, 7); g.globalAlpha = ga; g.drawImage(c, x - c.width / 2 + jit | 0, u.sy - c.height + (u.st ? 2 : 0)); if (u.hit > .22) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(c, x - c.width / 2 + jit | 0, u.sy - c.height); } g.restore(); g.globalAlpha = 1; if (u.charging && Math.random() < .5) this.fxs.push({ x: x + (Math.random() - .5) * 70, y: u.sy - 70, vx: 0, vy: -90, l: .6, c: '#ff9a3a' }); if (u.st && Math.random() < .5) this.fxs.push({ x: x + (Math.random() - .5) * 40, y: u.sy - c.height * .7, vx: (Math.random() - .5) * 60, vy: -70, l: .6, c: '#f0e8f4' });
        const w = u.k === 'colosso' ? 110 : 62, bx = clamp(x - w / 2 | 0, 4, W - w - 4), by = Math.max(7, u.sy - c.height - 13); R(g, '#1b1126', bx - 2, by - 2, w + 4, 11); R(g, '#d29a45', bx - 1, by - 1, w + 2, 9); R(g, '#1b1126', bx, by, w, 7); R(g, '#c8483f', bx, by, w * u.pv / u.max, 4); R(g, '#f0806a', bx, by, w * u.pv / u.max, 1); for (let i = 0; i < u.pm; i++) R(g, i < u.p ? (u.st ? '#fff' : '#ffb84a') : '#453650', bx + i * w / u.pm, by + 5, w / u.pm - 1, 2); if (this.aim === u) { const y = by - 9 + Math.sin(t * 6) * 2; poly(g, '#7ef0ff', [[x - 6, y - 5], [x + 6, y - 5], [x, y + 4]]); } }
    }
    for (const p of this.fxs) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; R(g, p.c, p.x, p.y, p.l > .3 ? 3 : 2, p.l > .3 ? 3 : 2); } this.fxs = this.fxs.filter(p => p.l > 0);
    if (this.ring) { const { u, t0, ms, def } = this.ring, k = 1 - (performance.now() - t0) / ms, x = u.sx + u.ox, y = u.sy - (u.k === 'colosso' ? 80 : 32), c = def ? '#ff8a7a' : '#7ef0ff', cir = (r, col, n, s) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; R(g, col, x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r - s / 2, s, s); } }; cir(16, '#1b1126', 60, 5); cir(16, '#ffe49a', 60, 3); if (k > -.25) { const r = 16 + k * 52, hot = Math.abs(k) * ms < 90; cir(Math.max(3, r), '#1b1126', 90, 4); cir(Math.max(3, r), hot ? '#fff' : c, 90, 2); } }
    g.textAlign = 'center'; for (const p of this.pops) { p.t += dt; const x = clamp(p.u.sx + p.u.ox, 34, W - 34) | 0, y = Math.max(20, p.u.sy - (p.u.k === 'colosso' ? 100 : 58)) - p.k * 14 - Math.min(16, p.t * 60) | 0, tx = (s, X, Y, c, f) => { g.font = f; g.fillStyle = '#1b1126'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) g.fillText(s, X + a, Y + b); g.fillStyle = c; g.fillText(s, X, Y); }; tx(p.s, x, y, p.c, '20px Texto,monospace'); if (p.note) tx(p.note, x, y - 14, '#ffe49a', '16px Texto,monospace'); } this.pops = this.pops.filter(p => p.t < 1.15);
  },
};
