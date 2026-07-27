package pucmg.ti4.backend.features.medicamento.dto

import java.time.LocalDate
import java.time.LocalTime

data class MedicamentoResponseDTO(
    val id: Long?,
    val nome: String,
    val dose: String,
    val observacao: String?,
    val quantidadeEstoque: Int,
    val formaFarmaceutica: String,
    val doseUnica: Boolean,
    val horarioInicial: LocalTime,
    val intervaloHoras: Int,
    val dataInicial: LocalDate,
    val dataFinal: LocalDate,
    val animais: List<AnimalResumoDTO> = emptyList()
)

data class AnimalResumoDTO(
    val id: Long?,
    val nome: String?
)
