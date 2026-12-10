/* ======================================================================
   SALAS · lobby de mesas (Figma ✲ Salas S01–S10 · desktop DSI01–DSI10)
   jogos → filtros (Todos | modo · Todos | formato) → Jogar em dupla (só 2x2) + Partida rápida
   → Treino · Recebeu um código? · Criar sala → Sua fila → Mesas abertas (toque na mesa = opt-in)
   MINHA FILA (✲ Matchmaking S05/S06/S06b · DSI05/DSI06/DSI06b): jogos marcados + valor, modo e tipo
   (pode marcar vários), depois "Como você quer jogar?" (bônus ou saldo real) quando há bônus.
   O desktop usa o mesmo estado e as mesmas ações: dkSalas() em js/desk.js.
   ====================================================================== */
// filtro de formato por jogo (Figma); jogo sem entrada não tem esse filtro
const LB_FMTS = {truco: ['1x1', '2x2'], cacheta: ['1x1', 'Mesa de 6'], buraco: ['1x1', '2x2']};
// formatos que já abrem no app; o resto mostra "chega em breve"
const LB_OKF = {truco: ['1x1', '2x2'], cacheta: ['1x1'], buraco: ['2x2'], sinuca: ['1x1']};
const LB_IDS = [104, 96, 98, 86, 89, 90, 91, 92, 93, 94, 95, 97, 99, 100, 101, 102, 103, 105];
const LB_VALS = [100, 50, 50, 20, 20, 20, 10, 5, 5, 2, 2, 1, 1, .5, .25, .25, .25, .25];
const LB = {game: '', v: 'Todos', f: 'Todos', list: []};
const okVariants = g => g.variants.filter(v => playableSel(g.id, v));
const okFmts = (g, v) => g.id === 'poker' ? [v] : LB_OKF[g.id] || ['1x1'];
// mesas do Truco: P = Paulista, M = Mineiro (Figma P104 · …)
const tblPfx = (g, v) => g.id === 'truco' ? (v === 'Paulista' ? 'P' : 'M') : g.pfx;
const lbList = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a[a.length - 1]}`;
// trocou de jogo: os filtros voltam para Todos
function lbSync() { if (LB.game !== ST.game) { LB.game = ST.game; LB.v = 'Todos'; LB.f = 'Todos'; } }
// o que está nos filtros vira o jogo do Treino, da sala privada, do código e da dupla
function lbApply() {
  const g = game(), vs = okVariants(g); lbSync();
  ST.variant = LB.v !== 'Todos' && vs.includes(LB.v) ? LB.v : vs.includes(ST.variant) ? ST.variant : defVariant(g);
  if (g.id === 'truco' && LB_OKF.truco.includes(LB.f)) ST.trucoMode = LB.f;
}
// filtro que ainda não abre → texto do vazio (null = abre)
function lbSoon(g = game()) {
  if (LB.v !== 'Todos' && !playableSel(g.id, LB.v)) return g.id === 'sinuca' ? 'A Sinuca brasileira chega em breve. Por enquanto, jogue a Bola 8.' : `O ${LB.v} chega em breve. Por enquanto, jogue ${lbList(okVariants(g))}.`;
  const ok = LB_OKF[g.id] || [];
  if (LB.f !== 'Todos' && !ok.includes(LB.f)) return `${g.id === 'cacheta' ? 'A Cacheta' : 'O ' + g.name} ${LB.f === 'Mesa de 6' ? 'com mesa de 6' : LB.f} chega em breve. Por enquanto, as mesas são ${lbList(ok)}.`;
  return null;
}
function lbTables(g = game()) {
  lbSync(); if (lbSoon(g)) return [];
  const vs = LB.v === 'Todos' ? okVariants(g) : [LB.v];
  return LB_IDS.map((n, i) => {
    const v = vs[i % vs.length], fs = LB.f === 'Todos' ? okFmts(g, v) : [LB.f];
    const f = fs.length > 1 ? fs[i % 4 === 3 ? 0 : fs.length - 1] : fs[0];
    const max = seatsOf(f), k = Math.max(1, Math.min(max - 1, max === 4 ? TABLE_FILL[i % 10] : 1 + (i % (max - 1))));
    const players = Array.from({length: k}, (_, j) => PEOPLE[(i + j * 3) % PEOPLE.length]);
    return {id: tblPfx(g, v) + n, val: LB_VALS[i], fmt: f, f, v, max, players, pts: g.pts(v), game: g.id, locked: false};
  });
}
// "Jogar em dupla" só onde existe 2x2 e o filtro não é 1x1
const lbDupla = (g = game()) => (LB_OKF[g.id] || []).includes('2x2') && (LB.f === 'Todos' || LB.f === '2x2');
const lbFilters = (g = game()) => tabs(['Todos', ...g.variants], LB.v, 'azul', 'lv', 'aria-label="Modo"') + (LB_FMTS[g.id] ? tabs(['Todos', ...LB_FMTS[g.id]], LB.f, '', 'lf', 'aria-label="Formato"') : '');
const lbCodeStrip = label => `<button class="qstrip cod" data-a="codigo"><span class="tx">${ic('key')}<span class="t">Recebeu um código?</span></span><span class="ed">${label}${svg('i-chev-r')}</span></button>`;
function lbFilaStrip() {
  const gs = filaGames();
  return `<button class="qstrip fila" data-a="filaEdit"><span class="tx"><span class="t">Sua fila</span><span class="gs">${gs.length ? gs.map(id => ic(GAME_ICON[id], '', gameById(id).name)).join('') : '<em>nenhum jogo</em>'}</span></span><span class="ed">Editar${svg('i-chev-r')}</span></button>`;
}
function lbMesas(dk) {
  const g = game(), tb = LB.list = lbTables(g), soon = lbSoon(g);
  const body = tb.length ? `<div class="tgrid">${tb.map(t => tableCard({...t, cmp: true})).join('')}</div>`
    : `<div class="lb-vazio">${ic(GAME_ICON[g.id])}<b>Nenhuma mesa aberta</b><small>${soon || 'Nenhuma mesa aberta neste modo agora.'}</small></div>`;
  return dk ? `<section class="grp mesas"><div class="gh"><div class="tx"><b>Mesas abertas</b></div><small class="ct">${tb.length} mesas</small></div>${body}</section>`
    : `<section class="sec open"><div class="trow"><b>Mesas abertas</b><small>${tb.length} mesas</small></div>${body}</section>`;
}
SCREENS.lobby = {cls: 'lobby', render: () => {
  lbSync();
  if (DK.on) return dkSalas(); // computador: Salas do desktop v2 (Figma DSI01–DSI04), js/desk.js
  const g = game();
  return `${header()}<div class="scroll"><div class="content">
    <div class="hscroll games-row">${GAMES.map(x => gameBlock(x, x.id === g.id, `data-game="${x.id}"`)).join('')}</div>
    <div class="lb-acts">
      <div class="lb-sel">${lbFilters(g)}</div>
      <div class="lb-jog">${lbDupla(g) ? btn(`${ic('friends')}Jogar em dupla`, 'sec', 'm', 'data-a="dupla"') : ''}${btn('Partida rápida', 'pri', 'm', 'data-a="quickPlay"')}</div>
      <div class="lb-trc"><button class="atile s" data-a="treino">${ic('joystick')}Treino</button>${lbCodeStrip('Entrar')}<button class="atile s" data-a="criarSala">${ic('key')}Criar sala</button></div>
      ${lbFilaStrip()}
    </div>
    ${lbMesas(false)}
    ${g.id === 'sinuca' ? '<p class="credit">Mesa 3D: “Pool Table” por EpicRatt (Sketchfab, CC BY 4.0), com cores alteradas.</p>' : ''}
  </div></div>${navbar('lobby')}`;
},
click: e => {
  const t = e.target.closest('[data-game],[data-lv],[data-lf],[data-table]'); if (!t) return;
  if (t.dataset.game) { ST.game = t.dataset.game; ST.variant = defVariant(game()); lbSync(); }
  else if (t.dataset.lv) LB.v = t.dataset.lv;
  else if (t.dataset.lf) LB.f = t.dataset.lf;
  else if (t.dataset.table) { mesaSheet(t.dataset.table); return; }
  rerender();
}};
function joinTable(id) {
  const t = LB.list.find(x => x.id === id) || lobbyTables().find(x => x.id === id); if (!t) return;
  if (t.locked) { toast(`Em breve · ${gameById(t.game).name} ${t.v || ''}`.trim()); return; }
  ST.game = t.game; if (t.v) ST.variant = t.v; ST.stake = t.val;
  if (t.game === 'truco') ST.trucoMode = t.f;
  if (t.game === 'poker') ST.variant = t.f;
  startQueue(id);
}

/* ---------- toque na mesa → entrar na mesa (opt-in, Figma S10 / DSI10) ---------- */
function mesaSheet(id) {
  const t = LB.list.find(x => x.id === id); if (!t) return;
  const g = gameById(t.game), jogo = g.id === 'poker' ? 'Poker' : `${g.name} ${t.v}`, pr = prizeOf(t.val, t.fmt === 'Mesa de 6' ? 3.6 : 1.8);
  openSheet(`<div class="task mesa"><div class="hero-t">${tableCard(t)}</div>
    <div class="tx"><h2>Entrar na mesa ${t.id}?</h2><p>${jogo} ${t.fmt} valendo ${fmt2(t.val)}. A partida começa quando a mesa lotar.</p></div>
    <div class="tsum"><div><span>Jogo</span><b>${jogo}</b></div><div><span>Formato</span><b>${t.fmt} · ${t.players.length} de ${t.max} lugares</b></div><div><span>Partida</span><b>${t.pts}</b></div>
      <div><span>Entrada</span><b>${fmt2(t.val)}</b></div><div><span>Taxa da mesa</span><b>10%</b></div><i></i><div><span>Prêmio</span><b>${fmt2(pr)}</b></div></div>
    <div class="row">${btn('Agora não', 'sec', 'm', 'data-a="closeSheet"', 'fill')}${btn(`Entrar · ${fmt(t.val)}`, 'pri', 'm', `data-a="mesaGo:${t.id}"`, 'fill')}</div>
    <p class="qinfo">O prêmio já vem com a taxa da mesa descontada.</p></div>`, {cls: 'lbm'});
}

/* ---------- Minha fila · Partida Rápida das Salas (S05/S06 → S06b) ---------- */
const FILA_VALS = [.5, 1, 2, 5, 10, 20, 30, 50, 100];
const BONUS_MAX = 1; // entradas até R$ 1 aceitam bônus (o presente nos chips)
const FILA = {edited: false, games: [], opt: {}, hold: 0};
const filaModes = g => g.id === 'truco' ? ['1x1', '2x2'] : g.id === 'poker' ? okVariants(g) : [];
const filaTipos = g => g.id === 'poker' ? [] : okVariants(g);
// sem edição, a fila é o jogo escolhido nas Salas (Figma: Sua fila · Cacheta com a Cacheta marcada)
const filaGames = () => FILA.edited ? FILA.games : qpGames().some(x => x.id === ST.game) ? [ST.game] : [];
function filaDef(id) {
  const g = gameById(id), here = id === ST.game, vs = okVariants(g); lbSync();
  const v = here && vs.includes(LB.v) ? LB.v : here && vs.includes(ST.variant) ? ST.variant : defVariant(g);
  const mode = g.id === 'truco' ? (here && LB_OKF.truco.includes(LB.f) ? LB.f : ST.trucoMode) : g.id === 'poker' ? (vs.includes(v) ? v : vs[0]) : null;
  return {vals: [FILA_VALS.includes(ST.stake) ? ST.stake : 1], modes: mode ? [mode] : [], tipos: g.id === 'poker' ? [] : [v]};
}
const ochip = (label, on, attr, gift) => `<button class="ochip ${on ? 'on' : ''}" ${attr} aria-pressed="${on}"><i class="mk">${on ? svg('i-check') : ''}</i>${label}${gift ? ic('gift', '', 'aceita bônus') : ''}</button>`;
function filaCard(id, title, last) {
  const g = gameById(id), o = FILA.opt[id];
  const row = (lbl, key, items, label = x => x) => items.length > 1 ? `<div class="orow"><small>${lbl}</small><div class="chips">${items.map(x => ochip(label(x), o[key].includes(x), `data-a="filaOpt:${id}|${key}|${x}"`, key === 'vals' && x !== 'any' && x <= BONUS_MAX)).join('')}</div></div>` : '';
  return `<div class="fopt">${title ? `<b class="ft">${ic(GAME_ICON[id])}${g.name}</b>` : ''}
    ${row('Valor da entrada', 'vals', ['any', ...FILA_VALS], x => x === 'any' ? 'Qualquer valor' : fmt(x))}
    ${row('Modo', 'modes', filaModes(g))}${row('Tipo de jogo', 'tipos', filaTipos(g))}
    ${last ? '<p class="fnote">Pode marcar mais de um em cada linha. A busca leva todas as combinações.</p>' : ''}</div>`;
}
function filaHTML() {
  const sel = FILA.games, n = sel.length;
  return `${sheetHead('search', 'Partida Rápida')}
    <p class="qp-tx">Marque os jogos que você topa jogar. Você entra na primeira mesa que aparecer.</p>
    <div class="qp-games">${qpGames().map(x => { const on = sel.includes(x.id); return `<button class="gsel ${on ? 'on' : ''}" data-a="filaToggle:${x.id}" aria-pressed="${on}">${ic(GAME_ICON[x.id])}<span>${x.name}</span><i class="mk">${on ? svg('i-check') : ''}</i></button>`; }).join('')}</div>
    ${n ? `<div class="fopts">${sel.map((id, i) => filaCard(id, n > 1, i === n - 1)).join('')}</div>` : '<div class="qp-sum">Nenhum jogo na busca. Toque no jogo para incluir.</div>'}
    ${n ? btn('Buscar partida', 'pri', 'l', 'data-a="filaGo"', 'wide') : btn('Marque pelo menos um jogo', 'pri', 'l', 'disabled', 'wide')}`;
}
function filaPaint() {
  const b = $('#veil .bsheet.fila'); if (!b) return;
  const sc = $('.fopts', b), top = sc ? sc.scrollTop : 0;
  b.classList.remove('bon'); b.innerHTML = `<span class="handle"></span>${filaHTML()}`;
  const s2 = $('.fopts', b); if (s2) s2.scrollTop = top;
  $$('#view .qstrip.fila').forEach(el => { el.outerHTML = lbFilaStrip(); });
}
function filaOpen() {
  if (!FILA.edited) { FILA.games = filaGames(); FILA.opt = {}; }
  FILA.games.forEach(id => { FILA.opt[id] = FILA.opt[id] || filaDef(id); });
  openSheet(filaHTML(), {cls: 'qp fila'});
}
// todas as combinações marcadas: jogo × valor × modo × tipo
function filaCombos() {
  const out = [];
  for (const id of FILA.games) {
    const g = gameById(id), o = FILA.opt[id] || filaDef(id);
    const vals = o.vals.includes('any') ? FILA_VALS : o.vals, tipos = filaTipos(g).length > 1 ? o.tipos : [null], modes = filaModes(g).length > 1 ? o.modes : [null];
    for (const val of vals) for (const t of tipos) for (const m of modes) {
      const v = g.id === 'poker' ? (m || okVariants(g)[0]) : t || defVariant(g);
      out.push({g: id, v, f: g.id === 'truco' ? m || ST.trucoMode : formatOf(id, v), val});
    }
  }
  return out;
}
// "Como você quer jogar?" (S06b / DSI06b)
function filaBonus(cs) {
  const b = $('#veil .bsheet.fila'); if (!b) return;
  const max = Math.max(...cs.map(c => c.val));
  b.classList.add('bon');
  b.innerHTML = `<span class="handle"></span><button class="xbtn fx" data-a="closeSheet" aria-label="Fechar">${svg('i-x')}</button>
    <div class="task">${ic('coins', 'hero')}<div class="tx"><h2>Como você quer jogar?</h2><p>Maior entrada da Partida Rápida: ${fmt2(max)}. Com bônus, a busca leva só as entradas que aceitam bônus.</p></div>
      <div class="tsum"><div><span>Saldo de bônus</span><b>${fmt2(ST.bonus)}</b></div><div><span>Saldo real</span><b>${fmt2(ST.saldo)}</b></div></div>
      <div class="col">${btn('Buscar com bônus', 'pri', 'l', 'data-a="filaStart:b"', 'wide')}${btn('Buscar com saldo real', 'sec', 'l', 'data-a="filaStart:r"', 'wide')}</div>
      <button class="qp-lnk" data-a="filaBack">Cancelar</button></div>`;
}
// entrada paga com bônus: o bônus vira a entrada; se cancelar a fila, volta para o bônus
function filaRelease() { if (!FILA.hold) return; ST.saldo = +(ST.saldo - FILA.hold).toFixed(2); ST.bonus = +(ST.bonus + FILA.hold).toFixed(2); FILA.hold = 0; refreshChrome(); }

/* ---------- código da sala (S09 / DSI09) e dupla (S08 / DSI08) ---------- */
function codeInput(sel, go) {
  const i = $(sel); if (!i) return;
  i.addEventListener('input', () => { const v = i.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); if (v !== i.value) i.value = v; const b = $(go); if (b) b.disabled = v.length < 5; });
  i.addEventListener('keydown', e => { if (e.key === 'Enter' && i.value.length === 5) { const b = $(go); if (b) b.click(); } });
  if (!matchMedia('(pointer:coarse)').matches) i.focus({preventScroll: true});
}
const codeField = (id, label, ph) => `<div class="field">${label ? `<label for="${id}">${label}</label>` : ''}<div class="box"><input id="${id}" maxlength="5" placeholder="${ph}" ${label ? '' : `aria-label="${ph}"`} autocomplete="off" autocapitalize="characters" spellcheck="false"></div></div>`;
const lbQueueId = () => tblPfx(game(), ST.variant) + (100 + Math.floor(Math.random() * 60));

Object.assign(ACT, {
  quickPlay: () => filaOpen(),
  filaEdit: () => filaOpen(),
  filaToggle: id => {
    const i = FILA.games.indexOf(id);
    if (i < 0) { FILA.games.push(id); FILA.opt[id] = FILA.opt[id] || filaDef(id); } else FILA.games.splice(i, 1);
    FILA.edited = true; filaPaint();
  },
  filaOpt: s => {
    const [id, key, raw] = s.split('|'), o = FILA.opt[id]; if (!o) return;
    const x = key === 'vals' && raw !== 'any' ? +raw : raw, a = o[key];
    if (key === 'vals' && x === 'any') o.vals = ['any'];
    else { const i = a.indexOf(x); if (i >= 0) { if (a.length > 1) a.splice(i, 1); } else { a.push(x); if (key === 'vals') o.vals = o.vals.filter(v => v !== 'any'); } }
    FILA.edited = true; filaPaint();
  },
  filaGo: () => {
    const cs = filaCombos(); if (!cs.length) return;
    FILA.edited = true;
    if (ST.bonus > 0 && cs.some(c => c.val <= Math.min(BONUS_MAX, ST.bonus))) { filaBonus(cs); return; }
    ACT.filaStart('r');
  },
  filaBack: () => filaPaint(),
  filaStart: mode => {
    let cs = filaCombos();
    cs = mode === 'b' ? cs.filter(c => c.val <= Math.min(BONUS_MAX, ST.bonus)) : cs.filter(c => c.val <= ST.saldo);
    if (!cs.length) { toast('Saldo insuficiente · compre fichas no + do saldo'); return; }
    const c = cs[Math.floor(Math.random() * cs.length)];
    ST.game = c.g; ST.variant = c.v; if (c.g === 'truco') ST.trucoMode = c.f; ST.stake = c.val;
    if (mode === 'b') { ST.bonus = +(ST.bonus - c.val).toFixed(2); ST.saldo = +(ST.saldo + c.val).toFixed(2); FILA.hold = c.val; }
    closeSheet(); startQueue(lbQueueId(), {kind: 'rapida'});
  },
  mesaGo: id => { closeSheet(); joinTable(id); },
  codigo: () => {
    openSheet(`${sheetHead('key', 'Entrar com código')}<p class="lb-p">Digite o código de 5 letras e números que veio no convite.</p>
      ${codeField('cdIn', 'Código da sala', '7K2QA')}${btn('Entrar na sala', 'pri', 'l', 'data-a="codigoGo" disabled', 'wide')}`, {cls: 'lbc'});
    codeInput('#cdIn', '#veil [data-a="codigoGo"]');
  },
  // sem servidor: o código abre a sala de um amigo com o jogo dos filtros (grátis, sem senha)
  codigoGo: () => {
    const code = ($('#cdIn') || {}).value || ''; if (code.length < 5) return;
    lbApply(); const g = game();
    INV = {code, host: 'dutra77', game: g.id, variant: ST.variant, fmt: g.id === 'truco' ? ST.trucoMode : formatOf(g.id, ST.variant), val: 0, pw: ''};
    salaOpenInvite();
  },
  dupla: () => {
    openSheet(`${sheetHead('friends', 'Jogar em dupla', 'A dupla joga no mesmo time.')}
      <p class="lb-p">Monte a dupla com um amigo: vocês buscam juntos e caem no mesmo time.</p>
      ${btn('Criar dupla', 'pri', 'l', 'data-a="duplaCriar"', 'wide')}
      <small class="lb-l">Entrar com o código do amigo</small>
      <div class="lb-cd">${codeField('dpIn', '', 'Código')}${btn('Entrar', 'sec', 'm', 'data-a="duplaGo" disabled')}</div>`, {cls: 'lbc'});
    codeInput('#dpIn', '#veil [data-a="duplaGo"]');
  },
  duplaCriar: () => {
    const c = newCode();
    try { navigator.clipboard.writeText(c).catch(() => {}); } catch (e) {}
    toast(`Dupla criada · código ${c} copiado. Mande pro seu amigo.`, 2600);
  },
  duplaGo: () => {
    if ((($('#dpIn') || {}).value || '').length < 5) return;
    closeSheet(); lbApply(); if (ST.game === 'truco') ST.trucoMode = '2x2';
    toast('Dupla formada com amanda.s · buscando a outra dupla', 2200);
    startQueue(lbQueueId(), {kind: 'rapida', noAlt: true});
  }
});
// Treino e Criar sala usam o que está nos filtros das Salas
['treino', 'criarSala'].forEach(k => { const f = ACT[k]; ACT[k] = (...a) => { if (CUR === 'lobby') lbApply(); return f(...a); }; });
