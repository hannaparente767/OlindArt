(function () {
  "use strict";

  // Descobre de onde este script foi carregado, por exemplo:
  // http://127.0.0.1:8000/widget/chatbot-loader.js
  // (precisa ser capturado agora, antes de qualquer espera)
  var script =
    document.currentScript ||
    document.querySelector('script[src*="chatbot-loader.js"]');
  if (!script) { return; }

  // O chat fica na mesma pasta do script
  var baseUrl = new URL(".", script.src).href;
  var chatUrl = baseUrl + "index.html";
  var chatOrigin = new URL(baseUrl).origin;

  var CSS = `
    :host { all: initial; }
    .btn {
      position: fixed; right: 20px; bottom: 20px;
      width: 64px; height: 64px; padding: 0;
      display: flex; align-items: center; justify-content: center;
      border: 3px solid #e9c85d; border-radius: 50%;
      background: #183169; cursor: pointer;
      box-shadow: 0 6px 18px rgba(24, 49, 105, 0.35);
      z-index: 2147483000; transition: transform 0.15s;
    }
    .btn:hover { transform: scale(1.06); }
    .btn:focus-visible { outline: 3px solid #3fafa3; outline-offset: 3px; }
    .hint {
      position: fixed; right: 96px; bottom: 32px;
      padding: 9px 14px; border-radius: 999px;
      background: #fff4dc; color: #183169;
      font: 500 14px/1.2 "DM Sans", system-ui, sans-serif;
      box-shadow: 0 4px 14px rgba(24, 49, 105, 0.25);
      z-index: 2147483000;
    }
    .panel {
      position: fixed; right: 20px; bottom: 98px;
      width: 400px; height: min(640px, calc(100vh - 120px));
      border-radius: 18px; overflow: hidden; background: #fff4dc;
      box-shadow: 0 12px 40px rgba(24, 49, 105, 0.35);
      z-index: 2147483000;
    }
    .panel iframe { display: block; width: 100%; height: 100%; border: 0; }
    .hint[hidden], .panel[hidden] { display: none; }
    @media (max-width: 520px) {
      .panel { right: 0; bottom: 0; width: 100vw; height: 100dvh; border-radius: 0; }
      .btn.open { display: none; }
    }
  `;

  function iniciar() {
    // Evita criar o botão duas vezes
    if (document.getElementById("olinda-cultural-widget")) { return; }

    var host = document.createElement("div");
    host.id = "olinda-cultural-widget";
    document.body.appendChild(host);

    // Shadow DOM: o CSS do site não afeta o botão, e vice-versa
    var root = host.attachShadow({ mode: "open" });
    root.innerHTML =
      "<style>" + CSS + "</style>" +
      '<div class="hint" hidden>Pergunte sobre Olinda</div>' +
      '<div class="panel" hidden></div>' +
      '<button class="btn" type="button" aria-label="Abrir o chat Olinda Cultural" aria-expanded="false">' +
        '<svg viewBox="0 0 48 40" width="34" height="28" aria-hidden="true">' +
          '<path d="M2 38V20l8-8 8 8v18z" fill="#e0605f"/>' +
          '<path d="M16 38V16l8-9 8 9v22z" fill="#e9c85d"/>' +
          '<path d="M30 38V22l8-8 8 8v16z" fill="#3fafa3"/>' +
        "</svg>" +
      "</button>";

    var botao = root.querySelector(".btn");
    var painel = root.querySelector(".panel");
    var dica = root.querySelector(".hint");
    var iframe = null;

    function abrir() {
      // O iframe só é criado na primeira vez que o visitante abre o chat
      if (!iframe) {
        iframe = document.createElement("iframe");
        iframe.src = chatUrl;
        iframe.title = "Chat Olinda Cultural";
        painel.appendChild(iframe);
      }
      painel.hidden = false;
      dica.hidden = true;
      botao.classList.add("open");
      botao.setAttribute("aria-expanded", "true");
    }

    function fechar() {
      painel.hidden = true;
      botao.classList.remove("open");
      botao.setAttribute("aria-expanded", "false");
      botao.focus();
    }

    botao.addEventListener("click", function () {
      if (painel.hidden) { abrir(); } else { fechar(); }
    });

    // O botão × de dentro do chat manda uma mensagem pedindo para fechar
    window.addEventListener("message", function (evento) {
      if (evento.origin !== chatOrigin) { return; } // só aceita mensagens do nosso chat
      if (evento.data && evento.data.type === "olinda-cultural:close") { fechar(); }
    });

    // Tecla Esc também fecha
    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape" && !painel.hidden) { fechar(); }
    });

    // Balãozinho de convite: aparece após 2 s e some sozinho após 12 s
    setTimeout(function () { if (painel.hidden) { dica.hidden = false; } }, 2000);
    setTimeout(function () { dica.hidden = true; }, 12000);
  }

  // Se o script estiver no <head>, espera a página carregar o <body>
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();