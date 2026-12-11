# OlindArt 🎨

Plataforma educativa dedicada à valorização dos museus, da arte e do patrimônio histórico de **Olinda (PE)**. O projeto combina um site interativo com o guia virtual **Olinda Cultural**, proporcionando uma experiência de descoberta e acesso à cultura olindense.

## 🌐 Acesse o projeto

[OlindArt — Acesse o site](https://hannaparente767.github.io/OlindArt/)

## 📌 Sobre o projeto

O **OlindArt** tem como objetivo aproximar o público dos espaços culturais de Olinda, reunindo informações sobre museus, acervos, obras e patrimônio histórico em uma plataforma digital.

O projeto é composto por duas partes principais:

- **OlindArt:** site interativo com informações sobre os museus e espaços culturais.
- **Olinda Cultural:** guia virtual integrado ao site, que responde às dúvidas dos visitantes sobre os espaços culturais.

## ✨ Funcionalidades

### Site OlindArt
- Galeria 3D interativa.
- Fichas informativas dos museus.
- Visualização de obras e acervos.
- Fotografias de Olinda e dos espaços culturais.
- Formulário de contato.
- Interface desenvolvida com HTML, CSS, JavaScript e Bootstrap 5.

### Guia Virtual Olinda Cultural
- Chatbot integrado ao site por meio de um widget.
- Interface independente, carregada em um iframe.
- Comunicação com o backend por meio da API.
- Integração com Google Gemini para respostas com inteligência artificial.
- Motor de respostas baseado em regras como alternativa quando a IA não está disponível.

## 🛠️ Tecnologias utilizadas

| Área | Tecnologias |
|---|---|
| Frontend | HTML5, CSS3 e JavaScript |
| Framework CSS | Bootstrap 5 |
| Backend | Python e FastAPI |
| Banco de dados | SQLite |
| Inteligência artificial | Google Gemini |
| Testes | Pytest |

## 📁 Estrutura do projeto

```text
OlindArt/
│
├── frontend/
│   ├── site/
│   │   ├── index.html
│   │   ├── css/
│   │   ├── js/
│   │   └── assets/images/
│   │
│   └── chatbot/
│       ├── index.html
│       ├── chatbot-loader.js
│       ├── css/
│       └── js/
│
├── backend/
│   └── chatbot/
│       ├── app/
│       │   ├── routers/
│       │   └── services/
│       ├── data/
│       ├── scripts/
│       ├── tests/
│       ├── requirements.txt
│       ├── .env.example
│       └── README.md
│
├── docs/
├── README.md
└── .gitignore
```

### Responsabilidade dos diretórios

- **`frontend/site/`**: contém a interface principal do OlindArt, incluindo páginas, estilos, scripts, galeria 3D, fichas dos museus e integração com o guia virtual.
- **`frontend/chatbot/`**: contém a interface visual do Olinda Cultural, o widget incorporável e os arquivos responsáveis pela comunicação com a API.
- **`backend/chatbot/`**: contém a aplicação FastAPI, as rotas da API, os serviços de processamento das perguntas, a integração com Gemini, o banco SQLite e os testes automatizados.
- **`docs/`**: reúne documentos de apoio, instruções de uso e a página de demonstração do widget.

## 🚀 Como executar o projeto localmente

### Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- [Python](https://www.python.org/downloads/)
- [Visual Studio Code](https://code.visualstudio.com/)
- Navegador web.

### 1. Executando o backend

Abra o terminal na raiz do projeto e acesse a pasta do backend:

```powershell
cd backend/chatbot
```

Crie um ambiente virtual:

```powershell
python -m venv .venv
```

Ative o ambiente virtual:

```powershell
.venv\Scripts\Activate.ps1
```

Instale as dependências:

```powershell
pip install -r requirements.txt
```

#### Configuração da inteligência artificial (opcional)

Para habilitar as respostas com inteligência artificial do Google Gemini:

1. Copie o arquivo `.env.example`.
2. Renomeie a cópia para `.env`.
3. Configure a variável `GEMINI_API_KEY` com sua chave de API.

Sem a chave, o chatbot utiliza automaticamente o motor de respostas baseado em regras locais.

#### Iniciando o servidor

Com o ambiente virtual ativado, execute:

```powershell
python -m uvicorn app.main:app --reload
```

O backend estará disponível em:

- **API e verificação de saúde:** http://127.0.0.1:8000/api/health
- **Widget do chatbot:** http://127.0.0.1:8000/widget/

Mantenha o terminal aberto enquanto estiver utilizando o chatbot.

### 2. Executando o frontend

Abra um segundo terminal na raiz do projeto e acesse:

```powershell
cd frontend/site
```

Inicie um servidor local:

```powershell
python -m http.server 5500
```

Acesse o site pelo navegador:

http://127.0.0.1:5500/

Também é possível utilizar a extensão **Live Server** do Visual Studio Code, apontando para o arquivo `frontend/site/index.html`.

### 3. Testes e validação

Para validar os dados e executar os testes automatizados, acesse a pasta do backend:

```powershell
cd backend/chatbot
```

Com o ambiente virtual ativado, execute a validação dos dados:

```powershell
python -m scripts.check_data
```

Em seguida, execute os testes:

```powershell
pytest
```

## 📚 Documentação adicional

O projeto possui materiais complementares na pasta `docs/`, incluindo:

- `COMECE-AQUI.txt`: orientações iniciais.
- `SITE-LEIA-ME.md`: informações sobre o site.
- `IMAGENS-LEIA-ME.txt`: orientações sobre as imagens.
- `site-teste.html`: página de demonstração do widget.

O backend também possui um README próprio com instruções específicas de configuração e execução.

## 🎯 Objetivo

O OlindArt busca utilizar a tecnologia como ferramenta de valorização cultural, facilitando o acesso às informações sobre os museus, a arte e o patrimônio histórico de Olinda.

---

**OlindArt — Tecnologia, arte e cultura conectadas à história de Olinda.**
