from app.database import get_connection

# Posição na lista = número do dia: 0 = segunda ... 6 = domingo
DIAS_SEMANA = [
    "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira",
    "sexta-feira", "sábado", "domingo",
]


def listar_locais():
    """Lista resumida de todos os locais."""
    conn = get_connection()
    try:
        linhas = conn.execute(
            "SELECT slug, nome, categoria, resumo, bairro FROM places ORDER BY id"
        ).fetchall()
        return [dict(linha) for linha in linhas]
    finally:
        conn.close()


def buscar_local(slug):
    """Todos os dados de um local (ou None, se o slug não existir)."""
    conn = get_connection()
    try:
        linha = conn.execute(
            "SELECT * FROM places WHERE slug = ?", (slug,)
        ).fetchone()
        if linha is None:
            return None

        dados = dict(linha)
        place_id = dados.pop("id")  # o número interno não interessa a quem consulta
        dados["horarios"] = _horarios(conn, place_id)
        dados["interesses"] = [
            r["interesse"]
            for r in conn.execute(
                "SELECT interesse FROM place_interests WHERE place_id = ? ORDER BY interesse",
                (place_id,),
            )
        ]
        dados["fontes"] = [
            dict(r)
            for r in conn.execute(
                "SELECT titulo, url, tipo, consultado_em FROM sources WHERE place_id = ?",
                (place_id,),
            )
        ]
        return dados
    finally:
        conn.close()


def _horarios(conn, place_id):
    """Horários agrupados por dia: cada dia traz uma lista de períodos."""
    linhas = conn.execute(
        "SELECT dia_semana, abre, fecha, fechado, status_verificacao, observacao "
        "FROM opening_hours WHERE place_id = ? ORDER BY dia_semana, abre",
        (place_id,),
    ).fetchall()

    dias = {}
    for linha in linhas:
        numero = linha["dia_semana"]
        dia = dias.setdefault(
            numero,
            {
                "dia_semana": numero,
                "dia": DIAS_SEMANA[numero],
                "fechado": bool(linha["fechado"]),
                "periodos": [],
                "status_verificacao": linha["status_verificacao"],
                "observacao": linha["observacao"],
            },
        )
        if not linha["fechado"]:
            dia["periodos"].append({"abre": linha["abre"], "fecha": linha["fecha"]})

    return [dias[numero] for numero in sorted(dias)]