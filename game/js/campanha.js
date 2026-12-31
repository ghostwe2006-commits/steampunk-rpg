// Campanha depois do prólogo: cinco capítulos, três companheiros e três finais.
// Cais Alto, Brasa Funda, Valdora, a ordem da Vigília e todos os nomes de pessoas são provisórios.
const METAS = {
  10: ['Acordar', 'Fale com a médica ao lado da sua cama.'],
  11: ['A comandante', 'Saia da enfermaria e procure a comandante Otávia, perto do dirigível.'],
  12: ['Barulho no armazém', 'O armazém fica na rua principal do porto. Alguém está preso lá dentro.'],
  13: ['Contar à comandante', 'Volte até a comandante Otávia.'],
  15: ['A bordo', 'Converse com quem quiser. Quando terminar, fale com a comandante, no leme.'],
  20: ['Brasa Funda', 'Procure Bento, o maquinista que pediu ajuda. A oficina dele fica ao sul da praça.'],
  21: ['Três sinais', 'Examine o poço, o lampião da praça e os trilhos da mina.'],
  22: ['A administradora', 'Fale com Dalva, em frente ao escritório da mina.'],
  23: ['Entrar na mina', 'A entrada fica no leste da vila.'],
  24: ['O fundo da mina', 'Siga os trilhos até o fim do túnel.'],
  25: ['O que faz o chão tremer', 'Alguma coisa cava sozinha no fundo da mina.'],
  26: ['A bordo', 'Monte o grupo na mesa do mapa. Quando terminar, fale com a comandante.'],
  30: ['A desertora', 'Uma mulher acena de um acampamento, na entrada da mata.'],
  31: ['As pedras do véu', 'Acenda as três pedras antigas da mata.'],
  32: ['A clareira', 'Siga a trilha até o altar, no leste da mata.'],
  36: ['A bordo', 'Monte o grupo na mesa do mapa. Quando terminar, fale com a comandante.'],
  40: ['Três espelhos', 'Olhe os três espelhos do arquivo. Eles guardam o que foi visto.'],
  41: ['O dono das memórias', 'Volte ao centro do arquivo.'],
  46: ['A bordo', 'Esta é a última noite antes de Valdora. Fale com todos e depois com a comandante.'],
  50: ['Voltar para casa', 'A porta azul fica na rua principal, a oeste da praça.'],
  51: ['Oito horas', 'Sua família está à mesa.'],
  52: ['A fundição', 'Atravesse a cidade até o portão do leste.'],
  53: ['Embaixo da fundição', 'A porta da fundição está aberta. A luz vem de baixo.'],
  54: ['A porta', 'Amaro espera em frente à passagem.'],
};
const Campanha = {
  // Monta moradores, pontos e objetivo do lugar atual.
  monta(q, m) {
    const npc = [], sp = [], zn = []; G.target = null; this.npc = npc; this.sp = sp; this.zn = zn; const L = Lugar[m.id]; if (L) L(q, m, npc, sp, zn);
    const pares = S.map === 'nave' || q < 12 || q === 51 ? [] : S.grupo; if (G.followers.map(f => f.k).join() !== pares.join()) G.followers = pares.map((k, i) => ({ k, spec: CAST[k], x: G.hero.x + (i ? 15 : -15), y: G.hero.y - 5, dir: G.hero.dir }));
    G.npcs = npc; G.spots = sp; G.zones = zn; const t = METAS[q] || ['', '']; $('hud').hidden = G.mode !== 'world'; $('objT').textContent = t[0]; const v = S.v.filter(Boolean).length; $('objD').textContent = t[1] + (q === 21 || q === 31 || q === 40 ? ` ${v} de 3.` : '');
    if (G.mode === 'world') Sound.play({ enferm: 'noite', cais: 'cidade', nave: 'viagem', vila: 'vila', mina: 'tensa', mata: 'mata', arquivo: 'mata', ruina: 'zona', casa2: 'noite', patio2: 'zona', porta: 'tensa' }[m.id]);
  },
  meta(n) { S.q = n; Sound.fx('missao'); refresh(); toast('Novo objetivo: ' + METAS[n][0]); save(); },
  async luta(o) { const m = S.map, { x, y, dir } = G.hero; await fade(1, 250); const d = fade(0, 250); await Battle.run({ party: ['hero', ...S.grupo], ...o }); await d; await fade(1, 300); enter(m, x, y, dir); await fade(0, 300); },
  async cap(n, nome, frase) { await fade(1, 500); G.mode = 'scene'; G.scene = Scenes.black; $('hud').hidden = true; Sound.stop(); const e = $('cap'); e.innerHTML = `<small>Capítulo ${n}</small><b>${nome}</b><span>${frase}</span>`; e.hidden = false; await fade(0, 500); await wait(calm ? 1800 : 2600); await fade(1, 500); e.hidden = true; },
  async voo(...falas) { await fade(1, 500); G.mode = 'scene'; G.scene = Scenes.voo; $('hud').hidden = true; Sound.play('viagem'); await fade(0, 700); for (const [k, t] of falas) await say(k, t); await fade(1, 600); },
  sobe(n) { if (S.lv < n) { S.lv = n; toast(`Nível ${n}: mais PV, MN e dano`); } },
  ganha(k) { if (!S.tem.includes(k)) S.tem.push(k); if (S.grupo.length < 2 && !S.grupo.includes(k)) S.grupo.push(k); },
  async escolheGrupo() {
    if (S.tem.length < 3) return say(null, 'O mapa mostra o próximo destino. Por enquanto, todo mundo vai.'); await say(null, 'Quem desce com você na próxima parada?'); const P0 = [['iris', 'bento'], ['iris', 'nara'], ['bento', 'nara']], i = await choose('Íris e Bento', 'Íris e Nara', 'Bento e Nara'); S.grupo = P0[i]; Sound.fx('ok'); toast('Grupo: ' + ['Íris e Bento', 'Íris e Nara', 'Bento e Nara'][i]);
  },
};
const D3 = (x, y) => ({ x: x * T, y: y * T });
const eco = k => ({ spec: CAST[k] });

