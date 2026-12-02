import json

from app.config import DATA_DIR
from app.database import get_connection, init_db

JSON_PATH = DATA_DIR / "places.json"

# A posição na lista é o número do dia: 0 = segunda ... 6 = domingo
DIAS = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"]

# Colunas da tabela "places" que vêm direto do JSON
CAMPOS = [
    "slug", "nome", "categoria", "resumo", "historia", "periodo_construcao",
    "importancia", "arquitetura", "acervo", "curiosidades", "endereco",
    "bairro", "telefone", "site", "latitude", "longitude", "acessibilidade",
    "valor_entrada", "orientacoes", "atualizado_em",
]


def carregar():
    init_db()
    dados = json.loads(JSON_PATH.read_text(encoding="utf-8"))

    colunas = ", ".join(CAMPOS)
    parametros = ", ".join(f":{c}" for c in CAMPOS)
    sql_local = f"INSERT INTO places ({colunas}) VALUES ({parametros})"

    conn = get_connection()
    try:
        # O JSON é a fonte da verdade: limpamos e recarregamos tudo.
        # Os horários, interesses e fontes são apagados junto (ON DELETE CASCADE).
        conn.execute("DELETE FROM places")

        for local in dados["locais"]:
            cursor = conn.execute(sql_local, {c: local.get(c) for c in CAMPOS})
            place_id = cursor.lastrowid

            # Horários: uma linha por período; lista vazia = dia fechado
            total_horarios = 0
            status = local.get("horarios_status", "fornecido_pelo_usuario")
            obs = local.get("horarios_observacao")
            for numero_dia, dia in enumerate(DIAS):
                periodos = local.get("horarios", {}).get(dia)
                if periodos is None:
                    continue  # sem informação sobre esse dia
                if len(periodos) == 0:
                    conn.execute(
                        "INSERT INTO opening_hours (place_id, dia_semana, fechado,"
                        " status_verificacao, observacao) VALUES (?, ?, 1, ?, ?)",
                        (place_id, numero_dia, status, obs),
                    )
                    total_horarios += 1
                for abre, fecha in periodos:
                    conn.execute(
                        "INSERT INTO opening_hours (place_id, dia_semana, abre, fecha,"
                        " fechado, status_verificacao, observacao)"
                        " VALUES (?, ?, ?, ?, 0, ?, ?)",
                        (place_id, numero_dia, abre, fecha, status, obs),
                    )
                    total_horarios += 1

            for interesse in local.get("interesses", []):
                conn.execute(
                    "INSERT INTO place_interests (place_id, interesse) VALUES (?, ?)",
                    (place_id, interesse),
                )

            for fonte in local.get("fontes", []):
                conn.execute(
                    "INSERT INTO sources (place_id, titulo, url, tipo, consultado_em)"
                    " VALUES (?, ?, ?, ?, ?)",
                    (place_id, fonte["titulo"], fonte.get("url"),
                     fonte.get("tipo"), fonte.get("consultado_em")),
                )

            print(f"- {local['nome']}: {total_horarios} linhas de horário")

        conn.commit()  # só agora tudo é gravado de verdade
    finally:
        conn.close()

    print(f"\nPronto! {len(dados['locais'])} locais carregados.")


if __name__ == "__main__":
    carregar()