from app.services import queries
from app.services.responder import responder
from app.services.sugestoes import GERAIS, sugerir

LOCAIS = queries.todos_os_locais()


def test_sobre_um_local_sugere_o_que_ainda_nao_foi_perguntado():
    s = sugerir("Qual o horário do Mosteiro de São Bento?", LOCAIS)
    assert "História: Mosteiro de São Bento" in s
    assert "Endereço: Mosteiro de São Bento" in s
    assert "Horários: Mosteiro de São Bento" not in s
    assert len(s) <= 4


def test_sem_local_usa_as_perguntas_gerais():
    assert sugerir("Oi!", LOCAIS) == GERAIS[:4]


def test_nao_repete_a_pergunta_feita():
    assert "O que está aberto hoje?" not in sugerir("O que está aberto hoje?", LOCAIS)


def test_toda_sugestao_gera_uma_resposta_util():
    # Cada botão sugerido tem que ser entendido pelo chatbot (nunca cair em "não entendi")
    for local in LOCAIS:
        for botao in sugerir(f"Conte sobre {queries.nome_curto(local)}", LOCAIS, maximo=10):
            assert not responder(botao, locais=LOCAIS).startswith("Não entendi"), botao