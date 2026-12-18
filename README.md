# Liquid · protótipo navegável

Versão da marca Liquid gerada a partir do protótipo EstrelaGames (`egames-tools/brandify.py`): cores do modo Liquid, logo, header, verso das cartas, pacote principal da Loja, vídeo de boas-vindas e mesa da sinuca na cor da marca com o logo ao centro.

Protótipo mobile do **Liquid** (redesign *Apple Gamer Style*), fiel ao Figma e ao Design System Liquid. Todos os jogos liberados funcionam contra **bots**:

| Jogo | Modos |
| --- | --- |
| Truco | Paulista e Mineiro · 1x1 e 2x2 |
| Cacheta | Pif-Paf e Cacheta · 1x1 (Cachetão em breve) |
| Buraco | Aberto e Fechado · 2x2 |
| Tranca | Clássica · 2x2 |
| Poker | Texas Hold'em Sit & Go · 1x1 e mesa de 6 |
| Sinuca | Bola 8 · 1x1 em mesa 3D (Brasileira em breve) |

**Fluxo:** o app abre no cadastro (boas-vindas → celular → código → senha → apelido), **sem personagem**. A Loja desbloqueia os pacotes de skins (Liquid (Rakin e Bárbara Passos), Magia do bar, Reis do baralho); ao embarcar, a aba **Jogos** vira a Home com o vídeo do personagem e as escolhas (avatar, mesa, baralho) passam para todos os jogos.

**Diamantes:** moeda da Loja, só cosmético (skins, baralhos, molduras, efeitos, troca de nome e de foto) e nunca entra em partida. É o único pagamento dentro do app: o saldo de diamantes fica no topo da Loja e o + abre a página Diamantes (50 +8 · 195 +15 · 960 +40 · 4.500 +100, por R$ 6,90 · 29,90 · 129,90 · 599,90). A confirmação é a tela da App Store / Google Play (no protótipo, uma referência). Pacote de skins = 70 diamantes; sem saldo, o Comprar abre a página Diamantes.

**Torneios** (entraram em 04/11 no lugar das Batalhas): só inscrição (opt-in). Lista com filtro por jogo e card no estilo da mesa (prêmio na aba do meio, entrada embaixo do botão); a sheet do torneio tem Regras, Prêmios e Ranking. Torneio grátis inscreve na hora; pago pede confirmação e, sem saldo, abre "Saldo insuficiente" com Comprar fichas. Dá pra cancelar até o início (a entrada volta). 5 min antes vem o aviso "Seu torneio vai começar"; ao vivo, cada partida vale pontos (vitória 3) e o ranking do torneio anda com os bots. O Truco Relâmpago começa 1 min e meio depois de abrir o app, para dar pra ver o fluxo todo.

**Criar sala** (06/11): no lobby e na Home, o botão Criar sala fica ao lado do Jogar, espelhando o Treino. Um sheet só: modo, formato (Truco 1x1 ou 2x2), entrada Grátis ou qualquer valor (como na Batalha: campo livre, com R$ 5 · 10 · 25 · 50 de atalho; o único limite é o saldo) e senha opcional de 4 números. Depois vem "Sala criada!" com link, código e senha para copiar, WhatsApp, Mais opções (compartilhar do celular) e Convidar amigos do app. A sala não aparece em Mesas abertas: só entra quem tem o link. Na sala de espera os convidados entram (bots) e a partida começa sozinha quando a mesa lota e todo mundo está pronto; no fim, "Voltar para a sala". O dono pode fechar a sala. Quem abre o link (`?sala=…`) sem conta vê o convite e cai direto na sala depois do cadastro; com senha, digita os 4 números. Sem saldo para a entrada aparece "Saldo insuficiente"; link quebrado, "Sala indisponível".

Também navegáveis com dados de exemplo: Chat (bônus e mesas no chat), Notificações, Perfil, Histórico, Ranking (Diário ou Semanal, nível Alto, Médio ou Baixo e filtro por jogo; o troféu do lobby abre com o jogo já escolhido) e Ajustes.

**Fichas** (fora do app, no formato de fichasv2.cacheta.com): o app não tem carteira dentro. O + do saldo (e Fichas no Perfil, em Ajustes e no menu do desktop) mostra "Redirecionando…" e abre `fichas/index.html` na mesma aba: saldo, comprar fichas com Pix (valor → pagamento → confirmação), sacar (identidade no 1º saque → valor → pronto), histórico, limites e dados. "Voltar para o jogo" reabre o app onde estava, com o saldo novo e o aviso "Fichas na conta!" (o estado vai e volta pelo sessionStorage: `eg.resume`, `eg.fichas`, `eg.back`).

