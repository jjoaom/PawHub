package pucmg.ti4.backend.features.medicamento.enums

enum class MedicamentoType(val nome: String) { // foi criada enum para representar o tipo de medicamento
    CAPSULA("Capsula"),
    COMPRIMIDO("Comprimido"),
    GOTAS("Gotas"),
    POMADA("Pomada"),
    INJETAVEL("Injetável")
}

