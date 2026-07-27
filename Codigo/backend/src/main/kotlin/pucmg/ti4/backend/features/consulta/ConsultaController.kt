package pucmg.ti4.backend.features.consulta

import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile
import org.springframework.security.access.prepost.PreAuthorize
import pucmg.ti4.backend.features.consulta.dto.ConsultaRequestDTO
import pucmg.ti4.backend.features.consulta.dto.ConsultaResponseDTO

@RestController
@RequestMapping("/consultas")
class ConsultaController(
    private val consultaService: ConsultaService
) {

    /**
     * POST /consultas
     * Cria uma consulta, opcionalmente com um documento anexado.
     * Usa multipart/form-data para permitir o envio de arquivo junto aos dados.
     */
    @PostMapping(consumes = [MediaType.MULTIPART_FORM_DATA_VALUE])
    @PreAuthorize("hasRole('ADMIN') or hasRole('APPOINTMENT_EDIT')")
    fun criarConsulta(
    @RequestPart("dados") dto: ConsultaRequestDTO,
    @RequestPart("arquivo", required = false) arquivo: MultipartFile?
    ): ResponseEntity<ConsultaResponseDTO> {
        val criada = consultaService.criarConsulta(dto, arquivo)
        return ResponseEntity.status(HttpStatus.CREATED).body(criada)
    }

    /**
     * GET /consultas/{id}
     * Retorna uma consulta pelo ID.
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('APPOINTMENT_VIEW')")
    fun buscarPorId(@PathVariable id: Long): ResponseEntity<ConsultaResponseDTO> {
        val consulta = consultaService.buscarPorId(id)
        return ResponseEntity.ok(consulta)
    }

    /**
     * GET /consultas
     * Lista todas as consultas.
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('APPOINTMENT_VIEW')")
    fun listarTodas(): ResponseEntity<List<ConsultaResponseDTO>> {
        return ResponseEntity.ok(consultaService.listarTodas())
    }

    /**
     * GET /consultas/animal/{animalId}
     * Lista as consultas vinculadas a um animal.
     */
    @GetMapping("/animal/{animalId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('APPOINTMENT_VIEW') or hasRole('ANIMAL_VIEW')")
    fun buscarPorAnimal(@PathVariable animalId: Long): ResponseEntity<List<ConsultaResponseDTO>> {
        return ResponseEntity.ok(consultaService.buscarPorAnimal(animalId))
    }

    /**
     * PUT /consultas/{id}
     * Atualiza os dados de uma consulta. Se um novo arquivo for enviado, substitui o anterior.
     */
    @PutMapping("/{id}", consumes = [MediaType.MULTIPART_FORM_DATA_VALUE])
    @PreAuthorize("hasRole('ADMIN') or hasRole('APPOINTMENT_EDIT')")
    fun atualizarConsulta(
        @PathVariable id: Long,
        @RequestPart("dados") dto: ConsultaRequestDTO,
        @RequestPart("arquivo", required = false) arquivo: MultipartFile?
    ): ResponseEntity<ConsultaResponseDTO> {
        val atualizada = consultaService.atualizarConsulta(id, dto, arquivo)
        return ResponseEntity.ok(atualizada)
    }

    /**
     * DELETE /consultas/{id}
     * Remove uma consulta e seus anexos.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('APPOINTMENT_EDIT')")
    fun excluirConsulta(@PathVariable id: Long): ResponseEntity<Void> {
        consultaService.excluirConsulta(id)
        return ResponseEntity.noContent().build()
    }
}