# OlindArt — detalhes dos museus, galeria de obras e correção do clique

Abra `index.html` (ou use o Live Server). Sem dependências, sem build.

## Onde editar (um só lugar)
**`js/data.js`** — nomes, imagem principal, descrições, obras (imagem, título, descrição, alt) e informações práticas de cada espaço.
Campo vazio = aparece "pendente de edição". `works: []` = o botão "Obras" não aparece. A lógica (js/script.js) não precisa ser tocada.

## Imagens
- `assets/images/<museu>/obra-N.jpg`: recortes usados no site (mesmo enquadramento dos seus PDFs, a partir dos pixels originais, sem redimensionar).
- `assets/originais/*.pdf`: os PDFs como recebidos.
- Imagem principal escolhida (troque em `image:` no data.js): Mamulengo → obra-2 (vista geral), MAC-PE → obra-5, Museu Regional → obra-5, Arte Sacra → obra-5.
- Títulos das obras são **descrições provisórias do que se vê**; autoria, datas e técnicas não foram inventadas.

## Fluxo
Cartão → ficha (apresentação: imagem, nome, descrição, "Obras") → "Obras" (grade de cartões, mesma ficha, sem fechar) → clique na obra amplia (← → e Esc) → "← Apresentação" volta → × fecha e o carrossel continua na mesma posição.

## Causa do bug "abre e fecha" e correção
Gravação analisada: a ficha abria e sumia cerca de 0,8 s depois (fim da animação), deixando o cartão em branco e o carrossel congelado.
Fragilidades corrigidas: (1) fechamento dependente de promessas de animação + clone da imagem + um único evento `close`; (2) estado "congelado" que só era desfeito nesse caminho; (3) clique na área escura fechava a ficha recém-aberta (2º clique do duplo clique) ou um clique que começou dentro; (4) nenhuma proteção contra erro na abertura.
Agora: transição CSS simples; sem clones; carrossel nunca é congelado; `restoreDetail()` idempotente (evento `close`, observador do atributo `open`, falhas); área escura só fecha com toque que começa e termina nela, depois de 600 ms e fora de duplo clique.
**Diagnóstico:** se algo ainda ocorrer, abra o site com `?debug` ou rode no console `copy(JSON.stringify(__olindartLog))` e envie o texto: ele mostra, em ordem, quem pediu cada fechamento.

## Redesenho visual (somente aparência)
Alterados: `css/style.css` (reescrito) e `index.html` (apenas a fonte do Google Fonts e `theme-color`). **`js/script.js`, `js/data.js` e todos os `id`/atributos do HTML ficaram idênticos.**
- Paleta: cobalto/turquesa, amarelo solar/ocre, coral/queimado/terracota, verde-folha sobre creme e areia (variáveis no topo do CSS).
- Tipografia: Fraunces (títulos) + DM Sans (textos). Requer internet para as fontes; sem elas usa Georgia/system-ui.
- Motivos em CSS/SVG embutido (sem imagens extras): fachadas coloniais (faixa multicolor no cabeçalho e rodapé, horizonte de casinhas), arcos (fotos do hero, sobre e ficha), padrão de azulejo discreto, flor de buganvília nos rótulos.
- Fotos de referência de Olinda enviadas por você: `assets/images/hero.jpg`, `sobre.jpg` e `contato.jpg` (usada via CSS). Origem e direitos de uso não verificados — substitua pelos arquivos com crédito/licença antes de publicar (mesmos nomes de arquivo).

## Conteúdo dos museus (pesquisa de 07/11/2026)
Ficaram somente os 4 espaços com imagens e conteúdo: MAC-PE, Museu do Mamulengo — Espaço Tiridá, Museu Regional de Olinda e Museu de Arte Sacra de Pernambuco. Mosteiro de São Bento, Convento de São Francisco, Catedral da Sé e Mercado da Ribeira foram removidos de `js/data.js` (podem voltar quando tiverem conteúdo).
Cada museu tem resumo, história, endereço, horários, entrada e **links das fontes** na ficha. O que não foi confirmado aparece como "Não confirmado — consulte os canais oficiais."
Fontes e ressalvas: veja `sources` e `worksNote` de cada espaço em `js/data.js`. Pontos de atenção: valores/horários do Museu de Arte Sacra e do Mamulengo vêm de notícias de 2021–2023; o horário de fim de semana do Museu Regional diverge entre fontes (16h × 17h).
Obras: títulos são descrições provisórias do que se vê; só foram usados nomes que aparecem escritos nas próprias fotos (ex.: etiqueta “Mestre Saúba”, inscrição “Festa de Iemanjá”).

## Alterações de JavaScript (mínimas, para esta entrega)
`js/script.js`: a ficha agora mostra `sources` como links e `worksNote`, e campos vazios aparecem como "Não confirmado…" na ordem de `FACT_ROWS`. A lógica de abertura/fechamento, o carrossel e a galeria não foram alterados.

## Guia virtual (chatbot)
Arquivos novos: `js/chatbot.js` e `css/chatbot.css`. `js/script.js`, `js/data.js` e `css/style.css` **não foram alterados**. No `index.html` entraram: o link do CSS, o botão **Guia virtual** no menu, o botão **Converse com o guia virtual** no topo da página e a tag `<script>` do chatbot (no fim do arquivo).
Qualquer elemento com o atributo `data-open-chat` abre o chat. Há também o botão redondo flutuante no canto da tela. O link `seusite/#guia-virtual` já abre o chat.

**Para funcionar, o servidor do chatbot (pasta `olinda-cultural/backend`) precisa estar ligado** (`uvicorn app.main:app --reload`). Se estiver desligado, o chat mostra "O guia virtual está indisponível agora" e o resto do site continua normal.

**Endereço do chatbot:** fica no `index.html`, na última tag `<script>`, em `data-chatbot-url`. Hoje é `http://127.0.0.1:8000` (só funciona no seu computador). Ao publicar o site, troque pelo endereço público do backend (com `https://` se o site usar https).

