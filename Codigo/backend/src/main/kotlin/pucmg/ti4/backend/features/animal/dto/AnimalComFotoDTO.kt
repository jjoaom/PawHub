package pucmg.ti4.backend.features.animal.dto

import pucmg.ti4.backend.features.animal.AnimalEntity
import pucmg.ti4.backend.features.animal.enums.AnimalEspecie
import pucmg.ti4.backend.features.animal.enums.AnimalFase
import pucmg.ti4.backend.features.animal.enums.AnimalSex
import pucmg.ti4.backend.features.animal.enums.AnimalSize
import pucmg.ti4.backend.features.animal.enums.AnimalStatus
import java.time.LocalDate
import java.time.LocalDateTime

data class AnimalResumoDTO(
    val id: Long?,
    val nome: String,
    val dataNascimento: LocalDate,
    val sexo: AnimalSex,
    val especie: AnimalEspecie,
    val faseAnimal: AnimalFase,
    val porteAnimal: AnimalSize,
    val status: AnimalStatus,
    val cor: String?,
    val peso: Double?,
    val observacao: String?,
    val dataCadastro: LocalDateTime?
) {
    constructor(animal: AnimalEntity) : this(
        id = animal.id,
        nome = animal.nome,
        dataNascimento = animal.dataNascimento,
        sexo = animal.sexo,
        especie = animal.especie,
        faseAnimal = animal.faseAnimal,
        porteAnimal = animal.porteAnimal,
        status = animal.status,
        cor = animal.cor,
        peso = animal.peso,
        observacao = animal.observacao,
        dataCadastro = animal.dataCadastro
    )
}

data class AnimalComFotoDTO(
    val animal: AnimalResumoDTO,
    val urlFoto: String?,
    val dataCadastro: LocalDateTime? = null
) {
    constructor(animal: AnimalResumoDTO, urlFoto: String?) : this(
        animal = animal,
        urlFoto = urlFoto,
        dataCadastro = animal.dataCadastro
    )
}
