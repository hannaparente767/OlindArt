import sqlite3

from app.config import DB_PATH, SCHEMA_PATH


def get_connection():
    """Abre uma conexão com o banco SQLite."""
    conn = sqlite3.connect(DB_PATH)
    # Permite ler as colunas pelo nome (linha["nome"]) em vez de pela posição
    conn.row_factory = sqlite3.Row
    # O SQLite só respeita as chaves estrangeiras se pedirmos isso a cada conexão
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Cria as tabelas a partir do schema.sql (se ainda não existirem)."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    schema = SCHEMA_PATH.read_text(encoding="utf-8")
    conn = get_connection()
    try:
        conn.executescript(schema)
        conn.commit()
    finally:
        conn.close()


if __name__ == "__main__":
    # Roda quando executamos: python -m app.database
    init_db()
    conn = get_connection()
    tabelas = conn.execute(
        "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
    ).fetchall()
    conn.close()
    print("Banco criado em:", DB_PATH)
    print("Tabelas:", [t["name"] for t in tabelas])