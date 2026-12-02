import pytest
from fastapi.testclient import TestClient

from app import security
from app.main import app
from app.routers import chat as rota_chat
from app.security import LimitadorDePedidos

# raise_server_exceptions=False: um erro inesperado vira resposta 500, como no servidor real
cliente = TestClient(app, raise_server_exceptions=False)


@pytest.fixture(autouse=True)
def contador_zerado(monkeypatch):
    """Cada teste começa com o contador de pedidos zerado."""
    monkeypatch.setattr(security, "limitador", LimitadorDePedidos(limite=100, janela=60))


def test_chat_responde_com_texto_e_sugestoes():
    r = cliente.post("/api/chat", json={"message": "Qual museu está aberto hoje?"})
    assert r.status_code == 200
    dados = r.json()
    assert dados["reply"]
    assert isinstance(dados["suggestions"], list)


def test_mensagem_vazia_e_recusada():
    r = cliente.post("/api/chat", json={"message": ""})
    assert r.status_code == 422
    assert "erro" in r.json()


def test_mensagem_so_com_espacos_e_recusada():
    r = cliente.post("/api/chat", json={"message": "     "})
    assert r.status_code == 400
    assert r.json() == {"erro": "A mensagem está vazia."}


def test_mensagem_longa_demais_e_recusada():
    r = cliente.post("/api/chat", json={"message": "a" * 501})
    assert r.status_code == 422


def test_corpo_que_nao_e_json_e_recusado():
    r = cliente.post(
        "/api/chat", content="isto não é json", headers={"Content-Type": "application/json"}
    )
    assert r.status_code == 422
    assert "erro" in r.json()


def test_local_inexistente_usa_o_formato_padrao_de_erro():
    r = cliente.get("/api/places/xyz")
    assert r.status_code == 404
    assert r.json() == {"erro": "Local não encontrado."}


def test_endereco_inexistente():
    r = cliente.get("/api/nada")
    assert r.status_code == 404
    assert r.json() == {"erro": "Endereço não encontrado."}


def test_limite_de_pedidos(monkeypatch):
    monkeypatch.setattr(security, "limitador", LimitadorDePedidos(limite=3, janela=60))
    for _ in range(3):
        assert cliente.post("/api/chat", json={"message": "oi"}).status_code == 200
    r = cliente.post("/api/chat", json={"message": "oi"})
    assert r.status_code == 429
    assert r.headers["retry-after"] == "60"
    assert "Muitas perguntas" in r.json()["erro"]


def test_erro_inesperado_nao_vaza_detalhes(monkeypatch):
    def quebrar(*args, **kwargs):
        raise RuntimeError("segredo-interno")

    monkeypatch.setattr(rota_chat, "responder", quebrar)
    r = cliente.post("/api/chat", json={"message": "oi"})
    assert r.status_code == 500
    assert "segredo-interno" not in r.text
    assert "erro" in r.json()


def test_limitador_libera_de_novo_depois_da_janela():
    agora = [0.0]
    limitador = LimitadorDePedidos(limite=2, janela=60, relogio=lambda: agora[0])
    assert limitador.permitir("a") and limitador.permitir("a")
    assert not limitador.permitir("a")      # passou do limite
    assert limitador.permitir("b")          # outro visitante não é afetado
    agora[0] = 61
    assert limitador.permitir("a")          # a janela passou: liberado de novo