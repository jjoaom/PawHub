package pucmg.ti4.backend.features.perfilcomportamental.dto

import pucmg.ti4.backend.features.perfilcomportamental.StatusCompatibilidade

data class ItemComportamentoDTO(
    val status: StatusCompatibilidade = StatusCompatibilidade.NAO_TESTADO,
    val descricao: String? = ""
)

data class SocializacaoDTO(
    val pessoas: ItemComportamentoDTO = ItemComportamentoDTO(),
    val criancas: ItemComportamentoDTO = ItemComportamentoDTO(),
    val caes: ItemComportamentoDTO = ItemComportamentoDTO(),
    val gatos: ItemComportamentoDTO = ItemComportamentoDTO()
)

data class ComportamentoGeralDTO(
    val energia: String? = "",
    val vocalizacao: String? = "",
    val passeios: String? = ""
)

data class PerfilComportamentalRequestDTO(
    val idAnimal: Long,
    val personalidade: String,
    val dicaOng: String? = null,
    val socializacao: SocializacaoDTO = SocializacaoDTO(),
    val comportamentoGeral: ComportamentoGeralDTO = ComportamentoGeralDTO(),
    val gostaDe: List<String> = emptyList(),
    val naoGostaDe: List<String> = emptyList()
)


data class PerfilComportamentalResponseDTO(
    val id: Long?,
    val idAnimal: Long,
    val personalidade: String,
    val dicaOng: String?,
    val socializacao: SocializacaoDTO,
    val comportamentoGeral: ComportamentoGeralDTO,
    val gostaDe: List<String>,
    val naoGostaDe: List<String>
)
