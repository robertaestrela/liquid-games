/* Liquid · navegação, cadastro, Home/Lobby, fila e resultado */
'use strict';
const SCREENS = {}, ACT = {};
let CUR = null, CURP = {}, HIST = [];

function go(name, p = {}, opts = {}) {
  closeNotifs(); closeBal();
  if (!opts.noHist && CUR && CUR !== name) HIST.push([CUR, CURP]);
  if (opts.reset) HIST = [];
  const keep = opts.keepScroll ? ($('#view .scroll') || {}).scrollTop : 0, keepX = opts.keepScroll ? $$('#view .hscroll').map(x => x.scrollLeft) : [];
  CUR = name; CURP = p;
  const hv = $('#view .stage video, #view .palco video'); if (hv) { HOME_VT.src = hv.getAttribute('src'); HOME_VT.t = hv.currentTime || 0; }
  const S = SCREENS[name], v = $('#view');
  v.className = 'scr ' + (S.cls || name);
  v.innerHTML = S.render(p);
  $('#scr-game').hidden = true; v.hidden = false;
  if (S.after) S.after(p, v);
  if (keep) { const sc = $('#view .scroll'); if (sc) sc.scrollTop = keep; }
  // fileiras horizontais (jogos, apostas) não voltam ao início quando a tela se redesenha; o jogo escolhido fica à vista
  $$('#view .hscroll').forEach((x, i) => { if (keepX[i]) x.scrollLeft = keepX[i]; const on = x.querySelector('.gb.on'); if (on && (on.offsetLeft < x.scrollLeft || on.offsetLeft + on.offsetWidth > x.scrollLeft + x.clientWidth)) x.scrollLeft = on.offsetLeft - (x.clientWidth - on.offsetWidth) / 2; });
  playViewVideos();
  paintDesk();
}
const rerender = () => go(CUR, CURP, {noHist: true, keepScroll: true});
function back() { const h = HIST.pop(); if (h) go(h[0], h[1], {noHist: true}); else goHome(); }
function goHome() { go(hasSkin() ? 'jogos' : 'lobby', {}, {noHist: true, reset: true}); }
function navTo(k) { HIST = []; go(k === 'jogos' && !hasSkin() ? 'lobby' : k, {}, {noHist: true}); }
function playViewVideos() { $$('#view video').forEach(vd => { vd.muted = true; vd.play().catch(() => {}); }); }
function pauseViewVideos() { $$('#view video').forEach(vd => vd.pause()); }
// autoplay bloqueado (iPhone em modo pouca energia, navegador de dentro do WhatsApp/Instagram): o 1º toque solta os vídeos visíveis
function kickVideos() { $$('video[autoplay]').forEach(vd => { if (vd.paused && vd.offsetParent) { vd.muted = true; vd.play().catch(() => {}); } }); }
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(e => document.addEventListener(e, kickVideos, {capture: true, passive: true})); // o iPhone só libera no fim do toque
document.addEventListener('visibilitychange', () => { if (!document.hidden) kickVideos(); });
// usado pelos motores de jogo
function show(id) { if (id === 'game') { closeSheet(); closeNotifs(); pauseViewVideos(); $('#view').hidden = true; $('#scr-game').hidden = false; requestAnimationFrame(() => { if (typeof fitBoard === 'function') fitBoard(); if (typeof vozPaint === 'function') vozPaint(); }); } }
function refreshChrome() { const h = $('#view .hdr'); if (h) h.outerHTML = header(); paintDesk(); }

document.addEventListener('click', e => {
  const a = e.target.closest('[data-a]');
  if (a && !a.disabled) { e.stopPropagation(); const [k, ...r] = a.dataset.a.split(':'); if (ACT[k]) ACT[k](r.join(':'), a, e); return; }
  const n = e.target.closest('[data-nav]');
  if (n) { navTo(n.dataset.nav); return; }
  const S = SCREENS[CUR];
  if (S && S.click && !$('#view').hidden && $('#view').contains(e.target)) S.click(e);
});

// teclado nos cards clicáveis (div[role=button]): Enter e Espaço clicam
document.addEventListener('keydown', e => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute && t.getAttribute('role') === 'button') { e.preventDefault(); t.click(); } });
Object.assign(ACT, {
  home: () => goHome(),
  back: () => back(),
  closeSheet: () => closeSheet(),
  navstep: d => {
    // setas do item ativo da navbar: trocam o jogo selecionado (Lobby e Jogos)
    if (CUR !== 'lobby' && CUR !== 'jogos') return;
    const ids = GAMES.map(g => g.id), i = ids.indexOf(ST.game);
    ST.game = ids[(i + +d + ids.length) % ids.length]; ST.variant = defVariant(game());
    if (CUR === 'jogos' && hasSkin()) paintHomeGames(); else rerender();
  }
});

/* ======================================================================
   CADASTRO · M01 boas-vindas → M02 celular → M03 código → M04 senha → M05 apelido
   ====================================================================== */
