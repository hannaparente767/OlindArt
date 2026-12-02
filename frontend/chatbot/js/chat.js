(function () {
  "use strict";

  // Elementos da página que vamos controlar
  const areaMensagens = document.getElementById("messages");
  const formulario = document.getElementById("chat-form");
  const campo = document.getElementById("chat-input");
  const botaoEnviar = formulario.querySelector(".oc-send");
  const sugestoes = document.getElementById("suggestions");
  const botaoFechar = document.getElementById("close-btn");

  // Guardamos as sugestões que já vêm no HTML, para voltar a mostrá-las se der erro
  const sugestoesIniciais = Array.from(sugestoes.querySelectorAll(".oc-chip")).map(
    function (chip) { return chip.textContent; }
  );

  let aguardando = false; // true enquanto esperamos a resposta

  // Últimas falas da conversa, enviadas junto com cada pergunta para a IA
  // entender referências como "e ele abre hoje?". Guardamos no máximo 10.
  const historico = [];
  function guardarNoHistorico(papel, conteudo) {
    historico.push({ role: papel, content: conteudo });
    while (historico.length > 10) {
      historico.shift();
    }
  }

  function rolarParaOFim() {
    areaMensagens.scrollTop = areaMensagens.scrollHeight;
  }

  // Resposta curta: rola até o fim. Resposta longa: mostra a partir do começo,
  // para o visitante não perder o início do que o guia disse.
  function mostrarResposta(balao) {
    if (balao.offsetHeight > areaMensagens.clientHeight * 0.7) {
      const caixa = areaMensagens.getBoundingClientRect();
      const posicao = balao.getBoundingClientRect();
      areaMensagens.scrollTop += posicao.top - caixa.top - 8;
    } else {
      rolarParaOFim();
    }
  }

  // Cria um balão de mensagem. quem = "user" (visitante) ou "bot" (chatbot).
  function adicionarMensagem(texto, quem, classeExtra) {
    const balao = document.createElement("div");
    balao.className = "oc-msg oc-msg--" + quem + (classeExtra ? " " + classeExtra : "");
    balao.textContent = texto; // textContent: o texto nunca é interpretado como código
    areaMensagens.appendChild(balao);
    rolarParaOFim();
    return balao;
  }

  // Balão com três pontinhos animados
  function mostrarDigitando() {
    const balao = document.createElement("div");
    balao.className = "oc-msg oc-msg--bot";
    balao.setAttribute("aria-label", "O guia está digitando");
    const pontos = document.createElement("span");
    pontos.className = "oc-typing";
    for (let i = 0; i < 3; i++) {
      pontos.appendChild(document.createElement("span"));
    }
    balao.appendChild(pontos);
    areaMensagens.appendChild(balao);
    rolarParaOFim();
    return balao;
  }

  // Troca os botões de sugestão (a barra fica logo acima do campo de digitação,
  // sempre visível, não importa o tamanho da resposta)
  function mostrarSugestoes(lista) {
    sugestoes.replaceChildren();
    lista.forEach(function (texto) {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "oc-chip";
      botao.textContent = texto;
      sugestoes.appendChild(botao);
    });
    sugestoes.scrollLeft = 0;
    sugestoes.hidden = lista.length === 0;
  }

  // Envia a pergunta ao backend e devolve {reply, suggestions}.
  // O endereço é relativo ("/api/chat"): como o chat é entregue pelo próprio
  // backend, ele sempre fala com o servidor de onde veio.
  async function perguntar(texto) {
    const resposta = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: texto, history: historico }),
    });
    if (!resposta.ok) {
      throw new Error("O servidor respondeu com erro " + resposta.status);
    }
    return await resposta.json();
  }

  async function enviar(texto) {
    texto = texto.trim();
    if (!texto || aguardando) {
      return;
    }

    aguardando = true;
    botaoEnviar.disabled = true;
    sugestoes.hidden = true; // a barra some enquanto esperamos a resposta
    adicionarMensagem(texto, "user");
    campo.value = "";
    const digitando = mostrarDigitando();

    try {
      const dados = await perguntar(texto);
      guardarNoHistorico("user", texto);
      guardarNoHistorico("assistant", dados.reply);
      digitando.remove();
      const balao = adicionarMensagem(dados.reply, "bot");
      mostrarSugestoes(dados.suggestions || []); // novas sugestões, de acordo com o assunto
      mostrarResposta(balao);
    } catch (erro) {
      console.error(erro); // detalhes técnicos aparecem no F12, aba Console
      digitando.remove();
      adicionarMensagem(
        "Não consegui responder agora. Tente novamente em instantes.",
        "bot",
        "oc-msg--erro"
      );
      mostrarSugestoes(sugestoesIniciais);
    } finally {
      aguardando = false;
      botaoEnviar.disabled = false;
      campo.focus();
    }
  }

  // Enviar pelo botão ou pela tecla Enter
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); // impede a página de recarregar
    enviar(campo.value);
  });

  // Clicar numa sugestão envia o texto dela. Um único "ouvinte" na barra
  // vale para os botões atuais e para os que forem criados depois.
  sugestoes.addEventListener("click", function (evento) {
    const chip = evento.target.closest(".oc-chip");
    if (chip) {
      enviar(chip.textContent);
    }
  });

  // Botão ×: se o chat estiver dentro de um iframe, avisa a página "de fora"
  function pedirParaFechar() {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "olinda-cultural:close" }, "*");
    }
  }
  botaoFechar.addEventListener("click", pedirParaFechar);

  // Tecla Esc também fecha (o teclado fica "preso" dentro do iframe, então avisamos a página)
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
      pedirParaFechar();
    }
  });
})();