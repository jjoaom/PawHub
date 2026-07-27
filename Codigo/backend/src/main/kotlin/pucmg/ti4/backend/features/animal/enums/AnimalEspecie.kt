package pucmg.ti4.backend.features.animal.enums

data class FaseInfo(
    val fase: AnimalFase,
    val descricao: String
)

enum class AnimalEspecie(val fases: List<FaseInfo>) {

    CACHORRO(listOf(
        FaseInfo(AnimalFase.FILHOTE, "Filhote (até 12 meses)"),
        FaseInfo(AnimalFase.ADULTO, "Adulto (1 a 7 anos)"),
        FaseInfo(AnimalFase.IDOSO, "Idoso (acima de 7 anos)")
    )),
    GATO(listOf(
        FaseInfo(AnimalFase.FILHOTE, "Filhote (até 12 meses)"),
        FaseInfo(AnimalFase.ADULTO, "Adulto (1 a 10 anos)"),
        FaseInfo(AnimalFase.IDOSO, "Idoso (acima de 10 anos)")
    ));

    fun calcularFase(idadeAnos: Int): AnimalFase = when (this) {
        CACHORRO -> when {
            idadeAnos < 1 -> AnimalFase.FILHOTE
            idadeAnos <= 7 -> AnimalFase.ADULTO
            else -> AnimalFase.IDOSO
        }
        GATO -> when {
            idadeAnos < 1 -> AnimalFase.FILHOTE
            idadeAnos <= 10 -> AnimalFase.ADULTO
            else -> AnimalFase.IDOSO
        }
    }

    companion object {
        fun fasesValidas(especie: AnimalEspecie): Set<AnimalFase> =
            especie.fases.map { it.fase }.toSet()
    }
}
