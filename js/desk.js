/* Liquid · desktop (computador com tela ≥ 1024 px na horizontal; celular e tablet ficam no layout mobile). As telas e os jogos seguem numa coluna 9:16 no meio;
   o header vira um header largo, a navbar vira o menu da esquerda e o chat do jogo fica ao vivo na direita
   (em partida, vira o Chat da mesa). Entre 1024 e 1279 px o menu vira trilho e o chat volta a ser a aba Chat. */
'use strict';
const DK = {on: false, chat: false, busy: false, lastGame: null, lastCur: '', feed: '', mode: ''};
const DK_W = 396, DK_H = 704;
// só no computador (mouse ou trackpad): celular e tablet seguem com o layout de sempre, mesmo deitados. ?desk=1 / ?desk=0 forçam (testes)
const DK_FORCE = new URLSearchParams(location.search).get('desk');
function isPC() {
  if (DK_FORCE) return DK_FORCE === '1';
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua)) return false;
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return false; // iPad se apresenta como Mac
  return matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
}
const dkMode = () => isPC() && innerWidth >= 1024 && innerWidth >= innerHeight * 1.2;

function dkApply() {
  const on = dkMode(), b = document.body;
  if (on !== DK.on) { closeNotifs(); DK.on = on; b.classList.toggle('dk', on); if (dkWideScr() && ST.onboarded) rerender(); }
  if (!on) return;
  const rail = innerWidth < 1280;
  b.classList.toggle('dk-rail', rail);
  DK.chat = !rail;
  // com o chat ao vivo do lado, a aba Chat some do menu: se estava aberta, volta para o início
  if (DK.chat && CUR === 'chat') goHome();
  paintDesk();
}
// telas do desktop v2 que já têm layout largo de verdade: ocupam o miolo inteiro, sem a coluna 9:16
// a partida também é larga (Figma GPI01 · Partida): placar no topo, mesa horizontal 16:9 e a barra do jogo, num cartão no miolo
const dkGame = () => DK.on && !$('#scr-game').hidden;
// a Sinuca (Figma DSTB01) também ganha o cartão largo: o jogo 3D fica numa coluna 9:16 no meio dele
const dkSin = () => DK.on && !!$('#sinucaWrap');
// telas largas sem partida: Menu inicial, Salas, Loja (vitrine e família · Figma DCL01/DCL02) e Missões (DMS01)
const dkWideScr = () => CUR === 'jogos' || CUR === 'lobby' || CUR === 'loja' || CUR === 'missoes' || CUR === 'torneios' || CUR === 'ranking' || CUR === 'rankGame' || CUR === 'profile' || CUR === 'history' || CUR === 'inventario' || CUR === 'settings' || (CUR === 'picker' && famOn(PICK.pack));
const dkWide = () => DK.on && (dkGame() || dkSin() || (dkWideScr() && $('#scr-game').hidden && !$('#sinucaWrap')));
function dkFit() {
  const a = $('.stage-wrap'), ph = $('#phone');
  const w = dkWide(); document.body.classList.toggle('dk-wide', w); document.body.classList.toggle('dk-game', dkGame()); document.body.classList.toggle('dk-sin', dkSin()); document.body.classList.toggle('dk-nochat', w && CUR === 'settings' && !dkGame() && !dkSin()); // Ajustes: página larga sem o chat (Figma AJI01)
  if (w) { ph.style.transform = 'none'; return; }
  // no máximo 456×812 (coluna do Figma em 1920×1080); diminui em telas menores
  const s = Math.min(812 / DK_H, (a.clientHeight - 48) / DK_H, (a.clientWidth - 48) / DK_W);
  ph.style.transform = `scale(${Math.max(.5, s)})`;
}

/* ---------- header largo ---------- */
function dkHeader() {
  const skin = hasSkin(), ob = !ST.onboarded || /^ob/.test(CUR || '');
  return `<button class="brand" data-a="${ob ? 'noop' : 'home'}" aria-label="Início"><img src="${A}ui/logo_icon.webp" alt=""><b>Liquid<span></span></b></button>
    <div class="mid"><button class="cpill dd${BAL.open ? ' open' : ''}" data-a="balToggle" aria-label="Saldo" aria-expanded="${BAL.open}">${ic('fichas')}<span class="t"><small>Saldo</small><b>${fmt2(ST.saldo)}</b></span><span class="chev">${svg('i-chev-r')}</span></button>
      ${btn('Comprar', 'ok', 'm', 'data-a="buyChips"', 'hbuy')}</div>
    <div class="right"><button class="hbell" data-a="notifs" aria-label="Notificações">${ic('bell')}<i ${ST.unread ? '' : 'hidden'}></i></button>
      <button class="me" data-a="${skin ? 'profile' : 'loja'}" aria-label="${skin ? 'Perfil' : 'Escolher skin na Loja'}">${hex(ST.crew, ST.g, 's', 0, true, {add: true})}<span class="tx"><b>${esc(ST.nick)}</b><small>${skin ? crewName(ST.crew, ST.g) : 'Escolher skin'}</small></span></button></div>`;
}

