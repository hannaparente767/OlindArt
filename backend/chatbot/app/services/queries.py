import json

from app.config import DATA_DIR
from app.services import places as places_service
from app.services.text import normalizar, tem_palavra


def todos_os_locais():
    """Todos os locais, com horários, interesses e fontes."""
    return [places_service.buscar_local(r["slug"]) for r in places_service.listar_locais()]


def _ler_aliases():
    """Lê data/aliases.json: slug -> lista de nomes pelos quais o local é chamado."""
    caminho = DATA_DIR / "aliases.json"
    return json.loads(caminho.read_text(encoding="utf-8"))


def carregar_apelidos():
    """Os mesmos apelidos, já normalizados (sem acento, minúsculos) para comparar."""
    return {slug: [normalizar(a) for a in lista] for slug, lista in _ler_aliases().items()}


def nome_curto(local):
    """Nome curto para usar em botões: o primeiro apelido do arquivo aliases.json."""
    lista = _ler_aliases().get(local["slug"])
    return lista[0] if lista else local["nome"]


def encontrar_locais(texto_normalizado, locais):
    """Quais locais a pergunta menciona? (já recebe o texto normalizado)"""
    apelidos = carregar_apelidos()
    achados = []
    for local in locais:
        for apelido in apelidos.get(local["slug"], []):
            if apelido and tem_palavra(texto_normalizado, apelido):
                achados.append(local)
                break
    return achados