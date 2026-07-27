package pucmg.ti4.backend.features.vacina.dto

import pucmg.ti4.backend.features.anexo.dto.AnexoResumoDTO
import java.time.LocalDate
import pucmg.ti4.backend.features.vacina.dto.AnimalResumoDTO


data class VacinaResponseDTO(
    val id: Long?,
    val name: String?,
    val description: String?,
    val species: String?,
    val dosagem: String?,
    val local_aplicacao: String?,
    val data_aplicacao: LocalDate?,
    val data_inicial: LocalDate?,
    val data_proxima: LocalDate?,
    val ciclos: Int?,
    val animais: List<AnimalResumoDTO>,
    // Lista de metadados dos anexos (sem o blob) — vazia se não tiver nenhum
    val anexos: List<AnexoResumoDTO> = emptyList()
)