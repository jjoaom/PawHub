package pucmg.ti4.backend.features.anexo

import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import pucmg.ti4.backend.features.anexo.dto.AnexoResumoDTO

@Service
class AnexoService(
    private val anexoRepository: AnexoRepository
) {

    companion object {
        // Tipos de arquivo aceitos
        private val TIPOS_PERMITIDOS = setOf(
            "application/pdf",
            "image/jpeg",
            "image/png",
            "image/webp"
        )

        // Tamanho máximo: 10 MB
        private const val TAMANHO_MAXIMO_BYTES = 10 * 1024 * 1024L
    }

    /**
     * Salva uma lista de arquivos vinculados a uma entidade.
     */
    fun salvarAnexos(entidade: String, entidadeId: Long, arquivos: List<MultipartFile>): List<AnexoResumoDTO> {
        return arquivos.map { arquivo -> salvarAnexo(entidade, entidadeId, arquivo) }
    }

    fun salvarAnexo(entidade: String, entidadeId: Long, arquivo: MultipartFile): AnexoResumoDTO {
        val tipoMime = validarArquivo(arquivo)

        val novoAnexo = AnexoEntity(
            entidade = entidade.lowercase(),
            entidadeId = entidadeId,
            nomeArquivo = arquivo.originalFilename ?: "arquivo",
            tipoMime = tipoMime,
            blob = arquivo.bytes
        )

        val salvo = anexoRepository.save(novoAnexo)
        return toResumoDTO(salvo)
    }

    /**
     * Substitui a foto principal de uma entidade:
     * deleta todos os anexos anteriores e salva o novo.
     * Usado ao atualizar a foto de um animal.
     */
    fun substituirAnexoPrincipal(entidade: String, entidadeId: Long, arquivo: MultipartFile): AnexoResumoDTO {
        val tipoMime = validarArquivo(arquivo)

        // Remove anexos anteriores antes de salvar o novo
        anexoRepository.deleteByEntidadeAndEntidadeId(entidade.lowercase(), entidadeId)

        val novoAnexo = AnexoEntity(
            entidade = entidade.lowercase(),
            entidadeId = entidadeId,
            nomeArquivo = arquivo.originalFilename ?: "arquivo",
            tipoMime = tipoMime,
            blob = arquivo.bytes
        )

        val salvo = anexoRepository.save(novoAnexo)
        return toResumoDTO(salvo)
    }

    /**
     * Lista os anexos (sem o blob) de uma entidade específica.
     * Usado pelo listarTodosAnimais() para buscar todos de uma vez (sem N+1).
     */
    fun listarAnexosPorIds(
        entidade: String,
        entidadeIds: List<Long>
    ): List<AnexoResumoDTO> {
        return anexoRepository
            .findByEntidadeAndEntidadeIdIn(entidade.lowercase(), entidadeIds)
            .map { toResumoDTO(it) }
    }

    fun listarAnexos(
        entidade: String,
        entidadeId: Long
    ): List<AnexoResumoDTO> {
        return anexoRepository
            .findByEntidadeAndEntidadeId(entidade.lowercase(), entidadeId)
            .map { toResumoDTO(it) }
    }

    /**
     * Retorna o AnexoEntity completo com o blob para download.
     */
    fun buscarParaDownload(id: Long): AnexoEntity {
        return anexoRepository.findById(id)
            .orElseThrow { NoSuchElementException("Anexo $id não encontrado.") }
    }

    /**
     * Deleta um anexo pelo ID.
     */
    fun deletarAnexo(id: Long) {
        if (!anexoRepository.existsById(id)) {
            throw NoSuchElementException("Anexo $id não encontrado.")
        }
        anexoRepository.deleteById(id)
    }

    /**
     * Deleta todos os anexos de uma entidade (usado ao deletar vacina, medicamento, etc.)
     */
    fun deletarTodosAnexos(entidade: String, entidadeId: Long) {
        anexoRepository.deleteByEntidadeAndEntidadeId(entidade.lowercase(), entidadeId)
    }

    // --- helpers ---

    private fun validarArquivo(arquivo: MultipartFile): String {
        val tipoMime = arquivo.contentType
            ?: throw IllegalArgumentException("Tipo do arquivo não identificado.")

        require(tipoMime in TIPOS_PERMITIDOS) {
            "Tipo de arquivo não permitido: $tipoMime. Permitidos: PDF, JPEG, PNG, WEBP."
        }

        require(arquivo.size <= TAMANHO_MAXIMO_BYTES) {
            "Arquivo muito grande: ${arquivo.size} bytes. Máximo permitido: 10 MB."
        }

        return tipoMime
    }

    private fun toResumoDTO(a: AnexoEntity) = AnexoResumoDTO(
        id = requireNotNull(a.id) { "ID do anexo não gerado" },
        entidadeId = a.entidadeId,
        nomeArquivo = a.nomeArquivo,
        tipoMime = a.tipoMime,
        urlDownload = "/anexos/${a.id}/download"
    )
}