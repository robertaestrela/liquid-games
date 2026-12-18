/* Liquid · Chat, Notificações, Perfil, Histórico, Card do jogador, Ajustes, Fichas (redireciona) e Ranking */
'use strict';

/* ======================================================================
   CHAT (M01–M05) · um chat por jogo, bônus e mesas enviados no chat
   ====================================================================== */
const CHAT = {game: 'truco', feeds: {}, bonusTaken: false};
const ONLINE = {truco: '1.248', cacheta: '864', tranca: '402', buraco: '611', poker: '935', sinuca: '388'};
function seedFeed(gid) {
  const gn = gameById(gid).name;
  const base = [
    {who: 'dutra77', c: 'comandante', g: 'ele', t: gid === 'truco' ? 'alguém pra um truco valendo R$ 5?' : `alguém pra ${doG(gameById(gid)) === 'da' ? 'uma' : 'um'} ${gn.toLowerCase()} valendo R$ 5?`},
    {who: 'af_07', c: 'piloto', g: 'ela', t: gid === 'truco' ? 'bora! mas no Mineiro' : 'bora!'},
    {type: 'oficial', who: 'Liquid', t: `bônus no ar pra galera ${doG(gameById(gid))} ${gn}! Corre que é por ordem de chegada.`, bonus: {v: 5, left: 7, of: 10}},
    {type: 'estrela', who: 'alfonso.dutra', c: 'navegador', g: 'ele', t: gid === 'truco' ? 'ganhei 5 seguidas no Paulista, tô on fire 🔥' : 'ganhei 5 seguidas hoje, tô on fire 🔥'},
    {who: 'luana.m', c: 'explorador', g: 'ela', t: 'quem topa uma partida depois?'},
    {who: 'dutra77', c: 'comandante', g: 'ele', t: 'entra aí na minha mesa 👇', table: {id: gameById(gid).pfx + '104', game: gid, v: 1, seats: '2/4'}},
    {who: 'af_07', c: 'piloto', g: 'ela', t: '@dutra77 tô indo!'}
  ];
  return base;
}
const feedOf = gid => CHAT.feeds[gid] || (CHAT.feeds[gid] = seedFeed(gid));
const NICK_C = ['#5fc8eb', '#c9a8ff', '#8cf0a9'];
const nickColor = n => NICK_C[[...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % 3];
// chat-message (DS): Default · Estrela · Oficial · com anexo (chat-card de bônus ou mesa)
function msgHTML(m, i) {
  if (m.type === 'sys') return `<div class="sys">${m.t}</div>`;
  const of = m.type === 'oficial', es = m.type === 'estrela';
  const avt = of ? `<span class="av s of"><img src="${A}ui/logo_icon.webp" alt=""></span>` : m.me ? av(ST.crew, ST.g, 's') : av(m.c, m.g, 's');
  const badge = of ? `<span class="badge of">${ic('verified')}OFICIAL</span>` : es ? `<span class="badge es">${ic('star')}ESTRELA</span>` : '';
  const nc = m.me || es ? '#bceafb' : of ? '#5fc8eb' : nickColor(m.who);
  let card = '';
  if (m.bonus && m.mine) card = `<div class="ccard sent">${ic('gift')}<span class="tx"><small>Você enviou</small><b>${fmt(m.bonus.v)} de bônus</b><span>${fmt(m.bonus.v)} · ${m.bonus.of} resgates</span></span><span class="cstat"><b>${m.bonus.of - m.bonus.left}/${m.bonus.of}</b><small>resgatados</small></span></div>`;
  else if (m.bonus) { const taken = (CHAT.bonusTaken && !m.mine) || m.bonus.left <= 0; card = `<div class="ccard">${ic('gift')}<span class="tx"><small>Bônus</small><b class="prize">${fmt(m.bonus.v)}</b><span>${m.bonus.left} de ${m.bonus.of} restantes</span></span>${taken ? `<span class="cdone">${ic('check')}Resgatado</span>` : btn('Resgatar', 'pri', 's', `data-a="chatBonus:${i}"`)}</div>`; }
  if (m.table) { const g = gameById(m.table.game); card = `<div class="ccard${m.mine ? ' sent' : ''}">${ic(GAME_ICON[g.id])}<span class="tx"><small>${m.mine ? 'Sua mesa' : 'Mesa ' + m.table.id}</small><b>${tableName(g)}</b><span>${fmt(m.table.v)} · ${m.table.seats} jogadores</span></span>${m.mine ? `<span class="cstat"><b>${m.table.seats}</b><small>na mesa</small></span>` : btn('Entrar', 'pri', 's', `data-a="chatTable:${i}"`)}</div>`; }
  return `<div class="cmsg ${of ? 'of' : es ? 'es' : ''}"><div class="row"><button data-a="${m.me || of ? 'noop' : 'playerCard:' + esc(m.who)}" aria-label="${esc(m.who)}">${avt}</button><div class="ln">${badge}<span class="tx"><b style="color:${nc}">${esc(m.who)}:</b> <span${of ? ' style="color:#5fc8eb"' : ''}>${esc(m.t)}</span></span></div></div>${card}</div>`;
}
SCREENS.chat = {cls: 'chat', render: () => {
  // Figma M01: cabeçalho do chat + salas (Global e um chat por jogo, as mesmas do painel do computador)
  if (CHAT.game !== 'global' && !gameById(CHAT.game)) CHAT.game = ST.game;
  const glob = CHAT.game === 'global', g = glob ? null : gameById(CHAT.game), feed = feedOf(CHAT.game);
  const title = glob ? 'Chat Global' : `Chat ${doG(g)} ${g.name}`, online = glob ? DK_ONLINE() : ONLINE[g.id];
  return `<div class="pg-top">${header()}<div class="dkc-h">${ic(glob ? 'globe' : GAME_ICON[g.id])}<span class="tx"><b>${title}</b><small><i></i>${online} online agora</small></span></div>
    <div class="dkc-tabs">${dkChatTabs().map(([id, i, l, c]) => `<button class="ctab ${id === CHAT.game ? 'on' : ''}" data-cgame="${id}" style="--gc:${c}" aria-pressed="${id === CHAT.game}">${ic(i)}<span>${l}</span></button>`).join('')}</div></div>
    <div class="feed" id="feed"><span class="spacer"></span><div class="sys">${title} · ${online} online</div>${feed.map(msgHTML).join('')}</div>
    <div class="composer"><div class="chint"><span>Você está conversando como ${esc(ST.nick)}</span><span id="cCount">0/200</span></div>
      <div class="row"><button class="bicon" data-a="chatSend" aria-label="Enviar bônus ou mesa">${svg('i-plus')}</button>
        <label class="in"><input id="cIn" maxlength="200" placeholder="Diga algo…" autocomplete="off"></label>
        <button class="send" data-a="chatPost" aria-label="Enviar">${svg('i-send')}</button></div></div>
    ${navbar('chat')}`;
}, after: () => {
  const f = $('#feed'); f.scrollTop = f.scrollHeight;
  const i = $('#cIn'); i.addEventListener('input', () => { $('#cCount').textContent = `${i.value.length}/200`; });
  i.addEventListener('keydown', e => { if (e.key === 'Enter') ACT.chatPost(); });
}, click: e => { const t = e.target.closest('[data-cgame]'); if (t) { CHAT.game = t.dataset.cgame; rerender(); } }};
const BOT_REPLIES = ['kkkkk boa', 'partiu mesa!', 'quem vem?', 'tô dentro', 'hoje eu levo 😎', 'gg', 'bora uma rodada', 'esse truco tá pegando fogo'];
Object.assign(ACT, {
  noop: () => {},
  chatPost: () => {
    const i = $('#cIn'); if (!i || !i.value.trim()) return;
    const feed = feedOf(CHAT.game); feed.push({me: true, who: ST.nick, t: i.value.trim()});
    rerender();
    setTimeout(() => { if (CUR !== 'chat') return; const p = pickOne(PEOPLE); feedOf(CHAT.game).push({who: p[0], c: p[1], g: p[2], t: pickOne(BOT_REPLIES)}); rerender(); }, rnd(1200, 2200));
  },
  chatBonus: i => {
    const m = feedOf(CHAT.game)[+i]; if (!m || CHAT.bonusTaken) return;
    CHAT.bonusTaken = true; m.bonus.left = Math.max(0, m.bonus.left - 1); ST.bonus += m.bonus.v; rerender();
    const t = document.createElement('div'); t.className = 'gtoast-card'; t.innerHTML = `${ic('gift')}<div><b>${fmt(m.bonus.v)} de bônus resgatado!</b><small>Já está no seu saldo de bônus.</small></div>`;
    $('#view').appendChild(t); setTimeout(() => t.remove(), 2400);
  },
  chatTable: i => {
    const m = feedOf(CHAT.game)[+i]; ST.game = m.table.game; ST.variant = m.table.game === 'truco' ? 'Paulista' : defVariant(game()); ST.trucoMode = '2x2'; ST.stake = m.table.v;
    if (!playableSel()) { toast('Em breve · esse jogo ainda não abre'); return; }
    startQueue(m.table.id);
  },
  chatSend: () => chatSendSheet('bonus')
});
const SEND = {tab: 'bonus', v: 5, n: 10, table: 0};
// Figma CI02/CI03 · M02/M03: Enviar no chat · Bônus (valor, pessoas, total) e Mesas (a sua mesa, com seleção)
const tableName = g => `${g.name}${g.id === 'truco' ? ' Paulista' : ''}`;
function chatSendSheet(tab) {
  SEND.tab = tab;
  const g = gameById(CHAT.game) || gameById(ST.game), tables = lobbyTables(g, defVariant(g)).slice(0, 2);
  if (SEND.table >= tables.length) SEND.table = 0;
  const body = tab === 'bonus'
    ? `<div class="cs-f"><label>Valor do bônus</label><div class="amt-grid">${[2, 5, 10, 20].map(v => `<button class="amt ${SEND.v === v ? 'on' : ''}" data-a="sendV:${v}">${fmt(v)}</button>`).join('')}</div></div>
       <div class="cs-f"><label>Quantas pessoas podem resgatar</label><div class="cs-step"><button class="bicon s" data-a="sendN:-1" aria-label="Menos"><b>−</b></button><span>${SEND.n} pessoas</span><button class="bicon s" data-a="sendN:1" aria-label="Mais">${svg('i-plus')}</button></div></div>
       <div class="cs-tot"><span>Total</span><span class="v"><b>${fmt(SEND.v * SEND.n)}</b><small>sai do seu saldo</small></span></div>
       ${btn(`Enviar ${fmt(SEND.v * SEND.n)} em bônus`, 'pri', 'l', 'data-a="sendDo"', 'wide')}`
    : `<div class="cs-f"><label>Convide para a sua mesa</label><div class="cs-mesas" role="radiogroup">${tables.map((t, k) => `<button class="cs-mesa ${SEND.table === k ? 'on' : ''}" data-a="sendT:${k}" role="radio" aria-checked="${SEND.table === k}">${ic(GAME_ICON[t.game])}<span class="tx"><small>${t.id} · ${t.fmt}</small><b>${tableName(g)}</b><span>${fmt(t.val)} · ${t.players.length}/${t.max} jogadores</span></span><i class="rd"></i></button>`).join('')}</div></div>
       <p class="cs-note">Quem tocar em Entrar vai direto para a sua mesa.</p>
       ${btn('Convidar no chat', 'pri', 'l', 'data-a="sendDo"', 'wide')}`;
  openSheet(`<div class="sh-h"><div class="tx"><b>Enviar no chat</b></div><button class="xbtn" data-a="closeSheet" aria-label="Fechar">${svg('i-x')}</button></div>${tabs([['bonus', 'Bônus'], ['mesas', 'Mesas']], tab, '', 'stab')}${body}`, {cls: 'g16 csend'});
  $$('#sheet [data-stab]').forEach(b => b.onclick = () => chatSendSheet(b.dataset.stab));
}
Object.assign(ACT, {
  sendV: v => { SEND.v = +v; chatSendSheet('bonus'); },
  sendN: d => { SEND.n = Math.max(1, Math.min(50, SEND.n + +d)); chatSendSheet('bonus'); },
  sendT: k => { SEND.table = +k; chatSendSheet('mesas'); },
  sendDo: () => {
    const feed = feedOf(CHAT.game);
    if (SEND.tab === 'bonus') {
      const tot = SEND.v * SEND.n; if (ST.saldo < tot) { toast('Saldo insuficiente'); return; }
      ST.saldo = +(ST.saldo - tot).toFixed(2);
      const g = gameById(CHAT.game);
      feed.push({me: true, who: ST.nick, t: g ? `mandei um bônus pra galera ${doG(g)} ${g.name} 🎁` : 'mandei um bônus pra galera 🎁', bonus: {v: SEND.v, left: SEND.n, of: SEND.n}, mine: true});
    } else {
      const g = gameById(CHAT.game) || gameById(ST.game), t = lobbyTables(g, defVariant(g))[SEND.table];
      feed.push({me: true, who: ST.nick, t: 'entra aí na minha mesa!', table: {id: t.id, game: t.game, v: t.val, seats: `${t.players.length}/${t.max}`}, mine: true});
    }
    closeSheet(); rerender(); toast('Enviado no chat');
  }
});

/* ======================================================================
   NOTIFICAÇÕES · dropdown do sino (N01–N04)
   ====================================================================== */
const NOTIFS = [
  {id: 1, icon: 'gift', t: 'Bônus diário liberado', d: 'Você tem R$ 5,00 para resgatar na Loja.', at: 'há 1 h', unread: true, fav: false},
  {id: 2, icon: 'banknote', t: 'Fichas compradas', d: 'R$ 50,00 em fichas já estão no seu saldo.', at: 'há 2 h', unread: true, fav: false},
  {id: 3, icon: 'trophy', t: 'Copa de Domingo começa em 5 min', d: 'Você está inscrito. Toque para entrar na mesa do torneio.', at: 'ontem', unread: false, fav: true},
  {id: 4, icon: 'verified', t: 'Verificação aprovada', d: 'Seus documentos foram aprovados. Já pode sacar suas fichas.', at: 'há 3 dias', unread: false, fav: false}
];
let NTAB = 'todas';
function closeNotifs() { const d = $('#ndrop'); if (d) d.remove(); }
function renderNotifs() {
  const unread = NOTIFS.filter(n => n.unread).length;
  const list = NOTIFS.filter(n => NTAB === 'todas' || (NTAB === 'naolidas' ? n.unread : n.fav));
  const empty = NTAB === 'favoritas' ? ['star', 'Nenhuma favorita ainda', 'Toque na estrela de uma notificação para guardar aqui.'] : ['bell', 'Tudo em dia', 'Você não tem notificações não lidas.'];
  return `<div class="panel" role="dialog" aria-label="Notificações"><div class="nh"><b>Notificações</b><button data-a="nAll">Marcar todas como lidas</button></div>
    ${tabs([['todas', 'Todas'], ['naolidas', unread ? `Não lidas · ${unread}` : 'Não lidas'], ['favoritas', 'Favoritas']], NTAB, '', 'ntab')}
    <div class="nlist">${list.length ? list.map(n => `<div class="nitem" data-a="nRead:${n.id}"><span class="itile">${ic(n.icon)}</span><span class="tx"><span class="tr"><b>${n.t}</b>${n.unread ? '<i></i>' : ''}<button class="fav ${n.fav ? 'on' : ''}" data-a="nFav:${n.id}" aria-label="${n.fav ? 'Desfavoritar' : 'Favoritar'}">${ic('star')}</button></span><span>${n.d}</span><small>${n.at}</small></span></div>`).join('')
      : `<div class="nempty"><span class="ill">${ic(empty[0])}</span><b>${empty[1]}</b><span>${empty[2]}</span></div>`}</div></div>`;
}
function openNotifs() {
  closeNotifs();
  const d = document.createElement('div'); d.className = 'ndrop'; d.id = 'ndrop'; d.innerHTML = renderNotifs();
  d.addEventListener('click', e => { if (e.target === d) closeNotifs(); const t = e.target.closest('[data-ntab]'); if (t) { NTAB = t.dataset.ntab; d.innerHTML = renderNotifs(); } });
  // no desktop o painel cai do sino do header largo, fora da coluna
  (DK.on ? document.body : $('#app')).appendChild(d);
}
const repaintNotifs = () => { const d = $('#ndrop'); if (d) d.innerHTML = renderNotifs(); ST.unread = NOTIFS.filter(n => n.unread).length; $$('.hbell i').forEach(b => { b.hidden = !ST.unread; }); };
Object.assign(ACT, {
  notifs: () => { if ($('#ndrop')) closeNotifs(); else openNotifs(); },
  nAll: () => { NOTIFS.forEach(n => n.unread = false); repaintNotifs(); },
  nRead: id => { const n = NOTIFS.find(x => x.id === +id); if (n) n.unread = false; repaintNotifs(); },
  nFav: id => { const n = NOTIFS.find(x => x.id === +id); if (n) n.fav = !n.fav; repaintNotifs(); }
});

/* ======================================================================
   PERFIL (M01) · Histórico (M03) · Card do jogador (M02)
   ====================================================================== */
const homeTab = () => hasSkin() ? 'jogos' : 'lobby';
// stat-cell e list-item (DS)
const stat = (i, v, l) => `<div class="c">${ic(i)}<span><b>${v}</b><small>${l}</small></span></div>`;
const li = (a, i, t, sub, val, cls = '') => `<button class="li" data-a="${a}"><span class="itile">${ic(i)}</span><span class="tx"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span>${val ? `<span class="val ${cls}">${val}</span>` : ''}${svg('i-chev-r')}</button>`;
// profile-hero (DS ◉ Skin): avatar com patente L + apelido, skin/nível, ID e Escolher | Trocar
function profHero() {
  const skin = hasSkin();
  const role = skin ? `${crewName(ST.crew, ST.g)}${packOf(ST.crew) === 'estelar' ? ' Estelar' : ''} · Nível 12` : 'Nível 12 · sem personagem';
  return `<div class="phero" style="--cc:${skin ? crewColor(ST.crew, ST.g) : 'var(--text-subtle)'}">${pav(ST.crew, ST.g, patKey(), 'l')}<span class="tx"><b>${esc(ST.nick)}</b><span>${skin ? '<i></i>' : ''}${role}</span><small>ID 529024054</small></span>${btn(skin ? 'Trocar' : 'Escolher', 'sec', 's', `data-a="${skin ? 'changeSkin' : 'goLoja'}"`)}</div>`;
}
// stat-cell × 4: no celular em 2 linhas, no computador numa linha só (PI01)
const profStats = one => { const c = [stat('gamepad', '1.280', 'partidas'), stat('trophy', '742', 'vitórias'), stat('podium', '58%', 'taxa de vitória'), stat('crown', '312', 'vezes em 1º')]; return `<div class="gcard stats">${one ? `<div class="r">${c.join('')}</div>` : `<div class="r">${c[0]}${c[1]}</div><div class="r">${c[2]}${c[3]}</div>`}</div>`; };
SCREENS.profile = {cls: 'prof', render: () => {
  if (DK.on) return dkProf();
  const rw = ST.reward && ST.reward.later;
  return `<div class="pg-top">${header()}${ptop('Perfil', null, 'home')}</div><div class="scroll"><div class="pcontent">
    ${profHero()}
    ${rw ? `<div role="button" tabindex="0" class="uopt owned" data-a="rewardNow">${ic('gift')}<span class="tx"><b>Recompensa guardada</b><small>${crewName(ST.reward.c, ST.reward.g)} · toque para ativar</small></span>${svg('i-chev-r')}</div>` : ''}
    ${profStats()}
    <div class="grp"><div class="gcard">
      ${li('wallet', 'coins', 'Fichas', '', fmt2(ST.saldo))}${li('go:inventario', 'gift', 'Inventário')}${li('go:history', 'timer', 'Histórico de partidas')}${li('toast:Amigos · em breve', 'friends', 'Amigos')}${li('go:ranking', 'podium', 'Ranking')}${li('go:torneios', 'trophy', 'Torneios')}${li('go:settings', 'gear', 'Ajustes')}${li('toast:Ajuda e suporte · fale com a gente pelo chat', 'headset', 'Ajuda e suporte')}
    </div><button class="logout" data-a="logout">Sair da conta</button></div>
  </div></div>${navbar(homeTab())}`;
}, click: e => SCREENS.inventario.click(e)}; // no computador os tiles do Inventário do Perfil usam na hora, como na tela Inventário
Object.assign(ACT, {
  profile: () => go('profile'),
  go: s => go(s),
  goLoja: () => { HIST = []; go('loja', {}, {noHist: true}); },
  loja: () => { HIST = []; go('loja', {}, {noHist: true}); },
  changeSkin: () => openPicker(packOf(ST.crew), 'profile'),
  logout: () => {
    Object.assign(ST, {onboarded: false, crew: 'nenhum', g: 'ela', owned: Object.fromEntries(Object.keys(PACKS).map(k => [k, false])), cls: {}, wear: {}, saldo: 1250, bonus: 35, reward: null, tourney: null, tPrev: null});
    HIST = []; go('ob1', {}, {noHist: true}); toast('Você saiu da conta');
  }
});
/* ======================================================================
   INVENTÁRIO (Figma ↳ Inventário · M01 / M01b): tiles do Personalizar (72) em grade de 4
   Skins: um card por família com a classe mais alta que a pessoa tem + "Ver todos os níveis" (abre os níveis, card na largura toda)
   Baralhos · Baralhos das famílias · Tacos. Tocar num tile usa na hora (borda azul + check); o taco Padrão tira o taco da família.
   ====================================================================== */
const INVT = {open: {}};
// taco em uso: escolhido no Inventário ou, sem escolha, o da família que está usando (Rara pra cima traz o taco)
const tacoNow = () => ST.taco !== undefined ? ST.taco : (ownLvl(packOf(ST.crew)) >= 1 ? packOf(ST.crew) : 'padrao');
const itile = (on, inner, label, data) => `<div role="button" tabindex="0" class="ctile itl ${on ? 'on' : ''}" ${data}><span class="mini">${inner}${on ? '<i class="ck"></i>' : ''}</span><span class="lb">${label}</span></div>`;
// rótulo curto da família nos tiles do Inventário (Figma M01/INI01: "Laje", "Portaria", "Assalto"), cabe numa linha só
const FAM_SHORT = {laje: 'Laje', portaria: 'Portaria', magia: 'Magia', live: 'Live', feira: 'Feira', navalha: 'Navalha', varzea: 'Várzea', oficina: 'Oficina', posto: 'Posto', fliper: 'Fliperama', grau: 'Grau', palpite: 'Palpite', assalto: 'Assalto', professor: 'Aula'};
const famShort = id => FAM_SHORT[id] || famName(id);
const deckLabel = ([k, l, need]) => need ? famShort(need) : l;
const invLoja = () => itile(false, ic('loja'), 'Ver na Loja', 'data-a="goLoja"');
const cueArt = id => `<span class="cues" style="--cc:${id === 'padrao' ? '#1a1716' : crewColor(PACKS[id].roles[0], 'ele')}"><i></i><i></i></span>`;
const invPair = (id, l, worn) => { const r = PACKS[id].roles[0]; return `<div class="pair">${['ele', 'ela'].map(g => itile(ST.crew === r && ST.g === g && worn === l, `<img class="ph" src="${photo(r, g, l)}" alt="">`, crewName(r, g), `data-inv="skin:${id}:${g}:${l}"`)).join('')}</div>`; };
SCREENS.inventario = {cls: 'prof inv', render: () => {
  const fams = PACK_ORDER.filter(id => ownLvl(id) >= 0);
  const famCard = id => {
    const r = PACKS[id].roles[0], top = ownLvl(id), open = INVT.open[id] && top > 0;
    const worn = wearLvl(r) != null ? wearLvl(r) : top;
    const pair = l => invPair(id, l, worn);
    const body = open ? `<div class="lvls">${Array.from({length: top + 1}, (_, l) => `<div class="lvl">${clsTag(l)}${pair(l)}</div>`).join('')}</div>` : pair(top);
    const more = top > 0 ? `<button class="more" data-inv="open:${id}">${open ? 'Ocultar níveis' : 'Ver todos os níveis'}${svg('i-chev-r', open ? 'up' : 'dn')}</button>` : '';
    return `<div class="fcard ${open ? 'wide' : ''}"><div class="fh"><b>${famName(id)}</b>${clsTag(top)}</div>${body}${more}</div>`;
  };
  const decks = decksOwned(), common = decks.filter(d => !d[2]), famDecks = decks.filter(d => d[2]);
  const deckTile = d => itile(ST.deck === d[0], `<span style="position:relative;width:40px;height:56px">${deckBack(d[0])}</span>`, deckLabel(d), `data-inv="deck:${d[0]}"`);
  const tacos = ['padrao', ...fams.filter(id => ownLvl(id) >= 1)], tn = tacoNow();
  const parts = [
    ['Skins', fams.map(famCard).join('') + `<div class="fcard"><div class="fh"><b class="sub">Mais famílias</b></div><div class="pair one">${invLoja()}</div></div>`, 'fgrid'],
    ['Baralhos', common.map(deckTile).join('') + invLoja(), 'igrid'],
    ['Baralhos das famílias', famDecks.map(deckTile).join('') + invLoja(), 'igrid'],
    ['Tacos', tacos.map(id => itile(tn === id, cueArt(id), id === 'padrao' ? 'Padrão' : famShort(id), `data-inv="taco:${id}"`)).join('') + invLoja(), 'igrid']];
  if (DK.on) return dkInv(parts);
  return `<div class="pg-top">${header()}${ptop('Inventário')}</div><div class="scroll"><div class="pcontent">
    ${parts.map(([t, inner, cls]) => `<div class="isec"><h3>${t}</h3><div class="${cls}">${inner}</div></div>`).join('')}
  </div></div>${navbar(homeTab())}`;
}, click: e => {
  const t = e.target.closest('[data-inv]'); if (!t) return;
  const [k, id, g, l] = t.dataset.inv.split(':');
  if (k === 'open') { INVT.open[id] = !INVT.open[id]; rerender(); return; }
  if (k === 'skin') { const r = PACKS[id].roles[0]; Object.assign(ST, {crew: r, g, pack: id}); ST.wear[id] = +l; refreshChrome(); rerender(); toast(`${crewName(r, g)} ${CLS[+l].n} em uso`); return; }
  if (k === 'deck') { ST.deck = id; rerender(); toast(`Baralho ${DECKS.find(d => d[0] === id)[1]} ativado`); return; }
  if (k === 'taco') { ST.taco = id; rerender(); toast(id === 'padrao' ? 'Taco padrão de volta na Sinuca' : `Taco ${famName(id)} na Sinuca`); }
}};
const SEED_HIST = [
  {day: 'HOJE', game: 'truco', name: 'Truco Paulista', vs: 'dutra77', win: true, delta: 9, at: 'há 12 min'},
  {day: 'HOJE', game: 'cacheta', name: 'Pif-Paf', vs: 'af.dutra', win: false, delta: -5, at: 'há 1 h'},
  {day: 'ONTEM', game: 'poker', name: 'Poker 1x1', vs: 'alfonso_d', win: true, delta: 18, at: 'ontem'},
  {day: 'ONTEM', game: 'truco', name: 'Truco Mineiro', vs: 'dutra.bet', win: true, delta: 1.8, at: 'ontem'},
  {day: 'ONTEM', game: 'buraco', name: 'Buraco Aberto', vs: 'af_07', win: false, delta: -20, at: '2 dias'}
];
let HFILTER = 'todas';
function histData() {
  const live = HISTORY.map(h => ({day: 'HOJE', game: h.game, name: h.name, vs: h.vs, win: h.win, tie: h.tie, delta: h.delta, at: 'agora'}));
  const every = [...live, ...SEED_HIST], all = every.filter(h => HFILTER === 'todas' || (HFILTER === 'vitorias' ? h.win : HFILTER === 'derrotas' ? !h.win && !h.tie : h.game === HFILTER));
  return {live, every, all, wk: every.reduce((s, h) => s + h.delta, 48.2 - 3.8), n: 37 + live.length};
}
// match-row (DS): ícone do jogo · no celular o "vs @apelido" desce para a linha de baixo (M03); no computador fica no título (PI03)
const hrowHTML = h => { const res = h.win ? 'Vitória' : h.tie ? 'Empate' : 'Derrota';
  return `<div class="hrow">${ic(h.game)}<span class="tx"><b>${DK.on ? `${h.name} · vs @${esc(h.vs)}` : h.name}</b><small>${DK.on ? `${res} · ${h.at}` : `${res} · vs @${esc(h.vs)} · ${h.at}`}</small></span>${tag(`${h.delta >= 0 ? '+' : '–'} ${fmt2(Math.abs(h.delta))}`, h.delta >= 0 ? 'success' : 'danger')}</div>`; };
const hsumHTML = d => `<div class="hsum"><div><small>Esta semana</small><b class="${d.wk >= 0 ? 'ok' : 'err'}">${d.wk >= 0 ? '+' : '−'} ${fmt2(Math.abs(d.wk))}</b></div><div><small>Partidas</small><b>${d.n}</b></div><div><small>Win rate</small><b style="color:var(--text-brand)">62%</b></div></div>`;
const hdaysHTML = list => list.length ? [...new Set(list.map(h => h.day))].map(d => `<span class="hday">${d}</span><div class="hlist">${list.filter(h => h.day === d).map(hrowHTML).join('')}</div>`).join('') : '<div class="empty-st">Nenhuma partida com esse filtro.</div>';
const HCHIPS = [['todas', 'all', 'Todas'], ['vitorias', 'trophy', 'Vitórias'], ['derrotas', 'defeat', 'Derrotas'], ['truco', 'truco', 'Truco'], ['cacheta', 'cacheta', 'Cacheta'], ['buraco', 'buraco', 'Buraco'], ['poker', 'poker', 'Poker']];
const hchipsHTML = () => HCHIPS.map(([k, i, l]) => `<button class="chip ${HFILTER === k ? 'on' : ''}" data-hf="${k}">${ic(i)}${l}</button>`).join('');
SCREENS.history = {cls: 'prof', render: () => {
  if (DK.on) return dkHist();
  const d = histData();
  return `<div class="pg-top">${header()}${ptop('Histórico de partidas')}</div><div class="scroll"><div class="pcontent" style="padding-top:8px">
    <div class="hscroll hfilters">${hchipsHTML()}</div>
    ${hsumHTML(d)}
    ${hdaysHTML(d.all)}
  </div></div>${navbar(homeTab())}`;
}, click: e => { const t = e.target.closest('[data-hf]'); if (t) { HFILTER = t.dataset.hf; rerender(); } }};

// card do jogador (Figma M06 · PI08): capa com o vídeo da skin (todo mundo tem: quem não tem usa a gratuita, Zapinho),
// avatar sem moldura com o nível sobreposto à capa, @, "membro desde" e Adicionar amigo | Desafiar
function playerCard(nick) {
  const p = PEOPLE.find(x => x[0] === nick) || [nick, 'comandante', 'ele'];
  const [c, g] = p[1] && p[1] !== 'nenhum' ? [p[1], p[2]] : ['laje', 'ele'];
  openSheet(`<div class="pcv"><div class="cap"><video src="${stageVid(c, g, null)}" autoplay muted loop playsinline preload="auto" poster="${stagePoster(c, g, null)}"></video><button class="xbtn" data-a="closeSheet" aria-label="Fechar">${svg('i-x')}</button></div>
    <div class="who">${pav(c, g, 'iniciante-18', 'xl', true)}<div class="id"><h3>@${esc(p[0])}</h3><span>membro desde mar 2026</span></div></div>
    <div class="acts">${btn('Adicionar amigo', 'sec', 'm', 'data-a="toast:Pedido de amizade enviado"')}${btn('Desafiar', 'pri', 'm', `data-a="challenge:${esc(p[0])}"`)}</div></div>`, {cls: 'pcv'});
}
Object.assign(ACT, {
  playerCard: n => playerCard(n),
  challenge: n => { closeSheet(); go('lobby'); toast(`Escolha a mesa e chame @${n} no chat`); }
});

/* ======================================================================
   AJUSTES (M01) · Personalizar
   ====================================================================== */
const PREFS = {music: true, sfx: true};
// grupos de Ajustes (Figma M01 / AJI01): no celular rótulo pequeno + lista; no computador página larga em 2 colunas, sem o chat
// Verificação de identidade e Limite de compra abrem a página de Fichas, onde ficam a verificação e os limites
function setGroups() {
  const sw = (k, i, t) => `<button class="li" data-a="pref:${k}"><span class="itile">${ic(i)}</span><span class="tx"><b>${t}</b></span><span class="tgl-sw ${PREFS[k] ? 'on' : ''}"></span></button>`;
  const ph = ST.phone || '(31) 99651-6899', phm = ph.replace(/(\(\d\d\) \d)\d{3}(\d)-?(\d{4})/, '$1…$3');
  return [
    ['Conta', li('toast:Dados pessoais · em breve no protótipo', 'user', 'Dados pessoais', 'Nome, CPF e data de nascimento') + li('toast:Celular verificado', 'phone', 'Celular', '', phm) + li('toast:Adicionar e-mail · em breve', 'mail', 'E-mail', '', 'Adicionar', 'link') + li('wallet', 'verified', 'Verificação de identidade', 'Obrigatória antes do 1º saque', 'Pendente'), 1],
    ['Personalizar', li('custom', 'star', 'Avatar, mesa e baralho', 'Muda na hora, em todos os jogos', hasSkin() ? crewName(ST.crew, ST.g) : 'Sem skin'), 1],
    ['Segurança', li('toast:Trocar senha · em breve no protótipo', 'key', 'Trocar senha'), 1],
    ['Histórico', li('go:history', 'calendar', 'Histórico do lobby'), 1],
    ['Preferências', li('toast:Mais idiomas em breve', 'globe', 'Idioma', '', 'Português') + sw('music', 'music', 'Música') + sw('sfx', 'sound', 'Efeitos sonoros'), 2],
    ['Limites', li('wallet', 'timer', 'Limite de compra', '', 'Adicionar'), 2],
    ['Sobre', li('toast:Termos de Uso · em breve', 'scroll', 'Termos de Uso') + li('toast:Política de Privacidade · em breve', 'lock', 'Política de Privacidade') + li('toast:Política de Competição Saudável · em breve', 'medal', 'Política de Competição Saudável') + li('toast:Termos do Bônus de Inauguração · em breve', 'scroll', 'Termos do Bônus de Inauguração') + `<div class="li"><span class="itile">${ic('gear')}</span><span class="tx"><b>Versão</b></span><span class="val">0.1.0 · build 42</span></div>`, 2]];
}
SCREENS.settings = {cls: 'prof', render: () => {
  if (DK.on) return dkSet(setGroups());
  return `<div class="pg-top">${header()}${ptop('Ajustes')}</div><div class="scroll"><div class="pcontent">
    ${setGroups().map(([t, items]) => `<div class="grp"><small>${t.toUpperCase()}</small><div class="gcard">${items}</div></div>`).join('')}
    <button class="logout" data-a="logout">Sair da conta</button>
  </div></div>${navbar(homeTab())}`;
}};
Object.assign(ACT, {
  pref: k => { PREFS[k] = !PREFS[k]; rerender(); },
  custom: () => personalizar()
});

/* ======================================================================
   FICHAS · comprar, sacar, limites e dados ficam na página de Fichas (fichas/index.html).
   O + do saldo (e Fichas no Perfil, em Ajustes e no menu do desktop) mostra "Redirecionando…" e abre a página
   na mesma aba. O app guarda onde estava; na volta (?resume) reabre no mesmo ponto, com o saldo que a página devolveu.
   ====================================================================== */
const FICHAS_URL = 'fichas/index.html?v=20261218a';
const SS = {
  get: k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
  set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del: k => { try { sessionStorage.removeItem(k); } catch (e) {} }
};
// telas que voltam como estavam (as outras dependem de algo em andamento e voltam para o início)
const RESUME_OK = ['jogos', 'lobby', 'chat', 'loja', 'torneios', 'profile', 'inventario', 'history', 'ranking', 'settings'];
/* ---------- dropdown do saldo (DS header-game ◉ Expanded + balance-panel + _loyalty-bonus) ---------- */
// o saldo do header abre o detalhe sem somas: saldo real e saldo de bônus com o mesmo peso (o olho esconde os valores), Bônus Fidelidade e o que dá pra sacar, com Sacar | Comprar
const BAL = {open: false, hide: false, fidOpen: false};
const money = v => BAL.hide ? 'R$ ••••' : fmt2(v);
function fidHTML() {
  const f = ST.fid;
  if (f.ready > 0) return `<div class="fid ready">${ic('coins')}<span class="t"><b>Bônus Fidelidade</b><small>Pronto pra resgatar</small></span><b class="v">${money(f.ready)}</b>${btn('Resgatar', 'ok', 's', 'data-a="fidClaim"')}</div>`;
  return `<div class="fid${BAL.fidOpen ? ' open' : ''}"><button class="row" data-a="fidToggle" aria-expanded="${BAL.fidOpen}">${ic('coins')}<span class="t"><b>Bônus Fidelidade</b><small>${BAL.fidOpen ? 'Pronto pra resgatar toda semana' : 'Juntando nesta semana · ' + money(f.week)}</small></span><span class="chev">${svg('i-chev-r')}</span></button>
    ${BAL.fidOpen ? `<div class="more"><div class="wk">${ic('coins')}<span><small>Juntando nesta semana</small><b${f.week ? ' class="on"' : ''}>${f.week ? money(f.week) : '—'}</b></span></div><p>Você tem 2 dias pra resgatar; depois disso o valor expira.</p>
      <div class="kv"><span>Volta pra você</span><b>5% da taxa das mesas</b></div><div class="kv"><span>Limite da semana</span><b>R$ 50,00</b></div>
      <p>Jogue nas mesas com saldo real para começar a acumular o seu Bônus Fidelidade.</p>${btn('Ver minha fidelidade', 'pri', 'm', 'data-a="toast:Minha fidelidade · em breve"', 'wide')}</div>` : ''}</div>`;
}
function balPanel() {
  return `<div class="balp" role="dialog" aria-label="Saldo">
    <div class="top"><div class="tv"><small>Seu saldo</small><button class="eye" data-a="balHide" aria-label="${BAL.hide ? 'Mostrar valores' : 'Esconder valores'}">${svg('i-eye')}</button></div>
      <button class="x" data-a="balToggle" aria-label="Fechar">${svg('i-chev-r')}</button></div>
    <div class="rows"><div class="kv"><span>Saldo real</span><b>${money(ST.saldo)}</b></div><div class="kv"><span>Saldo de bônus</span><b>${money(ST.bonus)}</b></div>${fidHTML()}<hr>
      <div class="kv"><span>Saldo livre pra saque</span><b>${money(ST.saldo)}</b></div></div>
    <div class="acts">${btn('Sacar', 'sec', 'm', 'data-a="sellChips"')}${btn('Comprar', 'ok', 'm', 'data-a="buyChips"')}</div></div>`;
}
// celular: preso embaixo do header, com véu · desktop: cartão embaixo do saldo do header largo
function paintBal() {
  let el = $('#balDrop');
  $$('.cpill.dd').forEach(b => { b.classList.toggle('open', BAL.open); b.setAttribute('aria-expanded', BAL.open); });
  if (!BAL.open) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'balDrop'; el.addEventListener('click', e => { if (e.target === el) closeBal(); }); }
  (DK.on ? document.body : $('#app')).appendChild(el);
  el.className = 'baldrop' + (DK.on ? ' dk' : '');
  el.innerHTML = balPanel();
  if (DK.on) { const pill = $('#dkh .cpill.dd'), p = el.firstElementChild; if (pill) { const r = pill.getBoundingClientRect(); p.style.left = r.left + 'px'; p.style.top = r.bottom + 8 + 'px'; } }
}
function closeBal() { if (!BAL.open) return; BAL.open = false; BAL.fidOpen = false; paintBal(); }
Object.assign(ACT, {
  balToggle: () => { closeNotifs(); BAL.open = !BAL.open; if (!BAL.open) BAL.fidOpen = false; paintBal(); },
  balHide: () => { BAL.hide = !BAL.hide; paintBal(); },
  fidToggle: () => { BAL.fidOpen = !BAL.fidOpen; paintBal(); },
  fidClaim: () => { const v = ST.fid.ready; if (!v) return; ST.fid.ready = 0; ST.saldo = +(ST.saldo + v).toFixed(2); refreshChrome(); paintBal(); toast(`${fmt2(v)} do Bônus Fidelidade no seu saldo`); },
  buyChips: () => { closeBal(); ACT.wallet('comprar'); },
  sellChips: () => { closeBal(); ACT.wallet('sacar'); }
});
// intent (comprar | sacar) abre a página de Fichas direto na etapa certa
ACT.wallet = intent => {
  if ($('#redir')) return;
  closeNotifs(); closeSheet(); closeBal();
  SS.set('eg.fichas', Object.assign(SS.get('eg.fichas') || {}, {saldo: ST.saldo, bonus: ST.bonus, nick: ST.nick, crew: ST.crew, g: ST.g, verified: !!ST.verified, open: intent === 'comprar' || intent === 'sacar' ? intent : null}));
  SS.set('eg.resume', {st: ST, cur: CUR, curp: CURP, notifs: NOTIFS, history: HISTORY, tourneys: TOURNEYS}); SS.set('eg.away', 1);
  const r = document.createElement('div'); r.className = 'redir'; r.id = 'redir';
  r.innerHTML = `<div class="card" role="status">${ic('coins')}<span class="tx"><b>Redirecionando…</b><span>Levando você para sua carteira e fichas.</span></span><i class="bar"><i></i></i></div>`;
  (DK.on ? document.body : $('#app')).appendChild(r); // computador: véu na tela toda (Figma D01)
  setTimeout(() => { location.href = FICHAS_URL; }, 1400);
};
// o que aconteceu na página de Fichas: saldo novo, verificação e as compras/saques feitos lá
function fichasSync() {
  const f = SS.get('eg.fichas'); let got = 0, out = 0;
  if (f) {
    ST.saldo = f.saldo; ST.bonus = f.bonus; ST.verified = !!f.verified;
    (f.events || []).forEach(e => {
      if (e.t === 'compra') { got += e.v; NOTIFS.unshift({id: Date.now() + NOTIFS.length, icon: 'banknote', t: 'Fichas compradas', d: `${fmt2(e.v)} em fichas já estão no seu saldo.`, at: 'agora', unread: true, fav: false}); }
      else if (e.t === 'saque') out += e.v;
    });
    f.events = []; SS.set('eg.fichas', f);
  }
  ST.unread = NOTIFS.filter(n => n.unread).length;
  if (got || out) setTimeout(() => {
    const t = document.createElement('div'); t.className = 'gtoast-card fx';
    t.innerHTML = got ? `${ic('coins')}<div><b>Fichas na conta! + ${fmt2(got)}</b><small>Saldo atualizado: ${fmt2(ST.saldo)}. Bora jogar?</small></div>`
      : `${ic('coins')}<div><b>Saque de ${fmt2(out)} solicitado</b><small>Cai na sua conta em até 1 h.</small></div>`;
    $('#app').appendChild(t); setTimeout(() => t.remove(), 3600);
  }, 400);
}
function fichasResume(R) {
  const back = SS.get('eg.back') || {}; SS.del('eg.back'); SS.del('eg.away');
  Object.assign(ST, R.st, {tourney: null, tPrev: null, training: false});
  NOTIFS.splice(0, NOTIFS.length, ...(R.notifs || NOTIFS));
  HISTORY.splice(0, HISTORY.length, ...(R.history || []));
  (R.tourneys || []).forEach(x => { const t = tById(x.id); if (t) Object.assign(t, x); });
  fichasSync();
  const to = back.to && SCREENS[back.to] ? back.to : RESUME_OK.includes(R.cur) ? R.cur : null;
  if (to) go(to, to === R.cur ? R.curp || {} : {}, {noHist: true, reset: true}); else goHome();
  try { history.replaceState(null, '', location.pathname + '?home'); } catch (e) {}
}
// voltou pelo "voltar" do navegador e a página veio do cache: tira o aviso e atualiza o saldo
window.addEventListener('pageshow', e => {
  if (!e.persisted || !$('#redir')) return;
  $('#redir').remove(); SS.del('eg.away'); SS.del('eg.back');
  fichasSync(); refreshChrome(); if (CUR === 'profile') rerender();
});