const OB = {mode: 'signup', phone: '(31) 99651-6899', code: '', pass: '', nick: 'betinh4', eye: false, resend: 36};
let obTimer;
const phoneMask = d => { d = d.replace(/\D/g, '').slice(0, 11); if (d.length <= 2) return d.length ? `(${d}` : ''; if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`; return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; };
function obFrame(step, total, title, sub, form, foot) {
  return `<div class="obtop"><button class="back" data-a="obBack" aria-label="Voltar">${svg('i-chev-l-light')}</button><div class="prog"><i style="width:${step / total * 100}%"></i></div><span>${step}/${total}</span></div>
    <div class="obc"><div style="display:flex;flex-direction:column;gap:24px"><div class="obtx"><h1>${title}</h1><p>${sub}</p></div><div class="form">${form}</div></div><div class="obft">${foot}</div></div>`;
}
SCREENS.ob1 = {cls: 'ob1', render: () => `
  <div class="hero"><video src="${A}video/hero-boas-vindas.mp4?v=20261120g" autoplay muted loop playsinline preload="auto" poster="${A}video/hero-boas-vindas.webp?v=20261120g"></video></div>
  <div class="bottom">
    <div class="copy"><div class="hscroll" style="gap:8px">${GAMES.map(g => gameBlock(g, false, 'data-a="obSignup"')).join('')}</div></div>
    <div class="acts"><div>${btn('Já tenho conta', 'sec', 'm m44', 'data-a="obLogin"')}</div><div>${btn('Criar conta', 'pri', 'm m44', 'data-a="obSignup"')}</div></div>
    <p class="legal">+18 · Jogue com responsabilidade</p>
  </div>`};
SCREENS.ob2 = {cls: 'ob', render: () => {
  const login = OB.mode === 'login';
  return obFrame(1, login ? 2 : 4, login ? 'Bem-vindo de volta' : 'Qual é o seu celular?', login ? 'Entre com o celular da sua conta. A gente manda um código.' : 'A gente manda um código por SMS para confirmar que é você.',
    `<div class="field"><label for="obPhone">Celular</label><div class="box"><input id="obPhone" type="tel" inputmode="numeric" autocomplete="tel" value="${OB.phone}" placeholder="(00) 00000-0000"></div></div>`,
    `${btn('Continuar', 'pri', 'xl', 'data-a="obNext:2" id="obGo"', 'wide')}<p class="note">Ao continuar você concorda com os <a href="#" data-a="toast:Termos de uso · em breve">Termos</a> e a <a href="#" data-a="toast:Política de privacidade · em breve">Política de privacidade</a>.</p>`);
}, after: () => {
  const i = $('#obPhone'), b = $('#obGo');
  const chk = () => { b.disabled = i.value.replace(/\D/g, '').length < 11; };
  i.addEventListener('input', () => { i.value = phoneMask(i.value); OB.phone = i.value; chk(); }); chk();
}};
SCREENS.ob3 = {cls: 'ob', render: () => obFrame(2, OB.mode === 'login' ? 2 : 4, 'Digite o código', `Enviado para ${OB.phone}.`,
  `<label class="otp" id="otp" for="otpIn">${[0, 1, 2, 3, 4, 5].map(k => `<span class="bx" data-k="${k}"></span>`).join('')}</label><input class="otp-in" id="otpIn" inputmode="numeric" autocomplete="one-time-code" maxlength="6">
   <div class="resend"><span id="obRes">Reenviar em 0:${String(OB.resend).padStart(2, '0')}</span>${btn('Editar número', 'sec', 's', 'data-a="obBack"')}</div>`,
  btn('Continuar', 'pri', 'xl', 'data-a="obNext:3" id="obGo" disabled', 'wide')),
after: () => {
  const inp = $('#otpIn');
  const paint = () => { const v = OB.code; $$('#otp .bx').forEach((b, k) => { b.textContent = v[k] || ''; b.classList.toggle('act', k === v.length && v.length < 6); }); $('#obGo').disabled = v.length < 6; };
  inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); OB.code = inp.value; paint(); });
  $('#otp').addEventListener('click', () => inp.focus());
  OB.code = ''; paint();
  clearInterval(obTimer); let s = OB.resend;
  obTimer = setInterval(() => { const el = $('#obRes'); if (!el) { clearInterval(obTimer); return; } s--; el.textContent = s > 0 ? `Reenviar em 0:${String(s).padStart(2, '0')}` : 'Não chegou? Reenviar código'; if (s <= 0) { clearInterval(obTimer); el.style.color = 'var(--text-link)'; el.onclick = () => { toast('Código reenviado por SMS'); OB.resend = 36; go('ob3', {}, {noHist: true}); }; } }, 1000);
  // simula o preenchimento automático do SMS (o usuário também pode digitar)
  const code = '482913';
  setTimeout(async () => { for (const ch of code) { if (CUR !== 'ob3' || OB.code.length >= 6 || document.activeElement === inp && inp.value.length) return; OB.code += ch; inp.value = OB.code; paint(); await wait(140); } }, 1100);
}};
const PW_RULES = [[p => p.length >= 8, '8 caracteres ou mais'], [p => /\d/.test(p), 'Pelo menos 1 número'], [p => /[A-Z]/.test(p), 'Pelo menos 1 letra maiúscula']];
SCREENS.ob4 = {cls: 'ob', render: () => obFrame(3, 4, 'Crie sua senha', 'Uma só, forte. A gente mostra o que falta.',
  `<div class="field"><label for="obPass">Senha</label><div class="box"><input id="obPass" type="${OB.eye ? 'text' : 'password'}" autocomplete="new-password" value="${esc(OB.pass)}" placeholder="Sua senha"><button data-a="obEye" aria-label="Mostrar senha">${svg('i-eye')}</button></div></div>
   <div class="checks" id="obChecks"></div>`,
  btn('Continuar', 'pri', 'xl', 'data-a="obNext:4" id="obGo" disabled', 'wide')),
after: () => {
  const i = $('#obPass');
  const paint = () => { const p = i.value; OB.pass = p; $('#obChecks').innerHTML = PW_RULES.map(([f, t]) => `<div class="${f(p) ? 'on' : ''}">${svg('i-check')}${t}</div>`).join(''); $('#obGo').disabled = !PW_RULES.every(([f]) => f(p)); };
  i.addEventListener('input', paint); paint();
}};
const TAKEN = ['dutra77', 'af_07', 'amanda.s', 'rafa_10', 'luana.m', 'admin', 'estrela'];
const nickOk = n => /^[a-z0-9._]{3,16}$/.test(n) && !TAKEN.includes(n);
SCREENS.ob5 = {cls: 'ob', render: () => obFrame(4, 4, 'Como quer ser chamado?', 'É assim que os outros jogadores vão te ver.',
  `<div class="avatar-pick"><button data-a="toast:Depois você escolhe sua skin na Loja" aria-label="Avatar">${av('nenhum', 'ela', 'xl')}</button></div>
   <div class="field"><label for="obNick">Apelido</label><div class="box"><input id="obNick" maxlength="16" autocomplete="nickname" autocapitalize="none" spellcheck="false" value="${esc(OB.nick)}"></div></div>
   <div class="avail" id="obAvail"></div>
   <div class="sugs"><span class="sl">Sugestões:</span>${['betinh4_truco', 'betinho_br', 'capitao.betinh4'].map(s => `<button class="tag neutral" data-a="obSug:${s}">${s}</button>`).join('')}</div>`,
  btn('Começar a jogar', 'pri', 'xl', 'data-a="obDone" id="obGo"', 'wide')),
after: () => {
  const i = $('#obNick');
  const paint = () => { const n = i.value.trim().toLowerCase(); OB.nick = n; const ok = nickOk(n); const a = $('#obAvail'); a.className = 'avail' + (ok ? '' : ' err'); a.innerHTML = ok ? `${svg('i-check')}${esc(n)} está disponível · ${n.length}/16` : n.length < 3 ? 'Use de 3 a 16 caracteres' : TAKEN.includes(n) ? `${esc(n)} já está em uso` : 'Só letras minúsculas, números, ponto e _'; $('#obGo').disabled = !ok; };
  i.addEventListener('input', paint); paint();
}};
Object.assign(ACT, {
  obSignup: () => { OB.mode = 'signup'; go('ob2'); },
  obLogin: () => { OB.mode = 'login'; go('ob2'); },
  obBack: () => back(),
  obEye: () => { OB.eye = !OB.eye; const i = $('#obPass'); if (i) i.type = OB.eye ? 'text' : 'password'; },
  obSug: s => { const i = $('#obNick'); i.value = s; i.dispatchEvent(new Event('input')); },
  obNext: n => { clearInterval(obTimer); if (n === '3' && OB.mode === 'login') { finishOnboarding('betinh4'); return; } go('ob' + (+n + 1)); },
  obDone: () => { if (nickOk(OB.nick)) finishOnboarding(OB.nick); },
  toast: m => toast(m)
});
function finishOnboarding(nick) {
  ST.nick = nick; ST.phone = OB.phone; ST.onboarded = true;
  go(hasSkin() ? 'jogos' : 'lobby', {}, {noHist: true, reset: true});
  toast(OB.mode === 'login' ? `Que bom te ver de novo, ${nick}!` : `Conta criada · bem-vindo, ${nick}!`);
  if (INV && !INV.done) setTimeout(salaOpenInvite, 400); // veio pelo link de uma sala: entra direto nela
}

/* ======================================================================
   LOBBY (Home sem skin) · um lobby por jogo: jogos · modos · partida rápida · mesas abertas
   ====================================================================== */
const TABLE_IDS = [104, 96, 98, 86, 89, 90, 91, 92, 93, 94];
const TABLE_VALS = [100, 50, 50, 20, 20, 20, 10, 5, 5, 2];
const TABLE_FILL = [2, 2, 3, 1, 2, 2, 2, 1, 3, 2];
function lobbyTables(g = game(), v = ST.variant) {
  return TABLE_IDS.map((n, i) => {
    let f = formatOf(g.id, v, ST.trucoMode);
    if (g.id === 'truco') f = i === 3 || i === 7 ? '1x1' : '2x2';
    if (g.id === 'poker') f = i % 2 ? 'Mesa de 6' : '1x1';
    const max = seatsOf(f), k = Math.max(1, Math.min(max - 1, max === 4 ? TABLE_FILL[i] : 1 + (i % (max - 1))));
    const players = Array.from({length: k}, (_, j) => PEOPLE[(i + j * 3) % PEOPLE.length]);
    return {id: g.pfx + n, val: TABLE_VALS[i], fmt: f, f, max, players, pts: g.pts(v), game: g.id, locked: !playableSel(g.id, v)};
  });
}
const fmtLabel = () => formatOf(ST.game, ST.variant, ST.trucoMode);
// o lobby de mesas (Salas) mora em js/salas.js: filtros Todos, Sua fila, código, dupla e toque na mesa
Object.assign(ACT, {
  rankGame: () => { RK.gfilter = ST.game; go('ranking'); }
});

/* ======================================================================
   HOME COM SKIN (aba Jogos) · palco com o vídeo do personagem
   ====================================================================== */
const stageVid = (c = ST.crew, g = ST.g, t) => `${A}video/stage/${c}_${g}${tierSfx(c, t)}.mp4`;
// imagem de espera = primeiro quadro do próprio vídeo (egames-tools/make_posters.py), nunca a foto de perfil
const stagePoster = (c = ST.crew, g = ST.g, t) => `${A}video/stage/${c}_${g}${tierSfx(c, t)}.webp`;
SCREENS.jogos = {cls: 'home', render: () => {
  if (!hasSkin()) return SCREENS.lobby.render();
  if (DK.on) return dkHome(); // computador: Menu inicial do desktop v2 (Figma DI01/DI02), js/desk.js
  const g = game();
  return `${header()}<div class="stage"><video src="${stageVid()}" autoplay muted loop playsinline preload="auto" poster="${stagePoster()}"></video><i class="shade"></i>
    <div class="ct"><div class="gl">${GAMES.map(x => gameBlock(x, x.id === g.id, `data-hgame="${x.id}"`)).join('')}</div>
      <div class="acts"><button class="atile" data-a="treino">${ic('joystick')}Treino</button><button class="btn pri l qpb" data-a="quickSheet"><b>Partida Rápida</b><small>Escolher jogos</small></button><button class="atile" data-a="goSalas">${ic('truco')}Salas</button></div></div>
    <div class="gr"><button class="lojab" data-a="lojaHome" aria-label="Loja · novidades"><span class="ring"></span>${ic('loja')}<span>Loja</span>${tag('Novo', 'danger')}</button>${misButton()}</div></div>
    ${ST.reward && ST.reward.later ? `<span class="hint-pill rw-hint">Recompensa guardada · toque no seu perfil</span>` : ''}
    ${navbar('jogos')}`;
}, after: () => {
  // o vídeo do personagem segue em loop: volta do ponto em que estava
  const v = $('#view .stage video, #view .palco video'); if (v && HOME_VT.src === v.getAttribute('src')) v.addEventListener('loadedmetadata', () => { try { v.currentTime = HOME_VT.t % (v.duration || 1); } catch (e) {} }, {once: true});
}, click: e => { const t = e.target.closest('[data-hgame]'); if (!t) return; ST.game = t.dataset.hgame; ST.variant = defVariant(game()); paintHomeGames(); }};
// troca de jogo na Home com skin sem recriar a tela (o vídeo não reinicia)
function paintHomeGames() {
  const gl = $('#view .stage .gl'); if (!gl) return;
  $$('.gb', gl).forEach(b => { const on = b.dataset.hgame === ST.game; b.classList.toggle('on', on); });
  const cta = $('#view [data-a="homePlay"]'); if (cta) cta.textContent = `Jogar ${game().name}`;
  paintDesk();
}
const HOME_VT = {src: '', t: 0};
Object.assign(ACT, {
  homePlay: () => go('lobby', {}, {noHist: true}),
  lojaHome: () => { LOJA.cat = 'skins'; go('loja'); },
  treino: () => {
    if (!playableSel()) { ST.game = 'truco'; ST.variant = 'Mineiro'; }
    startQueue('Treino');
  }
});

/* Partida Rápida da Home (Figma ✲ Matchmaking MI02/MI03): marca os jogos e entra na primeira mesa que aparecer.
   A fileira da Home é sempre Treino | Partida Rápida | Salas (pedido dela em 30/nov). */
const QP = {sel: []};
const qpGames = () => GAMES.filter(x => playableSel(x.id, defVariant(x)));
const qpList = ids => { const n = ids.map(id => gameById(id).name); return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}`; };
const qpSum = () => QP.sel.length ? `A busca leva: ${qpList(QP.sel)}` : 'Marque pelo menos um jogo';
Object.assign(ACT, {
  quickSheet: () => {
    QP.sel = QP.sel.filter(id => qpGames().some(x => x.id === id));
    openSheet(`${sheetHead('search', 'Partida Rápida')}
      <p class="qp-tx">Marque os jogos que você topa jogar. Você entra na primeira mesa que aparecer.</p>
      <div class="qp-games">${qpGames().map(x => gameBlock(x, QP.sel.includes(x.id), `data-a="qpToggle:${x.id}" aria-pressed="${QP.sel.includes(x.id)}"`)).join('')}</div>
      <div class="qp-sum" aria-live="polite">${qpSum()}</div>
      ${btn('Buscar partida', 'pri', 'l', `data-a="qpGo" ${QP.sel.length ? '' : 'disabled'}`, 'wide')}
      <button class="qp-lnk" data-a="goSalas">Escolher sala por sala</button>`, {cls: 'qp'});
  },
  qpToggle: (id, el) => {
    const i = QP.sel.indexOf(id); if (i < 0) QP.sel.push(id); else QP.sel.splice(i, 1);
    const on = QP.sel.includes(id); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on);
    $('.qp .qp-sum').textContent = qpSum(); $('.qp [data-a="qpGo"]').disabled = !QP.sel.length;
  },
  qpGo: () => {
    if (!QP.sel.length) return;
    ST.game = QP.sel[Math.floor(Math.random() * QP.sel.length)]; ST.variant = defVariant(game());
    closeSheet(); startQueue(game().pfx + (100 + Math.floor(Math.random() * 60)), {kind: 'rapida'});
  },
  goSalas: () => { closeSheet(); go('lobby', {}, {noHist: true}); }
});

