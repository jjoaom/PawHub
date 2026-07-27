package pucmg.ti4.backend.features.consulta.dto

import java.time.LocalDate
import java.time.LocalTime

// DTO de entrada: criação e atualização
data class ConsultaRequestDTO(
    val animalId: Long,
    val dataConsulta: LocalDate,
    val horarioConsulta: LocalTime,
    val localConsulta: String? = null,
    val nomeVeterinario: String,
    val nomeResponsavel: String
)