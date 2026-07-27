CREATE TABLE IF NOT EXISTS perfis_comportamentais (
    id BIGINT NOT NULL AUTO_INCREMENT,
    animal_id BIGINT NOT NULL,
    personalidade TEXT NOT NULL,
    dica_ong TEXT NULL,
    status_pessoas VARCHAR(32) NOT NULL DEFAULT 'NAO_TESTADO',
    descricao_pessoas TEXT NULL,
    status_criancas VARCHAR(32) NOT NULL DEFAULT 'NAO_TESTADO',
    descricao_criancas TEXT NULL,
    status_caes VARCHAR(32) NOT NULL DEFAULT 'NAO_TESTADO',
    descricao_caes TEXT NULL,
    status_gatos VARCHAR(32) NOT NULL DEFAULT 'NAO_TESTADO',
    descricao_gatos TEXT NULL,
    energia VARCHAR(80) NULL,
    vocalizacao VARCHAR(80) NULL,
    passeios VARCHAR(80) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_perfis_comportamentais_animal UNIQUE (animal_id),
    CONSTRAINT fk_perfis_comportamentais_animal
        FOREIGN KEY (animal_id) REFERENCES animais(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS perfil_comportamental_gosta_de (
    perfil_id BIGINT NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    CONSTRAINT fk_perfil_gosta_de_perfil
        FOREIGN KEY (perfil_id) REFERENCES perfis_comportamentais(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS perfil_comportamental_nao_gosta_de (
    perfil_id BIGINT NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    CONSTRAINT fk_perfil_nao_gosta_de_perfil
        FOREIGN KEY (perfil_id) REFERENCES perfis_comportamentais(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