/* ======================================================================
   FILA · procura jogadores (bots) e abre a mesa
   ====================================================================== */
let queueAbort = false;
function matchLabel() {
  const g = game(), f = fmtLabel();
  if (g.id === 'poker') return `Poker · ${f === 'Mesa de 6' ? 'mesa de 6' : '1x1'} · Sit & Go`;
  if (g.id === 'cacheta') return `${ST.variant} · 1x1`;
  if (g.id === 'sinuca') return 'Sinuca Bola 8 · 1x1';
  if (g.id === 'tranca') return 'Tranca · 2x2';
  if (g.id === 'buraco') return `Buraco ${ST.variant} · 2x2`;
  return `Truco ${ST.variant} · ${ST.trucoMode}`;
}
function queuePeople() {
  const me = [ST.nick, ST.crew, ST.g], g = ST.game, f = fmtLabel();
  if (g === 'poker') return PK_PEOPLE.slice(0, f === 'Mesa de 6' ? 6 : 2).map((x, i) => i ? x : me);
  if (g === 'cacheta' || g === 'sinuca' || (g === 'truco' && ST.trucoMode === '1x1')) return [me, ['dutra77', 'comandante', 'ele']];
  return [me, ['amanda.s', 'engenheiro', 'ela'], ['dutra77', 'comandante', 'ele'], ['rafa_10', 'piloto', 'ele']];
}
function queueRules() {
  const g = ST.game, f = fmtLabel(), st = ST.stake;
  if (g === 'poker') return f === 'Mesa de 6' ? `Texas Hold'em com 6 jogadores · 1.500 fichas cada, blinds sobem a cada 5 mãos. 1º leva ${fmt(prizeOf(st, 3.6))} e 2º ${fmt(prizeOf(st))}.` : `Texas Hold'em 1x1 · 1.500 fichas cada, blinds sobem a cada 5 mãos. Quem ficar com todas as fichas leva ${fmt(prizeOf(st))}.`;
  if (g === 'cacheta') return ST.variant === 'Cacheta' ? 'Você contra 1 jogador. A vira define o curinga. Bata com 9 cartas (−1 vida pro outro) ou com 10 (−2). Quem zerar as 5 vidas perde.' : 'Você contra 1 jogador. Forme 3 jogos com 9 cartas e bata. Vence quem bater 2 vezes.';
  if (g === 'sinuca') return 'Bola 8 · você contra 1 jogador. Encaçape as 7 bolas do seu grupo e depois a 8. Arraste para mirar, puxe para dar força e solte para tacar.';
  if (g === 'tranca') return 'Você e amanda.s contra dutra77 e rafa_10. Sequência ou trinca, o 2 é curinga. 3 preto tranca o lixo, 3 vermelho vale 100. Bata com canastra limpa.';
  if (g === 'buraco') return 'Você e amanda.s contra dutra77 e rafa_10. Baixe sequências, faça canastra limpa, pegue o morto e bata. Uma mão, vence quem fizer mais pontos.';
  return ST.trucoMode === '1x1' ? 'Você contra 1 jogador, 3 cartas cada. Vence quem fizer 12 pontos.' : 'Você e sua dupla contra a outra dupla. Vence quem fizer 12 pontos.';
}
/* Fila (Figma ✲ Matchmaking MM01/MM02 · DMM01/DMM02): "Buscando Partida Rápida" com o tempo de busca, o saldo usado e a busca (jogo e valor).
   Na Partida Rápida com saldo real aparece "Já tem uma mesa te esperando" (Multimesa EG-151): uma mesa do mesmo jogo, valor acima ou abaixo.
   Continuar navegando esconde a fila (a busca segue, com a pílula "Buscando" para voltar); achou: os jogadores entram e conta 3, 2, 1. */
