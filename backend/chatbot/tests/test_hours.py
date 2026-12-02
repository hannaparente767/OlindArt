from datetime import datetime

from app.services.hours import FUSO, descrever_horarios, situacao

NOMES = [
    "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira",
    "sexta-feira", "sábado", "domingo",
]


def montar(semana):
    """semana: lista de 7 itens. [] = fechado; ou lista de (abre, fecha)."""
    return [
        {
            "dia_semana": i,
            "dia": NOMES[i],
            "fechado": len(periodos) == 0,
            "periodos": [{"abre": a, "fecha": f} for a, f in periodos],
            "status_verificacao": "fornecido_pelo_usuario",
            "observacao": None,
        }
        for i, periodos in enumerate(semana)
    ]


def em(dia, hora, minuto=0, mes=11):
    return datetime(2026, mes, dia, hora, minuto, tzinfo=FUSO)


# 07/11/2026 é sábado; 06/11 é sexta; 08/11 é domingo; 09/11 é segunda.
INTEGRAL = [("09:00", "17:00")]
SAO_BENTO = montar([[("09:00", "11:45"), ("14:00", "17:00")]] * 7)
MAMULENGO = montar([[], INTEGRAL, INTEGRAL, INTEGRAL, INTEGRAL, [], []])
MAC = montar([[], INTEGRAL, INTEGRAL, INTEGRAL, INTEGRAL, [("14:00", "17:00")], [("10:00", "13:00")]])


def test_aberto_de_manha():
    r = situacao(SAO_BENTO, em(7, 10))
    assert r["estado"] == "aberto"
    assert "11h45" in r["mensagem"]


def test_intervalo_de_almoco_conta_como_fechado():
    r = situacao(SAO_BENTO, em(7, 12, 30))
    assert r["estado"] == "fechado"
    assert r["proxima_abertura"]["hoje"] is True
    assert r["proxima_abertura"]["hora"] == "14:00"


def test_depois_de_encerrar_abre_no_dia_seguinte():
    r = situacao(SAO_BENTO, em(7, 18))
    assert r["estado"] == "fechado"
    assert r["proxima_abertura"]["dia"] == "domingo"
    assert "amanhã" in r["mensagem"]


def test_exatamente_na_hora_de_fechar_ja_esta_fechado():
    assert situacao(MAMULENGO, em(6, 17))["estado"] == "fechado"


def test_exatamente_na_hora_de_abrir_ja_esta_aberto():
    assert situacao(MAMULENGO, em(6, 9))["estado"] == "aberto"


def test_sabado_fechado_proxima_abertura_na_terca():
    r = situacao(MAMULENGO, em(7, 10))
    assert r["estado"] == "fechado"
    assert r["proxima_abertura"]["dia"] == "terça-feira"
    assert r["proxima_abertura"]["hora"] == "09:00"


def test_domingo_com_horario_proprio():
    assert situacao(MAC, em(8, 12))["estado"] == "aberto"


def test_segunda_cedo_museu_fechado():
    r = situacao(MAC, em(9, 8))
    assert r["estado"] == "fechado"
    assert r["proxima_abertura"]["dia"] == "terça-feira"


def test_sem_informacao_do_dia():
    assert situacao([], em(7, 10))["estado"] == "desconhecido"


def test_aviso_de_horario_nao_confirmado():
    assert situacao(SAO_BENTO, em(7, 10))["aviso"] is not None


def test_descricao_mamulengo():
    assert descrever_horarios(MAMULENGO) == [
        "segunda-feira: fechado",
        "terça-feira a sexta-feira: 9h às 17h",
        "sábado e domingo: fechado",
    ]


def test_descricao_todos_os_dias_com_intervalo():
    assert descrever_horarios(SAO_BENTO) == ["todos os dias: 9h às 11h45 e 14h às 17h"]