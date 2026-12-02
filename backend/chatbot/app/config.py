from pathlib import Path

# Pasta "backend/chatbot" (duas pastas acima deste arquivo)
BASE_DIR = Path(__file__).resolve().parent.parent

# Onde ficam o banco e o arquivo do esquema
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "olinda.db"
SCHEMA_PATH = BASE_DIR / "app" / "schema.sql"

# Pasta da interface do chat (frontend/chatbot/)
WIDGET_DIR = BASE_DIR.parent.parent / "frontend" / "chatbot"

# Endereços de sites autorizados a conversar com o chatbot.
# Para o navegador, 127.0.0.1 e localhost são endereços DIFERENTES,
# por isso listamos os dois. Quando o site for publicado, o endereço
# real dele será acrescentado aqui.
CORS_ORIGINS = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://127.0.0.1:8000",
    "http://localhost:8000",
]

# Limite de perguntas por visitante (identificado pelo endereço de rede)
LIMITE_PEDIDOS = 20     # no máximo 20 perguntas...
JANELA_SEGUNDOS = 60    # ...a cada 60 segundos

# ---------- IA (Google Gemini) ----------
# A chave fica no arquivo backend/.env (que NUNCA vai para o Git), assim:
#   GEMINI_API_KEY=sua-chave-aqui
# Para criar a chave (grátis): https://aistudio.google.com/apikey
import os


def _carregar_env():
    """Lê backend/.env e coloca as linhas CHAVE=valor no ambiente
    (sem sobrescrever o que já estiver definido no sistema)."""
    arquivo = BASE_DIR / ".env"
    if not arquivo.exists():
        return
    for linha in arquivo.read_text(encoding="utf-8").splitlines():
        linha = linha.strip()
        if not linha or linha.startswith("#") or "=" not in linha:
            continue
        chave, _, valor = linha.partition("=")
        os.environ.setdefault(chave.strip(), valor.strip().strip('"').strip("'"))


_carregar_env()

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
# Flash-Lite: o mais leve, com a cota grátis mais folgada. Para respostas mais
# elaboradas, troque no .env por gemini-3.6-flash (cota grátis menor).
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
# Opcional: "minimal" ou "low" deixa as respostas mais rápidas em modelos que "pensam".
GEMINI_THINKING_LEVEL = os.environ.get("GEMINI_THINKING_LEVEL", "").strip()
IA_MAX_TOKENS = 2048    # teto de cada resposta (inclui o "pensamento" interno do modelo)
IA_TIMEOUT = 20.0       # segundos esperando a IA antes de usar o plano B
IA_PAUSA_SE_LIMITE = 30  # segundos sem chamar a IA depois de estourar a cota grátis
