import re
import unicodedata


def normalizar(texto):
    """'Olá, Sé!' -> 'ola se'  (minúsculas, sem acentos e sem pontuação)."""
    decomposto = unicodedata.normalize("NFD", texto.lower())
    sem_acento = "".join(c for c in decomposto if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", sem_acento).strip()


def tem_palavra(texto_normalizado, termo):
    """True se o termo aparece como palavra (ou frase) inteira.
    Um termo terminado em '*' vale como começo de palavra: 'recomend*'
    encontra 'recomenda', 'recomendo', 'recomendação'..."""
    if termo.endswith("*"):
        padrao = rf"\b{re.escape(termo[:-1])}\w*"
    else:
        padrao = rf"\b{re.escape(termo)}\b"
    return re.search(padrao, texto_normalizado) is not None


def tem_algum(texto_normalizado, termos):
    return any(tem_palavra(texto_normalizado, termo) for termo in termos)