/* ---------- menu da esquerda (desktop v2 · Figma menu-desktop: Jogar · Recompensas · Sua conta · Ajuda) ---------- */
// [chave, ícone, rótulo, como abre] · nav = item da navbar, go = tela da conta, soon = ainda não tem tela no protótipo (Em breve)
const DK_MENU = [
  ['Jogar', [['jogos', 'gamepad', 'Menu inicial', 'nav'], ['lobby', 'truco', 'Salas', 'nav'], ['torneios', 'trophy', 'Torneios', 'nav'], ['ranking', 'podium', 'Ranking', 'go'], ['loja', 'shop', 'Loja', 'nav'], ['missoes', 'missoes', 'Missões', 'nav']]],
  ['Recompensas', [['fidelidade', 'pat', 'Fidelidade', 'soon'], ['indique', 'gift', 'Indique e ganhe', 'soon']]],
  ['Sua conta', [['profile', 'user', 'Perfil', 'go'], ['wallet', 'coins', 'Fichas', 'wallet'], ['inventario', 'star', 'Inventário', 'go'], ['history', 'timer', 'Histórico', 'go'], ['amigos', 'friends', 'Amigos', 'soon'], ['settings', 'gear', 'Ajustes', 'go']]],
  ['Ajuda', [['comojogar', 'scroll', 'Como jogar', 'soon'], ['ajuda', 'headset', 'Ajuda e suporte', 'soon']]]
];
function dkActive() {
  const c = CUR;
  if (c === 'pacote' || c === 'picker' || c === 'diamantes') return 'loja';
  if (c === 'rankGame') return 'lobby'; // aberto pelo troféu da sala: o menu marca Salas (Figma RI05/RI06)
  if (c === 'jogos' && !hasSkin()) return 'lobby';
  return c;
}
function dkMenu() {
  const on = dkActive();
  const icon = i => i === 'pat' ? `<img class="ic" src="${I('patente-hex-' + (typeof patKey === 'function' ? patKey() : 'iniciante-1'))}" alt="">` : ic(i);
  const it = ([k, i, l, how]) => {
    const attr = how === 'nav' ? `data-nav="${k}"` : how === 'wallet' ? 'data-a="wallet"' : how === 'soon' ? `data-a="toast:${l} · em breve"` : `data-a="dkGo:${k}"`;
    const badge = k === 'missoes' && k !== on && typeof misCount === 'function' && misCount() ? tag(String(misCount()), 'danger') : k === 'fidelidade' ? tag('Novo', 'gold novo') : '';
    return `<button class="it ${k === on ? 'on' : ''}" ${attr} ${k === on ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span>${badge}</button>`;
  };
  // no trilho (1024–1279) o chat do lado some: o Chat volta como item, logo depois de Missões
  const groups = DK_MENU.map(([g, items]) => [g, g === 'Jogar' && !DK.chat ? [...items, ['chat', 'chat', 'Chat', 'nav']] : items]);
  return `<div class="busy"><i></i><span>Partida em andamento · saia pelo Voltar do jogo</span></div>
    ${groups.map(([g, items], n) => `${n ? '<hr>' : ''}<span class="lb">${g}</span>${items.map(it).join('')}`).join('')}
    <div class="ft"><span>+18 · Jogue com responsabilidade</span><hr><span>Desenvolvido por</span><span>Estrela Games Esportes da Mente Ltda<br>CNPJ 66.111.252/0001-04</span></div>`;
}
ACT.dkGo = s => { HIST = []; go(s, {}, {noHist: true}); };

/* ---------- Menu inicial do desktop v2 (Figma ✲ Menu inicial DI01 fila vazia · DI02 jogos marcados) ----------
   card central: palco com o personagem (240–400) + painel com os grupos Jogos · Jogar · Aprenda a jogar · Missões · Loja.
   Os jogos marcados são a mesma Partida Rápida do celular (QP.sel): Buscar partida entra na primeira mesa que aparecer. */
