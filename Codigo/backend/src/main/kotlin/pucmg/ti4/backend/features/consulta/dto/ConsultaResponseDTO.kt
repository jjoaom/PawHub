package pucmg.ti4.backend.features.consulta.dto

import pucmg.ti4.backend.features.anexo.dto.AnexoResumoDTO
import java.time.LocalDate
import java.time.LocalTime

// DTO de saída: resposta completa
data class ConsultaResponseDTO(
    val id: Long,
    val animalId: Long,
    val nomeAnimal: String,
    val dataConsulta: LocalDate,
    val horarioConsulta: LocalTime,
    val localConsulta: String?,
    val nomeVeterinario: String,
    val nomeResponsavel: String,
    val anexos: List<AnexoResumoDTO>
)