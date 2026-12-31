// História do prólogo: missões, falas e escolhas.
// Darian, Elyra, Téo e Lina são nomes provisórios. A lore oficial ainda não definiu esses nomes.
const QUEST = [
  ['Voltar para casa', 'Encontre a casa da sua família, na rua principal, a oeste da praça.'],
  ['Rever Darian', 'Seu amigo de infância trabalha na oficina, no leste da rua principal.'],
  ['Rever Elyra', 'Ela está na praça, em frente à academia.'],
  ['As lâmpadas da praça', 'Examine as três lâmpadas azuis que estão falhando.'],
  ['Contar para Elyra', 'Volte até Elyra, em frente à academia.'],
  ['Correr até a fundição', 'Passe pelo portão no fim da rua principal, a leste.'],
  ['Tocar a sirene', 'Puxe a alavanca do mirante, a leste do pátio.'],
  ['', ''],
];
function setQuest(n) { S.q = n; Sound.fx('missao'); refresh(); toast('Novo objetivo: ' + QUEST[n][0]); }
const P = (x, y) => [x * T, y * T];
const N = (who, x, y, talk, o = {}) => ({ spec: CAST[who], x: x * T, y: y * T, dir: 0, talk, ...o });

function chest(id, x, y, what, n) { const k = 'bau_' + id; return S.flags[k] ? { img: Props.chest(), x: x * T, y: y * T } : { img: Props.chest(), x: x * T, y: y * T, h: 28, talk: async () => { S.flags[k] = 1; give(what, n); await say(null, `Havia ${n > 1 ? n + ' unidades' : 'uma unidade'} de ${ITEMS[what].name} no baú.`); } }; }

