# Backend do Chatbot — Olinda Cultural

API FastAPI, banco de dados SQLite, base de conhecimento e integração com Google Gemini para o Guia Virtual do projeto **OlindArt**.

## Como executar

Entre na pasta do backend:

```bash
cd backend/chatbot
```

Crie e ative o ambiente virtual (Windows PowerShell):

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

(Linux/macOS):

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Inicie o servidor:

```bash
uvicorn app.main:app --reload
```

O servidor ficará disponível em `http://127.0.0.1:8000` e entregará a interface do widget (`frontend/chatbot/`) em `http://127.0.0.1:8000/widget/`.

## IA (Google Gemini, plano grátis)

1. Crie uma chave em https://aistudio.google.com/apikey
2. Copie `.env.example` para `.env` dentro de `backend/chatbot/` e preencha:
   ```env
   GEMINI_API_KEY=sua-chave
   ```
3. Reinicie o servidor.

Sem chave, ou se o Gemini falhar ou esgotar a cota grátis, o chatbot de regras (`app/services/responder.py`) responde normalmente no lugar.

Opcionais no `.env`: `GEMINI_MODEL` (padrão `gemini-3.5-flash-lite`) e `GEMINI_THINKING_LEVEL` (ex.: `low`).

## Banco de dados e testes

Para recriar/atualizar o banco SQLite a partir de `data/places.json`:

```bash
python -m scripts.load_knowledge
python -m scripts.check_data
```

Para executar a suíte de testes:

```bash
pytest
```
