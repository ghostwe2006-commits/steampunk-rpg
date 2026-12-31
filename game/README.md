# Protótipo jogável em pixel art

Prólogo jogável do RPG, para navegador. Vai da volta para casa até a primeira sequência da catástrofe e dura de 15 a 20 minutos (estimativa).

## Como jogar

Baixe a pasta `game` inteira e abra `index.html` com dois cliques. Não precisa instalar nada.

| Ação | Teclado | Mouse ou toque |
| --- | --- | --- |
| Andar | WASD ou setas (Shift corre) | Clique no chão |
| Conversar e examinar | E ou Enter | Clique na pessoa ou no objeto |
| Mochila | I | Botão Mochila |
| Acertar o tempo no combate | E ou espaço | Clique |

O jogo salva sozinho no navegador.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `js/story.js` | Missões, falas e escolhas. É aqui que se muda a história. |
| `js/battle.js` | Regras do combate, técnicas, itens e inimigos. |
| `js/world.js` | Prédios, objetos, chão e os três mapas. |
| `js/chars.js` | Aparência dos personagens e retratos. |
| `js/scenes.js` | Cenas ilustradas e arte dos inimigos. |
| `js/audio.js` | Música e efeitos. |
| `js/engine.js` | Movimento, diálogos, luz e salvamento. |
| `js/main.js` | Título, criação de personagem, mochila e fim. |

Toda a arte e todo o som são gerados por código. As fontes VT323 e Pixelify Sans usam a licença SIL OFL.

## O que é provisório

Estes pontos ainda não foram decididos na lore e podem mudar:

- Os nomes Darian, Elyra, Téo e Lina, e as personalidades de todos.
- O funcionamento de PD (aqui, energia ganha ao lutar bem) e a pressão das máquinas.
- As técnicas do combate e seus custos.
- O colosso da fundição, os vigias de latão e a sirene do mirante.
- O acesso à magia de Intenção, que aqui depende de uma escolha do jogador.
