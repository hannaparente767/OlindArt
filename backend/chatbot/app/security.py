import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

from app.config import JANELA_SEGUNDOS, LIMITE_PEDIDOS


class LimitadorDePedidos:
    """Permite no máximo `limite` pedidos por visitante a cada `janela` segundos."""

    def __init__(self, limite, janela, relogio=time.monotonic):
        self.limite = limite
        self.janela = janela
        self.relogio = relogio  # pode ser trocado nos testes
        self.historico = defaultdict(deque)  # visitante -> horários dos pedidos recentes

    def permitir(self, visitante):
        """True se o pedido pode passar; False se o visitante passou do limite."""
        agora = self.relogio()
        self._limpar(agora)
        fila = self.historico[visitante]
        while fila and agora - fila[0] >= self.janela:
            fila.popleft()  # esquece pedidos antigos, fora da janela
        if len(fila) >= self.limite:
            return False
        fila.append(agora)
        return True

    def _limpar(self, agora):
        """Evita crescer sem limite: esquece visitantes que sumiram há tempos."""
        if len(self.historico) < 5000:
            return
        for visitante in list(self.historico):
            fila = self.historico[visitante]
            if not fila or agora - fila[-1] >= self.janela:
                del self.historico[visitante]


limitador = LimitadorDePedidos(LIMITE_PEDIDOS, JANELA_SEGUNDOS)


def limitar_pedidos(request: Request):
    """Dependência do FastAPI: recusa o pedido (429) se o visitante exagerou."""
    visitante = request.client.host if request.client else "desconhecido"
    if not limitador.permitir(visitante):
        raise HTTPException(
            status_code=429,
            detail="Muitas perguntas em pouco tempo. Aguarde alguns segundos e tente de novo.",
            headers={"Retry-After": str(JANELA_SEGUNDOS)},
        )