/* ---------- Conversas a bordo: cada companheiro tem a própria história ---------- */
const VINCULO = {
  iris: [async () => {
    await say('iris', 'Não consegue dormir? Eu também não. Toda vez que fecho os olhos, conto pontos.'); await say('iris', 'Aprendi a costurar com sangue com uma professora que nunca perdia ninguém. Até perder o filho.');
    const c = await choose('O que aconteceu com ela?', 'E você, já perdeu alguém?'); await say('iris', ['Ela parou de dar aula e começou a comprar livros que não se vendem. Depois sumiu. O nome dela é Cora.', 'Um paciente. Dezenove anos. Fiz tudo certo, e não bastou. Ainda não sei o que fazer com essa frase.'][c]);
  }, async () => {
    await say('iris', 'O ponto que vimos no círculo da mina. Laçada dupla, nó para dentro. Só uma pessoa costura assim.'); await say('hero', 'Cora.'); await say('iris', 'Eu queria que fosse coincidência. Queria muito.');
    const c = await choose('Se ela estiver lá, eu deixo você falar primeiro.', 'E se ela não quiser parar?'); await say('iris', ['Obrigada. Isso vale mais do que você imagina.', 'Então eu paro ela. Foi ela quem me ensinou que quem corta tem que saber fechar.'][c]);
  }, async () => {
    await say('iris', S.flags.cora === 2 ? 'Falei com Cora ontem à noite. Ela perguntou se eu ainda faço o nó para dentro.' : S.flags.cora === 1 ? 'Escrevi para Cora na prisão. Não sei se ela vai abrir a carta.' : 'Penso em Cora andando sozinha por aí. Tomara que tenha escolhido uma estrada comprida.'); await say('iris', 'Medicina não é vencer a morte. É ficar do lado de alguém enquanto ela não chega. Demorei para entender.');
    await say('iris', 'Eu prometo ficar do seu. Até o fim, seja qual for.'); Sound.fx('cura'); toast('Vínculo com Íris: técnica Promessa');
  }],
  bento: [async () => {
    await say('bento', 'Este dirigível range no mi bemol. Se ranger no fá, a gente pula.'); await say('hero', 'Isso é sério?'); await say('bento', 'Não. Mas agora você está prestando atenção no barulho, e é assim que se cuida de uma máquina.');
    const c = await choose('Você conserta máquinas desde quando?', 'Tomás vai ficar bem?'); await say('bento', ['Desde que minha filha montou um trenzinho e ele andou para trás. Ela riu tanto. Virou engenheira, melhor que eu.', 'Está com a minha irmã, no litoral. Ele me fez prometer que eu volto com uma história boa.'][c]);
  }, async () => {
    await say('bento', 'A mãe do Tomás morreu na mina, há três anos. Eu fiz a manutenção do elevador. Estava perfeito. O teto é que não estava.'); await say('bento', 'Aquela gente de máscara apareceu no enterro. Me ofereceram uma hora com ela.');
    const c = await choose('Por que você disse não?', 'Você pensou em aceitar?'); await say('bento', ['Porque ela ia olhar para o Tomás e ter que ir embora de novo. Ninguém merece ir embora duas vezes.', 'Pensei a noite inteira. De manhã o Tomás pediu mingau, e eu fui fazer mingau.'][c]); Sound.fx('ok'); toast('Vínculo com Bento: técnica Locomotiva');
  }, async () => {
    await say('bento', 'Consertei a sua corrente de relógio. Estava com um elo aberto.'); await say('bento', 'Não falei nada quando vi. Só achei que hoje você ia querer ela inteira.');
  }],
  nara: [async () => {
    await say('nara', 'Todo mundo nesta nave evita ficar sozinho comigo. Você não.'); const c = await choose('Você ajudou a gente na mata.', 'Eu quero entender por que você entrou.'); await say('nara', ['Ajudar não apaga. Mas é um começo.', 'Meu irmão gêmeo, Davi. A gente dividia até febre. Quando ele morreu, eu achei que metade de mim tinha feito a viagem.'][c]);
    await say('nara', 'A ordem me deu uma noite com ele. O que veio usava a voz do Davi, mas perguntou o meu nome.'); await say('nara', 'Eu tinha um feitiço pronto para me despedir. Não consegui. Se você me ajudar a terminar as palavras, acho que agora consigo.'); Sound.fx('eter'); toast('Vínculo com Nara: técnica Despedida');
  }, async () => { await say('nara', 'Se amanhã alguma coisa usar a voz de quem você ama, preste atenção no que ela pergunta.'); await say('nara', 'Quem ama você sabe o seu nome.'); }],
};
async function conversa(k) { const f = 'l_' + k, n = S.flags[f] || 0, lim = VINCULO[k].length, vez = 'v_' + k; if (S.flags[vez] === S.q || n >= lim) return say(k, { iris: 'Descanse um pouco. É ordem médica.', bento: 'As caldeiras estão contentes. Eu também.', nara: 'O céu daqui é quieto. Eu gosto.' }[k]); S.flags[vez] = S.q; await VINCULO[k][n](); S.flags[f] = n + 1; }

