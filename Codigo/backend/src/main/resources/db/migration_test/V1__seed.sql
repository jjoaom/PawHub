-- =====================================================
-- V1 SEED DEV
-- =====================================================

-- =====================================================
-- ANIMAIS (SEM ON DUPLICATE - usando NOT EXISTS)
-- =====================================================

INSERT INTO animais
(nome, data_nascimento, sexo, especie, fase_animal, porte_animal, status, cor, peso, observacao)
SELECT 'Rex', '2020-05-10', 'MACHO', 'CACHORRO', 'ADULTO', 'MEDIO', 'DISPONIVEL', 'Marrom', 12.5, 'Sem observações'
WHERE NOT EXISTS (
    SELECT 1 FROM animais WHERE nome='Rex' AND data_nascimento='2020-05-10'
);

INSERT INTO animais
(nome, data_nascimento, sexo, especie, fase_animal, porte_animal, status, cor, peso, observacao)
SELECT 'Mimi', '2021-08-21', 'FEMEA', 'GATO', 'ADULTO', 'PEQUENO', 'DISPONIVEL', 'Cinza', 4.2, 'Precisa de castração'
WHERE NOT EXISTS (
    SELECT 1 FROM animais WHERE nome='Mimi' AND data_nascimento='2021-08-21'
);

-- =====================================================
-- MEDICAMENTOS (NOT EXISTS por nome)
-- =====================================================

INSERT INTO medicamentos
(nome, dose, observacao, quantidade_estoque, forma_farmaceutica, dose_unica, horario_inicial, intervalo_horas, data_inicial, data_final)
SELECT 'AntiPulgas', '1 comprimido', 'Uso oral', 50, 'COMPRIMIDO', TRUE, '08:00:00', 24, '2024-01-01', '2024-01-01'
WHERE NOT EXISTS (
    SELECT 1 FROM medicamentos WHERE nome='AntiPulgas'
);

INSERT INTO medicamentos
(nome, dose, observacao, quantidade_estoque, forma_farmaceutica, dose_unica, horario_inicial, intervalo_horas, data_inicial, data_final)
SELECT 'VitaminaC', '5ml', 'Uso oral', 100, 'GOTAS', TRUE, '09:00:00', 24, '2024-01-01', '2024-01-01'
WHERE NOT EXISTS (
    SELECT 1 FROM medicamentos WHERE nome='VitaminaC'
);