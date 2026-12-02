from app.services import queries
from app.services.responder import TERMOS_CONTATO, TERMOS_HISTORIA, TERMOS_HORARIO
from app.services.text import normalizar, tem_algum

# Perguntas gerais, usadas quando a conversa não é sobre um local específico
GERAIS = [
    "O que está aberto hoje?",
    "Museus de arte",
    "Quais lugares históricos posso conhecer?",
    "História de Olinda",
    "Roteiro de 2 horas",
]


def sugerir(texto, locais, maximo=4):
    """Perguntas que o visitante pode querer fazer a seguir."""
    perguntada = normalizar(texto)
    mencionados = queries.encontrar_locais(perguntada, locais)

    sugestoes = []
    if mencionados:
        nome = queries.nome_curto(mencionados[0])
        # (texto do botão, palavras que indicam que o visitante JÁ perguntou isso)
        sobre_o_local = [
            (f"Horários: {nome}", TERMOS_HORARIO),
            (f"História: {nome}", TERMOS_HISTORIA),
            (f"Endereço: {nome}", TERMOS_CONTATO),
        ]
        for botao, ja_perguntou in sobre_o_local:
            if not tem_algum(perguntada, ja_perguntou):
                sugestoes.append(botao)

    for geral in GERAIS:
        if normalizar(geral) != perguntada:
            sugestoes.append(geral)

    return sugestoes[:maximo]