/* ---------- Lugares ---------- */
const Lugar = {
  enferm(q, m, npc, sp, zn) {
    npc.push(N('iris', 11.6, 8.8, async () => {
      if (q > 10) return say('iris', q === 11 ? 'A comandante está perto do dirigível, no fim da rua. Vá devagar, por favor.' : 'Já volto para a enfermaria.');
      await say('iris', 'Devagar. Você está em Cais Alto, na enfermaria do porto. Dormiu nove dias.'); const c = await choose('Onde está a minha família?', 'O que aconteceu com a minha cidade?', '(Ficar em silêncio.)');
      S.flags.acordar = c; await say('iris', ['A equipe de busca procurou por três dias. Encontrou você no mirante, ao lado da sirene. Eu sinto muito.', 'O céu se abriu em cima dela. Ninguém sabe dizer mais do que isso. Quem chega perto não volta, ou volta sem saber o próprio nome.', 'Tudo bem. Não precisa falar. Eu fico aqui até você querer.'][c]);
      await say('hero', 'Quantos?'); await say('iris', 'Da sua região, na nossa lista, só você.'); await say('iris', 'Meu nome é Íris. Eu fechei os seus cortes. Uso Intenção, então tem um pouco do meu sangue aí dentro. Cuide bem dele.');
      await say('iris', 'A comandante Otávia quer falar com você. Pode dizer não. Mas acho que você também quer respostas.'); Campanha.meta(11);
    }));
    npc.push(N('soldado', 5.4, 8, () => say('soldado', 'Meu braço? Um guindaste do porto. Ele nunca tinha se mexido sem ninguém na cabine.')));
    sp.push({ x: 16.4 * T, y: 5.8 * T, h: 40, r: 24, talk: () => say(null, 'Suas coisas estão dobradas sobre a bancada. O casaco foi remendado com linha vermelha, ponto por ponto.') });
    zn.push({ x: 10 * T, y: 13.4 * T, w: 18, h: 9, go: async () => { if (S.q === 10) { G.hero.y -= 14; return say('iris', 'Ei, calma. Fale comigo primeiro.'); } const c = getMap('cais'); await goMap('cais', c.porta[0], c.porta[1] + 14, 0); } }); G.target = q === 10 ? npc[0] : { x: 10 * T, y: 13.4 * T, h: 18 };
  },
  cais(q, m, npc, sp, zn) {
    npc.push(N('otavia', 44.6, 16.4, comandante, { dir: 0 })); npc.push(N('padeira', 21.4, 14.3, () => say('padeira', 'O senhor da banca de peixe diz que o mar anda recuando à noite. Do lado da sua terra.')));
    npc.push(N('operario', 34, 19.4, () => say('operario', 'Toda semana chega máquina de Valdora, encontrada na estrada. Limpam, pintam e revendem. Eu não ponho a mão.'))); npc.push(N('dama', 12, 17, () => say('dama', 'É você, não é? Quem sobrou. Desculpe. Eu não sabia como dizer isso de um jeito melhor.'), { path: [P(6, 17), P(24, 17.4)] }));
    npc.push(N('velho', 17.4, 22.2, async () => { await say('velho', 'O jornal chama aquilo de acidente. O jornal da semana passada chamava de tempestade.'); await say('velho', 'Quando mudam o nome toda semana, é porque ninguém sabe o que é.'); }));
    if (S.flags.gato === 2) npc.push(N('menina', 28, 21.6, async () => { await say('menina', 'Você! Da estação! O Parafuso não parava de olhar para o leste, então eu fui andando para o outro lado.'); await say('menina', 'Quando a sirene tocou, a gente já estava na ponte. Tinha muita gente na ponte.'); if (!S.flags.lina2) { S.flags.lina2 = 1; await say('hero', 'Muita gente? Quanta gente?'); await say('menina', 'Não sei contar até tanto.'); give('tonico', 2); } }), { img: Props.cat(), x: 29.2 * T, y: 21.8 * T, ghost: 1 });
    npc.push(chest('e', 5, 23.4, 'tonico', 2), chest('f', 34, 29.4, 'cha', 2)); sp.push({ x: m.porta[0], y: m.porta[1] + 3, h: 36, r: 22, talk: () => goMap('enferm', 10 * T, 12.3 * T, 1) });
    if (q === 12) sp.push({ x: m.armazem[0], y: m.armazem[1] + 3, h: 40, r: 26, talk: armazem }); G.target = q === 12 ? sp[1] : npc[0];
  },
  nave(q, m, npc, sp) {
    npc.push(N('otavia', 24.4, 7.6, partida, { dir: 0 })); if (S.tem.includes('iris')) npc.push(N('iris', 9.4, 7.4, () => conversa('iris'))); if (S.tem.includes('bento')) npc.push(N('bento', 12.6, 6.4, () => conversa('bento'), { dir: 2 })); if (S.tem.includes('nara')) npc.push(N('nara', 19.6, 10.2, () => conversa('nara'), { dir: 0 }));
    npc.push(N('soldado', 21.4, 5.6, () => say('soldado', q === 46 ? 'Se eu não voltar, meu irmão fica com a minha coleção de botões. Pronto, falei.' : 'De cima, tudo parece em paz. É por isso que eu gosto daqui.'), { path: [P(16, 7.4), P(23, 5.8)] })); if (S.flags.vaga === 1 && q > 20) npc.push({ img: { ...D('vaga', 18, 26), s: 1 }, x: 7 * T, y: 9.6 * T, h: 30, talk: () => say('vaga', q > 40 ? 'Lá onde vocês vão, eu consigo ouvir a minha casa. Ela está chorando.' : 'Aqui em cima não tem parede. Que alívio. Vocês moram em caixas demais.') });
    if (S.flags.cora === 2 && q === 46) npc.push(N('cora', 4.6, 8, async () => { await say('cora', 'Amaro tem três guardas na descida da fundição. Eles me conhecem. Deixe essa parte comigo.'); }));
    sp.push({ x: 14.6 * T, y: 10 * T, h: 26, r: 30, talk: () => Campanha.escolheGrupo() }); npc.push(chest(q === 15 ? 'g' : q === 26 ? 'h' : q === 36 ? 'i' : 'j', 7.2, 11, 'tonico', 2)); G.target = npc[0];
  },
  vila(q, m, npc, sp, zn) {
    if (q < 25) npc.push(N('bento', 31.4, 27.6, bento)); npc.push(N('tomas', 25, 27.8, async () => { await say('tomas', q < 23 ? 'Os canários não cantam desde domingo. Eu sei porque sou eu que dou comida.' : 'Traz meu avô de volta. Ele esquece de comer quando está consertando coisa.'); }));
    npc.push(N('dalva', 30.4, 14, dalva)); npc.push(N('mineiro', 20, 20, async () => { await say('mineiro', q < 23 ? 'O turno agora é de catorze horas. Os compradores pagam o triplo, só que com pressa.' : S.flags.vila === 0 ? 'O sino está tocando. Minha mãe já está na estrada com as galinhas.' : 'Vocês vão entrar mesmo? Então levem um tônico.'); if (q === 23 && !S.flags.mineiro) { S.flags.mineiro = 1; give('tonico', 1); } }));
    npc.push(N('mineira', 8, 15.4, () => say('mineira', 'De noite a mina respira. Pode rir. Encoste a mão no chão e depois venha rir comigo.'), { path: [P(6, 15.6), P(14, 15.2)] })); npc.push(chest('k', 47, 19.6, 'tonico', 1), chest('l', 2.4, 22, 'cha', 2));
    if (q === 21) m.sinais.forEach(([x, y], i) => { if (!S.v[i]) sp.push({ x: x * T, y: y * T + 4, h: 44, r: 30, talk: () => sinal(i) }); }); if (q >= 23 && q < 26) zn.push({ x: m.boca[0], y: m.boca[1] + 3, w: 18, h: 12, go: () => goMap('mina', 4 * T, 12.6 * T, 2) });
    G.target = q === 20 ? npc.find(n => n.spec === CAST.bento) : q === 21 ? sp[0] : q === 22 ? npc.find(n => n.spec === CAST.dalva) : { x: m.boca[0], y: m.boca[1] + 3, h: 40 };
  },
  mina(q, m, npc, sp, zn) {
    zn.push({ x: 1.9 * T, y: 11.6 * T, w: 8, h: 40, go: () => goMap('vila', getMap('vila').boca[0], getMap('vila').boca[1] + 26, 0) }); npc.push(chest('m', 10, 15.6, 'tonico', 2), chest('n', 38.6, 15.8, 'cha', 2));
    if (q === 23) zn.push({ x: 14.6 * T, y: 11.6 * T, w: 14, h: 80, go: mina1 }); if (q === 24) { npc.push({ img: { ...D('vaga', 18, 26), s: 1 }, x: 24 * T, y: 12.6 * T, h: 30, talk: vaga }); } if (q === 25) { npc.push({ img: { ...D('broca', 60, 80), s: 1.45 }, x: 38 * T, y: 10.6 * T, still: 1, pose: 'carrega' }); zn.push({ x: 35.4 * T, y: 11 * T, w: 20, h: 80, go: mina2 }); }
    G.target = q === 23 ? { x: 15 * T, y: 12 * T, h: 0 } : q === 24 ? npc[npc.length - 1] : { x: 36 * T, y: 12 * T, h: 0 };
  },
  mata(q, m, npc, sp, zn) {
    if (q === 30) npc.push(N('nara', 8.8, 18, nara)); npc.push(chest('o', 22, 8.4, 'tonico', 2), chest('p', 32, 28.6, 'cha', 2)); m.menires.forEach(([x, y], i) => { npc.push({ img: { ...D(S.v[i] ? 'pedraOn' : 'pedraOff', 20, 44) }, x: x * T, y: y * T - 4, ghost: 1 }); if (q === 31 && !S.v[i]) sp.push({ x: x * T, y: y * T + 4, h: 46, r: 30, talk: () => menir(i) }); });
    if (q === 31 && !S.v[0] && S.flags.galhada == null) npc.push({ img: { ...D('galhada', 30, 60), s: 1.25 }, x: 19 * T, y: 9.8 * T, ghost: 1 }); if (q === 32) { npc.push(N('cora', 47.4, 17, null, { ghost: 1, dir: 1 }), { img: { ...D('lamento', 30, 60), s: 1.1 }, x: 47.4 * T, y: 14 * T, ghost: 1, alt: .5 }); zn.push({ x: 45.4 * T, y: 17.6 * T, w: 30, h: 44, go: clareira }); }
    G.target = q === 30 ? npc[0] : q === 31 ? sp[0] : { x: 46 * T, y: 18 * T, h: 0 };
  },
  arquivo(q, m, npc, sp, zn) {
    if (q === 40) m.espelhos.forEach(([x, y], i) => { if (!S.v[i]) sp.push({ x: x * T, y: y * T + 6, h: 50, r: 32, talk: () => espelho(i) }); }); m.espelhos.forEach(([x, y], i) => npc.push({ img: D(S.v[i] ? 'vidroOff' : 'vidroOn', 28, 50), x: x * T, y: y * T - 3, ghost: 1 })); npc.push(chest('q', 5.6, 15.4, 'tonico', 2), chest('r', 34.8, 16, 'cha', 2));
    if (q === 41) { npc.push({ img: { ...D('guardiao', 30, 60), s: 1.4 }, x: 20 * T, y: 11.4 * T, still: 1 }); zn.push({ x: 20 * T, y: 13.6 * T, w: 34, h: 26, go: bibliotecario }); } G.target = q === 40 ? sp[0] : { x: 20 * T, y: 13.4 * T, h: 0 };
  },
  ruina(q, m, npc, sp, zn) {
    npc.push(chest('s', 28.6, 41.7, 'tonico', 3), chest('t', 45.4, 22, 'cha', 2)); if (q === 50) { zn.push({ x: 24 * T, y: 26 * T, w: 90, h: 14, go: emboscada }); sp.push({ x: m.homeDoor[0], y: m.homeDoor[1] + 3, h: 36, r: 22, talk: async () => { if (!S.flags.rua) return emboscada(); S.q = 51; await goMap('casa2', 10 * T, 12.3 * T, 1); await jantar(); } }); }
    if (q === 52) { zn.push({ x: 45 * T, y: 25 * T, w: 14, h: 60, go: praca }); zn.push({ x: 72.9 * T, y: 25 * T, w: 14, h: 46, go: () => goMap('patio2', 2.5 * T, 16 * T, 2) }); } npc.push({ img: { ...D('espectro', 30, 60), s: .9 }, x: 60 * T, y: 21.6 * T, ghost: 1 }); G.target = q === 50 ? S.flags.rua ? sp[0] : { x: 23 * T, y: 26.6 * T, h: 0 } : S.flags.praca ? { x: 72.6 * T, y: 25 * T } : { x: 45 * T, y: 25 * T, h: 0 };
  },
  casa2(q, m, npc) { npc.push({ ...N('ecoMae', 6.6, 9.2, null, { dir: 2 }) }, N('ecoPai', 12.8, 9.2, null, { dir: 3 }), N('ecoTeo', 10, 7.2, null, { dir: 0 })); G.target = npc[2]; if (q > 51) Lugar.saida(npc); },
  saida(npc) { npc.length = 0; Campanha.zn.push({ x: 10 * T, y: 13.4 * T, w: 18, h: 9, go: () => goMap('ruina', getMap('ruina').homeDoor[0], getMap('ruina').homeDoor[1] + 14, 0) }); G.target = { x: 10 * T, y: 13.4 * T, h: 18 }; },
  patio2(q, m, npc, sp, zn) {
    npc.push(chest('u', 2.2, 19.8, 'tonico', 2)); if (q === 52) zn.push({ x: 14 * T, y: 15 * T, w: 14, h: 110, go: guardas }); if (q === 53) sp.push({ x: m.descida[0], y: m.descida[1] + 3, h: 44, r: 30, talk: async () => { S.q = 54; await goMap('porta', 18 * T, 20 * T, 1); toast('Embaixo da fundição'); } }); npc.push({ img: D('mortoColosso', 60, 80), x: 21 * T, y: 15 * T, still: 1, pose: 'tonto' }); G.target = q === 52 ? { x: 14 * T, y: 15.6 * T, h: 0 } : sp[0];
  },
  porta(q, m, npc, sp, zn) { npc.push(N('amaro', 18, 10.4, null, { ghost: 1, dir: 1 }), chest('w', 5.6, 16.8, 'tonico', 2)); zn.push({ x: 18 * T, y: 13 * T, w: 60, h: 20, go: final }); G.target = { x: 18 * T, y: 13.4 * T, h: 0 }; },
};
// Peças que são desenhadas como atores: pedras e espelhos mudam de estado durante a missão.
{ const peca = (nome, fn) => { Models[nome] = () => { const rig = { root: new THREE.Group(), j: {}, mat: toon({ glow: 1 }), kind: 'objeto', semSombra: 1, h: 2, hh: 2, cur: {} }; rig.root.add(geo(fn).mesh(rig.mat)); return rig; }; }, B = Build.props;
  peca('pedraOn', g => B.menir(g, 4, 1)); peca('pedraOff', g => B.menir(g, 4)); peca('vidroOn', g => B.espelho(g)); peca('vidroOff', g => B.espelho(g, 1)); Models.mortoColosso = () => { const r = Models.colosso(); r.root.scale.setScalar(1.5); r.mat.u.uGlow.value = .1; r.mat.u.uTint.value.set('#9a8aa8'); return r; };
  Object.assign(CAST, { vaga: { name: 'Vaga', modelo: 'vaga' }, galho: { name: 'Guardião da mata', modelo: 'galhada' }, livro: { name: 'Bibliotecário', modelo: 'guardiao' }, volta: { name: 'O que voltou', modelo: 'voltou' } }); }

