/* OlindArt — Guia virtual (chatbot).
   Arquivo NOVO: não altera script.js nem data.js.
   O endereço do chatbot é definido no index.html, no atributo data-chatbot-url da tag <script>. */
(() => {
  'use strict';

  const me = document.currentScript;
  const BASE = ((me && me.dataset.chatbotUrl) || 'http://127.0.0.1:8000').replace(/\/+$/, '');
  const CHAT_URL = BASE + '/widget/index.html';
  const HEALTH_URL = BASE + '/api/health';
  let ORIGIN = '';
  try { ORIGIN = new URL(BASE).origin; } catch (e) { /* endereço inválido: o aviso de erro aparece ao abrir */ }

  const ICON = '<svg viewBox="0 0 48 40" width="34" height="28" aria-hidden="true">' +
    '<path d="M2 38V20l8-8 8 8v18z" fill="#EE6352"/>' +
    '<path d="M16 38V16l8-9 8 9v22z" fill="#F5C02E"/>' +
    '<path d="M30 38V22l8-8 8 8v16z" fill="#18A3B0"/></svg>';

  // ---------- Elementos (botão flutuante, balão de convite e painel do chat) ----------
  const host = document.createElement('div');
  host.innerHTML =
    '<div class="oa-hint" id="oa-hint" hidden>Pergunte ao guia de Olinda</div>' +
    '<section class="oa-chat" id="guia-virtual" role="dialog" aria-label="Guia virtual de Olinda" hidden></section>' +
    '<button class="oa-fab" id="oa-fab" type="button" aria-label="Abrir o guia virtual de Olinda" ' +
    'aria-expanded="false" aria-controls="guia-virtual">' + ICON + '</button>';
  document.body.append(...host.children);

  const fab = document.getElementById('oa-fab');
  const hint = document.getElementById('oa-hint');
  const panel = document.getElementById('guia-virtual');
  let state = 'idle';            // idle | loading | ready
  let lastTrigger = fab;
  let attempt = 0;               // descarta respostas de tentativas antigas

  const isOpen = () => !panel.hidden;

  // ---------- Conteúdo do painel ----------
  function showMessage(html) {
    panel.innerHTML = '<div class="oa-chat__msg">' + html + '</div>';
  }

  function showError() {
    state = 'idle';
    showMessage(
      '<strong>O guia virtual está indisponível agora.</strong>' +
      '<p>Não foi possível conectar. Tente novamente em instantes.</p>' +
      '<button class="btn" type="button" id="oa-retry">Tentar de novo</button>');
    const retry = document.getElementById('oa-retry');
    retry.addEventListener('click', connect);
    retry.focus();
  }

  function mountChat() {
    state = 'ready';
    panel.innerHTML = '';
    const frame = document.createElement('iframe');
    frame.src = CHAT_URL;
    frame.title = 'Chat do guia virtual de Olinda';
    panel.appendChild(frame);
    frame.addEventListener('load', () => { if (isOpen()) frame.focus(); });
  }

  // Confere se o servidor do chatbot responde antes de mostrar o chat.
  // (no-cors: só queremos saber se o servidor está no ar, não ler a resposta)
  function connect() {
    const mine = ++attempt;
    state = 'loading';
    showMessage('<p>Conectando ao guia…</p>');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    fetch(HEALTH_URL, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal })
      .then(() => { if (mine === attempt) mountChat(); })
      .catch(() => { if (mine === attempt) showError(); })
      .finally(() => clearTimeout(timer));
  }

  // ---------- Abrir e fechar ----------
  function open(trigger) {
    lastTrigger = trigger || fab;
    panel.hidden = false;
    hint.hidden = true;
    fab.classList.add('open');
    fab.setAttribute('aria-expanded', 'true');
    if (state === 'idle') { connect(); }
    else if (state === 'ready') {
      const frame = panel.querySelector('iframe');
      if (frame) { frame.focus(); }
    }
  }

  function close() {
    panel.hidden = true;
    fab.classList.remove('open');
    fab.setAttribute('aria-expanded', 'false');
    if (lastTrigger && lastTrigger.isConnected) { lastTrigger.focus(); }
  }

  // Qualquer elemento com data-open-chat (botão do menu, botão do topo) abre o chat
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-chat]');
    if (!trigger) { return; }
    e.preventDefault();
    open(trigger);
  });

  fab.addEventListener('click', () => { isOpen() ? close() : open(fab); });

  // O × de dentro do chat avisa a página para fechar
  window.addEventListener('message', (e) => {
    if (e.origin !== ORIGIN) { return; }
    if (e.data && e.data.type === 'olinda-cultural:close') { close(); }
  });

  // Esc fecha o chat (sem interferir na ficha dos museus, que tem o próprio Esc)
  document.addEventListener('keydown', (e) => {
    const dlg = document.getElementById('dlg');
    if (e.key === 'Escape' && isOpen() && !(dlg && dlg.open)) { close(); }
  });

  // Link direto: seusite.com/#guia-virtual já abre o chat
  if (location.hash === '#guia-virtual') { open(fab); }

  // Balãozinho de convite: aparece uma vez por visita, some sozinho
  let visto = false;
  try { visto = sessionStorage.getItem('oa-hint') === '1'; } catch (e) { /* sem armazenamento: tudo bem */ }
  if (!visto) {
    setTimeout(() => {
      if (!isOpen()) {
        hint.hidden = false;
        try { sessionStorage.setItem('oa-hint', '1'); } catch (e) { /* ignora */ }
      }
    }, 2500);
    setTimeout(() => { hint.hidden = true; }, 14000);
  }
})();
