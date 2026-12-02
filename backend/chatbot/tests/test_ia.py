import io
import urllib.error

import pytest

from app.services import ia
from app.services.queries import todos_os_locais


def resposta_do_gemini(texto):
    return {"candidates": [{"content": {"parts": [{"text": texto}]}}]}


@pytest.fixture
def ia_ligada(monkeypatch):
    """IA ligada com um Gemini falso (sem internet). Guarda os pedidos recebidos."""
    monkeypatch.setattr(ia, "GEMINI_API_KEY", "chave-de-teste")

    class Falso:
        pedidos = []
        resposta = resposta_do_gemini("Resposta da IA")
        erro = None

    def chamar(corpo):
        Falso.pedidos.append(corpo)
        if Falso.erro:
            raise Falso.erro
        return Falso.resposta

    Falso.pedidos = []
    monkeypatch.setattr(ia, "_chamar_gemini", chamar)
    return Falso


def test_sem_chave_a_ia_fica_desligada():
    assert ia.ia_ativa() is False
    assert ia.responder_com_ia("oi", []) is None


def test_prompt_traz_regras_locais_e_hora():
    locais = todos_os_locais()
    sistema = ia.montar_sistema(locais)
    assert "Olinda Cultural" in sistema
    assert locais[0]["nome"] in sistema
    assert "situacao_agora" in sistema
    assert "Agora em Olinda" in sistema


def test_responde_com_o_texto_da_ia(ia_ligada):
    resposta = ia.responder_com_ia("Conte a história do mosteiro", todos_os_locais())
    assert resposta == "Resposta da IA"
    corpo = ia_ligada.pedidos[0]
    assert corpo["contents"][-1] == {"role": "user", "parts": [{"text": "Conte a história do mosteiro"}]}
    assert "Olinda Cultural" in corpo["systemInstruction"]["parts"][0]["text"]


def test_ignora_o_pensamento_interno(ia_ligada):
    ia_ligada.resposta = {"candidates": [{"content": {"parts": [
        {"text": "raciocínio interno", "thought": True},
        {"text": "Resposta final"},
    ]}}]}
    assert ia.responder_com_ia("oi", todos_os_locais()) == "Resposta final"


def test_resposta_bloqueada_ou_vazia_devolve_none(ia_ligada):
    ia_ligada.resposta = {"promptFeedback": {"blockReason": "SAFETY"}}
    assert ia.responder_com_ia("oi", todos_os_locais()) is None
    ia_ligada.resposta = {"candidates": [{"content": {"parts": []}}]}
    assert ia.responder_com_ia("oi", todos_os_locais()) is None


def test_erro_generico_devolve_none(ia_ligada):
    ia_ligada.erro = RuntimeError("API fora do ar")
    assert ia.responder_com_ia("oi", todos_os_locais()) is None


def test_cota_esgotada_pausa_a_ia(ia_ligada):
    ia_ligada.erro = urllib.error.HTTPError("http://x", 429, "Too Many", {}, io.BytesIO(b""))
    assert ia.responder_com_ia("oi", todos_os_locais()) is None
    # na pausa, nem tenta chamar de novo
    ia_ligada.erro = None
    antes = len(ia_ligada.pedidos)
    assert ia.responder_com_ia("oi", todos_os_locais()) is None
    assert len(ia_ligada.pedidos) == antes


def test_historico_alterna_papeis_e_comeca_pelo_usuario():
    historico = [
        {"role": "assistant", "content": "Olá!"},          # começa pelo guia: descartado
        {"role": "user", "content": "Fale do MAC"},
        {"role": "assistant", "content": "O MAC é..."},
        {"role": "user", "content": "e ele abre hoje?"},   # sem resposta: substituído
    ]
    msgs = ia._montar_mensagens("quanto custa?", historico)
    assert [m["role"] for m in msgs] == ["user", "assistant", "user"]
    assert msgs[-1]["content"] == "quanto custa?"


def test_gemini_chama_o_guia_de_model(ia_ligada):
    historico = [
        {"role": "user", "content": "Fale do MAC"},
        {"role": "assistant", "content": "O MAC é..."},
    ]
    ia.responder_com_ia("e o preço?", todos_os_locais(), historico)
    papeis = [c["role"] for c in ia_ligada.pedidos[0]["contents"]]
    assert papeis == ["user", "model", "user"]


def test_rota_usa_a_ia_quando_ligada(ia_ligada):
    from fastapi.testclient import TestClient

    from app.main import app

    r = TestClient(app).post("/api/chat", json={"message": "oi", "history": []})
    assert r.status_code == 200
    assert r.json()["reply"] == "Resposta da IA"


def test_rota_volta_ao_chatbot_de_regras_se_a_ia_falha(ia_ligada):
    from fastapi.testclient import TestClient

    from app.main import app

    ia_ligada.erro = RuntimeError("falhou")
    r = TestClient(app).post("/api/chat", json={"message": "oi"})
    assert r.status_code == 200
    assert "guia virtual" in r.json()["reply"]