/* ---------- Capítulo 1: Cais Alto ---------- */
async function capitulo1() {
  G.busy++; await Campanha.cap(1, 'O que sobrou', 'Cais Alto, nove dias depois'); S.lv = Math.max(4, S.lv); S.q = 10; S.tem = []; S.grupo = []; S.v = [0, 0, 0]; G.followers = []; enter('enferm', 10 * T, 9.6 * T, 2); await fade(0, 900); await say(null, 'Cheiro de álcool e de mar. Uma janela clara demais.'); await say(null, 'Por um instante, você não lembra. Depois lembra.'); G.busy--; refresh(); save(); toast('Capítulo 1: fale com a médica');
}
async function comandante() {
  if (S.q === 11) {
    await say('otavia', 'Então é você. Comandante Otávia. Não vou fingir que sei o que dizer.'); await say('otavia', 'O governo quer uma expedição para descobrir o que houve em Valdora. Você é a única pessoa que estava lá e pode contar.'); await say('otavia', 'O que você viu antes do céu abrir?');
    S.flags.relato = await choose('As lâmpadas. Elas se inclinaram para o leste.', 'Máquinas ligando sozinhas.', 'Eu vi a minha cidade apagar.'); await say('otavia', ['Lâmpadas. Tenho três cartas de três cidades falando de lâmpadas. Ninguém tinha juntado as três.', 'Aqui no porto chamam isso de MEDO. É só um nome. Dar nome acalma as pessoas.', 'Certo. Quando conseguir contar o resto, eu vou estar aqui.'][S.flags.relato]);
    Sound.fx('ruptura'); G.shake = 1; await say(null, 'Um estrondo de metal sacode a rua. Alguém grita no armazém.'); await say('otavia', 'As máquinas que vieram de Valdora! Íris está lá dentro!'); Campanha.meta(12); return;
  }
  if (S.q === 13) {
    await say('otavia', 'Eu vi pela janela. Você entrou sem ninguém mandar.'); await say('iris', 'Comandante, aquelas máquinas não estavam com defeito. Estavam com raiva.'); await say('otavia', 'Já são quatro cidades com os mesmos sinais. Se for a mesma coisa, elas têm semanas.'); await say('otavia', 'Não estou procurando heróis. Estou procurando alguém que saiba reconhecer o começo.');
    const c = await choose('Eu vou.', 'Por que eu, e não um soldado?', 'Quero saber quem fez isso.'); S.flags.motivo = c; await say('otavia', ['Obrigada. Partimos agora, antes que alguém me convença a pedir autorização.', 'Porque um soldado ia olhar para uma lâmpada torta e trocar a lâmpada.', 'Ainda não sabemos se alguém fez. Mas, se fez, eu também quero.'][c]); Campanha.sobe(5);
    await Campanha.voo([null, 'O dirigível sobe devagar. Cais Alto vira um desenho, depois uma mancha.'], [null, 'No horizonte, onde ficava a sua casa, há uma faixa de céu da cor errada.']); S.q = 15; enter('nave', 12 * T, 8 * T, 0); await fade(0, 500); await say('iris', 'Se precisar de alguém para não conversar, eu sou ótima nisso.'); toast('Fale com a comandante no leme para partir'); return;
  }
  await say('otavia', S.q === 12 ? 'O armazém fica na rua principal. Vá!' : 'Descanse enquanto pode.');
}
async function armazem() {
  await say('iris', 'Aqui! Tem dois estivadores presos atrás das caixas!'); S.grupo = ['iris']; S.tem = ['iris'];
  await Campanha.luta({ foes: ['vigiaMedo', 'vigiaMedo'], bg: 'oficina', intro: () => say('iris', 'São vigias de fundição. Da sua fundição. Eu costuro, você segura!') });
  await say('iris', 'Estão todos vivos. Arranhados, mas vivos.'); await say('iris', 'Você tremeu quando viu aqueles olhos. Eu também tremi. Só costuro melhor assim.'); Campanha.meta(13);
}
async function partida() {
  const q = S.q; await say('otavia', { 15: 'Próxima parada: Brasa Funda, uma vila mineira. Um maquinista de lá escreveu dizendo que os lampiões entortaram.', 26: 'Achamos o lugar de onde saíram os compradores de máscara. A Mata do Véu. Nenhum mapa mostra o que tem no meio dela.', 36: 'A Cora falou de um arquivo embaixo de um lago. Dizem que ele guarda tudo o que já foi visto.', 46: 'O portador de Luminise mandou um recado. Ao amanhecer, ele vai cobrir Valdora de cristal, com tudo o que estiver dentro. Para preservar.' }[q]);
  if (q === 46) await say('otavia', 'Temos uma noite para fechar aquela porta do nosso jeito.'); if (await choose('Vamos.', 'Ainda não.')) return; await ({ 15: capitulo2, 26: capitulo3, 36: capitulo4, 46: capitulo5 })[q]();
}

