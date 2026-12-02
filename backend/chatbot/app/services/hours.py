from datetime import datetime
from zoneinfo import ZoneInfo

# Olinda usa o horário de Brasília/Recife (UTC-3). Não confiamos no relógio
# do computador do visitante: sempre calculamos com o fuso de Olinda.
FUSO = ZoneInfo("America/Recife")

AVISO_NAO_CONFIRMADO = (
    "Este horário foi informado ao projeto e ainda não foi confirmado em fonte "
    "oficial. Confirme antes de visitar, pois feriados e eventos podem alterá-lo."
)


def agora_em_olinda():
    """Data e hora atuais em Olinda."""
    return datetime.now(FUSO)


def _minutos(hhmm):
    """'09:30' -> 570 (minutos desde a meia-noite). Facilita comparar horas."""
    hora, minuto = hhmm.split(":")
    return int(hora) * 60 + int(minuto)


def formatar_hora(hhmm):
    """'09:00' -> '9h'  |  '11:45' -> '11h45'."""
    hora, minuto = hhmm.split(":")
    return f"{int(hora)}h" if minuto == "00" else f"{int(hora)}h{minuto}"


def _proxima_abertura(por_dia, dia_atual):
    """Procura o próximo dia (de amanhã até daqui a 7 dias) em que abre."""
    for deslocamento in range(1, 8):
        numero = (dia_atual + deslocamento) % 7
        dia = por_dia.get(numero)
        if dia and not dia["fechado"] and dia["periodos"]:
            return {
                "dia": dia["dia"],
                "hora": dia["periodos"][0]["abre"],
                "hoje": False,
                "amanha": deslocamento == 1,
            }
    return None


def _resultado(estado, mensagem, proxima, dia_de_hoje):
    confirmado = bool(dia_de_hoje) and dia_de_hoje.get("status_verificacao") == "confirmado"
    return {
        "estado": estado,  # "aberto", "fechado" ou "desconhecido"
        "mensagem": mensagem,
        "proxima_abertura": proxima,
        "confirmado": confirmado,
        "aviso": None if confirmado else AVISO_NAO_CONFIRMADO,
        "observacao": dia_de_hoje.get("observacao") if dia_de_hoje else None,
    }


def situacao(horarios, agora=None):
    """Diz se o local está aberto agora, com base na lista de horários."""
    agora = agora or agora_em_olinda()
    por_dia = {dia["dia_semana"]: dia for dia in horarios}
    hoje = por_dia.get(agora.weekday())  # segunda = 0 ... domingo = 6
    minuto_atual = agora.hour * 60 + agora.minute

    if hoje is None:
        return _resultado(
            "desconhecido", "Não tenho o horário de hoje cadastrado.", None, None
        )

    if not hoje["fechado"]:
        # 1) Está dentro de algum período? (abre <= agora < fecha)
        for periodo in hoje["periodos"]:
            if _minutos(periodo["abre"]) <= minuto_atual < _minutos(periodo["fecha"]):
                texto = f"Aberto agora, até às {formatar_hora(periodo['fecha'])}."
                return _resultado("aberto", texto, None, hoje)

        # 2) Ainda vai abrir hoje? (antes de abrir ou no intervalo de almoço)
        for periodo in hoje["periodos"]:
            if minuto_atual < _minutos(periodo["abre"]):
                proxima = {"dia": hoje["dia"], "hora": periodo["abre"], "hoje": True, "amanha": False}
                texto = f"Fechado agora. Reabre hoje às {formatar_hora(periodo['abre'])}."
                return _resultado("fechado", texto, proxima, hoje)

    # 3) Fechado o dia todo, ou já encerrou hoje: procurar o próximo dia
    proxima = _proxima_abertura(por_dia, agora.weekday())
    abertura = "Fechado hoje." if hoje["fechado"] else "Já encerrou por hoje."
    if proxima:
        quando = "amanhã" if proxima["amanha"] else proxima["dia"]
        texto = f"{abertura} Volta a abrir {quando}, às {formatar_hora(proxima['hora'])}."
    else:
        texto = f"{abertura} Não tenho a data da próxima abertura."
    return _resultado("fechado", texto, proxima, hoje)


def descrever_horarios(horarios):
    """Resume a semana em frases, juntando dias seguidos com o mesmo horário."""
    grupos = []
    for dia in sorted(horarios, key=lambda d: d["dia_semana"]):
        if dia["fechado"]:
            texto = "fechado"
        else:
            partes = [
                f"{formatar_hora(p['abre'])} às {formatar_hora(p['fecha'])}"
                for p in dia["periodos"]
            ]
            texto = " e ".join(partes)

        ultimo = grupos[-1] if grupos else None
        if ultimo and ultimo["texto"] == texto and ultimo["numero"] == dia["dia_semana"] - 1:
            ultimo["dias"].append(dia["dia"])
            ultimo["numero"] = dia["dia_semana"]
        else:
            grupos.append({"texto": texto, "dias": [dia["dia"]], "numero": dia["dia_semana"]})

    linhas = []
    for grupo in grupos:
        dias = grupo["dias"]
        if len(dias) == 7:
            nome = "todos os dias"
        elif len(dias) == 1:
            nome = dias[0]
        elif len(dias) == 2:
            nome = f"{dias[0]} e {dias[1]}"
        else:
            nome = f"{dias[0]} a {dias[-1]}"
        linhas.append(f"{nome}: {grupo['texto']}")
    return linhas