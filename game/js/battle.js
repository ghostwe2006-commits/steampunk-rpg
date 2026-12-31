// Combate por turnos com pressão de vapor e golpes no tempo certo.
const ITEMS = {
  tonico: { name: 'Tônico de campo', desc: 'Recupera 50 PV e reergue quem caiu.', pv: 50 },
  cha: { name: 'Chá da mãe', desc: 'Recupera 24 MN.', mn: 24 },
};
// to: um, todos (inimigos), aliado, grupo. pr: pressão causada.
const TECH = {
  faisca: { name: 'Faísca de Éter', mn: 6, dmg: 25, pr: 2, to: 'um', fx: 'eter', desc: 'Dano de Éter. Aumenta bem a pressão.' },
  estilhaco: { name: 'Estilhaços', mn: 9, dmg: 13, hits: 3, pr: 1, to: 'um', fx: 'eter', desc: 'Três disparos, um tempo para cada.' },
  fluxo: { name: 'Fluxo de Éter', mn: 11, dmg: 18, pr: 2, to: 'todos', fx: 'eter', desc: 'Dano em todos os inimigos.' },
  impeto: { name: 'Ímpeto', pd: 3, dmg: 40, pr: 3, to: 'um', fx: 'critico', desc: 'Um golpe com tudo o que você tem.' },
  concentrar: { name: 'Concentrar', pd: 1, gmn: 14, to: 'eu', fx: 'cura', desc: 'Troca 1 PD por 14 MN.' },
  veu: { name: 'Véu de Éter', mn: 8, sh: 34, to: 'aliado', fx: 'cura', desc: 'Escudo que absorve 34 de dano.' },
  sangue: { name: 'Corte de Sangue', pv: 14, dmg: 28, pr: 1, to: 'um', drain: 1, fx: 'sangue', desc: 'Intenção. Cura o mesmo valor do dano causado.' },
  valvula: { name: 'Soltar a válvula', pd: 1, dmg: 9, pr: 4, to: 'um', fx: 'vapor', desc: 'Pouco dano, muita pressão.' },
  dupla: { name: 'Marretada dupla', pd: 2, dmg: 17, hits: 2, pr: 1, to: 'um', fx: 'golpe', desc: 'Dois golpes, um tempo para cada.' },
  sobrecarga: { name: 'Sobrecarga', pd: 4, dmg: 54, pr: 3, to: 'um', fx: 'critico', desc: 'A chave inglesa no ponto exato.' },
  remendo: { name: 'Remendo', pd: 2, heal: 36, to: 'aliado', fx: 'cura', desc: 'Recupera 36 PV de um aliado.' },
  blindar: { name: 'Blindagem', pd: 2, sh: 30, to: 'eu', fx: 'bloqueio', desc: 'Escudo próprio que absorve 30 de dano.' },
  raio: { name: 'Raio de Éter', mn: 8, dmg: 31, pr: 2, to: 'um', fx: 'eter', desc: 'Éter concentrado em um ponto.' },
  chuva: { name: 'Chuva de Éter', mn: 14, dmg: 11, hits: 3, pr: 1, to: 'todos', fx: 'eter', desc: 'Três ondas em todos os inimigos.' },
  manto: { name: 'Manto de Éter', mn: 12, sh: 20, to: 'grupo', fx: 'cura', desc: 'Escudo de 20 para o grupo todo.' },
  alento: { name: 'Alento', mn: 9, heal: 30, to: 'aliado', fx: 'cura', desc: 'Recupera 30 PV de um aliado.' },
  foco: { name: 'Respirar', gmn: 16, gpd: 1, to: 'eu', fx: 'cura', desc: 'Recupera 16 MN e 1 PD.' },
};
const FOE = {
  automato: { name: 'Autômato de treino', art: 'automato', m: 2.15, pv: 78, pm: 5, acts: [{ n: 'Soco de latão', d: 11 }, { n: 'Gancho', d: 13, ms: 760 }] },
  cao: { name: 'Vigia de latão', art: 'cao', m: 1.6, pv: 66, pm: 5, acts: [{ n: 'Mordida', d: 14, ms: 720 }, { n: 'Bote duplo', d: 9, hits: 2, ms: 640 }] },
  colosso: { name: 'Colosso da fundição', art: 'colosso', m: 4, pv: 470, pm: 11, acts: [{ n: 'Martelada', d: 22 }, { n: 'Varredura', d: 15, all: 1 }, { charge: 1 }, { n: 'Golpe duplo', d: 14, hits: 2, ms: 680 }] },
};
const TINT = { oficina: '#ffc27a', rua: '#8fd8ff', fundicao: '#ff9a4a' };
const Battle = {
  party: [], foes: [], pops: [], ring: null, fxs: [], cur: null, aim: null, focus: null, stats: {},
  member(id) {
    const B = { hero: { pv: 84 + S.lv * 8, mn: 38 + S.lv * 4, atk: 15, tech: ['faisca', 'estilhaco', 'fluxo', 'impeto', 'concentrar', ...(S.flags.intencao === 1 ? ['sangue'] : S.flags.intencao === 0 ? ['veu'] : [])] }, darian: { pv: 112, mn: 0, atk: 18, tech: ['valvula', 'dupla', 'sobrecarga', 'remendo', 'blindar'] }, elyra: { pv: 78, mn: 56, atk: 10, tech: ['raio', 'chuva', 'manto', 'alento', 'foco'] } }[id];
    let { pv, mn } = B, pd = 1; if (id === 'hero') { if (S.flags.irmao === 0) pv += 14; if (S.flags.irmao === 1) pd += 2; if (S.flags.irmao === 2) mn += 10; }
    return { id, name: id === 'hero' ? S.nome : CAST[id].name, pv, max: pv, mn, mmax: mn, pd, atk: B.atk, tech: B.tech, shield: 0, hit: 0, pose: 'parado', x: 0, z: 0 };
  },
  async run(o) {
    for (;;) {
      const inv = { ...S.inv }, r = await this.fight(o); if (r === 'win') return; S.inv = inv;
      await say(null, 'A luta acabou antes da hora. Respire e tente de novo.');
    }
  },
  async fight({ foes, party, bg, song, intro, lesson, half }) {
    G.busy++; this.bg = bg; this.party = party.map(id => this.member(id)); this.foes = foes.map(k => ({ ...FOE[k], k, max: FOE[k].pv, p: 0, hit: 0, turn: 0, rage: 0 })); this.pops = []; this.fxs = []; this.bolts = []; this.slash = null; this.ring = null; this.cur = null; this.aim = null; this.stats = { maior: 0, perf: 0, bloq: 0 };
    const px = { 1: [0], 2: [-1.4, 1.4], 3: [0, -2.7, 2.7] }[party.length], fx = foes.length > 1 ? [-1.1, 1.2] : [0];
    this.party.forEach((p, i) => { p.x = p.hx = px[i]; p.z = p.hz = i ? .25 : 0; }); this.foes.forEach((f, i) => { f.x = f.hx = fx[i]; f.z = f.hz = f.k === 'colosso' ? 4.7 : 4 + i * .3; });
    Arena.load(bg); this.shot('geral'); Arena.snap(); Sound.play(song || 'luta'); G.flash = .8; $('hud').hidden = true; G.mode = 'battle'; $('bat').hidden = false; $('cmd').innerHTML = ''; this.ui(); this.tip(''); await wait(700); if (intro) await intro(); this.ui();
    let round = 0, res;
    while (!res) {
      round++;
      for (const p of this.party) { if (p.pv <= 0) continue; p.guard = 0; if (round > 1) p.pd = Math.min(6, p.pd + 1); this.cur = p; this.shot('costas', p); Sound.fx('move'); this.ui(); await wait(260); if (lesson) await lesson(round, p); await this.turn(p); this.cur = null; this.ui(); if (!this.foes.some(f => f.pv > 0)) { res = 'win'; break; } if (half && !this.halfDone()) await this.rage(half); }
      if (res) break;
      for (const f of this.foes) { if (f.pv <= 0) continue; this.act = f; this.ui(); await this.foeTurn(f); this.act = null; this.ui(); if (!this.party.some(p => p.pv > 0)) { res = 'lose'; break; } }
    }
    await wait(500); if (res === 'win') await this.victory(); $('bat').hidden = true; G.busy--; return res;
  },
  async victory() {
    Sound.stop(); Sound.fx('vitoria'); this.party.forEach(p => { if (p.pv > 0) p.pose = 'golpe1'; }); this.shot('vitoria'); this.tip(''); const v = $('vit'); v.innerHTML = `<b>Vitória</b><span>Maior dano: ${this.stats.maior}</span><span>Golpes perfeitos: ${this.stats.perf}</span><span>Bloqueios perfeitos: ${this.stats.bloq}</span>`; v.hidden = false; $('bat').classList.add('calmo'); await wait(2600); v.hidden = true; $('bat').classList.remove('calmo');
  },
  halfDone() { const f = this.foes[0]; return f.rage || f.pv > f.max * .5; },
  async rage(cb) { const f = this.foes[0]; this.shot('inimigo', f); f.rage = 1; f.p = 0; f.st = 0; f.charging = 0; Sound.fx('ruptura'); G.shake = 1.1; G.flash = .9; await wait(1300); await cb(); this.ui(); },
  // enquadramentos da câmera: quem está em foco, distância, altura e posição na tela
  shot(kind, u) { this.focus = { kind, u }; },
  camera() {
    const { W, H } = G, tall = H > W * 1.1, F = Math.min(H * .9, W * (tall ? 1.12 : .62)), hor = Math.round(H * (tall ? .34 : .46)), o = this.focus || { kind: 'geral' }, alive = this.foes.filter(f => f.pv > 0), aim = this.aim && this.aim.k ? this.aim : null, foe = aim || (this.act && this.act.pv > 0 ? this.act : null), tx = foe ? foe.x * .8 : alive.length ? alive.reduce((a, f) => a + f.x, 0) / alive.length : 0, tz = foe ? foe.z : 4.2;
    let ax, az, d, sx, h = 1.5, yawK = 1;
    const u = o.u || this.party[0];
    if (o.kind === 'costas') { ax = u.x; az = u.z; d = tall ? 2.7 : 2.25; sx = tall ? .3 : .25; h = tall ? 1.52 : 1.15; }
    else if (o.kind === 'golpe') { ax = u.x; az = u.z; d = 2.9; sx = .34; h = 1.25; }
    else if (o.kind === 'defesa') { ax = u.x; az = u.z; d = tall ? 3.4 : 2.9; sx = tall ? .38 : .36; h = 1.25; }
    else if (o.kind === 'inimigo') { ax = u.x; az = u.z; d = u.k === 'colosso' ? 4.1 : 3; sx = .5; h = 1.1; yawK = 0; }
    else if (o.kind === 'vitoria') { ax = 0; az = .1; d = this.party.length > 2 ? 4.3 : 3.2; sx = .5; h = 1.15; yawK = 0; }
    else { ax = 0; az = 0; d = 4.2; sx = .4; h = 1.75; yawK = .5; }
    const yaw = Math.atan2(tx - ax, Math.max(1.6, tz - az)) * yawK * .8 - (o.kind === 'costas' ? (tall ? .04 : .1) : 0), rx = (sx - .5) * W * d / F, c = Math.cos(yaw), s = Math.sin(yaw);
    return { x: ax - (rx * c + d * s), z: az - (-rx * s + d * c), h, yaw, F, hor };
  },
  tip(s) { $('tip').textContent = s; },
  ui() {
    const A = this.party.filter(p => p.pv > 0), E = this.foes.filter(f => f.pv > 0), i = Math.max(0, A.indexOf(this.cur)), k = E.indexOf(this.act), seq = this.act ? [...E.slice(Math.max(0, k)), ...A, ...E] : [...A.slice(i), ...E, ...A], ord = $('order'); ord.innerHTML = '';
    seq.slice(0, 6).forEach(u => { const c = document.createElement('canvas'); c.width = 46; c.height = 26; c.className = u.k ? 'foe' : ''; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; if (u.k) { g.fillStyle = '#3a1626'; g.fillRect(0, 0, 46, 26); const m = Foes[u.art](0, 0, u.rage), y = { automato: 4, cao: 2, colosso: 22 }[u.k]; g.drawImage(m, Math.round(23 - m.width / 2 + (u.k === 'cao' ? 6 : 0)), -y); } else g.drawImage(portrait(CAST[u.id]), 13, 20, 46, 26, 0, 0, 46, 26); ord.append(c); });
    $('foes').innerHTML = this.foes.map(f => f.pv > 0 ? `<div class="fo ${f.k === 'colosso' ? 'boss' : ''} ${this.aim === f ? 'on' : ''}"><div class="fb"><i style="width:${f.pv / f.max * 100}%"></i></div><div class="fp ${f.st ? 'cheio' : ''}">${Array.from({ length: f.pm }, (_, i) => `<i class="${i < f.p ? 'x' : ''}"></i>`).join('')}</div><span>${f.name}${this.foes.length > 1 ? ' ' + 'AB'[this.foes.indexOf(f)] : ''}</span></div>` : '').join('');
    const box = $('party'); if (box.children.length !== this.party.length || box.dataset.k !== this.party.map(p => p.name).join()) { box.dataset.k = this.party.map(p => p.name).join(); box.innerHTML = this.party.map(() => '<div class="pc"><canvas width="72" height="72"></canvas><div><b></b><p><strong></strong><small></small></p><div class="bar"><i></i></div><div class="bar mn"><i></i></div><div class="pd"></div></div></div>').join(''); this.party.forEach((p, i) => box.children[i].querySelector('canvas').getContext('2d').drawImage(portrait(CAST[p.id]), 0, 0)); }
    this.party.forEach((p, i) => { const e = box.children[i], q = s => e.querySelector(s); e.className = `pc${this.cur === p || this.aim === p ? ' on' : ''}${p.pv <= 0 ? ' ko' : ''}`; q('b').textContent = p.name; q('strong').textContent = p.pv; q('small').textContent = `/${p.max}${p.shield ? ' +' + p.shield : ''}`; q('.bar i').style.width = p.pv / p.max * 100 + '%'; q('.mn').style.visibility = p.mmax ? '' : 'hidden'; q('.mn i').style.width = p.mmax ? p.mn / p.mmax * 100 + '%' : 0; q('.pd').innerHTML = `<em>${p.pd}</em>` + Array.from({ length: 6 }, (_, k) => `<i class="${k < p.pd ? 'x' : ''}"></i>`).join('') + (p.mmax ? `<em class="m">MN ${p.mn}</em>` : ''); });
  },
  async menu(opts, back, hover, cls = '') { const el = $('cmd'); el.className = cls; const i = await pickList(el, opts, { back, keys: 1, hover: (o, i) => { this.tip(o ? o.tip || (cls === 'cards' && o.sub) || '' : ''); hover && hover(o, i); } }); el.className = ''; return i; },
  async target(kind) {
    const L = kind === 'um' ? this.foes.filter(f => f.pv > 0) : this.party; if (kind === 'um' && L.length === 1) return L[0];
    G.onTap = (x, y) => { if (kind !== 'um') return; const i = L.findIndex(f => Math.abs(f.px - x) < f.ph * .5 && y < f.py && y > f.py - f.ph); if (i >= 0) $('cmd').cancelPick(i); };
    const i = await this.menu(L.map(q => ({ label: q.name + (kind === 'um' && L.length > 1 ? ' ' + 'AB'[this.foes.indexOf(q)] : ''), cost: q.pv + ' PV', tip: 'Escolha o alvo.' })), true, (o, i) => { this.aim = L[i] || null; this.ui(); }, 'alvo'); G.onTap = null; this.aim = null; this.ui(); return i < 0 ? null : L[i];
  },
  async turn(p) {
    for (;;) {
      const items = Object.keys(ITEMS).filter(k => S.inv[k] > 0); p.pose = 'parado';
      const a = await this.menu([{ label: 'Atacar', sub: 'No tempo certo, ganha 1 PD.' }, { label: 'Técnicas', sub: 'Habilidades de ' + p.name + '.' }, { label: 'Itens', off: !items.length, sub: 'Usar algo da mochila.' }, { label: 'Defender', sub: 'Metade do dano e mais 1 PD.' }], false, null, 'base');
      if (a === 0) { const f = await this.target('um'); if (!f) continue; await this.strike(p, [f], { dmg: p.atk, pr: 1, fx: 'golpe', basic: 1 }); return; }
      if (a === 1) {
        const i = await this.menu(p.tech.map(k => { const t = TECH[k]; return { label: t.name, sub: t.desc, cost: t.mn ? t.mn + ' MN' : t.pd ? t.pd + ' PD' : t.pv ? t.pv + ' PV' : '0', kind: t.mn ? 'mn' : t.pd ? 'pd' : t.pv ? 'pv' : 'mn', off: (t.mn || 0) > p.mn || (t.pd || 0) > p.pd || (t.pv || 0) >= p.pv }; }), true, null, 'cards'); if (i < 0) continue; const t = TECH[p.tech[i]];
        const tg = t.to === 'um' || t.to === 'aliado' ? await this.target(t.to) : 1; if (!tg) continue; p.mn -= t.mn || 0; p.pd -= t.pd || 0; p.pv -= t.pv || 0; this.ui();
        if (t.dmg) { await this.strike(p, t.to === 'um' ? [tg] : this.foes.filter(f => f.pv > 0), t); return; }
        this.tip(t.name); p.pose = 'magia'; await wait(260); Sound.fx(t.fx); for (const q of t.to === 'aliado' ? [tg] : t.to === 'grupo' ? this.party.filter(q => q.pv > 0) : [p]) { this.burst(q, '#7ef0ff', 26); if (t.sh) { q.shield = Math.max(q.shield, t.sh); this.pop(q, 'Escudo', '#7ef0ff'); } if (t.heal) this.heal(q, t.heal); if (t.gmn) { q.mn = Math.min(q.mmax, q.mn + t.gmn); q.pd = Math.min(6, q.pd + (t.gpd || 0)); this.pop(q, '+' + t.gmn + ' MN', '#7ef0ff'); } } this.ui(); await wait(800); p.pose = 'parado'; return;
      }
      if (a === 2) { const i = await this.menu(items.map(k => ({ label: ITEMS[k].name, cost: 'x' + S.inv[k], kind: 'pd', sub: ITEMS[k].desc })), true, null, 'cards'); if (i < 0) continue; const it = ITEMS[items[i]], q = await this.target('aliado'); if (!q) continue; S.inv[items[i]]--; p.pose = 'magia'; this.burst(q, '#9ff0a0', 26); Sound.fx('cura'); if (it.pv) this.heal(q, it.pv); if (it.mn) { q.mn = Math.min(q.mmax, q.mn + it.mn); this.pop(q, '+' + it.mn + ' MN', '#7ef0ff'); } this.ui(); await wait(800); p.pose = 'parado'; return; }
      p.guard = 1; p.pose = 'guarda'; p.pd = Math.min(6, p.pd + 1); this.pop(p, 'Defesa', '#ffe49a'); Sound.fx('bloqueio'); await wait(600); return;
    }
  },
  heal(q, n) { if (q.pv <= 0) q.pose = 'parado'; q.pv = Math.min(q.max, q.pv + n); this.pop(q, '+' + n, '#9ff0a0'); },
  damage(f, d, k, c) { f.pv = Math.max(0, f.pv - d); f.hit = .35; this.stats.maior = Math.max(this.stats.maior, d); this.pop(f, d, k === 2 ? '#ffe49a' : '#fff', k === 2 ? 'Perfeito!' : k ? 'Bom!' : ''); this.burst(f, c, k === 2 ? 34 : 20); G.shake = k === 2 ? .28 : .16; },
  async strike(p, fs, t) {
    this.tip(`${t.name || 'Ataque'}: aperte quando os círculos se encontrarem!`); const mel = t.fx !== 'eter', n = t.hits || 1, f0 = fs[0]; this.shot('golpe', p);
    if (mel) { await this.move(p, f0.x * .9 - (f0.k === 'colosso' ? .9 : .75), f0.z - (f0.k === 'colosso' ? 1.75 : 1.35), 420, 1); p.pose = 'golpe1'; } else { p.pose = 'magia'; await wait(280); }
    for (let h = 0; h < n; h++) {
      const live = fs.filter(f => f.pv > 0); if (!live.length) break; if (h) p.pose = mel ? 'golpe1' : 'magia'; if (!mel) live.forEach(f => this.bolts.push({ p, f, t: 0, d: h ? .56 : .76 }));
      const k = await this.timing(live[0], h ? 560 : 760); if (mel) p.pose = 'golpe2'; if (k === 2) this.stats.perf++; Sound.fx(t.fx); if (k === 2) Sound.fx('critico');
      for (const f of live) { const d = Math.round(t.dmg * [1, 1.2, 1.5][k] * (f.st ? 1.5 : 1) * (.94 + Math.random() * .12)); this.damage(f, d, k, t.drain ? '#ff4a5a' : mel ? '#ffd76a' : '#b48aff'); if (mel) this.slash = { f, t: 0, c: t.drain ? '#ff4a5a' : t.fx === 'critico' ? '#ffb84a' : '#e8f4ff', v: h % 2 }; if (t.drain) this.heal(p, d); if (!f.st && f.pv > 0) { f.p = Math.min(f.pm, f.p + t.pr + (k === 2 ? 1 : 0)); if (f.p >= f.pm) { f.st = 1; f.charging = 0; Sound.fx('vapor'); this.pop(f, 'Pressão máxima!', '#ff9a5a'); this.burst(f, '#f0e8f4', 50); } } }
      if (t.basic && k) p.pd = Math.min(6, p.pd + 1); this.ui(); await wait(h < n - 1 ? 220 : 480);
    }
    if (mel) await this.move(p, p.hx, p.hz, 380, 1); p.pose = 'parado'; await wait(140);
  },
  async foeTurn(f) {
    if (f.st) { this.shot('inimigo', f); this.tip(`${f.name} solta vapor e perde a vez.`); Sound.fx('vapor'); this.burst(f, '#f0e8f4', 50); await wait(1200); f.st = 0; f.p = 0; return; }
    let a = f.charging ? { n: 'Fornalha aberta', d: 30, all: 1, ms: 980 } : f.acts[f.turn++ % f.acts.length]; f.charging = 0;
    if (a.charge) { f.charging = 1; this.shot('inimigo', f); this.tip(`${f.name} acumula calor! Encha a pressão antes do próximo turno, ou defenda.`); Sound.fx('vapor'); this.burst(f, '#ff9a3a', 40); G.shake = .4; await wait(2000); return; }
    const live = this.party.filter(p => p.pv > 0), tg = a.all ? live : [live[Math.random() * live.length | 0]]; this.shot('defesa', tg[0]); this.tip(`${a.n}: aperte no tempo certo para bloquear!`); await wait(520); let perfect = 1;
    for (let h = 0; h < (a.hits || 1); h++) {
      const alive = tg.filter(p => p.pv > 0); if (!alive.length) break; alive.forEach(p => { p.pose = 'guarda'; }); const q = alive[0], near = f.k === 'colosso' ? 2.1 : 1.25; if (!a.all) await this.move(f, q.x * .9 + .3, q.z + near + .7, 300);
      const lunge = !a.all && wait((a.ms || 860) - 130).then(() => this.move(f, q.x + .15, q.z + near, 130)); const k = await this.timing(q, a.ms || 860, 1); if (lunge) await lunge; if (k === 2) this.stats.bloq++; else perfect = 0;
      if (a.all) { for (let i = 0; i < 40; i++) this.fxs.push({ x: Math.random() * G.W, y: G.H * (.4 + Math.random() * .3), vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 120, l: .4 + Math.random() * .5, c: f.rage ? '#ff5ac8' : '#ff9a3a' }); }
      for (const p of alive) { let d = Math.round(a.d * (f.rage ? 1.15 : 1) * [1, .6, .22][k] * (p.guard ? .5 : 1) * (.92 + Math.random() * .16)); if (p.shield) { const s = Math.min(p.shield, d); p.shield -= s; d -= s; } p.pv = Math.max(0, p.pv - d); p.hit = .35; if (k === 2) p.pd = Math.min(6, p.pd + 1); this.pop(p, d || 'Escudo', k === 2 ? '#7ef0ff' : '#ff8a7a', p === q ? k === 2 ? 'Bloqueio perfeito!' : k ? 'Bloqueio' : '' : ''); this.burst(p, k === 2 ? '#7ef0ff' : '#ff8a5a', 18); if (p.pv <= 0) this.pop(p, 'Caiu', '#ff5a5a'); }
      Sound.fx(k ? 'bloqueio' : 'dano'); if (!k) G.shake = .3; if (k === 2) G.flash = Math.max(G.flash, .25); this.ui(); await wait(400);
    }
    const q = tg[0]; if (perfect && !a.all && q.pv > 0) { this.tip('Contra-ataque!'); q.pose = 'golpe1'; await wait(200); q.pose = 'golpe2'; Sound.fx('critico'); this.slash = { f, t: 0, c: '#7ef0ff', v: 1 }; this.damage(f, Math.round(q.atk * 1.1), 0, '#7ef0ff'); this.ui(); await wait(520); }
    if (f.pv > 0) await this.move(f, f.hx, f.hz, 300); this.party.forEach(p => { p.pose = p.guard && p.pv > 0 ? 'guarda' : 'parado'; }); await wait(160);
  },
  async move(u, x, z, ms, run) { const a = u.x, b = u.z, t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); u.x = lerp(a, x, e); u.z = lerp(b, z, e); if (run) u.pose = (performance.now() - t0) / 105 & 1 ? 'corre1' : 'corre2'; if (k >= 1) break; await wait(14); } },
  timing(u, ms, def) { // 2 perfeito, 1 bom, 0 erro
    if (S.flags.auto) return wait(ms * .7).then(() => 1);
    return new Promise(res => {
      const t0 = performance.now(), end = k => { G.onKey = pk; G.onTap = pt; clearTimeout(to); this.ring = null; $('bat').onpointerdown = null; res(k); }, pk = G.onKey, pt = G.onTap;
      const press = () => { const e = performance.now() - t0; if (e < 140) return; const q = Math.abs(e - ms); end(q < 75 ? 2 : q < 165 ? 1 : 0); }; this.ring = { u, t0, ms, def }; G.onKey = k => { if (OK.includes(k)) press(); }; G.onTap = press; $('bat').onpointerdown = press; const to = setTimeout(() => end(0), ms + 170);
    });
  },
  pop(u, s, c, note) { this.pops.push({ u, s: String(s), c, note, t: 0, k: this.pops.filter(p => p.u === u && p.t < .3).length }); },
  burst(u, c, n = 16) { for (let i = 0; i < n; i++) this.fxs.push({ x: (u.px || 0) + (Math.random() - .5) * 16, y: (u.py || 0) - (u.ph || 60) * .55, vx: (Math.random() - .5) * 230, vy: (Math.random() - .7) * 200, l: .3 + Math.random() * .45, c }); },
  draw(g, W, H, dt) {
    const t = G.t, cam = Arena.follow(this.camera(), dt, this.focus && this.focus.kind === 'golpe' ? 7 : 5); Arena.draw(g, W, H, t);
    const all = [...this.party, ...this.foes].map(u => { const q = Arena.at(u.x, 0, u.z); u.px = q.x; u.py = q.y; u.d = q.d; u.sc = q.s; u.ph = (u.k ? u.m : 1.75) * q.s; return u; }).filter(u => u.d > .5).sort((a, b) => b.d - a.d);
    for (const u of all) {
      if (u.hit > 0) u.hit -= dt; const jit = u.hit > 0 ? (Math.random() * 6 - 3 | 0) : 0, x = u.px + jit; g.globalAlpha = .45; ell(g, '#07040c', u.px, u.py, u.sc * (u.k ? u.m * .3 : .34), u.sc * (u.k ? u.m * .07 : .07)); g.globalAlpha = 1;
      if (u.id) {
        const ko = u.pv <= 0, im = FIG.get(CAST[u.id], ko ? 'parado' : u.pose, t + u.hx, TINT[this.bg]), k = u.sc * 1.75 / 200; if (ko) { g.save(); g.translate(x, u.py - 10 * k); g.rotate(-1.5); g.globalAlpha = .8; g.drawImage(im, -FX * k, -FY * k + 60 * k, FW * k, FH * k); g.restore(); continue; }
        if (this.focus && this.focus.kind === 'costas' && this.cur && u !== this.cur) g.globalAlpha = .8; g.drawImage(im, Math.round(x - FX * k), Math.round(u.py - FY * k), Math.round(FW * k), Math.round(FH * k)); g.globalAlpha = 1;
        if (u.pose === 'magia') { g.globalCompositeOperation = 'lighter'; const r = Math.round(u.sc * .5) & ~3, l = lightSprite('#8a6af0', Math.max(8, r)); g.globalAlpha = .7 + Math.sin(t * 20) * .2; g.drawImage(l, x + 46 * k - l.width / 2, u.py - 184 * k - l.height / 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        if (u.shield) { g.globalAlpha = .5 + Math.sin(t * 5) * .15; for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283 + t * .7; R(g, i % 5 ? '#7ef0ff' : '#fff', x + Math.cos(a) * u.sc * .55, u.py - u.sc * .92 + Math.sin(a) * u.sc * 1.05, 2, 2); } g.globalAlpha = 1; }
      } else {
        if (u.pv <= 0) { u.gone = (u.gone || 0) + dt; if (u.gone > .9) continue; g.globalAlpha = 1 - u.gone / .9; if (Math.random() < .5) this.burst(u, '#c8b8c8', 6); }
        const c = Foes[u.art](u.st ? 0 : t, u.hit > 0, u.rage), k = u.ph / c.height, w = Math.round(c.width * k), h = Math.round(c.height * k), X = Math.round(x - w / 2), Y = Math.round(u.py - h + (u.st ? 3 : 0)); g.drawImage(c, X, Y, w, h); if (u.hit > .22) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(c, X, Y, w, h); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1;
        if (u.charging) { g.globalCompositeOperation = 'lighter'; const l = lightSprite('#ff7a2a', Math.max(20, Math.round(u.ph * .5) & ~7)); g.globalAlpha = .5 + Math.sin(t * 9) * .2; g.drawImage(l, x - l.width / 2, u.py - u.ph * .48 - l.height / 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        if ((u.st || u.charging) && Math.random() < .6) this.fxs.push({ x: x + (Math.random() - .5) * w * .6, y: u.py - h * .8, vx: (Math.random() - .5) * 60, vy: -80, l: .7, c: u.st ? '#f0e8f4' : '#ff9a3a' }); if (this.aim === u) { const y = Math.max(34, Y - 10) + Math.sin(t * 6) * 2; poly(g, '#1b1126', [[x - 9, y - 8], [x + 9, y - 8], [x, y + 6]]); poly(g, '#7ef0ff', [[x - 7, y - 7], [x + 7, y - 7], [x, y + 3]]); }
      }
    }
    for (const b of this.bolts) { b.t += dt; const k = clamp(b.t / b.d, 0, 1), q = k * k * k, ks = b.p.sc * 1.75 / 200, x0 = b.p.px + 46 * ks, y0 = b.p.py - 184 * ks, x1 = b.f.px, y1 = b.f.py - b.f.ph * .5; for (let i = 0; i < 12; i++) { const e = Math.max(0, q - i * .025), X = lerp(x0, x1, e), Y = lerp(y0, y1, e) - Math.sin(e * 3.14) * 16, r = (1 - i / 13) * lerp(9, 5, q); ell(g, i ? i % 2 ? '#8a6af0' : '#b48aff' : '#fff', X, Y, r, r); } } this.bolts = this.bolts.filter(b => b.t < b.d + .05);
    if (this.slash) { const s = this.slash; s.t += dt; const k = s.t / .26; if (k > 1) this.slash = null; else { const r = Math.max(40, s.f.ph * .5), x = s.f.px, y = s.f.py - s.f.ph * .5, pts = [], n = 14, a0 = s.v ? -.4 : -2.5, dir = s.v ? 1 : -1; for (let i = 0; i <= n; i++) { const a = a0 + dir * -1 * i / n * 2.6 * Math.min(1, k * 2.2); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .8]); } for (let i = n; i >= 0; i--) { const a = a0 + dir * -1 * i / n * 2.6 * Math.min(1, k * 2.2), w = Math.sin(i / n * 3.14) * r * .3 * (1 - k); pts.push([x + Math.cos(a) * (r - w), y + Math.sin(a) * (r - w) * .8]); } poly(g, s.c, pts); } }
    for (const p of this.fxs) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; const z = p.l > .4 ? 4 : p.l > .2 ? 3 : 2; R(g, p.c, p.x, p.y, z, z); } this.fxs = this.fxs.filter(p => p.l > 0);
    if (this.ring) { const { u, t0, ms, def } = this.ring, k = 1 - (performance.now() - t0) / ms, x = clamp(u.px, 40, W - 40), y = clamp(u.py - u.ph * .55, 46, H * .72), c = def ? '#ff8a7a' : '#7ef0ff', cir = (r, col, n, s) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; R(g, col, x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r - s / 2, s, s); } }; cir(20, '#1b1126', 80, 5); cir(20, '#ffe49a', 80, 3); if (k > -.25) { const r = Math.max(3, 20 + k * 66), hot = Math.abs(k) * ms < 90; cir(r, '#1b1126', 130, 5); cir(r, hot ? '#fff' : c, 130, 3); } }
    g.textAlign = 'center'; for (const p of this.pops) { p.t += dt; const u = p.u, x = clamp(u.px + (u.id ? 26 : 0), 50, W - 50) | 0, y = Math.max(54, u.py - u.ph * (u.id ? .8 : .72)) - p.k * 20 - Math.min(20, p.t * 80) | 0, z = p.t < .12 ? 34 : 27, tx = (s, X, Y, c, f) => { g.font = f; g.fillStyle = '#1b1126'; for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1]]) g.fillText(s, X + a, Y + b); g.fillStyle = c; g.fillText(s, X, Y); }; tx(p.s, x, y, p.c, `700 ${z}px Titulo,Texto,monospace`); if (p.note) tx(p.note, x, y - 21, '#ffe49a', '19px Texto,monospace'); } this.pops = this.pops.filter(p => p.t < 1.2);
    Arena.over(g, W, H);
  },
};