const DK_LEARN = [['truco', 'Truco Paulista'], ['cacheta', 'Pif-Paf'], ['buraco', 'Buraco'], ['sinuca', 'Sinuca · Bola 8']];
const DK_LOJA = ['magia', 'live', 'feira', 'navalha'];
const dkGrp = (title, sub, act, body, cls = '') => `<section class="grp ${cls}">${title ? `<div class="gh"><div class="tx"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>${act || ''}</div>` : ''}${body}</section>`;
const dkGlass = (icon, label, attr) => `<button class="btn glass l" ${attr}>${ic(icon)}${label}</button>`;
const dkLink = (label, attr) => `<button class="lnk" ${attr}>${label}</button>`;
function dkSkinLabel() {
  const pk = packOf(ST.crew), free = pk === FREE_PACK && !(ST.cls[pk] > 0);
  return `${crewName(ST.crew, ST.g)} · ${free ? 'pacote grátis' : PACKS[pk] ? famName(pk) : 'skin ativa'}`;
}
function dkQpTiles() {
  const ok = qpGames().map(x => x.id);
  // marcáveis primeiro, na ordem do Figma; o que ainda não abre vai por último, com cadeado
  const list = [...GAMES].sort((a, b) => (ok.includes(b.id) - ok.includes(a.id)) || (['cacheta', 'truco', 'buraco', 'sinuca', 'poker'].indexOf(a.id) - ['cacheta', 'truco', 'buraco', 'sinuca', 'poker'].indexOf(b.id)));
  return list.map(g => {
    const lock = !ok.includes(g.id), on = !lock && QP.sel.includes(g.id);
    return `<button class="qt ${on ? 'on' : ''} ${lock ? 'lock' : ''}" style="--gc:${g.color}" ${lock ? `data-a="toast:${g.name} · em breve" aria-disabled="true"` : `data-a="dkQp:${g.id}" aria-pressed="${on}"`}>
      ${ic(GAME_ICON[g.id])}<span>${g.name}</span><i class="selo">${lock ? ic('lock') : on ? svg('i-check') : svg('i-plus')}</i></button>`;
  }).join('');
}
const dkQpAviso = () => QP.sel.length ? `A busca leva: ${qpList(QP.sel)}` : 'Nenhum jogo na busca. Clique nos jogos que você topa jogar.';
const dkQpCta = () => QP.sel.length ? btn('Buscar partida', 'pri', 'l', 'data-a="qpGo"', 'cta') : btn('Marque pelo menos um jogo', 'pri', 'l', 'disabled', 'cta');
function dkMisNext() {
  const m = MIS.list.find(x => x.st === 'ready');
  if (m) return m.r;
  return MIS.login.claimed ? 0 : MIS.login.vals[MIS.login.day - 1];
}
function dkMisSub() {
  const n = misCount(), open = MIS.list.filter(x => x.st !== 'ready').length;
  return `${n ? `${n} pronta${n > 1 ? 's' : ''} pra resgatar · ` : ''}${open} aberta${open === 1 ? '' : 's'} · novas em <span id="dkMisT">${hms(MIS.newAt - Date.now())}</span>`;
}
function dkMisGroup() {
  const r = dkMisNext();
  return `<div class="gh row"><span class="gi">${ic('missoes')}</span><div class="tx"><b>Missões</b><small>${dkMisSub()}</small></div>
    <div class="acts">${r ? btn(`Resgatar +${ptsFmt(r)}`, 'ok', 's', 'data-a="dkMisClaim"') : ''}${dkLink('Ver missões', 'data-a="missoes"')}</div></div>`;
}
function dkPack(id) {
  const p = PACKS[id], bg = p.duo ? `background-image:url(${A}art/${p.artS}.webp),url(${A}art/${p.artL}.webp);background-size:50% auto,50% auto;background-position:left 12%,right 12%;background-repeat:no-repeat` : `background-image:url(${A}art/${p.artS}.webp);background-position:${p.posS}`;
  const o = ownLvl(id), tg = packActive(id) ? tag('Ativo', 'success') : o >= 0 ? tag('Seu', 'success') : tag('Novo', 'danger');
  const price = id === FREE_PACK && ST.cls[id] == null ? 'Grátis' : o >= 0 ? CLS[o].n : fmt2(CLS[0].p);
  return `<button class="pk" data-a="famOpen:${id}"><span class="art" style="${bg}">${tg}<span class="pp">${price}</span></span><b>${famName(id)}</b><small>${nCls(id)} classes</small></button>`;
}
function dkHome() {
  const packs = [...DK_LOJA, ...LOJA_GRID].filter((id, i, a) => PACKS[id] && a.indexOf(id) === i).slice(0, 4);
  return `<div class="dkc">
    <div class="palco"><video src="${stageVid()}" autoplay muted loop playsinline preload="auto" poster="${stagePoster()}"></video><i class="shade"></i>
      <div class="skin"><span class="tx"><small>Seu personagem</small><b>${dkSkinLabel()}</b></span>${btn('Trocar skin', 'glass', 'm', 'data-a="dkGo:inventario"')}</div></div>
    <div class="painel">
      <div class="cab"><h1>Bora jogar?</h1><button class="help" data-a="toast:Como jogar · em breve"><i>?</i>Como jogar</button></div>
      ${dkGrp('Jogos', 'Marque os jogos que você topa jogar. Você entra na primeira mesa que aparecer.', '', `<div class="qts" id="dkQts">${dkQpTiles()}</div><div class="aviso" id="dkAviso" aria-live="polite">${dkQpAviso()}</div>`)}
      ${dkGrp('Jogar', '', dkLink('Escolher sala por sala', 'data-a="goSalas"'), `<div class="brow">${dkGlass('joystick', 'Treino', 'data-a="treino"')}${dkGlass('truco', 'Salas', 'data-a="goSalas"')}<span id="dkCta">${dkQpCta()}</span></div>`, 'jogar')}
      ${dkGrp('Aprenda a jogar', '', '', `<div class="brow fill">${DK_LEARN.filter(([g]) => gameById(g)).map(([g, l]) => dkGlass(GAME_ICON[g], l, `data-a="toast:Aprenda a jogar · ${l} · em breve"`)).join('')}</div>`)}
      <section class="grp" id="dkMis">${dkMisGroup()}</section>
      <section class="grp"><div class="gh row"><span class="gi">${ic('loja')}</span><div class="tx"><b>Loja</b><small>Skins das famílias em 3 classes, a partir de ${fmt2(CLS[0].p)}.</small></div>${dkLink('Ver loja', 'data-a="lojaHome"')}</div>
        <div class="pks">${packs.map(dkPack).join('')}</div></section>
    </div></div>`;
}
// Salas (Figma DSI01–DSI04 / HD): central sem palco · jogos + Como jogar · filtros, Sua fila, dupla e Partida rápida
// · Treino, Criar sala e código · Mesas abertas em grade. Estado e ações são os do celular (js/salas.js).
function dkSalas() {
  const g = game();
  return `<div class="dkc np"><div class="painel salas">
    <div class="cab jg"><div class="jogos">${GAMES.map(x => gameBlock(x, x.id === g.id, `data-game="${x.id}"`)).join('')}</div><button class="help" data-a="toast:Como jogar · em breve"><i>?</i>Como jogar</button></div>
    <section class="grp"><div class="flt">${lbFilters(g)}</div>
      <div class="fj">${lbFilaStrip()}${lbDupla(g) ? dkGlass('friends', 'Jogar em dupla', 'data-a="dupla"') : ''}${btn('Partida rápida', 'pri', 'l', 'data-a="quickPlay"')}</div></section>
    <section class="grp"><div class="tcs"><div class="bt">${dkGlass('joystick', 'Treino', 'data-a="treino"')}${dkGlass('key', 'Criar sala', 'data-a="criarSala"')}</div>${lbCodeStrip('Entrar na sala')}</div></section>
    ${lbMesas(true)}
  </div></div>`;
}
// Loja (Figma DCL01 / DLI02): central sem palco · título com as categorias à direita · destaques em carrossel e pacotes em grade
// (ou os baralhos) · estado e ações são os do celular (js/loja.js)
function dkLoja() {
  const body = LOJA.cat === 'baralhos' ? dkGrp('Baralhos', 'Ative o verso que quiser · vale em todos os jogos', '', lojaDecks())
    : `<section class="grp dst">${lojaCar()}</section>${dkGrp('Pacotes de skins', 'Cada família em 3 classes: Comum, Rara e Mística', '', lojaGrid())}`;
  return `<div class="dkc np"><div class="painel loja-dk"><div class="cab"><h1>Loja</h1><div class="cats">${lojaCats()}</div></div>${body}</div></div>`;
}
// Missões (Figma DMS01 / DMS02): central sem palco · título · card de nível 400 e login diário lado a lado · grupo Missões em 2 colunas
// (a semanal em etapas ocupa a linha toda) e Completas embaixo · estado, relógios e o resgate (patente voando até o nível) são os do celular (js/missoes.js)
function dkMis() {
  const ready = MIS.list.filter(m => m.st === 'ready').length, order = {ready: 0, steps: 1, prog: 2, open: 3};
  const list = [...MIS.list].sort((a, b) => order[a.st] - order[b.st]);
  const novas = `<span class="novas">${ic('timer')}<span><small>Novas em</small><b data-mcd="${MIS.newAt}">${hms(MIS.newAt - Date.now())}</b></span></span>`;
  return `<div class="dkc np"><div class="painel mis-dk"><div class="cab"><h1>Missões</h1></div>
    <div class="topo">${levelCard()}${loginCard()}</div>
    <section class="grp mlist"><div class="gh"><div class="tx"><b>Missões</b><small>${ready ? `${ready} pronta${ready > 1 ? 's' : ''} pra resgatar · ` : ''}cada missão tem o seu prazo</small></div>${novas}</div>
      <div class="mgrid">${list.map(m => missionCard(m)).join('')}</div>
      ${MIS.done.length ? `<div class="cmp"><b class="sub">Completas</b><div class="mgrid">${MIS.done.map(m => missionCard(m, true)).join('')}</div></div>` : ''}</section>
  </div></div>`;
}
// Torneios (Figma TI01–TI12): central sem palco · título · jogos em fileira (o filtro) · Seus torneios e Disponíveis em grade de 3;
// com um torneio aberto, a lista vira coluna de 448 e o detalhe (o mesmo do sheet do celular: Regras · Prêmios · Ranking) fica ao lado.
// Estado, relógio e ações são os do celular (js/torneios.js); confirmar, saldo insuficiente, cancelar e o aviso de início abrem no meio
// Ranking largo (Figma RI01–RI06): jogos em blocos, Diário|Semanal e Alto|Médio|Baixo juntos, pódio à esquerda e a classificação (4º ao 11º + você) à direita
// pelo troféu da sala (rankGame): "‹ Salas" em cima e o título Ranking do jogo · filtros, pontos e você fixado são os mesmos do celular (js/social.js)
function dkRank(fromRoom) {
  const g = rkGame(), gc = g.id === 'truco' ? 'var(--game-paulista)' : g.color;
  const top = fromRoom ? `<div class="tt"><button class="bk" data-a="back">${svg('i-chev-l-light')}Salas</button><h1>Ranking do jogo</h1></div>` : '<h1>Ranking</h1>';
  return `<div class="dkc np"><div class="painel rk-dk"><div class="cab">${top}</div>
    <div class="jogos">${GAMES.map(x => gameBlock(x.id, x.id === g.id, `data-rkf="${x.id}"`)).join('')}</div>
    <div class="rkfl">${tabs([['diario', 'Diário'], ['semanal', 'Semanal']], RK.per, '', 'rkp')}${tabs([['alto', 'Alto'], ['medio', 'Médio'], ['baixo', 'Baixo']], RK.lvl, '', 'rkl')}</div>
    <div class="ld"><section class="grp pod">${podiumHTML(gc, rkPts, true)}</section>
      <section class="grp cls"><div class="rlist">${RANK_ROWS.slice(0, 8).map((r, k) => rowHTML([r[0], r[1], rkPts(r[2]), r[3]], k + 4, g.name)).join('')}</div>${meRow(g.name, rkPts('3.120'))}</section></div></div></div>`;
}
// Perfil largo (Figma PI01/PI04): grupo do perfil (hero + 4 números numa linha) · Partidas recentes | Inventário + Sair da conta
function dkProf() {
  const d = histData(), recent = d.every.slice(0, 5);
  const fams = PACK_ORDER.filter(id => ownLvl(id) >= 0), fid = fams.includes(packOf(ST.crew)) ? packOf(ST.crew) : fams[0];
  const box = (label, extra, tiles, one) => `<div class="ibox"><div class="ih"><span>${label}</span>${extra || ''}</div><div class="its ${one ? 'one' : ''}">${tiles}</div></div>`;
  let fam = box('Skins', '', invLoja(), true);
  if (fid) { const r = PACKS[fid].roles[0], top = ownLvl(fid), worn = wearLvl(r) != null ? wearLvl(r) : top; fam = box(famName(fid), clsTag(Math.min(worn, top)), invPair(fid, Math.min(worn, top), worn).replace(/^<div class="pair">|<\/div>$/g, '')); }
  const decks = decksOwned(), cur = decks.find(x => x[0] === ST.deck), two = (cur ? [cur, ...decks.filter(x => x !== cur)] : decks).slice(0, 2).sort((a, b) => decks.indexOf(a) - decks.indexOf(b));
  const deckT = two.map(d => itile(ST.deck === d[0], `<span style="position:relative;width:40px;height:56px">${deckBack(d[0])}</span>`, deckLabel(d), `data-inv="deck:${d[0]}"`)).join('');
  const tn = tacoNow(), taco = itile(true, cueArt(tn), tn === 'padrao' ? 'Padrão' : famShort(tn), `data-inv="taco:${tn}"`);
  return `<div class="dkc np"><div class="painel prof-dk"><div class="cab"><h1>Perfil</h1></div>
    <section class="grp ptopo"><div class="pt">${profHero()}${profStats(true)}</div></section>
    <div class="ld">
      ${dkGrp('Partidas recentes', '', `<button class="vl" data-a="go:history">Ver histórico completo →</button>`, `${hsumHTML(d)}${hdaysHTML(recent)}`, 'prec')}
      <div class="col">${dkGrp('Inventário', '', `<button class="vl" data-a="go:inventario">Ver tudo →</button>`, `<div class="iboxes">${fam}${box('Baralhos', '', deckT, two.length < 2)}${box('Tacos', '', taco, true)}</div>`, 'pinv')}
        <button class="logout" data-a="logout">Sair da conta</button></div>
    </div>
  </div></div>`;
}
// Histórico largo (Figma PI03/PI05): ‹ Perfil + título, filtros, resumo e a lista num grupo
function dkHist() {
  const d = histData();
  return `<div class="dkc np"><div class="painel hist-dk"><div class="cab"><div class="tt"><button class="bk" data-a="go:profile">${svg('i-chev-l-light')}Perfil</button><h1>Histórico de partidas</h1></div></div>
    <div class="hfilters">${hchipsHTML()}</div>
    ${hsumHTML(d)}
    <section class="grp hgrp">${hdaysHTML(d.all)}</section>
  </div></div>`;
}
// Inventário largo (Figma INI01/INI01b): ‹ Perfil + título · Skins (famílias em 3 colunas; aberta ocupa 2) | Baralhos, Baralhos das famílias e Tacos
function dkInv(parts) {
  const [sk, ...rest] = parts, grp = ([t, inner, cls]) => dkGrp(t, '', '', `<div class="${cls}">${inner}</div>`);
  return `<div class="dkc np"><div class="painel inv-dk"><div class="cab"><div class="tt"><button class="bk" data-a="go:profile">${svg('i-chev-l-light')}Perfil</button><h1>Inventário</h1></div></div>
    <div class="ld">${grp(sk)}<div class="col">${rest.map(grp).join('')}</div></div>
  </div></div>`;
}
// Ajustes largo (Figma AJI01): sem o chat; 2 colunas de grupos (Conta, Personalizar, Segurança, Histórico | Preferências, Limites, Sobre + Sair da conta)
function dkSet(groups) {
  const col = n => groups.filter(g => g[2] === n).map(([t, items]) => dkGrp(t, '', '', `<div class="gcard">${items}</div>`)).join('');
  return `<div class="dkc np"><div class="painel set-dk"><div class="cab"><h1>Ajustes</h1></div>
    <div class="ld"><div class="col">${col(1)}</div><div class="col">${col(2)}<button class="logout" data-a="logout">Sair da conta</button></div></div>
  </div></div>`;
}
function dkTor() {
  if (TSH && TSH.dk && ($('#view').hidden || !$('#view .tor-dk'))) TSH = null; // voltou para a tela: começa sem torneio aberto
  const list = TOURNEYS.filter(t => TL.filter === 'todos' || t.game === TL.filter);
  const mine = list.filter(t => t.joined), open = list.filter(t => !t.joined && tState(t) !== 'Encerrado');
  const g = TL.filter === 'todos' ? null : gameById(TL.filter);
  if (TSH && TSH.dk && !list.some(t => t.id === TSH.id)) TSH = null;
  const sel = TSH && TSH.dk ? TSH.id : '';
  const grp = (title, arr) => arr.length ? `<section class="grp"><div class="gh"><div class="tx"><b>${title}</b></div></div><div class="tgrid">${arr.map(t => tCard(t, t.id === sel)).join('')}</div></section>` : '';
  const groups = grp('Seus torneios', mine) + grp('Disponíveis', open);
  const body = !groups ? tEmpty(g) : sel ? `<div class="ld"><div class="col">${groups}</div><section class="grp tdet tsh">${tSheetHTML()}</section></div>` : groups;
  return `<div class="dkc np"><div class="painel tor-dk"><div class="cab"><div class="tt"><h1>Torneios</h1><p>Inscreva-se e dispute o prêmio.</p></div></div>
    <div class="jogos">${gameBlock('todos', !g, 'data-tf="todos"')}${['truco', 'cacheta', 'buraco', 'poker', 'sinuca'].map(id => gameBlock(id, TL.filter === id, `data-tf="${id}"`)).join('')}</div>
    ${body}
  </div></div>`;
}
// família da Loja (Figma DCL02 / DCL07 / DCL08): palco com o personagem à esquerda · classes, o que vem e Comprar | Comparar classes à direita
function dkPicker() {
  const id = PICK.pack, p = PACKS[id], n = nCls(id), t = tierOf(PICK.c, PICK.l), cc = crewColor(PICK.c, PICK.g);
  const crew = [[p.roles[0], 'ele'], [p.roles[0], 'ela']];
  const sub = n === 4 ? `Esta família vem em 4 classes, com a Lendária. A classe vale para a família toda: ${p.incl}.` : `Cada família vem em ${n} classes. A classe vale para a família toda: ${p.incl}.`;
  return `<div class="dkc pick">
    <div class="palco" style="--cc:${cc}"><video src="${stageVid(PICK.c, PICK.g, t)}" autoplay muted loop playsinline preload="auto" poster="${stagePoster(PICK.c, PICK.g, t)}"></video><i class="shade"></i>
      <button class="arrow p" data-a="pickStep:-1" aria-label="Anterior">${svg('i-chev-l-light')}</button><button class="arrow n" data-a="pickStep:1" aria-label="Próximo">${svg('i-chev-r-light')}</button>
      <div class="ident">${clsTag(PICK.l)}<b>${crewName(PICK.c, PICK.g)}</b><small><i></i>${ROLE_SUB[PICK.c]}</small></div></div>
    <div class="painel"><button class="voltar" data-a="pickBack">‹ ${PICK.back === 'loja' ? 'Loja' : 'Voltar'}</button>
      ${dkGrp(famName(id), sub, '', `${tabs([['ele', 'Ele'], ['ela', 'Ela']], PICK.g, PICK.g === 'ela' ? 'rosa' : '', 'pg')}${famBody(crew, true)}`, 'fam')}
    </div></div>`;
}
Object.assign(ACT, {
  dkQp: id => {
    const i = QP.sel.indexOf(id); if (i < 0) QP.sel.push(id); else QP.sel.splice(i, 1);
    $('#dkQts').innerHTML = dkQpTiles(); $('#dkAviso').textContent = dkQpAviso(); $('#dkCta').innerHTML = dkQpCta();
  },
  dkMisClaim: () => {
    const m = MIS.list.find(x => x.st === 'ready');
    if (m) { MIS.pts += m.r; MIS.list = MIS.list.filter(x => x !== m); MIS.done.unshift(m); toast(`+${ptsFmt(m.r)} pontos de fidelidade · ${m.t}`, 2400); }
    else if (!MIS.login.claimed) { const L = MIS.login, v = L.vals[L.day - 1]; MIS.pts += v; L.claimed = true; L.streak++; toast(`+${ptsFmt(v)} pontos · Dia ${L.day} do login`, 2200); }
    const g = $('#dkMis'); if (g) g.innerHTML = dkMisGroup();
    paintDesk();
  }
});
// relógio das missões novas no grupo Missões
setInterval(() => { const t = $('#dkMisT'); if (t) t.textContent = hms(MIS.newAt - Date.now()); }, 1000);