**Desktop v2** (Figma, revisado tela a tela em dezembro; só no computador, com mouse ou trackpad e janela de 1024 px ou mais na horizontal; celular e tablet continuam no layout mobile, mesmo deitados): header largo (marca, saldo com o resumo e o Bônus Fidelidade, Comprar, sino e perfil), menu à esquerda de 256 px em quatro grupos (Jogar · Recompensas · Sua conta · Ajuda; o que ainda não tem tela avisa "em breve") e o chat ao vivo à direita, de 336 px, com abas por jogo, que vira o Chat da mesa durante a partida. No meio, as telas são páginas largas: Menu inicial (palco do personagem e painel com jogos, Partida rápida, Aprenda a jogar, Missões e Loja), Salas (jogos, filtros, Sua fila, Partida rápida, Treino, Criar sala e mesas em grade), Loja, Missões, Torneios, Ranking, Perfil, Histórico, Inventário e Ajustes (esta sem o chat). A partida fica larga, com placar no topo, mesa horizontal 16:9 e lugares na borda; o menu e o header ficam travados (sai-se pelo Voltar do jogo). Entre 1024 e 1279 px o menu vira trilho e o Chat volta como item do menu.

## Rodar

É um site estático. Abra `index.html` por um servidor local (vídeos e fontes precisam de http):

```bash
python3 -m http.server 8000
```

e acesse http://localhost:8000. No celular, use o link do GitHub Pages.

Atalhos de teste na URL: `?home` pula o cadastro · `&skin=gamer_ela` já entra com um personagem · `&go=loja` abre uma tela · `&game=sinuca` escolhe o jogo do lobby · `&play=truco:Mineiro:2x2` abre uma partida · `&desk=1` / `&desk=0` forçam ou desligam o layout desktop.

A Sinuca usa Three.js (carregado do jsDelivr), então precisa de internet.

## Estrutura

```
index.html        casca (telas são renderizadas pelos scripts)
css/tokens.css    tokens do DS Liquid (cores, tipografia) resolvidos 1:1
css/ui.css        componentes (header-game, navbar-glass, game-block, tabs, button-glass, stake-pill, table-glass…)
css/screens.css   telas (cadastro, lobby, Home com skin, Loja, Torneios, Chat, Perfil, Ranking, Redirecionando…)
css/game.css      tela de jogo (match-top, match-nav, cartas, chamada de truco, resultado)
css/desk.css      desktop: header largo, menu, chat ao vivo e a coluna 9:16
js/core.js        dados e estado
js/ui.js          componentes em HTML
js/screens.js     navegação, cadastro, lobby, Home, fila e resultado
js/loja.js        Loja, pacotes, diamantes, escolha de personagem e recompensa
js/social.js      Chat, Notificações, Perfil, Ajustes, Ranking e o redirecionamento para Fichas
fichas/           página de Fichas (fora do app): index.html, fichas.css, fichas.js
js/torneios.js    Torneios: lista, sheet do torneio, inscrição, aviso de início e pontos
js/sala.js        Criar sala: sheet de criação, compartilhar, convidar amigos, sala de espera, convite pelo link e senha
js/games.js       motores dos jogos e bots
js/sinuca.js      abre a Sinuca (mesa 3D) e recebe o resultado dela
js/desk.js        desktop: liga o layout largo e pinta header, menu e chat ao vivo
sinuca/           Sinuca Bola 8: mesa 3D, física e bot (página própria, aberta num iframe)
assets/           ícones 3D, fotos e vídeos dos personagens, mesas, artes da Loja
```

**Sinuca:** a fila e o resultado são do app. A mesa roda em `sinuca/index.html#embed=<aposta>&nick=&crew=&g=&opp=&mesa=&q=0` e avisa o app por `postMessage` (`{source: 'sinuca', type: 'result', win, prize, reason}` ao terminar, `{source: 'sinuca', type: 'exit', forfeit}` ao sair). Batalhas de Sinuca usam a mesma mesa, rodada a rodada.

**Adicionar um jogo:** registre `GAME_START.<id> = start<Jogo>` num script próprio, inclua o script no `index.html` e tire `soon: true` do jogo em `GAMES` (`js/core.js`).

## Créditos

- Mesa 3D: “Pool Table” (https://sketchfab.com/3d-models/pool-table-b70954caef624015a7ab415189c7088f) por EpicRatt (https://sketchfab.com/Schrodingers_rat), licença CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/), com cores alteradas.
- Banquetas, sofás e textura do pano: Poly Haven (CC0).