/* ---------- Capítulo 2: Brasa Funda ---------- */
async function capitulo2() { await Campanha.cap(2, 'Brasa Funda', 'Uma vila com pressa'); S.q = 20; S.v = [0, 0, 0]; enter('vila', 5 * T, 18 * T, 2); await fade(0, 700); await say('iris', 'Está ouvindo? Uma vila inteira trabalhando e nenhum passarinho.'); }
async function bento() {
  if (S.q > 21) return say('bento', S.q === 22 ? 'Dalva fica na frente do escritório, com cara de quem está contando.' : 'Vou pegar a marreta. Encontro vocês na boca da mina.'); if (S.q === 21) return say('bento', 'O poço, o lampião da praça e os trilhos perto da mina. Olhe os três e me diga que estou velho.');
  await say('bento', 'Vocês vieram mesmo. Escrevi seis cartas. Já estava achando que era eu quem estava ficando torto.'); await say('bento', 'Bento. Cuido das máquinas da mina há quarenta anos. Máquina não me assusta. O que me assusta é ela trabalhar com vontade.');
  await say('hero', 'As luzes se inclinam? O zumbido segue o pulso?'); await say('bento', '...Como é que você sabe?'); await say('bento', 'Faça o seguinte. Olhe o poço, o lampião da praça e os trilhos. Depois me diga se é a mesma coisa.'); Campanha.meta(21);
}
async function sinal(i) {
  await say(null, ['A água do poço treme em círculos, de fora para dentro.', 'A chama do lampião aponta para a mina. O vento sopra para o outro lado.', 'Os trilhos estão mornos. Você encosta a mão e sente um pulso. Um instante depois, o seu.'][i]); S.v[i] = 1; Sound.fx('eter');
  if (S.v.every(Boolean)) { await say('hero', 'É igual. É exatamente igual.'); await say('iris', 'Quanto tempo a sua cidade teve, depois disto?'); await say('hero', 'Algumas horas.'); Campanha.meta(22); } else refresh();
}
async function dalva() {
  if (S.q < 22) return say('dalva', 'Se for sobre o turno, a resposta é catorze horas. Se for sobre os canários, também.'); if (S.q > 22) return say('dalva', ['Todos os livros estão na carroça. Se vocês estiverem errados, eu perdi tudo. Se estiverem certos, também.', 'Votaram para sair. Todos. Até o meu marido.', 'Meia hora. Depois eu mando o turno descer.'][S.flags.vila]);
  await say('dalva', 'Faltam três dias para fechar a maior entrega da história desta vila. Eu não vou parar por causa de um lampião torto.'); await say('hero', 'Quem está comprando?'); await say('dalva', 'Gente de preto, com máscaras prateadas. Pagam o triplo e não regateiam. Dizem que é para um memorial.');
  await say('iris', 'Essa quantidade de Luminise não é para um memorial.'); S.flags.vila = await choose('Toque o sino. Tire todo mundo daqui agora.', 'Conte ao povo o que vimos e deixe que decidam.', 'Me dê meia hora na mina antes do próximo turno.');
  await say('dalva', ['Você tem ideia do que está me pedindo? ...Você tem, não é? Dá para ver. Está bem. Toquem o sino.', 'Reunião, no meio do expediente. Que seja. Se eles quiserem ir, eu não seguro ninguém.', 'Meia hora. Se não acharem nada, você sobe no palanque e pede desculpa ao meu povo.'][S.flags.vila]); if (S.flags.vila === 0) Sound.fx('sirene');
  await say('bento', 'Eu vou com vocês. Se aquela perfuratriz ligou sozinha, só eu sei onde ela se desliga.'); Campanha.ganha('bento'); S.grupo = ['iris', 'bento']; Sound.fx('item'); toast('Bento entrou no grupo'); Campanha.meta(23);
}
async function mina1() {
  await say('bento', 'Tem luz lá na frente. Eu apaguei as luzes ontem.'); await Campanha.luta({ foes: ['autoMedo', 'vigiaMedo'], bg: 'mina', intro: () => say('bento', 'Esse autômato fui eu que montei. Desculpa, companheiro.') });
  await say('iris', 'Eles não estavam guardando a mina. Estavam cavando para o mesmo lado.'); Campanha.meta(24);
}
async function vaga() {
  await say('vaga', 'Não morde! Não morde! Eu já estou indo embora! Só não sei para onde!'); await say('bento', 'Aquele lampião... falou?'); S.flags.vaga = [1, 1, 0][await choose('(Abaixar a arma.) Ninguém vai morder.', 'O que é você?', '(Levantar a arma.) Saia do caminho.')];
  if (S.flags.vaga) { await say('vaga', 'Eu sou de lá. A parede ficou fina, eu me encostei e caí para cá. Me chamam de Vaga, porque eu vago.'); await say('hero', 'De lá onde?'); await say('vaga', 'Do outro lado. É igual aqui, só que as coisas lembram.'); await say('vaga', 'Tem um buraco no fundo. Gente de rosto liso fez. Cortaram a parede com sangue e com pedra azul, e ela ainda está doendo.'); await say('iris', 'Então existe mesmo. O Mundo Espiritual. E tem alguém que mora lá.'); toast('Vaga vai lembrar disso'); }
  else { await say('vaga', 'Está bem. Está bem. Gente de rosto liso também levanta coisas quando fala.'); await say(null, 'A luzinha se apaga entre as pedras. Um pedaço de vidro verde fica no chão.'); }
  Campanha.sobe(6); Campanha.meta(25);
}
async function mina2() {
  await say('bento', 'É ela. A perfuratriz. Quarenta toneladas, e está dançando.'); await Campanha.luta({ foes: ['broca'], bg: 'mina', song: 'chefe', intro: () => say('bento', 'A válvula dela fica na nuca! Encham a pressão que eu faço o resto!'), half: async () => { await say('iris', 'Os cristais nas costas dela! Eles estão puxando alguma coisa de dentro da parede!'); await say('bento', 'Então vamos parar de deixar!'); } });
  await say(null, 'A máquina tomba. Atrás dela, desenhado na rocha, há um círculo costurado com linha vermelha. No centro, uma máscara prateada.'); await say('iris', 'Isto é Intenção. Um ritual proibido. Alguém pagou com uma vida para abrir este furo.'); await say('hero', 'Na minha cidade havia caixas lacradas no subsolo da fundição.'); await say('bento', 'O memorial.');
  await say('hero', 'Não foi acidente. Alguém fez isso com Valdora.'); await fade(1, 600); enter('vila', 38 * T, 18.6 * T, 0); await fade(0, 600);
  const d = N('dalva', 36.4, 19.4, null, { dir: 2, ghost: 1 }), t = N('tomas', 39.6, 19.6, null, { dir: 3, ghost: 1 }); G.npcs = G.npcs.filter(n => ![CAST.dalva, CAST.tomas, CAST.bento].includes(n.spec)); G.npcs.push(d, t);
  await say('dalva', ['O teto da mina caiu dez minutos depois do sino. Não tinha ninguém embaixo. Ninguém.', 'O teto caiu enquanto a gente votava. Se eu tivesse esperado a entrega...', 'O teto caiu. Dois homens do turno já tinham descido. A gente tirou um.'][S.flags.vila]); if (S.flags.vila === 2) await say('hero', 'Meia hora. Eu pedi meia hora.');
  await say('tomas', 'Vô, você vai com eles?'); await say('bento', 'Vou. Quem fez isso aqui vai fazer de novo. E eu quero devolver a máscara.'); Campanha.sobe(7); await Campanha.voo([null, 'Brasa Funda fica para trás, inteira e vazia.'], ['bento', 'Vila dá para fazer outra. Gente, não.']); S.q = 26; enter('nave', 12 * T, 8 * T, 0); await fade(0, 500);
}