let QTOK = 0;
const Q = {tick: 0, t0: 0, phase: '', hidden: false, alt: null, kind: ''};
const MM_VALS = [.25, .5, 1, 2, 5, 10, 20, 30, 50, 100];
const qClock = () => { const t = Math.floor((Date.now() - Q.t0) / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function qTick() { if (Q.phase !== 'busca') return; const c = qClock(); const a = $('#qTime'), b = $('#qPillT'); if (a) a.textContent = c; if (b) b.textContent = c; }
function qPill() { const p = $('#qPill'); if (!p) return; if (!p.dataset.ok) { p.querySelector('.mm-ic').innerHTML = ic('search'); p.dataset.ok = 1; } p.hidden = !(Q.hidden && Q.phase); if (!p.hidden) qTick(); }
function queueStop() { clearInterval(Q.tick); Q.tick = 0; Q.phase = ''; Q.alt = null; const h = $('#qHold .veil'); if (h) h.remove(); Q.hidden = false; qPill(); }
function queueHide() { const v = $('#sheet #veil'); if (!v || !v.querySelector('.mmq')) return; v.id = 'qVeil'; $('#qHold').appendChild(v); Q.hidden = true; qPill(); }
function queueShow() { const v = $('#qHold .veil'); Q.hidden = false; if (v) { v.id = 'veil'; $('#sheet').innerHTML = ''; $('#sheet').appendChild(v); } qPill(); }
async function startQueue(tableId, opts = {}) {
  queueStop(); const tok = ++QTOK; queueAbort = false; ST.room = null;
  const dead = () => queueAbort || tok !== QTOK;
  const training = tableId === 'Treino';
  ST.training = training; if (training) ST.trainSaldo = ST.saldo;
  if (!training && !ST.tourney && ST.saldo < ST.stake) { toast('Saldo insuficiente · compre fichas no + do saldo'); return; }
  const people = opts.people || queuePeople(), g = game();
  const kind = Q.kind = training ? 'treino' : ST.tourney ? 'torneio' : opts.kind || 'mesa';
  const title = {rapida: 'Buscando Partida Rápida', mesa: 'Esperando a mesa lotar', treino: 'Preparando o treino', torneio: 'Buscando adversário'}[kind];
  const saldo = training ? 'Treino · sem valor' : ST.tourney ? 'Torneio · inscrição paga' : FILA.hold ? 'Com bônus' : 'Com saldo real';
  const chips = `<span class="mchip">${ic(GAME_ICON[g.id])}<b>${g.name}</b></span>${training || ST.tourney ? '' : `<span class="mchip"><b>${fmt(ST.stake)}</b></span>`}`;
  const solo = training || ST.tourney; // treino e torneio não seguem em segundo plano
  Q.t0 = Date.now(); Q.phase = 'busca';
  openSheet(`<div class="mmq">
    <span class="mm-ic">${ic('search')}</span>
    <div class="mm-tt"><b id="qTitle">${title}</b><span class="mm-tm" id="qTime">0:00</span><small id="qSub">${saldo}</small></div>
    <div class="mm-chips">${chips}</div>
    <div class="mm-body" id="qBody"><p class="qinfo">${opts.info || queueRules()}</p></div>
    <div class="mm-bts" id="qBts">${solo ? '' : btn('Continuar navegando', 'sec', 'l', 'data-a="queueHide"', 'wide')}${btn('Cancelar busca', 'danger', 'l', 'data-a="queueCancel"', 'wide')}</div>
  </div>`, {dismiss: false, cls: 'mm'});
  Q.tick = setInterval(qTick, 1000);
  const fast = window.QA_FAST;
  if (kind === 'rapida' && !FILA.hold && !opts.noAlt) setTimeout(() => { if (!dead() && Q.phase === 'busca') mmOffer(); }, fast ? 100 : 1400);
  await wait(opts.search != null ? opts.search : fast ? 400 : kind === 'rapida' ? rnd(5000, 7000) : kind === 'mesa' ? rnd(900, 1600) : rnd(500, 900));
  if (dead()) return;
  // achou: volta para a frente (se estava navegando) e os jogadores entram
  Q.phase = 'achou'; Q.alt = null; clearInterval(Q.tick); if (Q.hidden) queueShow(); qPill();
  $('#qTitle').textContent = training ? 'Treino pronto!' : 'Partida encontrada!';
  $('#qSub').textContent = training || ST.tourney ? matchLabel() : `${matchLabel()} · mesa ${tableId}`;
  const tm = $('#qTime'); tm.textContent = ''; tm.classList.add('cnt');
  const nb = $('#qBts [data-a="queueHide"]'); if (nb) nb.remove();
  $('#qBody').innerHTML = `<div class="qslots" id="qSlots" style="grid-template-columns:repeat(${Math.min(people.length, 4)},minmax(0,1fr))">${people.map((p, i) => `<div class="qslot ${i === 0 ? 'filled' : ''}" data-i="${i}">${i === 0 ? hex(p[1], p[2], 'm', 0, true, {add: false}) + `<b>${esc(p[0])}</b>` : '<span class="spin"></span>vaga'}</div>`).join('')}</div>`;
  for (let i = 1; i < people.length; i++) {
    await wait(opts.filled ? 60 : rnd(300, 600)); if (dead()) return;
    const s = $(`#qSlots [data-i="${i}"]`); if (!s) return;
    s.classList.add('filled'); s.innerHTML = hex(people[i][1], people[i][2], 'm', 0, true) + `<b>${esc(people[i][0])}</b>`;
  }
  if (dead()) return;
  $('#qBts').hidden = true;
  for (const n of [3, 2, 1]) { tm.textContent = n; await wait(600); if (dead()) return; }
  queueStop(); $('#sheet').innerHTML = '';
  launchGame(tableId);
}
// registro de motores: um jogo novo (ex.: js/sinuca.js) só precisa fazer GAME_START.sinuca = startSinuca e tirar o soon:true em GAMES
const GAME_START = {};
function launchGame(tableId) {
  queueStop(); syncNick(); FILA.hold = 0; // a entrada paga com bônus (Minha fila) já foi para a mesa
  if (ST.room) salaPeople(); // partida da sala: os bots ganham os nomes de quem está na sala
  const g = ST.game;
  if (GAME_START[g]) GAME_START[g](tableId);
  else if (g === 'poker') startPoker(tableId); else if (g === 'cacheta') startPif(tableId); else if (g === 'buraco' || g === 'tranca') startBuraco(tableId); else startMatch(tableId);
}
// Multimesa · "Já tem uma mesa te esperando": mesma partida, uma mesa com 1 lugar livre, valor acima (se o saldo deixa) ou abaixo
function mmOffer() {
  const s = ST.stake, g = game(), up = MM_VALS.find(v => v > s), dn = [...MM_VALS].reverse().find(v => v < s);
  const val = up && ST.saldo >= up && (Math.random() < .6 || !dn) ? up : dn; if (!val) return;
  const f = fmtLabel(), max = queuePeople().length, i0 = Math.floor(Math.random() * PEOPLE.length);
  const t = {id: (g.id === 'truco' ? tblPfx(g, ST.variant) : g.pfx) + Math.floor(rnd(80, 130)), val, fmt: f, max, game: g.id, pts: g.pts(ST.variant),
    players: Array.from({length: max - 1}, (_, j) => PEOPLE[(i0 + j * 3) % PEOPLE.length])};
  Q.alt = t;
  const d = val - s, prize = prizeOf(val, f === 'Mesa de 6' ? 3.6 : 1.8);
  const body = $('#qBody'); if (!body) return;
  body.innerHTML = `<div class="mm-card">
    <div class="mm-ct"><span class="mm-sel"><i></i>Mesa encontrada</span><b>Já tem uma mesa te esperando</b></div>
    <div class="mm-mesa">${tableCard(t)}</div>
    <div class="mm-dados"><div><span class="v"><b>${fmt(val)}</b><em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}</em></span><small>Entrada</small></div><div><span class="v"><b>${fmt(prize)}</b></span><small>Prêmio</small></div><div><span class="v"><b>${t.players.length}/${max}</b></span><small>Jogadores</small></div></div>
    ${btn(`Sentar nesta mesa · ${fmt(val)}`, 'ok', 'm', 'data-a="mmSit"', 'wide')}
    <p class="mm-nota">Sua busca de ${fmt(s)} continua. A entrada só sai quando a partida começar.</p>
  </div>`;
}
Object.assign(ACT, {
  queueHide, queueShow,
  mmSit: () => { const t = Q.alt; if (!t) return; ST.stake = t.val; startQueue(t.id, {kind: 'mesa', search: 300, filled: true}); }
});
ACT.queueCancel = () => { queueAbort = true; const hid = Q.hidden; queueStop(); filaRelease(); if (!hid) closeSheet(); if (ST.tourney) tExit(); else if (CUR === 'lobby') rerender(); };

/* ======================================================================
   RESULTADO POR FAMÍLIA (DS match-result ◇ Style=Família) · igual para todos os jogos
   a tela inteira entra na cor da família da sua skin, como a chamada do TRUCO!: vitória com clarão, confete e o prêmio contando;
   derrota com a cor apagando pro cinza, o shape afundando e as letras caindo tortas
   ====================================================================== */
function teamHTML(players, name, sub, right) {
  const avs = `<span class="avs">${players.map(p => hex(p[1], p[2], 's', 0, false)).join('')}</span>`;
  const tx = `<span class="tx"><b>${esc(name)}</b><small>${sub}</small></span>`;
  return `<div class="team ${right ? 'r' : ''}">${right ? tx + avs : avs + tx}</div>`;
}
// r: {win, tie, title, sub, value, caption, ctx, left, right, score, extra, again, againLabel, backLabel, onBack}
function showResult(r) {
  if (ST.tourney) tResult(r);
  if (ST.training) { ST.saldo = ST.trainSaldo; r.value = r.win ? 'Treino concluído' : 'Treino'; r.caption = 'Partida de treino · sem valor'; r.training = true; }
  // partida da sala (Criar sala): a grátis não vale nada; as duas voltam para a mesma sala
  if (ST.room) { if (ST.room.free) { r.value = r.win ? 'Vitória na sala' : 'Fim de jogo'; r.caption = `Sala ${ST.room.code} · grátis, sem valor`; r.training = true; } r.againLabel = 'Voltar para a sala'; r.again = salaAgain; }
  logHistory(r);
  // partida com saldo real junta Bônus Fidelidade: 5% da taxa da mesa (≈ 1% da entrada), até R$ 50 por semana
  if (!r.training && ST.fid) ST.fid.week = Math.min(50, +(ST.fid.week + ST.stake * .01).toFixed(2));
  if (r.win && !r.training) bumpReward();
  const kind = r.win ? 'vit' : r.tie ? 'emp' : 'der';
  const title = r.title || (r.win ? 'Vitória' : r.tie ? 'Empate' : 'Derrota'), word = title.toUpperCase();
  const st = callStage({crew: ST.crew, g: ST.g}, 1), col = (CALL_FAM[ST.crew] || [0, crewHex(ST.crew, ST.g)])[1];
  // skin Lendária no desktop largo (Figma TRI12L): o vídeo inteiro no card, fundo violeta e confete rosa, violeta e dourado
  const K = st.lend && st.lcard && document.body.classList.contains('dk-game'), cc = K ? ['#FF4FA3', '#ffc841', '#fff', '#8E5CFF'] : [col, '#ffc841', '#fff', col];
  const conf = r.win ? `<div class="rconf">${cparts(34, k => `<i style="--x:${Math.round(crnd(0, 100))}%;--c:${cc[k % 4]};--dx:${Math.round(crnd(-60, 60))}px;--r:${Math.round(crnd(240, 900))}deg;--du:${crnd(2.2, 3.4).toFixed(2)}s;--dl:${(.45 + (k % 17) * .09).toFixed(2)}s"></i>`)}</div>` : '';
  const money = /R\$/.test(r.value || ''), prize = r.win && !r.training;
  $('#overlay').innerHTML = `<div class="call fam res ${kind}${K ? ' lcd' : ''}" id="res" style="${st.pal}" role="dialog" aria-label="${esc(title)}">
    <div class="cveil"><i class="sw a"></i><i class="sw b"></i></div>${conf}
    <div class="rcol">
      ${r.ctx ? `<span class="pill rctx">${esc(r.ctx)}</span>` : ''}
      ${K ? st.lcard : st.html}<i class="crt"></i>
      <div class="cword">${kind === 'der' ? '' : `<span class="w">${letters(word)}</span>`}</div>
      ${r.sub ? `<p class="rsub">${r.sub}</p>` : ''}
      <div class="rval ${prize ? 'prize' : 'muted'}">${money ? `<img src="${A}icons/fichas.webp" alt="">` : ''}<b>${r.value}</b></div>
      ${r.caption ? `<p class="rcap">${r.caption}</p>` : ''}
      ${r.extra || ''}
      ${r.left ? `<div class="score">${r.left}<b class="sc">${r.score}</b>${r.right}</div>` : ''}
      <div class="ractions">${btn(r.backLabel || 'Voltar ao lobby', 'sec', 'm', 'data-a="resBack"')}${btn(r.againLabel || (ST.training ? 'Treinar de novo' : `Jogar de novo · ${fmt(ST.stake)}`), 'pri', 'm', 'data-a="resAgain"')}</div>
    </div>
  </div>`;
  const c = $('#res'); resFit(c);
  const live = () => $('#res') === c;
  if (kind === 'der') {
    // a cor entra e apaga: o shape afunda (ou desliga / cai, conforme a família) e DERROTA cai letra por letra
    setTimeout(() => { if (!live()) return; c.classList.add('run'); const sh = c.querySelector('.cf-shape'); if (sh) { sh.classList.add('dead'); if (st.die) sh.classList.add(st.die); }
      const wd = c.querySelector('.cword'); wd.innerHTML = `<span class="w">${letters(word)}</span>`; wd.style.setProperty('--d0', '0s'); resFit(c); }, 700);
  } else {
    callShake(c, word, .6);
    if (r.win) setTimeout(() => { if (live()) c.classList.add('acc'); }, 900);
    // o prêmio sobe contando até o valor e dá uma batida
    const m = prize && money && /^(.*?)(\d{1,3}(?:\.\d{3})*,\d{2})(.*)$/.exec(r.value);
    if (m) {
      const b = c.querySelector('.rval b'), to = +m[2].replace(/\./g, '').replace(',', '.'), nf = v => v.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
      b.textContent = m[1] + nf(0) + m[3];
      setTimeout(() => { const t0 = performance.now(); const step = t => { if (!live()) return; const p = Math.min(1, (t - t0) / 800), e = 1 - Math.pow(1 - p, 3); b.textContent = m[1] + nf(to * e) + m[3];
        if (p < 1) requestAnimationFrame(step); else { const v = c.querySelector('.rval'); v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop'); } }; requestAnimationFrame(step); }, 1050);
      // aba em segundo plano não roda requestAnimationFrame: o valor final entra de qualquer jeito
      setTimeout(() => { if (live()) b.textContent = r.value; }, 2000);
    }
  }
  RES = r;
  refreshChrome();
}
let RES = null;
// a palavra cabe na largura (callFit) e o shape encolhe até tudo caber na altura da tela (no máximo .86, como no DS)
function resFit(c) {
  callFit(c);
  // a palavra do resultado é Display/Chamada 64 (a chamada usa 72)
  const w = c.querySelector('.cword .w'); if (w && (parseFloat(w.style.getPropertyValue('--fs')) || 72) > 64) { w.style.setProperty('--fs', '64px'); w.style.setProperty('--st', '8px'); }
  const col = c.querySelector('.rcol'); if (!col) return;
  c.style.setProperty('--k', '.86');
  const over = col.scrollHeight - col.clientHeight;
  if (over > 0) c.style.setProperty('--k', Math.max(.5, .86 - over / 240).toFixed(3));
}
Object.assign(ACT, {
  resBack: () => { $('#overlay').innerHTML = ''; const f = RES && RES.onBack; RES = null; endAllGames(); if (f) f(); else leaveGame(); },
  resAgain: () => { $('#overlay').innerHTML = ''; const r = RES; RES = null; endAllGames(); if (r && r.again) r.again(); }
});
function leaveGame() { ST.room = null; endAllGames(); if (ST.tourney) tExit(); go('lobby', {}, {noHist: true, reset: true}); }

/* ---------- histórico de partidas (alimenta Perfil → Histórico) ---------- */
const HISTORY = [];
function logHistory(r) {
  if (r.training || !r.hist) return;
  HISTORY.unshift({game: ST.game, name: r.hist, vs: r.vs || 'dutra77', win: !!r.win, tie: !!r.tie, delta: r.delta || 0, at: Date.now()});
}
/* ---------- recompensa "Ganhar jogando" (Vença 20 partidas) ---------- */
function bumpReward() {
  ST.rewardsWon = Math.min(20, ST.rewardsWon + 1);
  if (ST.rewardsWon >= 20 && !ST.reward) {
    const pk = [LOJA_HERO, ...LOJA_GRID].find(p => !ST.owned[p]);
    if (!pk) return;
    ST.reward = {pack: pk, c: PACKS[pk].def[0], g: pk === 'magia' ? 'ela' : PACKS[pk].def[1]};
    setTimeout(() => showRewardSheet(), 900);
  }
}
