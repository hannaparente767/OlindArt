from datetime import datetime

from app.services import queries
from app.services.hours import FUSO
from app.services.responder import responder

LOCAIS = queries.todos_os_locais()


def pergunta(texto, dia=7, hora=15, minuto=0):
    """Faz a pergunta como se fosse dia/11/2026 (07 = sábado), no horário dado."""
    agora = datetime(2026, 11, dia, hora, minuto, tzinfo=FUSO)
    return responder(texto, locais=LOCAIS, agora=agora)


def test_mamulengo_fecha_aos_sabados():
    r = pergunta("O Museu do Mamulengo abre aos sábados?")
    assert "fica fechado aos sábados" in r


def test_horario_do_mosteiro_tem_intervalo():
    r = pergunta("Qual é o horário de funcionamento do Mosteiro de São Bento?")
    assert "9h às 11h45 e 14h às 17h" in r


def test_quais_fecham_na_segunda():
    r = pergunta("Quais locais fecham na segunda-feira?")
    assert "Mamulengo" in r and "Arte Sacra" in r and "Regional" in r
    assert "Mosteiro" not in r and "Convento" not in r and "Catedral" not in r


def test_museus_no_domingo():
    r = pergunta("Quais museus posso visitar no domingo?")
    assert "Arte Sacra" in r and "Contemporânea" in r
    assert "Mamulengo" not in r


def test_qual_museu_esta_aberto_hoje_a_tarde():
    r = pergunta("Qual museu está aberto hoje?", hora=15)
    assert "Abertos agora" in r and "Contemporânea" in r
    assert "Mosteiro" not in r  # a pergunta é só sobre museus


def test_a_noite_nada_esta_aberto():
    r = pergunta("O que está aberto hoje?", hora=21, minuto=17)
    assert "nenhum dos locais cadastrados está aberto" in r


def test_mosteiro_no_intervalo_de_almoco():
    r = pergunta("O Mosteiro de São Bento está aberto agora?", hora=12, minuto=30)
    assert "Fechado agora" in r and "14h" in r


def test_historia_do_mosteiro():
    assert "1586" in pergunta("Qual é a importância histórica do Mosteiro de São Bento?")


def test_historia_sem_dados_nao_inventa():
    assert "Ainda não tenho a história" in pergunta("Conte a história do Museu Regional")


def test_endereco_tem_mapa():
    r = pergunta("Onde fica o Convento de São Francisco?")
    assert "Rua de São Francisco, 280" in r and "google.com/maps" in r


def test_recomendacao_por_interesse():
    r = pergunta("Gosto de arte. Quais museus você recomenda?")
    assert "Arte Sacra" in r and "Contemporânea" in r
    assert "Convento" not in r  # o convento não é museu


def test_lugares_historicos():
    r = pergunta("Quais lugares históricos posso conhecer em Olinda?")
    assert "Mosteiro" in r and "Catedral" in r


def test_historia_da_cidade():
    assert "1535" in pergunta("História de Olinda")


def test_saudacao_e_pergunta_desconhecida():
    assert "guia virtual" in pergunta("Oi!")
    assert "Não entendi" in pergunta("asdfgh qwerty")