/* ---------- Capítulo 3: a Mata do Véu ---------- */
async function capitulo3() { await Campanha.cap(3, 'A Mata do Véu', 'Onde a parede sempre foi fina'); S.q = 30; S.v = [0, 0, 0]; enter('mata', 4.4 * T, 19.4 * T, 2); await fade(0, 700); await say(S.grupo[0], S.grupo[0] === 'iris' ? 'As folhas caem para cima. Só eu estou vendo isso?' : 'Estas árvores estão olhando para a gente.'); }
async function nara() {
  await say('nara', 'Parem aí. Vocês fazem barulho de botas. Eles não usam botas na mata.'); await say('hero', 'Eles quem?'); await say('nara', 'A Vigília. Vocês devem chamar de enlutados. Eu tinha uma máscara igual à que está no bolso do seu amigo.');
  const c = await choose('Você é uma deles.', 'Por que você saiu?', 'O que eles querem?'); S.flags.nara = c; await say('nara', ['Fui. Pode me odiar enquanto a gente anda, só não pare de andar.', 'Porque eu consegui o que pedi. E não era ele.', 'Trazer de volta quem morreu. Só isso. É a coisa mais compreensível do mundo, e está matando o mundo.'][c]);
  await say('nara', 'Hoje à noite a irmã Cora vai abrir a parede na clareira. Três pedras seguram o véu por aqui. Eles apagaram as três.'); await say('nara', 'Você tem Éter de sobra. Acenda as pedras, e o ritual perde força.'); await say('nara', 'E tem uma coisa. Nem tudo o que mora na mata quer machucar vocês. Olhem antes de bater.'); Campanha.meta(31);
}
async function menir(i) {
  if (i === 0) {
    await say(null, 'Entre você e a pedra, uma figura alta com galhos na cabeça. Ela não se mexe. Está segurando um passarinho morto.'); S.flags.galhada = await choose('(Esperar. Mostrar as mãos vazias.)', '(Atacar primeiro.)') ? 0 : 1;
    if (S.flags.galhada) { await say(null, 'O tempo passa. A figura se curva e deixa o passarinho aos pés da pedra.'); await say('galho', 'Pequeno. Curto. Como deve ser.'); await say('galho', 'Vocês choram o que acaba. Eles roubam o que acaba. É diferente.'); await say(null, 'Ela encosta um dedo na pedra, e a pedra acende.'); toast('O guardião da mata vai lembrar disso'); }
    else { await Campanha.luta({ foes: ['galhada'], bg: 'mata', intro: () => say('galho', 'Outra vez, mãos rápidas.') }); await say('galho', 'Eu guardava a pedra. Agora guarde você.'); await say(null, 'Você acende a pedra. O passarinho continua no chão.'); }
  }
  if (i === 1) { await say(null, 'Dois vultos de máscara raspam a pedra com facas.'); await Campanha.luta({ foes: ['enlutado', 'enlutado'], bg: 'mata', intro: () => say(S.grupo[0], 'Eles sangram as próprias mãos para lutar. Cuidado!') }); await say(null, 'Embaixo de uma das máscaras há um rosto de avó. Ela segura a foto de alguém. Ela só dorme.'); await say(null, 'Você acende a pedra.'); }
  if (i === 2) { await say(null, 'A pedra está rachada. Pela rachadura, alguma coisa com frio tenta passar.'); await Campanha.luta({ foes: ['espectro', 'espectro'], bg: 'mata' }); await say(null, 'Você fecha a rachadura com Éter, devagar, como quem cobre alguém que dorme.'); }
  S.v[i] = 1; Sound.fx('eter'); if (S.v.every(Boolean)) { await say('hero', 'As três estão acesas.'); await say(null, 'No leste, alguém começa a cantar uma canção de ninar.'); Campanha.meta(32); } else refresh();
}
async function clareira() {
  await say('cora', 'Mais um pouco, meu amor. A mamãe já abriu quase tudo.'); if (S.grupo.includes('iris')) { await say('iris', 'Professora.'); await say('cora', 'Íris? ...Você cresceu. Ainda faz o nó para dentro?'); await say('iris', 'Faço. Pare com isso, por favor. Isso atrás da senhora não é o Miguel.'); } else await say('bento', 'Moça, isso atrás da senhora não é o seu filho.');
  await say('cora', 'Ele sabe a música. Ele sabe a música inteira!'); await Campanha.luta({ foes: ['cora', 'lamento'], bg: 'mata', song: 'chefe', half: async () => { await say('cora', 'Eu costurei mil pessoas! Mil! Eu só estou pedindo uma!'); } });
  await say(null, 'A coisa com a voz de criança se desfaz. A última nota da canção fica no ar, sem dono.'); await say('cora', 'Ele perguntou o meu nome. Ontem à noite. O meu filho perguntou o meu nome, e eu continuei.'); await say('hero', 'Quem ensinou isso a vocês?');
  await say('cora', 'Amaro. O relojoeiro. Ele perdeu a filha e achou um jeito de dar corda no que parou.'); await say('cora', 'A primeira porta foi em Valdora, embaixo da fundição. Era para ser pequena. Eu juro que era para ser pequena.');
  await say(null, 'Foi ela. Foram eles. Está tudo ali, ajoelhado, com as mãos furadas de agulha.'); S.flags.cora = await choose('Vá embora. E não costure nunca mais.', 'A comandante vai levar você a julgamento.', 'Venha com a gente. Ajude a fechar o que abriu.');
  await say('cora', ['Eu não sei ser outra coisa. ...Mas vou tentar.', 'Está certo. Alguém precisa me perguntar em voz alta.', 'Você me deixaria perto da sua gente? ...Então eu mostro o caminho por dentro.'][S.flags.cora]); await say('cora', 'Se quiser ver com os próprios olhos o que aconteceu, existe um arquivo embaixo do lago Mudo. Ele guarda tudo.');
  await say('nara', 'Eu vou com vocês. Sei como eles pensam. Eu pensava igual.'); Campanha.ganha('nara'); Sound.fx('item'); toast('Nara entrou no grupo. Monte o grupo na mesa do mapa.'); Campanha.sobe(8); await Campanha.voo([null, 'A mata se fecha embaixo do dirigível. Por um momento, as folhas voltam a cair para baixo.']); S.q = 36; enter('nave', 12 * T, 8 * T, 0); await fade(0, 500);
}

