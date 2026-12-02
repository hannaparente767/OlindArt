import pytest

from app.services import ia


@pytest.fixture(autouse=True)
def sem_ia_de_verdade(monkeypatch):
    """Nenhum teste chama a API do Gemini por acidente (mesmo que exista
    uma chave no .env): a IA fica desligada, a não ser que o teste a ligue."""
    monkeypatch.setattr(ia, "GEMINI_API_KEY", "")
    monkeypatch.setattr(ia, "_pausada_ate", 0.0)
