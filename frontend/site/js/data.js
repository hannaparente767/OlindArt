/* ==========================================================================
   OlindArt — DADOS DOS MUSEUS E ESPAÇOS CULTURAIS (único arquivo a editar)
   --------------------------------------------------------------------------
   Para atualizar textos, imagens ou obras, mexa SOMENTE aqui. A lógica de
   abertura, o carrossel e a galeria (js/script.js) leem estes dados.

   Campos de cada espaço
     id        identificador curto (sem espaços)
     n         nome completo exibido
     type      tipo (ex.: "Museu de arte")
     loc       localização exibida
     image     IMAGEM PRINCIPAL (carrossel + apresentação). Pode apontar para uma das obras.
               Sem imagem → aparece um espaço reservado "imagem ilustrativa".
     imagePos  (opcional) enquadramento da imagem principal, ex.: "50% 30%"
     desc      descrição introdutória.   Vazio → aparece "texto pendente de edição".
     hist      texto complementar.       Vazio → aparece "texto pendente de edição".
     works     lista de OBRAS (botão "Obras"). Lista vazia → o botão não aparece.
        img    caminho da imagem da obra
        title  título (aqui, títulos provisórios descritivos — ver "pendente")
        text   descrição curta. Vazio → "descrição pendente de edição".
        alt    texto alternativo (o que se vê na foto)
     addr, hours, price, acc    informações práticas (vazio → "Não confirmado — consulte os canais oficiais").
     sources   lista de {label,url} com as fontes públicas conferidas (aparecem como links na ficha).
     checked   data da última conferência das informações.
     worksNote texto exibido no rodapé da galeria de obras (ex.: aviso de títulos provisórios).
     credit    (opcional) crédito das fotos.
     rn, d, tone   apenas layout do carrossel: proporção do cartão, profundidade, cor do espaço reservado.
   ========================================================================== */
const OFICIAL = 'Não confirmado — consulte os canais oficiais.';
const FACT_ROWS = [['Endereço','addr'],['Horários','hours'],['Entrada','price'],['Acessibilidade','acc'],['Fontes','sources'],['Conferido em','checked']];
const IMG = 'assets/images/';
const CHECKED = '07/11/2026 (fontes públicas; horários e valores podem mudar — confirme antes de visitar)';

