package pucmg.ti4.backend.features.procedimento.dto

import pucmg.ti4.backend.features.anexo.dto.AnexoResumoDTO
import java.time.LocalDate
import java.time.LocalTime

data class ProcedimentoResponseDTO(
    val id: Long,
    val dataProcedimento: LocalDate,
    val horario: LocalTime,
    val localProcedimento: String,
    val descricao: String,
    val dataRetorno: LocalDate?,
    val horarioRetorno: LocalTime?,
    val animalId: Long,
    val anexo: AnexoResumoDTO? = null
)
