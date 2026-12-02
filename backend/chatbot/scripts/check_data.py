from app.database import get_connection

conn = get_connection()
try:
    locais = conn.execute(
        "SELECT nome, latitude, longitude, endereco, telefone FROM places ORDER BY id"
    ).fetchall()
    for local in locais:
        print(f"- {local['nome']}")
        print(f"    coordenadas: {local['latitude']}, {local['longitude']}")
        print(f"    endereço:    {local['endereco']}")
        print(f"    telefone:    {local['telefone']}")
finally:
    conn.close()