/* ---------- chat ao vivo da direita: chat do jogo (fora da partida) ou Chat da mesa (em partida) ---------- */
function dkChatSkeleton() {
  $('#dkr').innerHTML = `<div class="dkc-h" id="dkcH"></div><div class="dkc-tabs" id="dkcTabs"></div><div class="feed" id="dkFeed"></div>
    <div class="composer"><div class="chint"><span>Você está conversando como <b id="dkNick"></b></span><span id="dkCount">0/200</span></div>
      <div class="row"><button class="bicon" id="dkPlus" data-a="chatSend" aria-label="Enviar bônus ou mesa">${svg('i-plus')}</button>
        <label class="in"><input id="dkIn" maxlength="200" placeholder="Diga algo…" autocomplete="off"></label>
        <button class="send" data-a="dkSay" aria-label="Enviar">${svg('i-send')}</button></div></div>`;
  const i = $('#dkIn');
  i.addEventListener('input', () => { $('#dkCount').textContent = `${i.value.length}/200`; });
  i.addEventListener('keydown', e => { if (e.key === 'Enter') ACT.dkSay(); });
  $('#dkcTabs').addEventListener('click', e => { const t = e.target.closest('[data-dkcg]'); if (t) { CHAT.game = t.dataset.dkcg; paintChat(); } });
}
// Chat Global (Figma chat ao vivo ☰ Type=Global · M01): a conversa de todos os jogos · no painel do computador e no Chat do celular
const DK_ONLINE = () => Object.values(ONLINE).reduce((a, v) => a + +String(v).replace(/\D/g, ''), 0).toLocaleString('pt-BR');
CHAT.feeds.global = seedFeed('truco').map(m => m.type === 'oficial' ? {...m, t: 'bônus no ar pra galera do Truco! Corre que acaba.'} : m);
// abas do chat (DS chat-room-tab): Global + um chat por jogo · o Poker não tem aba no painel (Figma)
const dkChatTabs = () => [['global', 'globe', 'Global', 'var(--game-todos)'], ...GAMES.filter(x => x.id !== 'poker').map(x => [x.id, GAME_ICON[x.id], x.name, x.color])];
function paintChat() {
  if (!DK.on || !DK.chat || !ST.onboarded) return;
  if (!$('#dkFeed')) dkChatSkeleton();
  const a = activeGame(), glob = CHAT.game === 'global', g = glob ? null : gameById(CHAT.game) || gameById(ST.game), mode = a ? 'mesa:' + a.t : 'jogo:' + CHAT.game;
  const title = glob ? 'Chat Global' : `Chat ${doG(g)} ${g.name}`, online = glob ? DK_ONLINE() : ONLINE[g.id];
  if (mode !== DK.mode) {
    // cabeçalho, abas e o + só mudam quando troca o chat ou a partida começa/acaba
    if (a && !/^mesa/.test(DK.mode)) GAME_CHAT.length = 0;
    DK.mode = mode; DK.feed = '';
    $('#dkcH').innerHTML = a ? `${ic('chat')}<span class="tx"><b>Chat da mesa</b><small><i></i>Mesa ${a.t} · ${a.players.length} jogadores · só quem está na mesa</small></span>`
      : `${ic(glob ? 'globe' : GAME_ICON[g.id])}<span class="tx"><b>${title}</b><small><i></i>${online} online agora</small></span>`;
    $('#dkcTabs').innerHTML = a ? '' : dkChatTabs().map(([id, i, l, c]) => `<button class="ctab ${id === CHAT.game ? 'on' : ''}" data-dkcg="${id}" style="--gc:${c}" aria-pressed="${id === CHAT.game}">${ic(i)}<span>${l}</span></button>`).join('');
    $('#dkcTabs').hidden = !!a; $('#dkPlus').hidden = !!a || glob;
  }
  $('#dkNick').textContent = ST.nick;
  if (a && !GAME_CHAT.length) a.players.slice(1).forEach((p, k) => GAME_CHAT.push({who: p[0], c: p[1], g: p[2], t: ['boa sorte!', 'segura essa 😤', 'vixe, tá blefando', 'bora!'][k % 4]}));
  const html = a ? `<span class="spacer"></span><div class="sys">Chat da mesa ${a.t}</div>${GAME_CHAT.map(m => msgHTML(m)).join('')}`
    : `<span class="spacer"></span><div class="sys">${title} · ${online} online</div>${feedOf(CHAT.game).map(msgHTML).join('')}`;
  if (html !== DK.feed) {
    const f = $('#dkFeed'), bottom = !DK.feed || f.scrollHeight - f.scrollTop - f.clientHeight < 40;
    f.innerHTML = html; DK.feed = html;
    if (bottom) f.scrollTop = f.scrollHeight;
  }
}
ACT.dkSay = () => {
  const i = $('#dkIn'); if (!i || !i.value.trim()) return;
  const t = i.value.trim(), a = activeGame(); i.value = ''; $('#dkCount').textContent = '0/200';
  if (a) {
    GAME_CHAT.push({me: true, who: ST.nick, t}); paintChat(); chatBubble(0, t);
    botChatReply();
  } else {
    const gid = CHAT.game; feedOf(gid).push({me: true, who: ST.nick, t}); paintChat();
    setTimeout(() => { const p = pickOne(PEOPLE); feedOf(gid).push({who: p[0], c: p[1], g: p[2], t: pickOne(BOT_REPLIES)}); paintChat(); }, rnd(1200, 2200));
  }
};
// o botão Chat da barra do jogo leva para o chat do lado (no trilho, abre a folha de sempre)
function dkFocusChat() {
  const r = $('#dkr'), i = $('#dkIn'); if (!r || !i) return false;
  r.classList.add('flash'); i.focus(); setTimeout(() => r.classList.remove('flash'), 900);
  return true;
}

