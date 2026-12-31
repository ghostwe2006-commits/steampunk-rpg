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
  lanca: { name: 'Lança de Éter', mn: 13, dmg: 42, pr: 2, to: 'um', fx: 'eter', forma: 'raio', desc: 'Um golpe rápido e concentrado de Éter.' },
  chuvaeter: { name: 'Queda do Éter', mn: 20, dmg: 17, hits: 2, pr: 2, to: 'todos', fx: 'eter', forma: 'chuva', desc: 'Duas ondas em todos os inimigos.' },
  lembranca: { name: 'Lembrança', mn: 9, dmg: 14, pr: 2, to: 'um', fx: 'eter', cor: '#c8ff9a', marca: 1, desc: 'Conhecimento. O alvo exposto recebe 30% mais dano.' },
  sutura: { name: 'Sutura', pv: 10, heal: 46, to: 'aliado', fx: 'cura', cor: '#ff5a6a', desc: 'Intenção. Íris paga 10 PV para curar 46 de alguém.' },
  pulso: { name: 'Pulso', mn: 8, dmg: 23, pr: 3, to: 'um', fx: 'eter', cor: '#ff5a6a', desc: 'Dano e muita pressão ou desequilíbrio.' },
  hemorragia: { name: 'Hemorragia', pv: 15, dmg: 30, pr: 1, to: 'um', drain: 1, voo: 1, fx: 'sangue', desc: 'Intenção. Cura o mesmo valor do dano causado.' },
  transfusao: { name: 'Transfusão', mn: 15, heal: 26, to: 'grupo', fx: 'cura', cor: '#ff8a9a', desc: 'Recupera 26 PV do grupo todo.' },
  promessa: { name: 'Promessa', mn: 24, heal: 58, to: 'grupo', fx: 'cura', cor: '#ffd0a0', desc: 'Vínculo. Recupera 58 PV do grupo todo.' },
  muralha: { name: 'Muralha', pd: 3, sh: 26, to: 'grupo', fx: 'bloqueio', desc: 'Escudo de 26 para o grupo todo.' },
  terremoto: { name: 'Terremoto', pd: 4, dmg: 28, pr: 3, to: 'todos', fx: 'golpe', desc: 'A marreta no chão. Acerta todos os inimigos.' },
  locomotiva: { name: 'Locomotiva', pd: 5, dmg: 72, pr: 4, to: 'um', fx: 'critico', desc: 'Vínculo. Tudo o que Bento tem, de uma vez.' },
  sussurro: { name: 'Sussurro', mn: 8, dmg: 18, pr: 3, to: 'um', fx: 'eter', cor: '#c8a0ff', marca: 1, desc: 'Expõe o alvo, que recebe 30% mais dano.' },
  espinhos: { name: 'Espinhos', mn: 12, dmg: 14, hits: 3, pr: 1, to: 'um', fx: 'eter', forma: 'cristal', cor: '#b48aff', desc: 'Três disparos, um tempo para cada.' },
  noite: { name: 'Véu da noite', mn: 12, sh: 22, to: 'grupo', fx: 'cura', cor: '#b48aff', desc: 'Escudo de 22 para o grupo todo.' },
  eco: { name: 'Eco', mn: 16, dmg: 24, pr: 2, to: 'todos', fx: 'eter', cor: '#8a7aff', desc: 'Dano em todos os inimigos.' },
  despedida: { name: 'Despedida', mn: 24, dmg: 66, pr: 3, to: 'um', fx: 'eter', forma: 'raio', cor: '#ffe0ff', desc: 'Vínculo. O feitiço que Nara não conseguiu usar uma vez.' },
  foco: { name: 'Respirar', gmn: 16, gpd: 1, to: 'eu', fx: 'cura', desc: 'Recupera 16 MN e 1 PD.' },
};
const FOE = {
  automato: { name: 'Autômato de treino', art: 'automato', m: 2.15, pv: 78, pm: 5, acts: [{ n: 'Soco de latão', d: 11 }, { n: 'Gancho', d: 13, ms: 760 }] },
  cao: { name: 'Vigia de latão', art: 'cao', m: 1.32, pv: 66, pm: 5, acts: [{ n: 'Mordida', d: 14, ms: 720 }, { n: 'Bote duplo', d: 9, hits: 2, ms: 640 }] },
  vigiaMedo: { name: 'Vigia tomado', art: 'cao', tint: '#ff9ad8', m: 1.36, pv: 96, pm: 6, cor: '#ff5ac8', acts: [{ n: 'Mordida', d: 17, ms: 720 }, { n: 'Bote triplo', d: 8, hits: 3, ms: 560 }] },
  autoMedo: { name: 'Autômato tomado', art: 'automato', tint: '#ffa0dc', m: 2.2, pv: 128, pm: 7, cor: '#ff5ac8', acts: [{ n: 'Soco cego', d: 19 }, { n: 'Dois murros', d: 12, hits: 2, ms: 640 }, { n: 'Jato de vapor', d: 13, all: 1, ms: 900 }] },
  broca: { name: 'Perfuratriz', art: 'broca', big: 1, zz: 4.8, m: 4, pv: 660, pm: 12, cor: '#ff5ac8', forn: { n: 'Perfuração', d: 34, all: 1, ms: 1000 }, junta: 'A broca gira cada vez mais rápido! Encha a pressão antes do próximo turno, ou defenda.', acts: [{ n: 'Golpe de broca', d: 25 }, { n: 'Desabamento', d: 17, all: 1, ms: 920 }, { charge: 1 }, { n: 'Broca dupla', d: 15, hits: 2, ms: 660 }] },
  enlutado: { name: 'Enlutado', art: CAST.enlutado, vivo: 1, fraco: 'golpe', m: 1.8, pv: 150, pm: 6, cor: '#b48aff', acts: [{ n: 'Lâmina de luto', d: 20, ms: 760 }, { n: 'Prece de sangue', d: 15, dreno: 1, cor: '#ff4a5a', ms: 820 }] },
  espectro: { name: 'Espectro', art: 'espectro', vivo: 1, fraco: 'eter', m: 2.15, pv: 160, pm: 6, cor: '#8affe8', acts: [{ n: 'Garra fria', d: 21 }, { n: 'Lamento', d: 13, all: 1, mn: 5, ms: 920 }] },
  lamento: { name: 'Lamento', art: 'lamento', vivo: 1, fraco: 'eter', m: 2.3, pv: 240, pm: 7, cor: '#ff8ae0', aura: '#ff8ae0', acts: [{ n: 'Abraço', d: 20, dreno: 1 }, { n: 'Voz conhecida', d: 15, all: 1, mn: 6, ms: 920 }] },
  galhada: { name: 'Guardião da mata', art: 'galhada', vivo: 1, big: 1, zz: 4.4, m: 3, pv: 460, pm: 9, cor: '#ffd27a', aura: '#ffd27a', forn: { n: 'Inverno', d: 28, all: 1, ms: 980 }, junta: 'O guardião ergue os braços. Desequilibre antes do próximo turno, ou defenda.', acts: [{ n: 'Raiz', d: 24 }, { n: 'Vendaval', d: 16, all: 1, ms: 920 }, { charge: 1 }] },
  cora: { name: 'Irmã Cora', art: CAST.cora, vivo: 1, fraco: 'golpe', m: 1.8, pv: 470, pm: 9, cor: '#ff8ae0', acts: [{ n: 'Corte ritual', d: 24, ms: 760 }, { n: 'Sangue por sangue', d: 18, dreno: 1, cor: '#ff4a5a' }, { n: 'Coro', d: 17, all: 1, ms: 920 }] },
  memDarian: { name: 'Memória de Darian', art: CAST.ecoDarian, vivo: 1, tint: '#8ae8ff', fraco: 'eter', m: 1.8, pv: 380, pm: 9, cor: '#8ae8ff', acts: [{ n: 'Marretada', d: 25, ms: 780 }, { n: 'Marretada dupla', d: 15, hits: 2, ms: 620 }] },
  memElyra: { name: 'Memória de Elyra', art: CAST.ecoElyra, vivo: 1, tint: '#8ae8ff', fraco: 'golpe', m: 1.8, pv: 310, pm: 8, cor: '#8ae8ff', acts: [{ n: 'Raio de Éter', d: 23, ms: 820 }, { n: 'Chuva de Éter', d: 17, all: 1, ms: 920 }] },
  guardiao: { name: 'Bibliotecário', art: 'guardiao', vivo: 1, big: 1, zz: 4.4, m: 3.1, pv: 720, pm: 11, cor: '#c8ff9a', aura: '#c8ff9a', forn: { n: 'Página final', d: 38, all: 1, ms: 1000 }, junta: 'O Bibliotecário abre o último livro. Desequilibre antes do próximo turno, ou defenda.', acts: [{ n: 'Correção', d: 28 }, { n: 'Esquecimento', d: 18, all: 1, mn: 10, ms: 920 }, { charge: 1 }, { n: 'Nota de rodapé', d: 12, hits: 3, ms: 560 }] },
  morto: { name: 'Morto que anda', art: CAST.morto, vivo: 1, fraco: 'golpe', m: 1.78, pv: 190, pm: 7, cor: '#ff5ac8', acts: [{ n: 'Mãos', d: 24, ms: 900 }, { n: 'Mordida', d: 18, dreno: 1, ms: 760 }] },
  amaro: { name: 'Amaro', art: CAST.amaro, vivo: 1, fraco: 'golpe', m: 1.86, pv: 720, pm: 11, cor: '#ff5ac8', acts: [{ n: 'Ponteiro', d: 28, ms: 700 }, { n: 'Hora marcada', d: 20, all: 1, ms: 1000 }, { n: 'Tique-taque', d: 13, hits: 3, ms: 520 }, { n: 'Hora emprestada', d: 22, dreno: 1, cor: '#ff4a5a' }] },
  voltou: { name: 'O que voltou', art: 'voltou', vivo: 1, big: 1, zz: 4.8, m: 3.9, pv: 1180, pm: 13, cor: '#ff4ac0', aura: '#ff4ac0', raiva: '#ff8ad8', forn: { n: 'O preço', d: 44, all: 1, ms: 1050 }, junta: 'Tudo fica em silêncio. Desequilibre antes do próximo turno, ou defenda.', acts: [{ n: 'Mão pequena', d: 30 }, { n: 'Canção de ninar', d: 21, all: 1, mn: 6, ms: 940 }, { charge: 1 }, { n: 'Papai', d: 14, hits: 3, ms: 560 }, { n: 'Fome', d: 24, dreno: 1 }] },
  colosso: { name: 'Colosso da fundição', art: 'colosso', big: 1, zz: 4.7, m: 4, pv: 470, pm: 11, acts: [{ n: 'Martelada', d: 22 }, { n: 'Varredura', d: 15, all: 1 }, { charge: 1 }, { n: 'Golpe duplo', d: 14, hits: 2, ms: 680 }] },
};
// Atributos e técnicas de quem luta ao lado do jogador, por nível (n) e escolhas (f).
const GENTE = {
  hero: (n, f) => ({ pv: 84 + n * 8, mn: 38 + n * 4, atk: 15, tech: ['faisca', ...(n < 7 ? ['estilhaco'] : []), 'fluxo', 'impeto', 'concentrar', ...(f.intencao === 1 ? ['sangue'] : f.intencao === 0 ? ['veu'] : []), ...(n > 3 ? ['lanca'] : []), ...(n > 6 ? ['chuvaeter'] : []), ...(f.saber === 0 ? ['lembranca'] : [])] }),
  darian: () => ({ pv: 112, mn: 0, atk: 18, tech: ['valvula', 'dupla', 'sobrecarga', 'remendo', 'blindar'] }),
  elyra: () => ({ pv: 78, mn: 56, atk: 10, tech: ['raio', 'chuva', 'manto', 'alento', 'foco'] }),
  iris: (n, f) => ({ pv: 62 + n * 8, mn: 30 + n * 4, atk: 11, tech: ['sutura', 'pulso', 'hemorragia', 'transfusao', 'foco', ...(f.l_iris > 2 ? ['promessa'] : [])] }),
  bento: (n, f) => ({ pv: 104 + n * 10, mn: 0, atk: 18, tech: ['valvula', 'dupla', 'muralha', 'terremoto', 'remendo', ...(f.l_bento > 1 ? ['locomotiva'] : [])] }),
  nara: (n, f) => ({ pv: 58 + n * 7, mn: 40 + n * 4, atk: 10, tech: ['sussurro', 'espinhos', 'noite', 'eco', 'foco', ...(f.l_nara > 0 ? ['despedida'] : [])] }),
};
const TINT = { oficina: '#ffc27a', rua: '#8fd8ff', fundicao: '#ff9a4a' };
const Battle = {
  party: [], foes: [], pops: [], ring: null, tw: [], cur: null, aim: null, focus: null, stats: {},
  member(id) {
    const B = GENTE[id](S.lv, S.flags);
    let { pv, mn } = B, pd = 1; if (id === 'hero') { if (S.flags.irmao === 0) pv += 14; if (S.flags.irmao === 1) pd += 2; if (S.flags.irmao === 2) mn += 10; }
    return { id, name: id === 'hero' ? S.nome : CAST[id].name.split(' ').pop(), pv, max: pv, mn, mmax: mn, pd, atk: B.atk, tech: B.tech, shield: 0, hit: 0, pose: 'parado', x: 0, z: 0 };
  },
  async run(o) {
    for (;;) {
      const inv = { ...S.inv }, r = await this.fight(o); if (r === 'win') return; S.inv = inv;
      await say(null, 'A luta acabou antes da hora. Respire e tente de novo.');
    }
  },
  async fight({ foes, party, bg, song, intro, lesson, half }) {
    G.busy++; this.bg = bg; this.party = party.map(id => this.member(id)); this.foes = foes.map(k => ({ ...FOE[k], k, max: FOE[k].pv, p: 0, hit: 0, turn: 0, rage: 0 })); this.pops = []; this.tw = []; this.gelo = this.soco = 0; this.ring = null; this.marca = null; this.cur = null; this.aim = null; this.stats = { maior: 0, perf: 0, bloq: 0 };
    const px = { 1: [0], 2: [-1.4, 1.4], 3: [0, -2.7, 2.7] }[party.length], fx = [[0], [-1.1, 1.2], [-1.9, 0, 1.9]][foes.length - 1];
    this.party.forEach((p, i) => { p.x = p.hx = px[i]; p.z = p.hz = i ? 1 : 0; }); this.foes.forEach((f, i) => { f.x = f.hx = fx[i]; f.z = f.hz = f.zz || 4 + i * .3; });
    Arena.load(bg); this.alvo = null; this.shot('geral'); Arena.snap(); Sound.play(song || 'luta'); G.flash = .8; $('hud').hidden = true; G.mode = 'battle'; $('bat').hidden = false; $('cmd').innerHTML = ''; this.ui(); this.tip(''); await wait(700); if (intro) await intro(); this.ui();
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
    Sound.stop(); Sound.fx('vitoria'); this.party.forEach(p => { if (p.pv > 0) p.pose = 'vitoria'; }); this.shot('vitoria'); Arena.snap(); this.tip(''); const v = $('vit'); v.innerHTML = `<b>Vitória</b><span>Maior dano: ${this.stats.maior}</span><span>Golpes perfeitos: ${this.stats.perf}</span><span>Bloqueios perfeitos: ${this.stats.bloq}</span>`; v.hidden = false; $('bat').classList.add('calmo'); await wait(2600); v.hidden = true; $('bat').classList.remove('calmo');
  },
  halfDone() { const f = this.foes[0]; return f.rage || f.pv > f.max * .5; },
  async rage(cb) { const f = this.foes[0]; this.shot('inimigo', f); f.rage = 1; f.p = 0; f.st = 0; f.charging = 0; Sound.fx('ruptura'); G.shake = 1.1; G.flash = .9; await wait(1300); await cb(); this.ui(); },
  // enquadramentos da câmera: quem está em foco, distância, altura e posição na tela
  shot(kind, u) { this.focus = { kind, u }; },
  camera() {
    const { W, H } = G, tall = H > W * 1.1, F = Math.min(H * .9, W * (tall ? 1.12 : .62)), hor = Math.round(H * (tall ? .34 : .43)), o = this.focus || { kind: 'geral' }, alive = this.foes.filter(f => f.pv > 0), aim = this.aim && this.aim.k ? this.aim : null, foe = aim || (this.act && this.act.pv > 0 ? this.act : null), tx = foe ? foe.x * .8 : alive.length ? alive.reduce((a, f) => a + f.x, 0) / alive.length : 0, tz = foe ? foe.z : 4.2;
    let ax, az, d, sx, h = 1.5, yawK = 1;
    const u = o.u || this.party[0];
    if (o.kind === 'costas') { ax = u.x; az = u.z; d = tall ? 2.9 : 2.7; sx = tall ? .27 : .22; h = tall ? 1.6 : 1.45; }
    else if (o.kind === 'golpe') { ax = u.x; az = u.z; d = tall ? 4 : 3.3; sx = tall ? .4 : .32; h = tall ? 1.5 : 1.35; }
    else if (o.kind === 'defesa') { ax = u.x; az = u.z; d = tall ? 3.5 : 3.2; sx = tall ? .36 : .33; h = 1.35; }
    else if (o.kind === 'inimigo') { ax = u.x; az = u.z; d = u.big ? u.m + .1 : 3; sx = .5; h = 1.1; yawK = 0; }
    else if (o.kind === 'vitoria') { const n = this.party.length; d = (n > 2 ? 6.4 : n > 1 ? 4.8 : 3.9) * (tall ? n > 1 ? 1.35 : 1.05 : 1); return { x: Math.sin(G.t * .3) * .5, z: d, h: 1.25, yaw: Math.PI, F, hor: Math.round(H * .42) }; }
    else { ax = 0; az = 0; d = 4.2; sx = .4; h = 1.75; yawK = .5; }
    const yaw = Math.atan2(tx - ax, Math.max(1.6, tz - az)) * yawK * .8 - (o.kind === 'costas' ? (tall ? .04 : .07) : o.kind === 'golpe' ? .42 : 0), rx = (sx - .5) * W * d / F, c = Math.cos(yaw), s = Math.sin(yaw);
    return { x: ax - (rx * c + d * s), z: az - (-rx * s + d * c), h, yaw, F, hor };
  },
  tip(s) { $('tip').textContent = s; },
  ui() {
    const A = this.party.filter(p => p.pv > 0), E = this.foes.filter(f => f.pv > 0), i = Math.max(0, A.indexOf(this.cur)), k = E.indexOf(this.act), seq = this.act ? [...E.slice(Math.max(0, k)), ...A, ...E] : [...A.slice(i), ...E, ...A], ord = $('order'); ord.innerHTML = '';
    seq.slice(0, 6).forEach(u => { const c = document.createElement('canvas'); c.width = 160; c.height = 90; c.className = u.k ? 'foe' : ''; const g = c.getContext('2d'); g.drawImage(u.k ? foeFace(u.k, u.rage) : portrait(CAST[u.id]), 8, 50, 160, 90, 0, 0, 160, 90); ord.append(c); });
    $('foes').innerHTML = this.foes.map(f => f.pv > 0 ? `<div class="fo ${f.big ? 'boss' : ''} ${this.aim === f ? 'on' : ''}"><div class="fb"><i style="width:${f.pv / f.max * 100}%"></i></div><div class="fp ${f.st ? 'cheio' : ''}">${Array.from({ length: f.pm }, (_, i) => `<i class="${i < f.p ? 'x' : ''}"></i>`).join('')}</div><span>${f.name}${this.foes.length > 1 ? ' ' + 'ABC'[this.foes.indexOf(f)] : ''}</span></div>` : '').join('');
    const box = $('party'); if (box.children.length !== this.party.length || box.dataset.k !== this.party.map(p => p.name).join()) { box.dataset.k = this.party.map(p => p.name).join(); box.innerHTML = this.party.map(() => '<div class="pc"><canvas width="176" height="176"></canvas><div><b></b><p><strong></strong><small></small></p><div class="bar"><i></i></div><div class="bar mn"><i></i></div><div class="pd"></div></div></div>').join(''); this.party.forEach((p, i) => box.children[i].querySelector('canvas').getContext('2d').drawImage(portrait(CAST[p.id]), 0, 0, 176, 176)); }
    this.party.forEach((p, i) => { const e = box.children[i], q = s => e.querySelector(s); e.className = `pc${this.cur === p || this.aim === p ? ' on' : ''}${p.pv <= 0 ? ' ko' : ''}`; q('b').textContent = p.name; q('strong').textContent = p.pv; q('small').textContent = `/${p.max}${p.shield ? ' +' + p.shield : ''}`; q('.bar i').style.width = p.pv / p.max * 100 + '%'; q('.mn').style.visibility = p.mmax ? '' : 'hidden'; q('.mn i').style.width = p.mmax ? p.mn / p.mmax * 100 + '%' : 0; q('.pd').innerHTML = `<em>${p.pd}</em>` + Array.from({ length: 6 }, (_, k) => `<i class="${k < p.pd ? 'x' : ''}"></i>`).join('') + (p.mmax ? `<em class="m">MN ${p.mn}</em>` : ''); });
  },
  async menu(opts, back, hover, cls = '') { const el = $('cmd'); el.className = cls; const i = await pickList(el, opts, { back, keys: 1, hover: (o, i) => { this.tip(o ? o.tip || (cls === 'cards' && o.sub) || '' : ''); hover && hover(o, i); } }); el.className = ''; return i; },
  async target(kind) {
    const L = kind === 'um' ? this.foes.filter(f => f.pv > 0) : this.party; if (kind === 'um' && L.length === 1) return L[0];
    G.onTap = (x, y) => { if (kind !== 'um') return; const i = L.findIndex(f => Math.abs(f.px - x) < f.ph * .5 && y < f.py && y > f.py - f.ph); if (i >= 0) $('cmd').cancelPick(i); };
    const i = await this.menu(L.map(q => ({ label: q.name + (kind === 'um' && L.length > 1 ? ' ' + 'ABC'[this.foes.indexOf(q)] : ''), cost: q.pv + ' PV', tip: 'Escolha o alvo.' })), true, (o, i) => { this.aim = L[i] || null; this.ui(); }, 'alvo'); G.onTap = null; this.aim = null; this.ui(); return i < 0 ? null : L[i];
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
        this.tip(t.name); p.cor = t.cor || '#7ef0ff'; p.pose = 'magia1'; await wait(360); p.pose = 'magia'; Sound.fx(t.fx); for (const q of t.to === 'aliado' ? [tg] : t.to === 'grupo' ? this.party.filter(q => q.pv > 0) : [p]) { Stage.fx.cura(q, t.heal ? '#9ff0a0' : t.sh ? '#7ed0ff' : '#a8b8ff'); if (t.sh) { q.shield = Math.max(q.shield, Math.round(t.sh * this.escala())); this.pop(q, 'Escudo', '#7ef0ff'); } if (t.heal) this.heal(q, Math.round(t.heal * this.escala())); if (t.gmn) { q.mn = Math.min(q.mmax, q.mn + t.gmn); q.pd = Math.min(6, q.pd + (t.gpd || 0)); this.pop(q, '+' + t.gmn + ' MN', '#7ef0ff'); } } this.ui(); await wait(800); p.pose = 'parado'; return;
      }
      if (a === 2) { const i = await this.menu(items.map(k => ({ label: ITEMS[k].name, cost: 'x' + S.inv[k], kind: 'pd', sub: ITEMS[k].desc })), true, null, 'cards'); if (i < 0) continue; const it = ITEMS[items[i]], q = await this.target('aliado'); if (!q) continue; S.inv[items[i]]--; p.pose = 'magia'; Stage.fx.cura(q, '#9ff0a0'); Sound.fx('cura'); if (it.pv) this.heal(q, Math.round(it.pv * this.escala())); if (it.mn) { q.mn = Math.min(q.mmax, q.mn + it.mn); this.pop(q, '+' + it.mn + ' MN', '#7ef0ff'); } this.ui(); await wait(800); p.pose = 'parado'; return; }
      p.guard = 1; p.pose = 'guarda'; p.pd = Math.min(6, p.pd + 1); this.pop(p, 'Defesa', '#ffe49a'); Sound.fx('bloqueio'); await wait(600); return;
    }
  },
  escala() { return 1 + Math.max(0, S.lv - 3) * .1; },
  heal(q, n) { if (q.pv <= 0) q.pose = 'parado'; q.pv = Math.min(q.max, q.pv + n); this.pop(q, '+' + n, '#9ff0a0'); },
  damage(f, d, k, c) { f.pv = Math.max(0, f.pv - d); f.hit = .35; f.hitN = (f.hitN || 0) + 1; f.kb = (f.big ? .1 : .3) * (1 + k * .4); this.stats.maior = Math.max(this.stats.maior, d); this.pop(f, d, k === 2 ? '#ffe49a' : '#fff', k === 2 ? 'Perfeito!' : k ? 'Bom!' : ''); Stage.fx.golpe(f, c, [.6, 1, 1.7][k] * (d > 60 ? 1.3 : 1)); this.soco = k === 2 ? 1 : .5; this.congela(k === 2 ? .085 : .045); G.shake = k === 2 ? .55 : .3; },
  async strike(p, fs, t) {
    this.tip(`${t.name || 'Ataque'}: aperte quando os círculos se encontrarem!`); const mel = !t.voo && t.fx !== 'eter', n = t.hits || 1, f0 = fs[0], cor = t.cor || (t.drain ? '#ff4a5a' : mel ? '#ffc65a' : '#a48aff'); this.shot('golpe', p); p.cor = cor; const big = f0.m > 3;
    if (mel) { p.pose = 'corre'; await this.move(p, f0.x * .9 - (big ? .9 : .75), f0.z - (big ? 2.1 : 1.75), 520, { ease: 'corre' }); p.pose = 'golpe1'; } else { p.pose = 'magia1'; await wait(340); }
    for (let h = 0; h < n; h++) {
      const live = fs.filter(f => f.pv > 0); if (!live.length) break; const ms = h ? 560 : 760; if (h) p.pose = mel ? (h % 2 ? 'golpe3' : 'golpe1') : 'magia1'; if (!mel) wait(ms - (t.forma === 'raio' ? 220 : 420)).then(() => { p.pose = 'magia'; live.forEach(f => Stage.fx.voo(p, f, t.forma === 'raio' ? .24 : .44, cor, t.forma)); });
      const k = await this.timing(live[0], ms); if (mel) { p.pose = h % 2 ? 'golpe4' : 'golpe2'; this.move(p, p.x + (f0.x - p.x) * .18, p.z + .4, 130, { ease: 'sai' }); await wait(75); } if (k === 2) this.stats.perf++; Sound.fx(t.fx); if (k === 2) Sound.fx('critico');
      for (const f of live) { const d = Math.round(t.dmg * (1 + Math.max(0, S.lv - 3) * .1) * (this.marca === f ? 1.3 : 1) * [1, 1.2, 1.5][k] * (f.st ? 1.5 : 1) * (f.fraco === t.fx ? 1.4 : 1) * (.94 + Math.random() * .12)); if (mel) Stage.fx.corte(f, h, cor); this.damage(f, d, k, cor); if (t.fx === 'vapor') Stage.fx.vapor(f, '#f0e8f4', 18); if (t.marca) { this.marca = f; this.pop(f, 'Exposto', '#ffe49a'); } if (t.drain) { Stage.fx.sangue(f, p); this.heal(p, Math.round(d * t.drain)); } if (!f.st && f.pv > 0) { f.p = Math.min(f.pm, f.p + t.pr + (k === 2 ? 1 : 0)); if (f.p >= f.pm) { f.st = 1; f.charging = 0; Sound.fx('vapor'); this.pop(f, f.vivo ? 'Atordoado!' : 'Pressão máxima!', '#ff9a5a'); Stage.fx.vapor(f, '#f0e8f4', 50); } } }
      if (t.basic && k) p.pd = Math.min(6, p.pd + 1); this.ui(); await wait(mel ? 150 : 90); if (mel && h === n - 1) p.pose = 'golpe3'; await wait(h < n - 1 ? 90 : mel ? 260 : 380);
    }
    if (mel) { p.pose = 'salto'; await this.move(p, p.hx, p.hz, 460, { arco: .75 }); } p.pose = 'parado'; await wait(160);
  },
  async foeTurn(f) {
    if (f.st) { this.shot('inimigo', f); this.tip(f.vivo ? `${f.name} perde o equilíbrio e a vez.` : `${f.name} solta vapor e perde a vez.`); Sound.fx('vapor'); Stage.fx.vapor(f, '#f0e8f4', 60); await wait(1200); f.st = 0; f.p = 0; return; }
    let a = f.charging ? f.forn || { n: 'Fornalha aberta', d: 30, all: 1, ms: 980 } : f.acts[f.turn++ % f.acts.length]; f.charging = 0;
    if (a.charge) { f.charging = 1; this.shot('inimigo', f); this.tip(f.junta || `${f.name} acumula calor! Encha a pressão antes do próximo turno, ou defenda.`); Sound.fx('vapor'); G.shake = .4; await wait(2000); return; }
    const live = this.party.filter(p => p.pv > 0), tg = a.all ? live : [live[Math.random() * live.length | 0]]; this.shot('defesa', tg[0]); this.tip(`${a.n}: aperte no tempo certo para bloquear!`); this.alvo = tg[0]; await wait(520); let perfect = 1; f.pose = 'arma';
    for (let h = 0; h < (a.hits || 1); h++) {
      const alive = tg.filter(p => p.pv > 0); if (!alive.length) break; alive.forEach(p => { p.pose = 'guarda'; }); const q = alive[0], near = f.big ? 2.1 : 1.25; if (!a.all) await this.move(f, q.x * .9 + .3, q.z + near + .7, 300);
      f.pose = 'arma'; const T1 = a.ms || 860, lunge = !a.all && wait(T1 - 150).then(() => { f.pose = 'ataca'; return this.move(f, q.x + .15, q.z + near, 150, { ease: 'sai' }); }); if (a.all) wait(T1 - 300).then(() => { f.pose = 'ataca'; Stage.fx.onda(f, a.cor || (f.rage ? '#ff5ac8' : f.cor || '#ff8a30')); G.shake = .5; }); const k = await this.timing(q, T1, 1); if (lunge) await lunge; if (k === 2) this.stats.bloq++; else perfect = 0;
      for (const p of alive) { let d = Math.round(a.d * (f.forca || 1) * (S.lv > 7 ? 1.22 : S.lv > 4 ? 1.1 : 1) * (f.rage ? 1.15 : 1) * [1, .6, .22][k] * (p.guard ? .5 : 1) * (.92 + Math.random() * .16)); if (p.shield) { const s = Math.min(p.shield, d); p.shield -= s; d -= s; } p.pv = Math.max(0, p.pv - d); p.hit = .35; p.hitN = (p.hitN || 0) + 1; p.kb = k ? .14 : .4; p.pose = k ? 'guarda' : 'dano'; if (k) Stage.fx.bloqueio(p, k === 2); else Stage.fx.golpe(p, f.rage ? '#ff5ac8' : '#ff8a5a', .7); if (k === 2) p.pd = Math.min(6, p.pd + 1); if (a.dreno && d) { f.pv = Math.min(f.max, f.pv + d); Stage.fx.sangue(p, f); } if (a.mn && !k && p.mn) { p.mn = Math.max(0, p.mn - a.mn); } this.pop(p, d || 'Escudo', k === 2 ? '#7ef0ff' : '#ff8a7a', p === q ? k === 2 ? 'Bloqueio perfeito!' : k ? 'Bloqueio' : '' : ''); if (p.pv <= 0) this.pop(p, 'Caiu', '#ff5a5a'); }
      this.congela(k === 2 ? .1 : .05); this.soco = k === 2 ? .8 : .4;
      Sound.fx(k ? 'bloqueio' : 'dano'); if (!k) G.shake = .55; this.ui(); await wait(400);
    }
    const q = tg[0]; if (perfect && !a.all && q.pv > 0) { this.tip('Contra-ataque!'); q.pose = 'golpe3'; await wait(210); q.pose = 'golpe4'; await wait(70); Sound.fx('critico'); Stage.fx.corte(f, 1, '#7ef0ff'); this.damage(f, Math.round(q.atk * 1.1), 0, '#7ef0ff'); this.ui(); await wait(520); }
    f.pose = 'parado'; if (f.pv > 0) await this.move(f, f.hx, f.hz, 300); this.alvo = null; this.party.forEach(p => { p.pose = p.guard && p.pv > 0 ? 'guarda' : 'parado'; }); await wait(160);
  },
  // Movimento feito quadro a quadro, junto com o desenho. arco: altura do salto.
  move(u, x, z, ms, o = {}) { return new Promise(res => { this.tw = (this.tw || []).filter(q => { if (q.u !== u) return true; q.res(); return false; }); this.tw.push({ u, a: u.x, b: u.z, x, z, t: 0, d: ms / 1000, arco: o.arco || 0, ease: o.ease || 'suave', res }); }); },
  passo(dt) { const E = { suave: k => k * k * (3 - 2 * k), sai: k => 1 - Math.pow(1 - k, 3), corre: k => k < .75 ? k * k * .5 + k * .72 : 1 - Math.pow(1 - k, 2) * 2.85 }; this.tw = (this.tw || []).filter(q => { q.t += dt; const k = Math.min(1, q.t / q.d), e = clamp(E[q.ease](k), 0, 1); q.u.x = lerp(q.a, q.x, e); q.u.z = lerp(q.b, q.z, e); q.u.y = q.arco * 4 * k * (1 - k); if (k < 1) return true; q.u.y = 0; q.res(); return false; }); },
  congela(s) { if (!calm) this.gelo = Math.max(this.gelo || 0, s); },
  timing(u, ms, def) { // 2 perfeito, 1 bom, 0 erro
    if (S.flags.auto) return wait(ms * .7).then(() => 1);
    return new Promise(res => {
      const t0 = performance.now(), end = k => { G.onKey = pk; G.onTap = pt; clearTimeout(to); this.ring = null; $('bat').onpointerdown = null; res(k); }, pk = G.onKey, pt = G.onTap;
      const press = () => { const e = performance.now() - t0; if (e < 140) return; const q = Math.abs(e - ms); end(q < 75 ? 2 : q < 165 ? 1 : 0); }; this.ring = { u, t0, ms, def }; G.onKey = k => { if (OK.includes(k)) press(); }; G.onTap = press; $('bat').onpointerdown = press; const to = setTimeout(() => end(0), ms + 170);
    });
  },
  pop(u, s, c, note) { this.pops.push({ u, s: String(s), c, note, t: 0, k: this.pops.filter(p => p.u === u && p.t < .3).length }); },
  draw(g, W, H, dt) {
    const t = G.t, rd = dt; if (this.gelo > 0) { this.gelo -= dt; dt *= .06; } this.soco = (this.soco || 0) * Math.exp(-rd * 9); this.passo(dt); const cam = Arena.follow(this.camera(), rd, { golpe: 7.5, inimigo: 6, costas: 6.5, defesa: 7 }[this.focus && this.focus.kind] || 5); Stage.battle(this, cam, dt); dt = rd;
    for (const u of [...this.party, ...this.foes]) {
      const q = Arena.at(u.x, 0, u.z); u.px = q.x; u.py = q.y; u.sc = q.s; u.ph = (u.k ? u.m : 1.75) * q.s; if (u.hit > 0) u.hit -= dt; if (q.d < .5) { u.px = -999; continue; }
      if (u.k && this.aim === u && u.pv > 0) { const y = Math.max(60, u.py - u.ph - 8) + Math.sin(t * 6) * 2; poly(g, '#1b1126', [[u.px - 9, y - 9], [u.px + 9, y - 9], [u.px, y + 6]]); poly(g, '#7ef0ff', [[u.px - 6.5, y - 7.5], [u.px + 6.5, y - 7.5], [u.px, y + 3]]); }
    }
    if (this.ring) { const { u, t0, ms, def } = this.ring, k = 1 - (performance.now() - t0) / ms, x = clamp(u.px, 40, W - 40), y = clamp(u.py - u.ph * .55, 46, H * .72), c = def ? '#ff8a7a' : '#7ef0ff', cir = (r, col, n, s) => { g.strokeStyle = col; g.lineWidth = s; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke(); }; cir(20, '#1b1126', 80, 5); cir(20, '#ffe49a', 80, 3); if (k > -.25) { const r = Math.max(3, 20 + k * 66), hot = Math.abs(k) * ms < 90; cir(r, '#1b1126', 130, 5); cir(r, hot ? '#fff' : c, 130, 3); } }
    g.textAlign = 'center'; for (const p of this.pops) { p.t += dt; const u = p.u, x = clamp(u.px + (u.id ? 26 : 0), 50, W - 50) | 0, y = Math.max(54, u.py - u.ph * (u.id ? .8 : .72)) - p.k * 20 - Math.min(20, p.t * 80) | 0, z = p.t < .12 ? 36 : 28, tx = (s, X, Y, c, f) => { g.font = f; g.fillStyle = '#1b1126'; for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1]]) g.fillText(s, X + a, Y + b); g.fillStyle = c; g.fillText(s, X, Y); }; tx(p.s, x, y, p.c, `700 ${z}px Titulo,serif`); if (p.note) tx(p.note, x, y - 21, '#ffe49a', '700 15px Texto,sans-serif'); } this.pops = this.pops.filter(p => p.t < 1.2);
  },
};
