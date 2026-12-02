import re

from app.services import queries
from app.services.hours import (
    agora_em_olinda,
    descrever_horarios,
    formatar_hora,
    situacao,
)
from app.services.places import DIAS_SEMANA
from app.services.text import normalizar, tem_algum, tem_palavra

AVISO_HORARIOS = (
    "Os horários cadastrados ainda não foram confirmados em fonte oficial. "
    "Recomendo confirmar antes da visita."
)

# Como falar "no dia X" em português (segunda a sexta são femininas)
EM_DIA = {
    0: "às segundas-feiras", 1: "às terças-feiras", 2: "às quartas-feiras",
    3: "às quintas-feiras", 4: "às sextas-feiras", 5: "aos sábados", 6: "aos domingos",
}

# Palavras (já sem acento) que indicam cada dia da semana
DIAS_PALAVRAS = {
    "segunda": 0, "terca": 1, "quarta": 2, "quinta": 3,
    "sexta": 4, "sabado": 5, "domingo": 6,
}

# Palavras que revelam o interesse do visitante (o '*' vale como "começa com")
INTERESSES = {
    "arte": ["arte", "pintura*", "quadro*", "exposic*"],
    "arquitetura": ["arquitetura", "arquitetonic*", "azulejo*", "barroco"],
    "historia": ["historia", "historic*"],
    "religiao": ["religiao", "religios*", "igreja*", "sacra", "sacro"],
    "cultura_popular": ["cultura popular", "folclore", "bonecos", "artesanato", "mamulengo"],
    "museus": ["museu", "museus"],
}

TERMOS_HORARIO = [
    "horario*", "funciona*", "funcionamento", "abre", "abrem", "aberto*",
    "aberta*", "fecha*", "expediente", "que horas",
]
TERMOS_ESTADO_AGORA = ["agora", "hoje", "aberto*", "aberta*", "funcionando"]
TERMOS_HISTORIA = [
    "historia", "origem", "fundad*", "construid*", "construcao", "importancia",
    "curiosidade*", "significado",
]
TERMOS_CONTATO = [
    "endereco", "onde fica", "localizacao", "como chegar", "telefone",
    "contato", "valor", "preco", "ingresso", "entrada", "quanto custa", "mapa",
]

# Fatos sobre a cidade, conforme a Prefeitura de Olinda.
# (Na Etapa 8 isto passa para a base de conhecimento da cidade.)
HISTORIA_OLINDA = (
    "Olinda foi fundada em 12 de março de 1535 por Duarte Coelho e foi capital de "
    "Pernambuco e um importante polo econômico do Brasil Colonial. Foi invadida pelos "
    "holandeses em 1630 e incendiada no ano seguinte; a reconstrução começou em 1654, "
    "e a vila virou cidade em 1676.\n\n"
    "Em 1980 recebeu o título de Monumento Nacional e, em 14 de dezembro de 1982, o "
    "Centro Histórico foi reconhecido como Patrimônio Mundial pela UNESCO. Olinda foi "
    "a segunda cidade brasileira a receber esse título, depois de Ouro Preto.\n\n"
    "Fonte: Prefeitura de Olinda."
)

SAUDACAO = (
    "Olá! Eu sou o guia virtual de Olinda. Posso falar sobre horários, história, "
    "endereços e recomendar lugares. O que você gostaria de saber?"
)
ROTEIRO = (
    "Em breve vou montar roteiros personalizados! Por enquanto, posso dizer o que está "
    "aberto agora, contar a história de cada lugar e recomendar espaços pelo seu interesse."
)
FALLBACK = (
    "Não entendi bem a sua pergunta. Posso ajudar com horários, história, endereço e "
    "recomendações dos espaços culturais de Olinda.\n\n"
    "Por exemplo: «Qual museu está aberto hoje?» ou «Conte a história do Mosteiro de São Bento»."
)


