// Telas: título, criação de personagem, mochila e fim.
const menu = $('menu');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function applyLook() { const l = S.look; CAST.hero = { ...CAST.hero, skin: SKINS[l.skin], hair: HAIRS[l.hair], style: STYLES[l.style], coat: COATS[l.coat] }; }
async function title() {
  G.mode = 'title'; G.scene = Scenes.skyline; G.map = null; G.busy = 0; G.followers = []; $('hud').hidden = true; $('dlg').hidden = true; Sound.play('titulo'); fade(0, 600); menu.hidden = false; menu.className = 'tit'; menu.innerHTML = '<h1 class="logo">RPG Steampunk<small>O Retorno</small></h1><div class="list"></div>';
  const s = stored(), i = await pickList(menu.querySelector('.list'), [{ label: 'Continuar', off: !s }, { label: 'Novo jogo' }, { label: 'Como jogar' }], { start: s ? 0 : 1 });
  if (i === 0) return load(s); if (i === 1) return creator(); help(title);
}
function box(html, cls = '') { menu.hidden = false; menu.className = cls; menu.innerHTML = `<div class="box">${html}</div>`; const p = G.onKey; G.onKey = null; return () => { menu.hidden = true; menu.innerHTML = ''; G.onKey = p; }; }
function help(next) { const close = box(`<h2>Como jogar</h2><p>Ande com WASD, setas ou clicando no chão. Segure Shift para correr.</p><p>Converse e examine com E, Enter ou clicando.</p><p>Abra a mochila com I.</p><p>No combate, aperte E, espaço ou clique quando os círculos se encontrarem. Vale para atacar e para bloquear.</p><p>O jogo salva sozinho neste navegador.</p><div class="row"><button class="b" id="fechar" type="button">Voltar</button></div>`); $('fechar').onclick = () => { close(); next(); }; $('fechar').focus(); }
function creator() {
  S = NEW(); const L = S.look, sw = (k, a) => `<div class="sw" data-k="${k}">${a.map((c, i) => `<button type="button" data-i="${i}" aria-label="Opção ${i + 1}" style="background:${c}"></button>`).join('')}</div>`;
  const close = box(`<h2>Quem está voltando para casa?</h2><div class="cr"><div class="pv"><canvas id="cf" width="300" height="420"></canvas></div><div><label for="nome">Nome</label><input id="nome" maxlength="14" autocomplete="off" placeholder="Digite um nome"><h3>Pele</h3>${sw('skin', SKINS)}<h3>Cabelo</h3>${sw('hair', HAIRS)}<h3>Corte</h3><div class="sw" data-k="style">${['Curto', 'Longo', 'Coque', 'Cacheado', 'Espetado'].map((c, i) => `<button type="button" class="t" data-i="${i}">${c}</button>`).join('')}</div><h3>Casaco</h3>${sw('coat', COATS)}</div></div><div class="row"><button class="b" id="ir" type="button">Embarcar no trem</button><button class="b" id="vol" type="button">Voltar</button></div>`);
  const upd = () => { applyLook(); menu.querySelectorAll('.sw').forEach(d => [...d.children].forEach((b, i) => b.classList.toggle('on', L[d.dataset.k] === i))); };
  const old = G.scene; G.scene = (...a) => { const c = $('cf'); if (c) Stage.preview(c, CAST.hero, G.t); old(...a); };
  menu.querySelectorAll('.sw button').forEach(b => { b.onclick = () => { L[b.parentNode.dataset.k] = +b.dataset.i; Sound.start(); Sound.fx('move'); upd(); }; }); upd();
  const go = async () => { S.nome = $('nome').value.trim() || 'Alex'; close(); G.scene = old; await fade(1); intro(); }; $('ir').onclick = go; $('nome').onkeydown = e => { if (e.key === 'Enter') go(); }; $('vol').onclick = () => { close(); G.scene = old; title(); };
}
async function load(s) { S = s; applyLook(); menu.hidden = true; if (S.q === 8) { G.busy = 0; return capitulo1(); } await fade(1, 300); G.busy = 0; G.followers = []; G.npcs = []; enter(S.map, S.x, S.y, 0); if (blocked(S.x, S.y)) { const p = getMap(S.map).ini || { city: [26, 25], home: [10, 12], yard: [3, 16] }[S.map]; G.hero.x = p[0] * T; G.hero.y = p[1] * T; } await fade(0, 300); if (S.map === 'home' && S.q === 0) run(family); }
function openBag() {
  if (G.busy || G.mode !== 'world') return; G.busy++; const tech = Battle.member('hero').tech.map(k => TECH[k]), m = Battle.member('hero'), mem = S.flags.irmao == null ? '' : `<h3>Lembrança</h3><div class="it">${['Amuleto de Téo <b>+14 PV</b>', 'Mola de bolso <b>+2 PD no início</b>', 'Caderno de Téo <b>+10 MN</b>'][S.flags.irmao]}</div>`;
  const close = box(`<h2>${esc(S.nome)}, nível ${S.lv}</h2><p>PV ${m.max}, MN ${m.mmax}</p><h3>Itens</h3>${Object.keys(ITEMS).map(k => `<div class="it"><span>${ITEMS[k].name}. ${ITEMS[k].desc}</span><b>x${S.inv[k] || 0}</b></div>`).join('')}${mem}<h3>Técnicas</h3>${tech.map(t => `<div class="it"><span>${t.name}. ${t.desc}</span><b>${t.mn ? t.mn + ' MN' : t.pd ? t.pd + ' PD' : t.pv + ' PV'}</b></div>`).join('')}<div class="row"><button class="b" id="fe" type="button">Fechar</button><button class="b" id="au" type="button"></button><button class="b" id="ti" type="button">Sair para o título</button></div>`);
  const end = () => { close(); G.busy--; G.onKey = null; }; G.onKey = k => { if (k === 'Escape' || 'iI'.includes(k)) end(); else if (OK.includes(k) && document.activeElement.tagName === 'BUTTON') document.activeElement.click(); }; $('fe').onclick = end; $('fe').focus(); const au = () => { $('au').textContent = 'Golpes no tempo: ' + (S.flags.auto ? 'automático' : 'manual'); }; au(); $('au').onclick = () => { S.flags.auto = S.flags.auto ? 0 : 1; au(); save(); }; $('ti').onclick = () => { save(); end(); title(); };
}
function ending() {
  G.mode = 'scene'; const F = S.flags; const rows = [['Téo', ['Você disse que sentiu falta dele. Ele guardou isso.', 'Vocês riram juntos uma última vez.', 'Ele prometeu usar os óculos.'][F.irmao || 0]], ['Intenção', F.intencao ? 'Você estuda a magia de sangue. O preço ainda vai chegar.' : 'Você recusou a magia de sangue e aprendeu a proteger.'], ['A despedida', ['Você pediu que voltassem.', 'Você quis ir com eles.', 'Ficou algo por dizer a Elyra.'][F.adeus || 0]], ['Parafuso', F.gato === 2 ? 'Lina reencontrou o gato antes da noite cair.' : 'Um gato laranja olhou para o leste, e ninguém entendeu.']];
  const close = box(`<h2>Fim do prólogo</h2><p>${esc(S.nome)} sobreviveu. A região, não.</p>${rows.map(([a, b]) => `<div class="fimt"><b>${a}</b><span>${b}</span></div>`).join('')}<div class="row"><button class="b" id="dn" type="button">Continuar para o Capítulo 1</button><button class="b" id="dt" type="button">Voltar ao título</button></div>`); $('dn').onclick = async () => { close(); G.busy = 0; capitulo1(); }; $('dt').onclick = async () => { close(); await fade(1); G.busy = 0; S.q = 8; S.map = 'enferm'; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sem armazenamento */ } title(); }; $('dn').focus({ preventScroll: true });
}
$('bBag').onclick = e => { e.currentTarget.blur(); Sound.start(); openBag(); };
$('bSom').onclick = e => { e.currentTarget.blur(); Sound.start(); $('bSom').textContent = 'Som: ' + (Sound.toggle() ? 'sim' : 'não'); };
// Em telas de toque, quando o navegador deixa, um botão esconde as barras e usa a tela toda.
if (document.fullscreenEnabled && matchMedia('(pointer:coarse)').matches) { const b = $('bTela'); b.hidden = false; b.onclick = () => { b.blur(); document.documentElement.requestFullscreen().catch(() => { b.hidden = true; }); }; addEventListener('fullscreenchange', () => { b.hidden = !!document.fullscreenElement; }); }
addEventListener('pointerdown', () => Sound.start(), { once: true });
function boot(d) { requestAnimationFrame(frame); if (d && d.s && d.s.nome && Maps[d.s.map]) load({ ...NEW(), ...d.s }); else title(); }
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => (G.map && G.mode !== 'title' && S.nome && S.q !== 7 ? { s: S } : {}));
document.fonts.load('20px Texto').catch(() => {});
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
