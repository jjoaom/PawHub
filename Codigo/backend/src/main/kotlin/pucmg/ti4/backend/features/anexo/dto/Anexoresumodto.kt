package pucmg.ti4.backend.features.anexo.dto

// Retornado nas listagens (ex: dentro de VacinaResponseDTO)
// NÃO carrega o blob para não pesar a resposta
data class AnexoResumoDTO(
    val id: Long,
    val entidadeId: Long, 
    val nomeArquivo: String,
    val tipoMime: String,
    // Link direto para download — o frontend usa esse endpoint para baixar o arquivo
    val urlDownload: String
)