function refresh() { // monta moradores, pontos de interação e objetivo para a missão atual
  const q = S.q, m = G.map; if (!m) return; if (q >= 10) return Campanha.monta(q, m); const H = S.nome, npc = [], sp = [], zn = []; G.target = null;
  if (m.id === 'city') {
    npc.push(N('chefe', 23.4, 35.9, async () => { await say('chefe', q ? 'O último trem do dia já saiu. Quem chegou, chegou.' : `Bom retorno, ${H}. A cidade cresceu, mas a rua principal continua no mesmo lugar.`); await say('chefe', 'Sua casa fica subindo e virando à esquerda, a oeste da praça. A de porta azul.'); }));
    npc.push(N('operario', 9, 37, async () => { await say('operario', 'Três vagões de pedra de Luminise esta semana. Três! Nem na inauguração da fundição foi assim.'); await say('operario', 'E ninguém explica para onde vai tudo isso.'); }));
    npc.push(N('padeira', 22, 21.6, async () => { if (S.flags.pao) return say('padeira', 'Diga à sua mãe que guardei o pão de amanhã.'); await say('padeira', `${H}! Olha só quem voltou. Leve isto. Sua mãe deixou aqui para quando você passasse.`); S.flags.pao = 1; give('cha'); }));
    npc.push(N('velho', 49, 21.7, async () => { await say('velho', 'Acerto relógios há quarenta anos. Hoje, todos atrasaram um segundo. Todos, no mesmo instante.'); await say('velho', 'Um relógio errado é defeito. Trinta relógios errados são um aviso.'); }));
    npc.push(N('dama', 28, 25, async () => { await say('dama', q < 4 ? 'Dizem que o portador de Luminise passou pela capital. As ruas ficaram azuis por uma noite inteira.' : 'Você também ouviu? Parecia um sino, mas vinha de baixo da rua.'); }, { path: [P(8, 25.4), P(30, 25.6)] }));
    npc.push(N('operaria', 60, 25, async () => { await say('operaria', 'Meu turno acabou mais cedo. O pessoal do subsolo pediu a fundição vazia.'); await say('operaria', 'Faz semanas que descem caixas lacradas. Ninguém diz o que tem dentro.'); }, { path: [P(46, 24.4), P(66, 24.4)] }));
    npc.push(N('guarda', 70.6, 23.3, async () => { if (q === 5) { await say('guarda', 'Os apitos da fundição não param. Se vocês entendem daquelas máquinas, passem!'); return; } await say('guarda', 'A fundição está fechada para visitas. Volte outra hora.'); }, { dir: 3 }));
    if (S.flags.gato !== 2) npc.push(N('menina', 22, 34.2, async () => {
      if (S.flags.gato === 1) { await say('menina', 'Parafuso! Você achou o Parafuso!'); await say('menina', 'Fica com isto. Era para o caso de ele se machucar, mas ele nem arranhou.'); S.flags.gato = 2; give('tonico', 2); return; }
      await say('menina', 'Você viu um gato laranja, com uma engrenagem na coleira? O nome dele é Parafuso.'); await say('menina', 'Ele fugiu para a rua do canal quando as lâmpadas piscaram. Ele nunca foge.'); S.flags.lina = 1;
    }));
    else { npc.push(N('menina', 22, 34.2, () => say('menina', 'O Parafuso não quer sair do meu colo. Ele fica olhando para o leste.'))); npc.push({ img: Props.cat(), x: 23.1 * T, y: 34.4 * T, ghost: 1 }); }
    if (!S.flags.gato) npc.push({ img: Props.cat(), x: 71.6 * T, y: 41.6 * T, h: 24, talk: async () => { await say(null, 'Um gato laranja com uma engrenagem na coleira. Ele treme, mas deixa você pegá-lo no colo.'); S.flags.gato = 1; Sound.fx('item'); toast(S.flags.lina ? 'Leve Parafuso até Lina, no parque' : 'Alguém deve estar procurando este gato'); } });
    npc.push(chest('a', 2.6, 30, 'tonico', 1), chest('b', 28.6, 41.7, 'cha', 1), chest('c', 45.4, 22, 'tonico', 1));
    sp.push({ x: m.homeDoor[0], y: m.homeDoor[1] + 3, h: 36, r: 22, talk: async () => { if (q >= 4) return say('hero', 'Agora não. Preciso resolver isto primeiro.'); await goMap('home', 10 * T, 12.3 * T, 1); if (S.q === 0) await family(); } });
    if (q < 5) npc.push(N('darian', 63.2, 22, darian)); if (q < 5) npc.push(N('elyra', 38.6, 17.4, elyra));
    m.qlamps.forEach((l, i) => { l.l.odd = q === 3 && !S.lamps[i]; if (l.l.odd) sp.push({ x: l.x, y: l.y, h: 56, r: 28, talk: () => lamp(i) }); });
    if (q === 5) zn.push({ x: 72.9 * T, y: 25 * T, w: 14, h: 46, go: async () => { await goMap('yard', 2.5 * T, 16 * T, 2); toast('Pátio da fundição'); } });
    G.target = q === 0 ? sp[0] : q === 1 ? npc.find(n => n.spec === CAST.darian) : q === 2 || q === 4 ? npc.find(n => n.spec === CAST.elyra) : q === 3 ? sp.filter(s => s.h === 56).sort((a, b) => Math.hypot(a.x - G.hero.x, a.y - G.hero.y) - Math.hypot(b.x - G.hero.x, b.y - G.hero.y))[0] : { x: 72.6 * T, y: 25 * T };
  }
  if (m.id === 'home') {
    npc.push(N('mae', 4.2, 6.6, async () => { await say('mae', q === 0 ? 'Venha cá, deixe eu ver você direito.' : 'O jantar sai às oito. Traga Darian e Elyra, se quiserem vir. Tem sopa para todo mundo.'); }));
    npc.push(N('pai', 14, 7.2, async () => { await say('pai', 'A fundição pediu mais peças hoje. Peças que eu nunca vi, para uma máquina que ninguém quis me mostrar.'); await say('pai', 'Não gosto de consertar o que não entendo.'); }));
    npc.push(N('teo', 7.4, 7.4, async () => { await say('teo', S.flags.irmao == null ? 'Você voltou mesmo!' : ['Guarda bem o amuleto, tá? Fui eu que soldei.', 'Testou a mola? Aposto que ela pula mais alto que você.', 'Estou usando os óculos, olha! Nem precisou pedir de novo.'][S.flags.irmao]); }));
    sp.push({ x: 16.4 * T, y: 5.8 * T, h: 40, r: 24, talk: async () => { await say(null, 'A bancada do seu pai. No meio das ferramentas, um cristal de Luminise vibra tão baixo que você sente nos dentes.'); } });
    sp.push({ x: 7.6 * T, y: 5.2 * T, h: 50, r: 22, talk: async () => { await say(null, 'O relógio da família. O ponteiro hesita, volta um segundo e segue em frente.'); } });
    zn.push({ x: 10 * T, y: 13.4 * T, w: 18, h: 9, go: () => goMap('city', m.id && getMap('city').homeDoor[0], getMap('city').homeDoor[1] + 14, 0) }); if (q === 0) G.target = npc[0]; else G.target = { x: 10 * T, y: 13.4 * T, h: 18 };
  }
  if (m.id === 'yard') {
    if (q === 5) { npc.push({ img: D('colosso', 60, 80), x: 20 * T, y: 14.2 * T, still: 1 }); npc.push(N('operaria', 6, 17.6, async () => { await say('operaria', 'Ele ligou sozinho! O pessoal do subsolo não responde e a porta está trancada por dentro!'); await say('operaria', 'Vou tirar os outros daqui. Tomem cuidado!'); })); zn.push({ x: 20 * T, y: 16 * T, w: 86, h: 110, go: colossus }); G.target = { x: 20 * T, y: 12 * T, h: 0 }; }
    if (q === 6) { sp.push({ x: m.lever[0], y: m.lever[1] + 4, h: 50, r: 30, talk: siren }); G.target = sp[0]; }
    npc.push(chest('d', 2.2, 19.8, 'tonico', 1));
  }
  if (q === 5 && !G.followers.length) G.followers = ['elyra', 'darian'].map(k => ({ spec: CAST[k], x: G.hero.x, y: G.hero.y, dir: G.hero.dir })); if (q !== 5) G.followers = [];
  for (const n of npc) { const o = G.npcs.find(a => a.spec && a.spec === n.spec && a.path && n.path); if (o) Object.assign(n, { x: o.x, y: o.y, pi: o.pi }); } G.npcs = npc; G.spots = sp; G.zones = zn;
  $('hud').hidden = G.mode !== 'world' || q > 6; $('objT').textContent = QUEST[q][0]; $('objD').textContent = q === 5 && m.id === 'yard' ? 'O colosso está no centro do pátio. Aproxime-se com cuidado.' : q === 3 ? `${QUEST[q][1]} ${S.lamps.filter(Boolean).length} de 3.` : QUEST[q][1];
  if (G.mode === 'world') Sound.play(q >= 6 ? 'ruptura' : q >= 3 ? 'noite' : 'cidade');
}

