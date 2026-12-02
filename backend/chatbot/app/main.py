import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import CORS_ORIGINS, WIDGET_DIR
from app.database import get_connection, init_db
from app.errors import registrar_tratadores
from app.routers import chat, places

# Registro (log): data, nível, quem escreveu e a mensagem
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Tudo antes do "yield" roda UMA vez, quando o servidor liga.
    init_db()
    yield


class StaticSemCache(StaticFiles):
    """Entrega os arquivos do chat pedindo ao navegador que sempre confira
    se existe uma versão nova (assim as suas alterações aparecem na hora)."""

    async def get_response(self, path, scope):
        resposta = await super().get_response(path, scope)
        resposta.headers["Cache-Control"] = "no-cache"
        return resposta


app = FastAPI(
    title="Olinda Cultural",
    description="API do chatbot cultural de Olinda",
    lifespan=lifespan,
)

# Todos os erros saem no formato {"erro": "mensagem"}
registrar_tratadores(app)

# Libera os sites da lista CORS_ORIGINS para usar esta API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Registra as rotas dos arquivos em routers/
app.include_router(chat.router)
app.include_router(places.router)


@app.get("/api/health")
def health():
    # Conta quantos locais existem no banco, para provar que ele está conectado.
    conn = get_connection()
    try:
        total = conn.execute("SELECT COUNT(*) AS n FROM places").fetchone()["n"]
    finally:
        conn.close()
    return {
        "status": "ok",
        "mensagem": "Olá, Olinda!",
        "locais_cadastrados": total,
    }


# Entrega a pasta "widget" em /widget/ (a interface do chat).
# Fica DEPOIS das rotas da API, para não "engolir" os endereços /api/...
app.mount("/widget", StaticSemCache(directory=WIDGET_DIR, html=True), name="widget")