def responder(texto, locais=None, agora=None):
    """Recebe a pergunta do visitante e devolve a resposta em texto."""
    locais = locais if locais is not None else queries.todos_os_locais()
    agora = agora or agora_em_olinda()
    t = normalizar(texto)

    if not t:
        return FALLBACK
    if _e_saudacao(t):
        return SAUDACAO

    mencionados = queries.encontrar_locais(t, locais)
    dia = _dia_mencionado(t)

    if mencionados:
        return _sobre_locais(t, mencionados, dia, agora)
    if tem_palavra(t, "historia") and tem_algum(t, ["olinda", "cidade", "unesco"]):
        return HISTORIA_OLINDA
    if tem_algum(t, ["roteiro*", "passeio*", "itinerario"]):
        return ROTEIRO
    if _pergunta_de_horario(t) or dia is not None:
        return _funcionamento_geral(t, locais, dia, agora)

    interesses = _interesses(t)
    if interesses or tem_algum(t, ["recomend*", "indic*", "sugest*"]):
        return _recomendar(interesses, locais)
    if tem_algum(t, ["lugares", "locais", "visitar", "conhecer", "pontos turisticos", "o que ver", "o que fazer"]):
        return _listar(locais)
    return FALLBACK


# ---------- reconhecimento ----------

def _e_saudacao(t):
    curto = len(t.split()) <= 4
    return curto and tem_algum(t, ["oi", "ola", "bom dia", "boa tarde", "boa noite", "e ai"])


def _dia_mencionado(t):
    for palavra, numero in DIAS_PALAVRAS.items():
        if re.search(rf"\b{palavra}s?\b", t):
            return numero
    return None


def _pergunta_de_horario(t):
    return tem_algum(t, TERMOS_HORARIO)


def _interesses(t):
    return [nome for nome, termos in INTERESSES.items() if tem_algum(t, termos)]


# ---------- respostas sobre locais específicos ----------

def _sobre_locais(t, mencionados, dia, agora):
    mencionados = mencionados[:3]
    if _pergunta_de_horario(t) or dia is not None:
        partes = [_horario_do_local(l, t, dia, agora) for l in mencionados]
        return "\n\n".join(partes) + "\n\n" + AVISO_HORARIOS
    if tem_algum(t, TERMOS_HISTORIA):
        return "\n\n".join(_historia(l) for l in mencionados)
    if tem_algum(t, TERMOS_CONTATO):
        partes = [_contato(l) for l in mencionados]
        return "\n\n".join(partes) + "\n\nContatos e valores podem mudar. Confirme antes da visita."
    partes = [_visao_geral(l) for l in mencionados]
    return (
        "\n\n".join(partes)
        + "\n\nPosso contar a história, informar horários, endereço e como chegar. O que prefere?"
    )


def _periodos(dia):
    return " e ".join(
        f"das {formatar_hora(p['abre'])} às {formatar_hora(p['fecha'])}" for p in dia["periodos"]
    )


def _horario_do_local(local, t, dia, agora):
    nome = local["nome"]
    if not local["horarios"]:
        return f"Não tenho os horários de {nome} cadastrados."

    if dia is not None:
        do_dia = next((d for d in local["horarios"] if d["dia_semana"] == dia), None)
        if do_dia is None:
            return f"Não tenho o horário de {nome} {EM_DIA[dia]}."
        if do_dia["fechado"]:
            return f"{nome} fica fechado {EM_DIA[dia]}."
        return f"{nome} abre {EM_DIA[dia]}, {_periodos(do_dia)}."

    quer_a_grade = tem_algum(t, ["horario*", "funcionamento"])
    if not quer_a_grade and tem_algum(t, TERMOS_ESTADO_AGORA):
        return f"{nome}: {situacao(local['horarios'], agora)['mensagem']}"

    linhas = "\n".join(f"• {linha}" for linha in descrever_horarios(local["horarios"]))
    return f"Horários de {nome}:\n{linhas}"


def _historia(local):
    nome = local["nome"]
    if not local["historia"]:
        return f"Ainda não tenho a história de {nome} cadastrada com fonte confiável."
    partes = [local["historia"]]
    if local["importancia"]:
        partes.append(f"Importância: {local['importancia']}")
    if local["curiosidades"]:
        partes.append(f"Curiosidade: {local['curiosidades']}")
    return f"{nome}\n" + "\n\n".join(partes)


def _contato(local):
    linhas = [local["nome"]]
    if local["endereco"]:
        linhas.append(f"Endereço: {local['endereco']}")
    if local["telefone"]:
        linhas.append(f"Telefone: {local['telefone']}")
    if local["valor_entrada"]:
        linhas.append(f"Entrada: {local['valor_entrada']}")
    if local["latitude"] is not None and local["longitude"] is not None:
        linhas.append(
            "Mapa: https://www.google.com/maps/search/?api=1&query="
            f"{local['latitude']},{local['longitude']}"
        )
    if len(linhas) == 1:
        return f"Ainda não tenho o endereço e o contato de {local['nome']}."
    return "\n".join(linhas)