/* ======================================================================
   RANKING · geral (M01) e por jogo (R01/R02, aberto pelo troféu do lobby)
   ====================================================================== */
const RANK_TOP = [['af.dutra', 'piloto', 'ela', '11.900', 'ouro-5'], ['dutra77', 'comandante', 'ele', '12.480', 'ouro-7'], ['alfonso_d', 'navegador', 'ele', '10.350', 'ouro-4']];
const RANK_ROWS = [['dutra.bet', 'Truco · 480 vitórias', '9.870', '+1'], ['af_07', 'Cacheta · 443 vitórias', '9.120', '–'], ['capitao.lu', 'Buraco · 406 vitórias', '8.450', '+3'], ['mari_truco', 'Buraco · 369 vitórias', '8.100', '-2'], ['joao.poker', 'Poker · 332 vitórias', '7.980', '+1'], ['lu.reis', 'Truco · 301 vitórias', '7.420', '+2'], ['caio.s', 'Cacheta · 288 vitórias', '6.990', '-1'], ['rafa_10', 'Truco · 262 vitórias', '6.623', '+1']];
// 06/11 (Figma M01–M04 · R01–R02): Diário | Semanal em cima, Alto | Médio | Baixo embaixo e o filtro dos jogos.
// O troféu do lobby abre o mesmo ranking com o jogo já escolhido.
const RK = {per: 'diario', lvl: 'alto', gfilter: null};
const RK_SUB = {diario: 'Fecha em 14h 20min · ranking do dia', semanal: 'Fecha em 2d 14h · ranking da semana'};
// os números da base são do dia no nível Alto; a semana e os níveis Médio/Baixo escalam
const rkPts = v => Math.round(+String(v).replace(/\./g, '') * (RK.per === 'semanal' ? 6.2 : 1) * ({alto: 1, medio: .5, baixo: .2})[RK.lvl]).toLocaleString('pt-BR');
const rkGame = () => gameById(RK.gfilter) || game();
// rank-row-estrela-games (Figma RI01/M01): posição, avatar com a moldura da patente (os outros jogadores são Ouro 6 no Figma), nick e liga, pontos e a tendência com a setinha
const RK_CHEV = '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>';
const rkTrend = d => `<small class="tr ${d.startsWith('-') ? 'dn' : d === '–' ? 'eq' : 'up'}">${d === '–' ? '' : RK_CHEV}${d}</small>`;
const rowHTML = (r, i, gname) => { const P = PEOPLE[i % PEOPLE.length]; return `<button class="rrow" data-a="playerCard:${r[0]}"><em>${i}</em><span class="slot">${pav(P[1], P[2], 'ouro-6', 's')}</span><span class="tx"><b>@${r[0]}</b><small>${gname ? r[1].replace(/^\w+/, gname) : r[1]}</small></span><span class="pts"><b>${r[2]}</b>${rkTrend(r[3])}</span></button>`; };
// podium-estrela-games · celular: 1º com a moldura XL e 2º/3º com a M · computador (big): as três XL
const podiumHTML = (gc, pf = v => v, big) => `<div class="rrace ${big ? 'L' : ''}" style="--gc:${gc}"><i class="glw"></i><div class="podium">${[0, 1, 2].map(k => { const p = RANK_TOP[k], n = [2, 1, 3][k], sz = big || n === 1 ? 'xl' : 'm'; return `<div role="button" tabindex="0" class="p n${n}" data-a="playerCard:${p[0]}"><span class="slot ${sz}">${pav(p[1], p[2], p[4], sz)}</span><b>@${p[0]}</b><small>${pf(p[3])} pts</small><span class="blk">${n}</span></div>`; }).join('')}</div></div>`;
const meRow = (gname, pts = '3.120') => `<div class="rme"><div class="rrow me"><em>12</em><span class="slot">${pav(ST.crew, ST.g, typeof patKey === 'function' ? patKey() : 'iniciante-1', 's')}</span><span class="tx"><b>Você · @${esc(ST.nick)}</b><small>${gname || 'Truco'} · 342 vitórias</small></span><span class="pts"><b>${pts}</b>${rkTrend('+4')}</span></div></div>`;
SCREENS.ranking = {cls: 'rk', render: () => {
  if (DK.on) return dkRank(); // computador: Ranking largo do desktop v2 (Figma RI01–RI06), js/desk.js
  const g = rkGame();
  return `<div class="pg-top">${header()}${ptop('Ranking', RK_SUB[RK.per])}</div>
  <div class="scroll"><div class="content">
    <div class="rkfl">${tabs([['diario', 'Diário'], ['semanal', 'Semanal']], RK.per, '', 'rkp')}${tabs([['alto', 'Alto'], ['medio', 'Médio'], ['baixo', 'Baixo']], RK.lvl, '', 'rkl')}</div>
    <div class="hscroll rkf">${GAMES.map(x => `<button class="chip big ${x.id === g.id ? 'on' : ''}" data-rkf="${x.id}">${ic(GAME_ICON[x.id])}${x.name}</button>`).join('')}</div>
    ${podiumHTML(g.id === 'truco' ? 'var(--game-paulista)' : g.color, rkPts)}
    <div class="rlist">${RANK_ROWS.slice(0, 5).map((r, k) => rowHTML([r[0], r[1], rkPts(r[2]), r[3]], k + 4, g.name)).join('')}</div></div></div>
  ${meRow(g.name, rkPts('3.120'))}`;
}, after: () => { const on = $('#view .rkf .chip.on'), row = $('#view .rkf'); if (on && row) row.scrollLeft = Math.max(0, on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2); },
click: e => { const t = e.target.closest('[data-rkp],[data-rkl],[data-rkf]'); if (!t) return; if (t.dataset.rkp) RK.per = t.dataset.rkp; else if (t.dataset.rkl) RK.lvl = t.dataset.rkl; else { RK.gfilter = t.dataset.rkf; if (CURP && CURP.game) CURP.game = RK.gfilter; } rerender(); }}; // no Ranking do jogo o jogo vem da sala: troca junto, senão o rerender volta pro jogo da sala
// troféu do lobby (e ?go=rankGame&id=jogo): o mesmo ranking, com o jogo já escolhido
SCREENS.rankGame = {cls: 'rk', render: p => { if (p && p.game) RK.gfilter = p.game; return DK.on ? dkRank(true) : SCREENS.ranking.render(); }, after: (p, v) => SCREENS.ranking.after(p, v), click: e => SCREENS.ranking.click(e)};
