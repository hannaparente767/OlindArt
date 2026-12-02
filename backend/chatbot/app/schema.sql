-- Locais (museus, igrejas, mosteiros...)
CREATE TABLE IF NOT EXISTS places (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    slug                TEXT NOT NULL UNIQUE,   -- apelido sem acento, ex: 'mosteiro-sao-bento'
    nome                TEXT NOT NULL,
    categoria           TEXT NOT NULL,          -- ex: 'museu', 'igreja', 'mosteiro'
    resumo              TEXT,
    historia            TEXT,
    periodo_construcao  TEXT,                   -- texto, pois pode ser 'séc. XVI'
    importancia         TEXT,
    arquitetura         TEXT,
    acervo              TEXT,
    curiosidades        TEXT,
    endereco            TEXT,
    bairro              TEXT,
    telefone            TEXT,
    site                TEXT,
    latitude            REAL,
    longitude           REAL,
    acessibilidade      TEXT,
    valor_entrada       TEXT,
    orientacoes         TEXT,
    atualizado_em       TEXT                    -- data da última revisão (AAAA-MM-DD)
);

-- Horários: uma linha por período de funcionamento.
-- dia_semana: 0 = segunda, 1 = terça ... 6 = domingo
-- Dia fechado: fechado = 1 e abre/fecha vazios.
CREATE TABLE IF NOT EXISTS opening_hours (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    place_id            INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    dia_semana          INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
    abre                TEXT,                   -- 'HH:MM'
    fecha               TEXT,                   -- 'HH:MM'
    fechado             INTEGER NOT NULL DEFAULT 0,
    status_verificacao  TEXT NOT NULL DEFAULT 'fornecido_pelo_usuario',
    observacao          TEXT
);

-- Interesses de cada local, usados nas recomendações
CREATE TABLE IF NOT EXISTS place_interests (
    place_id            INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    interesse           TEXT NOT NULL,          -- ex: 'arte', 'historia', 'religiao'
    PRIMARY KEY (place_id, interesse)
);

-- Fontes consultadas
CREATE TABLE IF NOT EXISTS sources (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    place_id            INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    titulo              TEXT NOT NULL,
    url                 TEXT,
    tipo                TEXT,                   -- 'oficial', 'imprensa', 'guia'
    consultado_em       TEXT
);