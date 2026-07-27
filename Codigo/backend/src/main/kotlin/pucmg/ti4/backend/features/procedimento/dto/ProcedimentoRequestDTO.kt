package pucmg.ti4.backend.features.procedimento.dto

import java.time.LocalDate
import java.time.LocalTime

data class ProcedimentoRequestDTO(
    val dataProcedimento: LocalDate,
    val horario: LocalTime,
    val localProcedimento: String,
    val descricao: String,
    val dataRetorno: LocalDate? = null,
    val horarioRetorno: LocalTime? = null,
    val animalId: Long
)