/* Somente espaços com conteúdo desenvolvido (imagens, informações e obras). */
const SPACES = [
 {id:'mac-pe',n:'Museu de Arte Contemporânea de Pernambuco (MAC-PE)',type:'Museu de arte',loc:'Olinda · Varadouro',rn:1.33,d:1.15,tone:'ph--o',
  image:IMG+'mac-pe/obra-5.jpg',
  desc:'Inaugurado em 23 de dezembro de 1966, o MAC-PE guarda um dos acervos mais importantes de arte moderna e contemporânea do país, formado a partir da doação de parte da coleção do embaixador Assis Chateaubriand ao Estado.',
  hist:'Funciona no antigo Aljube de Olinda, edifício colonial que abrigou uma prisão eclesiástica e, mais tarde, a cadeia pública. Fechado desde 2016 para restauro, o museu reabriu ao público em 30 de junho de 2026, com exposições de longa duração.',
  addr:'Rua 13 de Maio, 149 — Varadouro, Olinda (PE)',
  hours:'Terça a sexta, 9h às 17h · sábados e domingos, 14h às 17h',
  price:'Gratuita',
  acc:'Elevador instalado no restauro (informado na reabertura, jun/2026)',
  checked:CHECKED,
  sources:[
   {label:'Revista Continente — reabertura, endereço, horários e gratuidade (30/06/2026)',url:'https://revistacontinente.com.br/secoes/reportagem/fechado-ha-10-anos-mac-pe-e-reaberto-com-exposicoes'},
   {label:'Portal Cultura PE (Fundarpe) — história do museu',url:'https://www.cultura.pe.gov.br/canal/espacosculturais/conheca-o-museu-de-arte-contemporanea-de-pernambuco/'}],
  worksNote:'Registros fotográficos encontrados neste museu. Títulos oficiais, autoria, datas e técnicas não foram confirmados — consulte o museu.',
  works:[
   {img:IMG+'mac-pe/obra-1.jpg',title:'Cena de rua com bonde',text:'Pintura de uma rua movimentada, com bonde, casarios, postes e transeuntes; uma placa na fachada lê “Caldo de cana”. Autoria e data: não confirmadas.',alt:'Pintura de uma rua movimentada com um bonde, casarios, postes e pessoas'},
   {img:IMG+'mac-pe/obra-2.jpg',title:'Retrato de mulher de perfil',text:'Retrato de perfil de uma mulher de cabelos ruivos e adorno na cabeça, em moldura de madeira e dourado. Autoria e data: não confirmadas.',alt:'Pintura de uma mulher de perfil com cabelos ruivos e adorno na cabeça, em moldura de madeira'},
   {img:IMG+'mac-pe/obra-3.jpg',title:'Trabalhadores com tijolos',text:'Cena de trabalho com fileiras de tijolos e um burro ao lado direito. Autoria e data: não confirmadas.',alt:'Pintura de trabalhadores entre fileiras de tijolos, com um burro ao lado direito'},
   {img:IMG+'mac-pe/obra-4.jpg',title:'Desenho de casario com palmeiras',text:'Desenho a tinta sobre papel, em passe-partout, com casas e palmeiras vistas do alto; traz anotação manuscrita com a data 26/1/59. Autoria: não confirmada.',alt:'Desenho a tinta sobre papel de casas e palmeiras vistas do alto'},
   {img:IMG+'mac-pe/obra-5.jpg',title:'Festa de Iemanjá (inscrição na pintura)',text:'Cena noturna à beira-mar, com muitas pessoas de branco, flores e velas. A própria pintura traz a inscrição “Festa de Iemanjá – Brasil”, uma assinatura e o ano 1966 (leitura feita na foto). Confirme a autoria com o museu.',alt:'Pintura de muitas pessoas em uma praia vermelha, sob uma lua cheia'}]},

 {id:'mamulengo',n:'Museu do Mamulengo — Espaço Tiridá',type:'Museu de cultura popular',loc:'Olinda · Varadouro',rn:1.5,d:.75,tone:'ph--t',
  image:IMG+'mamulengo/obra-2.jpg',
  desc:'Inaugurado em 1994, é apontado pela Prefeitura de Olinda como o primeiro museu de bonecos populares (mamulengos) do Brasil e da América Latina.',
  hist:'O acervo nasceu na década de 1970, a partir do grupo Mamulengo Só-riso, e hoje reúne mais de 2 mil bonecos. O nome do espaço vem do Professor Tiridá, boneco criado pelo Mestre Ginu.',
  addr:'Mercado Eufrásio Barbosa — Largo do Varadouro / Av. Dr. Joaquim Nabuco, s/n, Varadouro, Olinda (PE)',
  hours:'Terça a sábado, 9h às 17h (informação da Prefeitura de Olinda, 2023)',
  price:'Gratuita, com contribuição voluntária (informação da Prefeitura de Olinda, 2021)',
  checked:CHECKED,
  sources:[
   {label:'Prefeitura de Olinda — funcionamento e endereço (17/05/2023)',url:'https://olinda.pe.gov.br/noticias/dia-internacional-dos-museus-e-celebrado-com-uma-nova-exposicao-no-museu-do-mamulengo-de-olinda'},
   {label:'Prefeitura de Olinda — reabertura e gratuidade (2021)',url:'https://olinda.pe.gov.br/museu-do-mamulengo-espaco-tirida-esta-reaberto-ao-publico/?pdf=85818'},
   {label:'Prefeitura de Olinda — 20 anos do museu e origem do acervo',url:'https://olinda.pe.gov.br/museu-do-mamulengo-comemora-20-anos-de-historia-em-olinda/?pdf=27697'}],
  worksNote:'Registros fotográficos encontrados neste museu. Nomes dos bonecos, mestres e datas não foram confirmados — consulte o museu.',
  works:[
   {img:IMG+'mamulengo/obra-1.jpg',title:'Bonecos de braços abertos',text:'Três bonecos de luva, em pé e de braços abertos, sobre um tecido florido. À direita, parte de uma placa com a palavra “Professor”. Identificação dos bonecos: não confirmada.',alt:'Três bonecos de mamulengo em pé, de braços abertos, sobre um tecido florido'},
   {img:IMG+'mamulengo/obra-2.jpg',title:'Vista geral do acervo',text:'Sala com muitos bonecos coloridos em prateleiras e sobre um pedestal, ao lado de uma faixa de tecido florido.',alt:'Sala com muitos bonecos coloridos em prateleiras e sobre um pedestal'},
   {img:IMG+'mamulengo/obra-3.jpg',title:'Bonecos — etiqueta “Mestre Saúba”',text:'Três bonecos de terno e chapéu-coco. A etiqueta à frente deles diz “Boneco — Mestre Saúba”.',alt:'Três bonecos de terno e chapéu-coco; a etiqueta na foto diz “Boneco / Mestre Saúba”'},
   {img:IMG+'mamulengo/obra-4.jpg',title:'Cabeça de boi',text:'Cabeça de boi marrom, de chifres amarelos, sobre uma faixa de tecido florido. Identificação: não confirmada.',alt:'Cabeça de boi marrom com chifres amarelos, acima de uma faixa de tecido florido'},
   {img:IMG+'mamulengo/obra-5.jpg',title:'Bonecos de chapéu, alguns a cavalo',text:'Grupo de bonecos de chapéu e roupas em tom de caqui; vários estão montados em cavalos pretos. Identificação: não confirmada.',alt:'Grupo de bonecos com chapéus; vários estão montados em cavalos pretos'}]},

 {id:'museu-regional',n:'Museu Regional de Olinda',type:'Museu histórico',loc:'Olinda · Amparo',rn:1,d:1.05,tone:'',
  image:IMG+'museu-regional/obra-5.jpg',
  desc:'Instalado em um solar colonial do século XVIII, guarda mobiliário, louças, pratarias e arte sacra.',
  hist:'Inaugurado em 1935, integra a rede de museus administrada pelo Governo de Pernambuco (Fundarpe).',
  addr:'Rua do Amparo, 128 — Amparo, Olinda (PE)',
  hours:'Terça a sexta, 9h às 17h · sábados e domingos, a partir das 14h (encerra às 16h segundo o Diario de Pernambuco, ago/2026; às 17h segundo o cadastro do Ibram) · segunda-feira fechado',
  price:'Gratuita',
  checked:CHECKED,
  sources:[
   {label:'Ibram — cadastro Visite os Museus (endereço, horários, gratuidade)',url:'https://visite.museus.gov.br/instituicoes/museu-regional-de-olinda/'},
   {label:'Diario de Pernambuco — horários e gratuidade (ago/2026)',url:'https://www.diariodepernambuco.com.br/viver/2026/08/11721039-artista-visual-lu-ferreira-leva-pinturas-inspiradas-no-frevo-ao-museu-regional-de-olinda.html'}],
  worksNote:'Registros fotográficos associados a este espaço. Títulos oficiais, autoria, datas e correspondência exata com o acervo devem ser confirmados junto ao museu.',
  works:[
   {img:IMG+'museu-regional/obra-1.jpg',title:'Travessa de louça verde e branca',text:'Travessa oval de louça com decoração floral em verde sobre fundo branco. Origem e data: não confirmadas.',alt:'Travessa oval de louça com decoração floral em verde e branco'},
   {img:IMG+'museu-regional/obra-2.jpg',title:'Jarro e bacia azuis e brancos',text:'Jarro e bacia de louça branca com decoração floral em azul. Origem e data: não confirmadas.',alt:'Jarro e bacia de louça branca com decoração floral em azul'},
   {img:IMG+'museu-regional/obra-3.jpg',title:'Urna de metal com torneira',text:'Recipiente de metal com tampa, duas alças e torneira, sobre base quadrada com pés esféricos. Origem e data: não confirmadas.',alt:'Recipiente de metal com tampa, duas alças e torneira, sobre base quadrada'},
   {img:IMG+'museu-regional/obra-4.jpg',title:'Travessa de louça com figuras',text:'Travessa octogonal pintada à mão, com um homem e uma mulher em uma paisagem; há uma marca pintada sob a cena que parece indicar “Quimper”. Origem e data: não confirmadas.',alt:'Travessa octogonal de louça pintada com um homem e uma mulher em uma paisagem'},
   {img:IMG+'museu-regional/obra-5.jpg',title:'Relevo em madeira com figura alada',text:'Relevo circular em madeira, com uma figura alada ao centro e moldura de flores e folhas. Origem e data: não confirmadas.',alt:'Relevo circular em madeira com uma figura alada ao centro, rodeada de flores'}]},

 {id:'arte-sacra',n:'Museu de Arte Sacra de Pernambuco',type:'Museu de arte sacra',loc:'Olinda · Alto da Sé',rn:1.25,d:1.2,tone:'ph--v',
  image:IMG+'arte-sacra/obra-5.jpg',
  desc:'Museu dedicado à arte sacra, no Alto da Sé, em um prédio histórico do século XVI. Preserva imagens, pinturas e objetos de culto — segundo a imprensa local, mais de 4 mil peças.',
  hist:'Aberto em 11 de abril de 1977, o museu nasceu de um convênio entre a Fundarpe e a Arquidiocese de Olinda e Recife. Além da arte erudita, tem uma sala de arte popular com peças do sincretismo religioso.',
  addr:'Rua Bispo Coutinho, 726 — Alto da Sé, Olinda (PE)',
  hours:'Terça a domingo, 13h às 17h (informação da Folha de Pernambuco, abr/2023)',
  price:'R$ 10 (inteira) · R$ 5 (meia-entrada) — valores de abr/2023; confirme antes da visita',
  checked:CHECKED,
  sources:[
   {label:'Folha de Pernambuco — história, horários e valores (abr/2023)',url:'https://www.folhape.com.br/cultura/museu-de-arte-sacra-de-pernambuco-celebra-46-anos/265722/'}],
  worksNote:'Registros fotográficos encontrados neste museu. Identificação das peças, autoria, época e materiais não foram confirmados — consulte o museu.',
  works:[
   {img:IMG+'arte-sacra/obra-1.jpg',title:'Escultura de frade com uma criança',text:'Escultura policromada de um frade de hábito escuro com bordas douradas, segurando uma criança nos braços. Identificação do santo, autoria e época: não confirmadas.',alt:'Escultura policromada de um frade de hábito escuro com bordas douradas, segurando uma criança'},
   {img:IMG+'arte-sacra/obra-2.jpg',title:'Escultura sobre nuvem de anjos',text:'Escultura de figura feminina de manto azul e dourado, sobre nuvens com anjos e uma meia-lua. Identificação, autoria e época: não confirmadas.',alt:'Escultura de figura feminina de manto azul e dourado sobre nuvens com anjos e meia-lua'},
   {img:IMG+'arte-sacra/obra-3.jpg',title:'Escultura com a inscrição “Sei só sei que foi assim”',text:'Escultura colorida com várias figuras e uma faixa na base com a inscrição “Sei só sei que foi assim”. Autoria e data: não confirmadas.',alt:'Escultura colorida com várias figuras e uma faixa com a inscrição “Sei só sei que foi assim”'},
   {img:IMG+'arte-sacra/obra-4.jpg',title:'Quadro sob o letreiro “Arte e Fé”',text:'Quadro emoldurado na parede, sob o letreiro “Arte e Fé”, mostrando uma figura de hábito cercada de animais. Autoria e técnica: não confirmadas.',alt:'Quadro emoldurado na parede, sob o texto “Arte e Fé”, com uma figura e animais'},
   {img:IMG+'arte-sacra/obra-5.jpg',title:'Pintura sobre madeira com mulher, criança e frade',text:'Pintura antiga sobre painéis de madeira, em moldura entalhada: uma mulher com uma criança no colo, um frade ajoelhado e ovelhas ao fundo. Autoria e época: não confirmadas.',alt:'Pintura antiga, em moldura entalhada, de uma mulher com uma criança e um frade ajoelhado'}]}
];
