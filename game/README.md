# Protótipo jogável em 3D

Prólogo jogável do RPG, para navegador. Vai da volta para casa até a primeira sequência da catástrofe e dura de 15 a 20 minutos (estimativa).

## Como jogar

Baixe a pasta `game` inteira e abra `index.html` com dois cliques. Não precisa instalar nada, só um navegador com WebGL.

| Ação | Teclado | Mouse ou toque |
| --- | --- | --- |
| Andar | WASD ou setas (Shift corre) | Clique no chão |
| Conversar e examinar | E ou Enter | Clique na pessoa ou no objeto |
| Mochila | I | Botão Mochila |
| Escolher técnica no combate | Setas ou números de 1 a 6 | Clique na carta |
| Acertar o tempo no combate | E ou espaço | Clique |

O jogo salva sozinho no navegador. Em aparelhos lentos, a resolução cai sozinha para manter a fluidez.

## Combate

A câmera vai para as costas de quem está no turno. As técnicas aparecem em cartas inclinadas, com o custo no canto. Acertar o tempo aumenta o dano e reduz o golpe recebido. Bloquear com perfeição todos os golpes de um ataque em um só alvo gera um contra-ataque. Encher a pressão de uma máquina faz ela perder a vez.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `js/story.js` | Missões, falas e escolhas. É aqui que se muda a história. |
| `js/battle.js` | Regras do combate, técnicas, itens e inimigos. |
| `js/chars.js` | Aparência de cada personagem: cores, cabelo, roupa e acessórios. |
| `js/models.js` | Modelos 3D dos personagens e das máquinas, com esqueleto e poses. |
| `js/world.js` | Os três mapas: prédios, objetos, colisões e luzes. |
| `js/build.js` | Visual 3D dos prédios, dos objetos e do chão. |
| `js/stage.js` | Câmera, luz, céu, partículas, arenas de combate e cenas da história. |
| `js/kit.js` | Ferramentas de malha suave, as texturas geradas por código e o material usado em tudo. |
| `js/audio.js` | Música e efeitos. |
| `js/engine.js` | Movimento, diálogos, marcadores e salvamento. |
| `js/main.js` | Título, criação de personagem, mochila e fim. |

Toda a arte e todo o som são gerados por código. O 3D usa [three.js](https://threejs.org) r170 (licença MIT), incluído em `vendor/`. As fontes Cinzel e Alegreya Sans usam a licença SIL OFL.

## O que é provisório

Estes pontos ainda não foram decididos na lore e podem mudar:

- Os nomes Darian, Elyra, Téo e Lina, e as personalidades de todos.
- O funcionamento de PD (aqui, energia ganha ao lutar bem) e a pressão das máquinas.
- As técnicas do combate e seus custos.
- O colosso da fundição, os vigias de latão e a sirene do mirante.
- O acesso à magia de Intenção, que aqui depende de uma escolha do jogador.