/* ---------- pinta tudo · chamado pelo go(), refreshChrome() e quando a partida começa/acaba ---------- */
function paintDesk() {
  if (!DK.on) return;
  const b = document.body, ob = !ST.onboarded || /^ob/.test(CUR || '');
  b.classList.toggle('dk-ob', ob);
  // o chat do lado segue o jogo escolhido no lobby/início
  if (DK.lastGame == null) { DK.lastGame = ST.game; CHAT.game = 'global'; }
  else if (DK.lastGame !== ST.game) { DK.lastGame = ST.game; if (CUR === 'lobby') CHAT.game = ST.game; }
  // entrou nas Salas: o chat abre no jogo escolhido (Figma DSI01–DSI04 · Chat da Cacheta); o Poker não tem aba de chat
  if (CUR !== DK.lastCur) { DK.lastCur = CUR; if (CUR === 'lobby' && ST.game !== 'poker') CHAT.game = ST.game; }
  b.style.setProperty('--dk-gc', game().color);
  $('#dkh').innerHTML = dkHeader();
  $('#dkl').innerHTML = dkMenu();
  dkBusy();
  paintChat();
  dkFit();
}
function dkBusy() {
  const busy = !$('#scr-game').hidden || !!$('#sinucaWrap') || CUR === 'sala' || !!$('#sheet .mmq') || !!$('#overlay .call.res');
  if (busy !== DK.busy) { DK.busy = busy; document.body.classList.toggle('dk-busy', busy); }
}
// partida, fila e resultado abrem e fecham sem passar pelo go(): observa o app para travar/soltar o menu e trocar o chat
let dkRaf = 0;
new MutationObserver(() => { if (!DK.on || dkRaf) return; dkRaf = requestAnimationFrame(() => { dkRaf = 0; dkBusy(); paintChat(); dkFit(); }); })
  .observe($('#app'), {subtree: true, childList: true, attributes: true, attributeFilter: ['hidden']});
