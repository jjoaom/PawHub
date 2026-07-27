package pucmg.ti4.backend.features.medicamento.dto

import pucmg.ti4.backend.features.medicamento.enums.MedicamentoType
import jakarta.validation.constraints.PositiveOrZero
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Positive
import jakarta.validation.constraints.NotNull
import java.time.LocalDate
import java.time.LocalTime

data class MedicamentoRequestDTO(
    @field:NotBlank(message = "Nome do medicamento é obrigatório")
    val nome: String,

    @field:NotBlank(message = "Dose é obrigatória")
    val dose: String,

    val observacao: String? = null,

    @field:PositiveOrZero(message = "Quantidade em estoque não pode ser negativa")
    val quantidadeEstoque: Int,

    @field:NotNull(message = "Forma farmacêutica é obrigatória")
    val formaFarmaceutica: MedicamentoType,

    val doseUnica: Boolean = false,

    @field:NotNull(message = "Horário inicial é obrigatório")
    val horarioInicial: LocalTime,

    @field:Positive(message = "Intervalo de horas deve ser positivo")
    val intervaloHoras: Int,

    @field:NotNull(message = "Data inicial é obrigatória")
    val dataInicial: LocalDate,

    @field:NotNull(message = "Data final é obrigatória")
    val dataFinal: LocalDate,

    val animaisIds: List<Long> = emptyList()
)
