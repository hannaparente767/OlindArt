import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger("olinda")

# Mensagens em português para os erros "de fábrica" do FastAPI
MENSAGENS_PADRAO = {
    "Not Found": "Endereço não encontrado.",
    "Method Not Allowed": "Este endereço não aceita esse tipo de pedido.",
}


def registrar_tratadores(app: FastAPI):
    """Faz TODOS os erros da API saírem no mesmo formato: {"erro": "mensagem"}."""

    @app.exception_handler(StarletteHTTPException)
    async def tratar_erro_http(request: Request, exc: StarletteHTTPException):
        mensagem = MENSAGENS_PADRAO.get(str(exc.detail), str(exc.detail))
        return JSONResponse(
            status_code=exc.status_code,
            content={"erro": mensagem},
            headers=exc.headers,
        )

    @app.exception_handler(RequestValidationError)
    async def tratar_pedido_invalido(request: Request, exc: RequestValidationError):
        return JSONResponse(
            status_code=422,
            content={"erro": "Não consegui entender o pedido. Envie uma pergunta com 1 a 500 caracteres."},
        )

    @app.exception_handler(Exception)
    async def tratar_erro_inesperado(request: Request, exc: Exception):
        # O detalhe técnico vai só para o registro (log), nunca para o visitante.
        logger.exception("Erro inesperado em %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=500,
            content={"erro": "Ocorreu um erro interno. Tente novamente em instantes."},
        )