/* ---------- Capítulo 4: o arquivo ---------- */
async function capitulo4() { await Campanha.cap(4, 'O arquivo submerso', 'O que foi visto não some'); S.q = 40; S.v = [0, 0, 0]; enter('arquivo', 20 * T, 20.4 * T, 1); await fade(0, 700); await say(null, 'Há um lago inteiro acima do teto. Aqui embaixo, nem uma gota.'); await say('hero', 'Os livros não têm título. Têm datas.'); }
async function espelho(i) {
  Sound.fx('eter'); G.flash = .8; await wait(400);
  if (i === 0) { await say(null, 'O espelho mostra uma oficina de relógios. Um homem de óculos ergue uma menina para ela dar corda no maior de todos.'); await say(null, 'A luz muda. A mesma oficina, sem a menina. Todos os relógios parados na mesma hora.'); await say('amaro', 'Febre da mina, Lúcia. Sete anos. Eu consertei tudo o que quebrou nesta cidade, menos isso.'); await say(null, 'Ele abre um livro costurado com linha vermelha.'); }
  if (i === 1) { await say(null, 'O espelho mostra a fundição de Valdora, à noite. Homens de máscara descem caixas lacradas.'); await say('ecoPai', 'Estas peças são para quê, afinal? Ninguém assina os pedidos.'); await say('amaro', 'Para uma porta, meu amigo. Uma porta bem pequena.'); await say(null, 'Seu pai coça a barba, desconfiado, e guarda uma das peças no bolso. Ele ia perguntar mais. Não deu tempo.'); await say('hero', 'Pai...'); }
  if (i === 2) {
    await say(null, 'O espelho mostra o mirante. Mostra você, puxando a alavanca com as duas mãos.'); await say(null, 'Depois mostra o que você não viu. A ponte do oeste, cheia. Darian levanta uma velha nos ombros. Elyra segura a ponte com Éter até a última pessoa passar.'); await say(null, 'Um número escrito na moldura: trezentas e doze.');
    await say(S.grupo[0], 'Trezentas e doze pessoas atravessaram. Por causa da sirene.'); await say('hero', 'Eu achei que... Eu achei que tinha sido só eu.'); if (S.flags.gato === 2) await say(null, 'No fim da ponte, uma menina corre com um gato laranja no colo.');
  }
  S.v[i] = 1; if (S.v.every(Boolean)) { Sound.fx('ruptura'); G.shake = .8; await say(null, 'Os três espelhos se apagam juntos. Alguma coisa fecha um livro no centro da sala.'); Campanha.meta(41); } else refresh();
}
async function bibliotecario() {
  await say('livro', 'Três leituras. Nenhuma devolução. Toda verdade tem guarda, e você já levou demais.'); await say('hero', 'Eu preciso saber como se fecha a porta.'); await say('livro', 'Então prove que consegue carregar o que já sabe.');
  await Campanha.luta({ foes: ['memDarian', 'memElyra'], bg: 'arquivo', intro: async () => { await say('ecoDarian', 'Ei. Você demorou.'); await say('ecoElyra', 'Não somos nós. Você sabe disso. Mas ele só tem esta forma de perguntar.'); } });
  await say('ecoDarian', 'Bom golpe. Eu ficaria orgulhoso. Eu fiquei, aliás. O tempo todo.'); await say('ecoElyra', ['Você pediu que a gente voltasse. A gente tentou. Tentou muito.', 'Você queria vir junto. Se tivesse vindo, ninguém teria tocado a sirene.', 'Você disse que precisava me dizer uma coisa. Eu já sabia. Eu também.'][S.flags.adeus || 0]); await say(null, 'Eles vão embora como quem sai de uma sala sem fazer barulho.');
  await Campanha.luta({ foes: ['guardiao'], bg: 'arquivo', song: 'chefe', intro: () => say('livro', 'Última página.'), half: () => say('livro', 'Você não esquece. Curioso. A maioria pede para esquecer.') });
  await say('livro', 'Está bem. Uma porta aberta com vidas só se fecha com um pagamento. Quem paga, escolhe. Não há outra regra.'); await say('livro', 'Existe mais uma coisa, embaixo de todas. O nome verdadeiro de quem dorme aqui. Quer ler?');
  S.flags.saber = await choose('Quero. Prefiro saber.', 'Não. Algumas coisas podem continuar guardadas.'); if (S.flags.saber === 0) { await say(null, 'Você lê. A palavra não fica na memória, mas o lugar onde ela esteve fica. Conhecimento se mexe no sono.'); toast('Técnica nova: Lembrança'); } else { await say('livro', 'Raro. Leve isto, então. É o que os leitores deixam cair.'); give('tonico', 3); give('cha', 3); }
  Campanha.sobe(9); await Campanha.voo([null, 'Você sobe do lago com a roupa seca e os olhos molhados.'], ['hero', 'Trezentas e doze.']); S.q = 46; enter('nave', 12 * T, 8 * T, 0); await fade(0, 500);
}

