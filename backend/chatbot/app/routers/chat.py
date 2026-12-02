import logging
import re
import time

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.security import limitar_pedidos
from app.services import ia, queries
from app.services.responder import FALLBACK, responder
from app.services.sugestoes import sugerir

logger = logging.getLogger("olinda.chat")

# Todas as rotas deste arquivo começam com /api
router = APIRouter(prefix="/api")

# Caracteres de controle invisíveis (menos quebra de linha e tabulação)
CONTROLE = re.compile(r"[\x00-\x08\x0b-\x1f\x7f]")


class Turno(BaseModel):
    """Uma fala anterior da conversa (para a IA entender \"e ele abre hoje?\")."""
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(max_length=2000)


class ChatRequest(BaseModel):
    """O que o chat envia: um texto de 1 a 500 caracteres e, opcionalmente,
    as últimas falas da conversa."""
    message: str = Field(min_length=1, max_length=500)
    history: list[Turno] = Field(default_factory=list, max_length=20)


class ChatResponse(BaseModel):
    """O que o backend devolve: a resposta e as próximas perguntas sugeridas."""
    reply: str
    suggestions: list[str] = []


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(limitar_pedidos)])
def chat(pedido: ChatRequest):
    texto = CONTROLE.sub("", pedido.message).strip()
    if not texto:
        raise HTTPException(status_code=400, detail="A mensagem está vazia.")

    inicio = time.perf_counter()
    locais = queries.todos_os_locais()  # lemos o banco uma vez só por pergunta
    historico = [t.model_dump() for t in pedido.history]
    # 1º tenta a IA; se ela não estiver configurada ou falhar, usa o chatbot de regras.
    resposta = ia.responder_com_ia(texto, locais, historico)
    usou_ia = resposta is not None
    if not usou_ia:
        resposta = responder(texto, locais=locais)
    sugestoes = sugerir(texto, locais)
    duracao_ms = (time.perf_counter() - inicio) * 1000

    # Registramos só o tamanho da pergunta, não o texto: o visitante pode ter
    # digitado dados pessoais, e não precisamos guardá-los.
    logger.info(
        "pergunta com %d caracteres | ia=%s | entendida=%s | %.0f ms",
        len(texto), usou_ia, resposta != FALLBACK, duracao_ms,
    )
    return ChatResponse(reply=resposta, suggestions=sugestoes)