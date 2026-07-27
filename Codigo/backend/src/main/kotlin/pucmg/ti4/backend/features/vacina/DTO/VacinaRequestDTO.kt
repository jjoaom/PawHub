package pucmg.ti4.backend.features.vacina.dto

import pucmg.ti4.backend.features.vacina.enums.DoseVacina
import java.time.LocalDate

data class VacinaRequestDTO(
    val name: String?,
    val description: String?,
    val species: String?,
    val dosagem: DoseVacina?,
    val local_aplicacao: String?,
    val data_aplicacao: LocalDate?,
    val data_inicial: LocalDate?,
    val data_proxima: LocalDate?,
    val ciclos: Int?,
    val animaisIds: List<Long> = emptyList()
)