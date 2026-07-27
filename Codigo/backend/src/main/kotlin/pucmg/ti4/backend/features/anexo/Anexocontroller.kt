package pucmg.ti4.backend.features.anexo

import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile
import pucmg.ti4.backend.features.anexo.dto.AnexoResumoDTO

@RestController
@RequestMapping("/anexos")
class AnexoController(
    private val anexoService: AnexoService
) {

    /**
     * Upload avulso — para quando o frontend quiser anexar após o cadastro.
     *
     * POST /anexos/upload?entidade=vacina&entidadeId=3
     * Body: multipart/form-data  campo "arquivo"
     */
    @PostMapping("/upload", consumes = ["multipart/form-data"])
    fun upload(
        @RequestParam entidade: String,
        @RequestParam entidadeId: Long,
        @RequestPart("arquivo") arquivo: MultipartFile
    ): ResponseEntity<AnexoResumoDTO> {
        val dto = anexoService.salvarAnexo(entidade, entidadeId, arquivo)
        return ResponseEntity.status(201).body(dto)
    }

    /**
     * Substitui a foto principal de uma entidade:
     * deleta os anexos anteriores e salva o novo no lugar.
     * Usado ao atualizar a foto de um animal.
     *
     * PUT /anexos/foto?entidade=animal&entidadeId=3
     * Body: multipart/form-data  campo "arquivo"
     */
    @PutMapping("/foto", consumes = ["multipart/form-data"])
    fun substituirFoto(
        @RequestParam entidade: String,
        @RequestParam entidadeId: Long,
        @RequestPart("arquivo") arquivo: MultipartFile
    ): ResponseEntity<AnexoResumoDTO> {
        val dto = anexoService.substituirAnexoPrincipal(entidade, entidadeId, arquivo)
        return ResponseEntity.ok(dto)
    }

    /**
     * Lista os anexos de uma entidade (sem o blob).
     *
     * GET /anexos?entidade=vacina&entidadeId=3
     */
    @GetMapping
    fun listar(
        @RequestParam entidade: String,
        @RequestParam entidadeId: Long
    ): ResponseEntity<List<AnexoResumoDTO>> {
        return ResponseEntity.ok(anexoService.listarAnexos(entidade, entidadeId))
    }

    /**
     * Download do arquivo pelo ID.
     * O frontend usa a urlDownload que vem no AnexoResumoDTO.
     *
     * GET /anexos/{id}/download
     */
    @GetMapping("/{id}/download")
    fun download(@PathVariable id: Long): ResponseEntity<ByteArray> {
        val anexo = anexoService.buscarParaDownload(id)

        val headers = HttpHeaders().apply {
            contentType = MediaType.parseMediaType(anexo.tipoMime)
            set(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"${anexo.nomeArquivo}\"")
        }

        return ResponseEntity.ok()
            .headers(headers)
            .body(anexo.blob)
    }

    /**
     * Deleta um anexo pelo ID.
     *
     * DELETE /anexos/{id}
     */
    @DeleteMapping("/{id}")
    fun deletar(@PathVariable id: Long): ResponseEntity<Void> {
        anexoService.deletarAnexo(id)
        return ResponseEntity.noContent().build()
    }
}