async function intro() {
  G.mode = 'scene'; G.scene = Scenes.mural; Sound.play('titulo'); await fade(0, 900);
  await say(null, 'Há uma lenda que toda criança do continente conhece: a das cinco relíquias, e do poder que dorme dentro delas.');
  await say(null, 'Duas já despertaram: a do Éter e a de Luminise. Quem as carrega acredita que está no comando.');
  await fade(1); G.scene = Scenes.luminise; await fade(0);
  await say(null, 'Os outros aprenderam a viver com o que sobra desse poder. Uma pedra azul em cada lâmpada, em cada máquina, em cada cidade que pode pagar por ela.');
  await fade(1); G.scene = Scenes.train; Sound.fx('trem'); await fade(0);
  await say(null, 'Você estuda longe daqui. Hoje, depois de muito tempo, está de folga.'); await say(null, 'Está indo para casa.');
  await fade(1); G.followers = []; enter('city', 21 * T, 36.6 * T, 0); Sound.fx('trem'); await fade(0, 900); save();
  await say('hero', 'O cheiro de carvão e pão quente. Não mudou nada.'); toast('Ande com WASD, setas ou clique. Interaja com E ou clicando.');
}
async function family() {
  await say('mae', `${S.nome}! Você está em casa!`); await say('pai', 'Deixe a mala aí. E deixe sua mãe respirar, que ela está na janela desde cedo.');
  const teo = G.npcs.find(n => n.spec === CAST.teo); await walkTo(teo, G.hero.x, G.hero.y - 20, 110); teo.dir = 0; await say('teo', 'Eu sabia que era o seu trem! Contei os vagões e tudo!');
  S.flags.irmao = await choose('Vem cá. Senti muito a sua falta.', 'Você cresceu, ou são só essas botas?', 'Você está usando os óculos de proteção, né?');
  await say('teo', ['Eu também. Todo dia eu perguntava se já era dia de trem.', 'Cresci! E continuo mais bonito que você.', 'Estou! Quase sempre. Tá bom, vou usar mais.'][S.flags.irmao]);
  await say('teo', 'Fiz uma coisa para você. ' + ['É um amuleto. Fica quente quando alguém está com saudade. Eu acho.', 'É uma mola de bolso. Não serve para nada, mas é muito legal.', 'É um caderno pequeno, para você anotar o que aprende e me contar depois.'][S.flags.irmao]);
  Sound.fx('item'); toast(['Amuleto de Téo: +14 PV', 'Mola de bolso: começa as lutas com +2 PD', 'Caderno de Téo: +10 MN'][S.flags.irmao]);
  await say('mae', 'Darian passou aqui de manhã perguntando de você. Está na oficina, no fim da rua. Vá, mas volte para o jantar. Às oito!'); await say('hero', 'Às oito. Prometo.'); setQuest(1);
}
async function darian() {
  if (S.q !== 1) return say('darian', S.q < 1 ? 'Ei! Vá ver sua família primeiro, senão sua mãe me mata!' : S.q === 2 ? 'Elyra está em frente à academia. Vai lá, eu fecho a oficina e encontro vocês.' : 'As lâmpadas da oficina também estão piscando. Estranho.');
  await say('darian', `Não acredito. ${S.nome}! Achei que a academia tinha engolido você de vez.`); await say('darian', 'Chegou na hora certa. Remontei o autômato de treino e preciso de alguém para apanhar dele. Quer dizer, para testar.');
  const c = await choose('Se eu quebrar, não vou pagar.', 'Ele é seguro?', 'Faz tempo que não luto.'); await say('darian', ['Se você quebrar, eu fico orgulhoso.', 'Defina seguro.', 'Então vamos com calma. Eu explico tudo.'][c]);
  await fade(1, 300); const done = fade(0, 300);
  await Battle.run({ foes: ['automato'], party: ['hero'], bg: 'oficina', lesson: async r => {
    if (r === 1) { await say('darian', 'Quando atacar, um círculo vai se fechar no alvo. Aperte E, espaço ou clique quando os dois se encontrarem.'); await say('darian', 'Na vez dele é igual, só que para bloquear. No tempo perfeito, você quase não sente e ainda ganha PD.'); }
    if (r === 2) { await say('darian', 'Viu a barrinha amarela embaixo da vida dele? É a pressão. Encheu, a máquina solta vapor, perde a vez e leva mais dano.'); await say('darian', 'O seu Éter não move máquinas, mas sacode bem a caldeira delas. Tente a Faísca em Técnicas.'); }
  } }); await done;
  await fade(1, 300); S.lv = 2; enter('city', 63.2 * T, 23.6 * T, 1); await fade(0, 300);
  await say('darian', 'Meu autômato! Olha o estado dele! Que beleza!'); await say('darian', 'Elyra voltou para a cidade também. Está em frente à academia, resmungando com as lâmpadas da praça. Vá antes que ela desmonte uma.'); toast('Nível 2: +8 PV, +4 MN'); setQuest(2);
}
async function elyra() {
  if (S.q < 2) return say('elyra', 'Você chegou! Passe em casa e na oficina primeiro, eles contaram os dias. Eu espero.');
  if (S.q === 3) return say('elyra', 'São as três lâmpadas azuis que estão piscando, em volta da fonte. Chegue perto e observe.');
  if (S.q === 2) {
    await say('elyra', 'Eu tinha preparado uma frase ótima para quando você chegasse. Esqueci inteira.'); const a = await choose('Também esqueci a minha.', 'Ainda dá tempo de inventar outra.', 'Senti saudade.'); await say('elyra', ['Então estamos quites.', 'Está bem. Oi. Pronto, foi essa.', 'Eu também. Muito.'][a]); S.flags.elyra = a;
    await say('elyra', 'Me diga uma coisa. Na academia, você continuou estudando Intenção?');
    S.flags.intencao = await choose('Não. Magia de sangue cobra caro demais.', 'Sim. Prefiro conhecer o preço a ter medo dele.');
    if (S.flags.intencao) { await say('elyra', 'Eu sabia. Só não esqueça de que esse preço sai de você.'); toast('Técnica nova: Corte de Sangue'); } else { await say('elyra', 'Fico aliviada. Então me deixe mostrar outra coisa. O Éter também sabe proteger.'); toast('Técnica nova: Véu de Éter'); } Sound.fx('eter');
    await say('elyra', 'Agora, trabalho. Três lâmpadas da praça estão falhando, e pedra de Luminise não falha. Pode dar uma olhada?'); return setQuest(3);
  }
  await say('hero', 'A luz se inclina, o zumbido acompanha o pulso, a sombra chega atrasada.'); await say('elyra', 'As três apontam para o leste. Para a fundição.'); await say('elyra', 'Espere. Está ouvindo? Metal na pedra. Atrás de você!');
  await fade(1, 250); const done = fade(0, 250); await Battle.run({ foes: ['cao', 'cao'], party: ['hero', 'elyra'], bg: 'rua', intro: () => say('elyra', 'São os vigias da fundição. Mas eles nunca saem do pátio!') }); await done;
  await fade(1, 300); S.lv = 3; enter('city', 37.2 * T, 18.8 * T, 1); const d = N('darian', 46, 24.6, null, { ghost: 1 }); G.npcs = G.npcs.filter(n => n.spec !== CAST.darian); G.npcs.push(d); await fade(0, 300);
  await walkTo(d, 41 * T, 20 * T, 150); await walkTo(d, 38.8 * T, 19 * T, 150); d.dir = 3; await say('darian', 'Vocês estão bem? O colosso da fundição ligou sozinho! Ninguém consegue desligar!'); await say('elyra', 'Tem gente lá dentro?'); await say('darian', 'O turno da noite inteiro.'); await say('hero', 'Então vamos.'); toast('Nível 3: +8 PV, +4 MN'); setQuest(5);
}
async function lamp(i) {
  await say(null, ['A luz azul se inclina para o leste, como uma chama no vento. Não há vento.', 'A lâmpada zumbe. Aos poucos, você percebe que o zumbido segue o ritmo do seu pulso.', 'Você se move. Um instante depois, a sua sombra também.'][i]); S.lamps[i] = 1; if (S.lamps.every(Boolean)) { await say('hero', 'Isso não é defeito. Elyra precisa saber.'); setQuest(4); } else refresh();
}
async function colossus() {
  await say('darian', 'Era para ele carregar vagões. Olhem a caldeira. Aquilo não é fogo de carvão.'); await say('elyra', 'Precisamos parar isso agora. Fiquem juntos!'); await fade(1, 250); const done = fade(0, 250);
  await Battle.run({ foes: ['colosso'], party: ['hero', 'darian', 'elyra'], bg: 'fundicao', song: 'chefe', intro: () => say('darian', 'Quando ele acumular calor, é a nossa chance! Eu solto as válvulas e a pressão faz o resto!'), half: async () => { await say('elyra', 'A luz dele mudou. O Éter em volta está sendo rasgado!'); await say('darian', 'Máquina nenhuma faz isso!'); } }); await done;
  await fade(1, 500); S.q = 6; G.npcs = []; enter('yard', 22 * T, 17 * T, 0); const d = N('darian', 20.4, 17.4, null, { dir: 2, ghost: 1 }), e = N('elyra', 23.6, 17.4, null, { dir: 3, ghost: 1 }); G.npcs.push(d, e); await fade(0, 500);
  Sound.fx('ruptura'); G.shake = 1.4; await say('darian', 'Ele parou. Então por que o chão continua tremendo?'); await say('elyra', 'Porque não era ele. Olhem para o céu.'); await say('elyra', 'As pessoas precisam sair da cidade. Sua família, o turno da noite, todo mundo.'); await say('darian', 'A sirene do mirante cobre a região inteira. Se alguém puxar a alavanca, eu e Elyra tiramos o povo das casas.');
  S.flags.adeus = await choose('Tragam minha família. E voltem.', 'Eu vou com vocês. Deixem a sirene.', 'Elyra, espera. Eu preciso te dizer uma coisa.');
  if (S.flags.adeus === 0) await say('darian', 'Seu irmão vai chegar aqui reclamando do meu cabelo. Pode apostar.'); if (S.flags.adeus === 1) await say('elyra', 'Sem a sirene, só salvamos uma rua. Você sabe disso. Por favor.'); if (S.flags.adeus === 2) await say('elyra', 'Me diz no jantar. Às oito, não é? Eu vou.');
  await Promise.all([walkTo(d, -20, 16 * T, 170), walkTo(e, -20, 16.6 * T, 170)]); setQuest(6);
}
async function siren() {
  await say(null, 'A alavanca está gelada. Você puxa com as duas mãos.'); Sound.fx('sirene'); await wait(900); await fade(1, 700); $('hud').hidden = true; S.q = 7; G.mode = 'scene'; let a = 0, goal = .12; G.scene = (g, W, H, t, dt) => { a += (goal - a) * Math.min(1, dt * .75); Stage.vista(t, Math.max(.02, a), dt, 1); }; await fade(0, 900);
  await say(null, 'A sirene atravessa a cidade. Lá embaixo, portas se abrem. Gente começa a correr.'); await say('hero', 'Está funcionando. Vai dar tempo.'); goal = .45; Sound.fx('ruptura'); G.shake = 1.6; await wait(1200);
  await say(null, 'Então o céu se parte.'); await say(null, 'Não é um raio e não é fumaça. É um rasgo, e do outro lado alguma coisa se move.'); goal = 1; Sound.fx('ruptura'); G.shake = 2.4; await wait(1500);
  await say(null, 'As luzes se apagam bairro por bairro. A praça. A academia. A rua principal.'); await say(null, 'A casa de porta azul.'); await say('hero', ['Téo... Darian... Elyra!', 'Eu devia ter ido. Eu devia ter ido!', 'Elyra!'][S.flags.adeus || 0]);
  Sound.fx('ruptura'); G.shake = 2; await wait(700); G.flash = 2.4; await wait(500); $('fade').style.background = '#07040c'; await fade(1, 900); Sound.stop(); G.scene = Scenes.black; await wait(900); await fade(0, 900);
  await say(null, 'Vozes. Botas sobre vidro.'); await say(null, '"Aqui! Tem alguém respirando!"'); await say(null, '"Só um?"'); await say(null, '"Só um."'); try { localStorage.removeItem(KEY); } catch (e) { /* nada a apagar */ } ending();
}
