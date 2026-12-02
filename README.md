# OlindArt

Plataforma educativa dedicada à valorização dos museus, arte e patrimônio histórico de **Olinda (PE)**, combinando o site interativo **OlindArt** e o guia virtual **Olinda Cultural**.

---

## Estrutura de pastas

```text
OlindArt/
│
├── frontend/
│   ├── site/                   # Interface principal do site OlindArt
│   │   ├── index.html          # Página principal (com Bootstrap 5)
│   │   ├── css/                # Estilos do site e botão do guia virtual
│   │   ├── js/                 # Galeria 3D, fichas, dados dos museus e integração do chat
│   │   └── assets/images/      # Fotografias de Olinda e dos acervos dos museus
│   │
│   └── chatbot/                # Interface visual do widget do chatbot
│       ├── index.html          # Janela do chat exibida no iframe
│       ├── chatbot-loader.js   # Script incorporável em sites externos
│       ├── css/                # Estilos do widget de chat
│       └── js/                 # Lógica de interface do chat (/api/chat)
│
├── backend/
│   └── chatbot/                # API e processamento do chatbot (Python / FastAPI)
│       ├── app/                # Aplicação FastAPI, banco SQLite e regras de segurança
│       │   ├── routers/        # Rotas da API (/api/chat, /api/places)
│       │   └── services/       # Integração com Gemini, motor de regras e consultas
│       ├── data/               # Base de conhecimento (places.json, aliases.json) e SQLite (olinda.db)
│       ├── scripts/            # Scripts para carga e validação dos dados
│       ├── tests/              # Suíte de testes automatizados (pytest)
│       ├── requirements.txt    # Dependências Python
│       ├── .env.example        # Modelo de variáveis de ambiente
│       └── README.md           # Instruções específicas do backend
│
├── docs/                       # Guias de uso, notas técnicas e página de teste do widget
├── README.md                   # Documentação principal do projeto
└── .gitignore
```

---

## Responsabilidade de cada diretório

- **`frontend/site/`**: Interface web principal do OlindArt (HTML5, CSS3, Bootstrap 5, JavaScript puro e imagens). Responsável pela galeria 3D interativa, fichas dos museus, visualização de obras, formulário de contato e botão de acesso ao Guia Virtual.
- **`frontend/chatbot/`**: Interface visual do widget **Olinda Cultural** (carregada dentro de um `<iframe>` pelo site ou via `chatbot-loader.js`). Comunica-se com o backend por meio da rota `/api/chat`.
- **`backend/chatbot/`**: Servidor Python com **FastAPI**, responsável pelo processamento de perguntas, integração com a API do **Google Gemini**, motor de respostas por regras (fallback), gerenciamento do banco **SQLite** (`data/olinda.db`), limitação de taxa e testes automatizados.
- **`docs/`**: Documentação de apoio (`COMECE-AQUI.txt`, `SITE-LEIA-ME.md`, `IMAGENS-LEIA-ME.txt`) e página de demonstração (`site-teste.html`).

---

## Como executar o projeto

### 1. Backend do Chatbot (`backend/chatbot/`)

No terminal (Windows PowerShell):

```powershell
cd backend/chatbot
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

*(Opcional)* Para habilitar respostas com IA do Google Gemini, copie `.env.example` para `.env` dentro de `backend/chatbot/` e defina `GEMINI_API_KEY`. Sem a chave, o chatbot utiliza automaticamente o motor de regras local.

Inicie o servidor:

```powershell
uvicorn app.main:app --reload
```

- API e verificação de saúde: `http://127.0.0.1:8000/api/health`
- Widget do chatbot isolado: `http://127.0.0.1:8000/widget/`

### 2. Frontend do Site (`frontend/site/`)

Em outro terminal, a partir da raiz do projeto:

```powershell
cd frontend/site
python -m http.server 5500
```

Acesse `http://127.0.0.1:5500/` no navegador (ou utilize a extensão **Live Server** do VS Code apontando para `frontend/site/index.html`).

### 3. Testes e validação do banco (`backend/chatbot/`)

Com o ambiente virtual ativo em `backend/chatbot/`:

```powershell
python -m scripts.check_data
pytest
```