def _visao_geral(local):
    resumo = local["resumo"] or "é um dos espaços culturais de Olinda."
    return f"{local['nome']}: {resumo}"


# ---------- perguntas sobre vários locais ----------

def _funcionamento_geral(t, locais, dia, agora):
    so_museus = tem_algum(t, ["museu", "museus"])
    candidatos = [l for l in locais if not so_museus or l["categoria"] == "museu"]
    tipo = "Museus" if so_museus else "Locais"

    # Pergunta sobre um dia da semana (ex.: "quais fecham na segunda?")
    if dia is not None:
        quer_fechados = tem_algum(t, ["fecha*"])
        abertos, fechados = [], []
        for local in candidatos:
            do_dia = next((d for d in local["horarios"] if d["dia_semana"] == dia), None)
            if do_dia is None:
                continue
            if do_dia["fechado"]:
                fechados.append(f"• {local['nome']}")
            else:
                abertos.append(f"• {local['nome']}: {_periodos(do_dia)}")
        if quer_fechados:
            titulo = f"{tipo} que ficam fechados {EM_DIA[dia]}:"
            linhas = fechados
        else:
            titulo = f"{tipo} que abrem {EM_DIA[dia]}:"
            linhas = abertos
        if not linhas:
            return f"Nenhum dos {tipo.lower()} cadastrados se encaixa nisso {EM_DIA[dia]}.\n\n{AVISO_HORARIOS}"
        return titulo + "\n" + "\n".join(linhas) + "\n\n" + AVISO_HORARIOS

    # Pergunta sobre agora/hoje
    abertos, ainda_hoje, fechados, sem_info = [], [], [], []
    for local in candidatos:
        s = situacao(local["horarios"], agora)
        linha = f"• {local['nome']}: {s['mensagem']}"
        if s["estado"] == "aberto":
            abertos.append(linha)
        elif s["proxima_abertura"] and s["proxima_abertura"]["hoje"]:
            ainda_hoje.append(linha)
        elif s["estado"] == "fechado":
            fechados.append(linha)
        else:
            sem_info.append(linha)

    hora = formatar_hora(f"{agora.hour:02d}:{agora.minute:02d}")
    partes = [f"Agora são {hora} de {DIAS_SEMANA[agora.weekday()]}, em Olinda."]
    if not abertos and not ainda_hoje:
        partes.append("No momento, nenhum dos locais cadastrados está aberto.")
    for titulo, linhas in (
        ("Abertos agora:", abertos),
        ("Ainda abrem hoje:", ainda_hoje),
        ("Fechados:", fechados),
        ("Sem informação de horário:", sem_info),
    ):
        if linhas:
            partes.append(titulo + "\n" + "\n".join(linhas))
    partes.append(AVISO_HORARIOS)
    return "\n\n".join(partes)


def _recomendar(interesses, locais):
    if not interesses:
        return (
            "Para indicar bem, me conte o que mais lhe interessa: arte, arquitetura, "
            "história, religião, cultura popular ou museus?"
        )

    # "Museus de arte": só museus, ordenados pelo outro interesse (arte)
    if "museus" in interesses:
        locais = [l for l in locais if l["categoria"] == "museu"]
        interesses = [i for i in interesses if i != "museus"] or interesses

    pontuados = []
    for local in locais:
        pontos = len(set(interesses) & set(local["interesses"]))
        if pontos:
            pontuados.append((pontos, local))
    if not pontuados:
        return _listar(locais)
    pontuados.sort(key=lambda par: -par[0])  # mais combinações primeiro
    linhas = [
        f"• {l['nome']}: {l['resumo'] or 'espaço cultural de Olinda'}" for _, l in pontuados[:4]
    ]
    return (
        "Pelo que você me contou, recomendo:\n" + "\n".join(linhas)
        + "\n\nQuer saber mais sobre algum deles?"
    )


def _listar(locais):
    linhas = [f"• {l['nome']}" for l in locais]
    return (
        "Estes são os espaços culturais de Olinda que eu conheço:\n"
        + "\n".join(linhas)
        + "\n\nGostaria que eu explicasse a história de algum deles?"
    )