/* ---------- Capítulo 5: Valdora ---------- */
async function capitulo5() { await Campanha.cap(5, 'Valdora', 'Você prometeu voltar às oito'); Campanha.sobe(10); S.q = 50; enter('ruina', 21 * T, 36.6 * T, 0); await fade(0, 900); await say('hero', 'O cheiro de carvão e pão quente. Ainda está aqui.'); await say(null, 'Não está. Você sabe que não está.'); }
async function emboscada() { if (S.flags.rua) return; S.flags.rua = 1; await say(null, 'Na rua principal, duas pessoas varrem a mesma calçada. Elas param ao mesmo tempo e viram a cabeça.'); await say(S.grupo[0], 'Eles não estão vivos. Mas também não deixaram que fossem embora.'); await Campanha.luta({ foes: ['morto', 'morto', 'vigiaMedo'], bg: 'ruina' }); await say('hero', 'Descansem. Eu termino a rua.'); }
async function jantar() {
  G.hero.dir = 1; await say(null, 'A mesa está posta. A sopa solta fumaça. O relógio da família marca oito horas em ponto.'); await say('ecoMae', 'Chegou na hora. Eu disse que você chegava na hora.'); await say('ecoPai', 'Sente. Você emagreceu.'); await say('ecoTeo', 'Trouxe história? Você prometeu história!'); await say(null, 'São eles. Não a carne, nem um truque. O que a casa lembra deles.');
  const c = S.flags.jantar = await choose('(Sentar e jantar com eles.)', 'Téo... eu preciso te contar uma coisa.', 'Eu só vim me despedir.');
  if (c === 0) { await say(null, 'Você come. Não tem gosto de nada, e é a melhor sopa da sua vida. Téo fala sem parar. Ninguém o interrompe.'); await say('ecoMae', 'Agora vá. Está esfriando lá fora.'); }
  if (c === 1) { await say('hero', 'Vocês... aconteceu uma coisa com a cidade. Com vocês.'); await say('ecoTeo', 'Eu sei. Eu estava lá.'); await say('ecoTeo', 'Não doeu. Eu estava olhando para o mirante. A sirene era você, não era? Eu falei para todo mundo: quem está lá em cima é da minha família!'); }
  if (c === 2) { await say('ecoPai', 'Então se despeça direito. De pé, olhando para a gente.'); await say('hero', 'Obrigado por tudo. Por tudo.'); await say('ecoPai', 'Isso. Assim está bom.'); }
  await say('ecoTeo', ['O amuleto ainda esquenta? Então está funcionando.', 'A mola ainda pula? Eu sabia.', 'Você anotou tudo no caderno? Anota este dia também.'][S.flags.irmao || 0]); await say('ecoMae', 'Qual é o nome que eu te dei?'); await say('hero', S.nome + '.'); await say('ecoMae', `${S.nome}. Vá fechar aquela porta, meu amor.`);
  Sound.fx('cura'); G.flash = 1; await wait(500); S.q = 52; refresh(); await say(null, 'A cozinha está vazia e coberta de pó. O relógio anda.'); give('tonico', 2); Campanha.meta(52);
}
async function praca() {
  if (S.flags.praca) return; S.flags.praca = 1; await say(null, 'Na praça, as sombras se juntam em volta da fonte.');
  if (S.flags.galhada === 1) { await say('galho', 'Vocês esperaram por mim uma vez.'); await say(null, 'O guardião da mata atravessa a praça, enorme e calmo. As sombras recuam, e uma delas fica para trás.'); await Campanha.luta({ foes: ['lamento'], bg: 'ruina' }); }
  else await Campanha.luta({ foes: ['espectro', 'lamento', 'espectro'], bg: 'ruina' }); await say('hero', 'O portão fica logo ali.');
}
async function guardas() {
  if (S.flags.cora === 2) { await say(null, 'Três máscaras guardam a porta da fundição. Cora passa na sua frente, sem arma.'); await say('cora', 'Tirem isso do rosto. Quero ver vocês. Rui. Marta. Seu Anselmo.'); await say(null, 'Uma máscara cai no chão. Depois outra. Depois a terceira.'); await say('cora', 'Vá. Eu levo estes para casa.'); }
  else { await say(null, 'Três máscaras guardam a porta da fundição.'); await Campanha.luta({ foes: ['enlutado', 'enlutado', 'enlutado'], bg: 'fundicao', intro: () => say(S.grupo[1] || 'iris', 'Eles não vão sair da frente. Eu também não sairia.') }); }
  Campanha.meta(53);
}
async function final() {
  const F = S.flags; await say('amaro', 'Cuidado com as velas. Cada uma é uma pessoa que alguém pediu de volta.'); await say('hero', 'Você matou a minha cidade.'); await say('amaro', 'Sim.'); await say('amaro', 'Era para passar uma menina de sete anos. Fiz as contas mil vezes. A porta não sabia contar.');
  await say('amaro', 'Mas ela já está aberta. O preço já foi pago, por todos eles. Você tem uma família ali atrás. Eu posso chamar. Um nome, e eles vêm.'); F.tenta = await choose('Não seriam eles.', '...Eles voltariam mesmo?', 'E a Lúcia? Ela veio?');
  await say('amaro', ['Quem é você para saber?', 'Viriam. Um pouco diferentes. A gente se acostuma. A gente se acostuma, não é?', '...Veio. Está crescendo. Ela tem muita fome.'][F.tenta]); if (F.tenta === 1) { await say(null, 'Você abre a boca para dizer o nome de Téo.'); await say(null, 'Qual é o nome que eu te dei? Sua mãe sabia. Você fecha a boca.'); } await say('amaro', 'Não me faça escolher entre você e ela. Eu já escolhi.');
  await Campanha.luta({ foes: ['amaro', 'enlutado'], bg: 'porta', song: 'chefe', half: () => say('amaro', 'Só mais um minuto! Todo pai pede só mais um minuto!') });
  await say(null, 'Amaro cai de joelhos. Atrás dele, a passagem se curva, e uma mão pequena segura a borda. Depois outra, que não é pequena.'); await say('volta', 'Papai? Quem é você?'); await say('amaro', 'Lúcia. É o papai. Fui eu que...'); await say('volta', 'Quem é você? Quem é você? Quem é você?'); await say('hero', 'Todo mundo para trás de mim!');
  await Campanha.luta({ foes: ['voltou'], bg: 'porta', song: 'chefe', half: async () => { await say('amaro', 'Ela tinha uma pinta no queixo. Isso não tem. Eu nunca... eu nunca quis olhar.'); await say(null, 'Todas as velas se apagam. Alguma coisa muito antiga presta atenção.'); } });
  await say(null, 'O que voltou se desfaz em cinza clara. A porta continua aberta. Em volta dela, o ar começa a rasgar de novo.'); await say(null, 'Uma voz, sem raiva e sem pressa: "Não tem como enganar a morte. Se isso acontecer, você pagará o preço."'); await say(S.grupo[0], 'Quem paga, escolhe. Foi o que o Bibliotecário disse.');
  const ops = [['Eu pago. Fico sem o meu Éter, e a porta fecha.', 0], ['Amaro abriu. Amaro fecha.', 1]]; if (F.vaga === 1 || F.galhada === 1) ops.push(['Não fechar tudo. Deixar os guardiões cuidarem da passagem.', 2]); F.fim = ops[await choose(...ops.map(o => o[0]))][1]; await desfecho(F);
}
async function desfecho(F) {
  if (F.fim === 0) { await say(null, 'Você põe as duas mãos na borda e deixa ir. O Éter sai devagar, como o ar de quem dormiu bem.'); await say(null, 'A primeira faísca que você aprendeu. A última. Depois, silêncio.'); await say('amaro', 'Por que você faria isso por esta cidade morta?'); await say('hero', 'Trezentas e doze pessoas. E todas as outras cidades.'); }
  if (F.fim === 1) { await say('hero', 'Você sabe o que precisa fazer.'); await say('amaro', 'Sei. Sabia desde o primeiro dia.'); await say(null, 'Ele tira o relógio do bolso, dá corda uma última vez e entrega a você. Entra na passagem como quem entra em casa tarde da noite, sem querer acordar ninguém.'); await say(null, 'A porta se fecha atrás dele. O relógio na sua mão continua andando.'); }
  if (F.fim === 2) { await say(F.galhada === 1 ? 'galho' : 'vaga', F.galhada === 1 ? 'Uma fresta. Para os que se perderem. Dos dois lados.' : 'Uma portinha! Do meu tamanho! Eu tomo conta, eu sou muito sério quando quero!'); await say(null, 'Você costura o rasgo com Éter, ponto por ponto, e deixa o último nó aberto. Do outro lado, muitas luzes pequenas se aproximam para segurar a linha.'); await say(null, 'O preço é outro: a passagem precisa de alguém deste lado, para sempre. Alguém que saiba reconhecer o começo.'); }
  await fade(1, 1200); G.mode = 'scene'; $('hud').hidden = true; let k = 1; G.scene = (g, W, H, t, dt) => { k = Math.max(0, k - dt * .16); Stage.vista(t, k, dt, 0); }; Sound.play('titulo'); await fade(0, 1400);
  await say(null, 'Amanhece em Valdora. Pela primeira vez em semanas, a luz vem do lado certo.'); await say(null, F.fim === 2 ? 'O portador de Luminise chega com o cristal pronto. Ele olha para a cidade, para as luzes verdes nas janelas, e vai embora sem dizer nada.' : 'O portador de Luminise chega com o cristal pronto. Olha para o céu inteiro e abaixa as mãos.');
  await say('otavia', 'O relatório vai dizer que a causa foi magia proibida. Não vai dizer que foi saudade. Mas você e eu sabemos.'); await say(null, 'Na ponte do oeste, alguém começa a voltar. Primeiro uma pessoa. Depois um carrinho de pão.'); await say('hero', ['Eu não tenho mais nada nas mãos. É estranho. Elas estão leves.', 'São oito horas. Está na hora de deixar o relógio andar.', 'Eu fico. Alguém precisa estar aqui quando a luz se inclinar.'][F.fim]); await fade(1, 1500); G.scene = Scenes.skyline; await fade(0, 900); fimCampanha();
}
function fimCampanha() {
  const F = S.flags, L = [['Valdora', ['Você pagou com o seu Éter. A porta fechou para sempre.', 'Amaro pagou pelo que abriu. Você ficou com o relógio dele.', 'Uma fresta continua aberta, e os espíritos vigiam junto com você.'][F.fim]], ['Brasa Funda', ['O sino salvou a vila inteira. Eles estão construindo outra, perto do mar.', 'O povo votou para sair. Hoje, votam em tudo.', 'Um homem ficou na mina. O nome dele é a primeira rua da vila nova.'][F.vila || 0]], ['Cora', ['Trabalha com uma parteira, longe. Nunca mais costurou.', 'Contou tudo no tribunal, com o nome de cada um que tentou trazer.', 'Leva as pessoas de máscara para casa, uma por uma.'][F.cora || 0]], ['A mata', F.galhada ? 'Quem entra com as mãos vazias sai com uma história.' : 'As pedras continuam acesas. Ninguém sabe quem cuida delas.'], ['Sua família', ['Vocês jantaram juntos uma última vez.', 'Téo soube que a sirene era você.', 'Você se despediu de pé, olhando para eles.'][F.jantar || 0]], ['A ponte', F.gato === 2 ? 'Trezentas e doze pessoas e um gato laranja.' : 'Trezentas e doze pessoas.']];
  try { localStorage.removeItem(KEY); } catch (e) { /* nada a apagar */ } const close = box(`<h2>Fim</h2><p>${esc(S.nome)} não foi a pessoa escolhida. Foi quem voltou para avisar.</p>${L.map(([a, b]) => `<div class="fimt"><b>${a}</b><span>${b}</span></div>`).join('')}<div class="row"><button class="b" id="fimc" type="button">Voltar ao título</button></div>`); $('fimc').onclick = async () => { close(); await fade(1); G.busy = 0; title(); }; $('fimc').focus({ preventScroll: true });
}
