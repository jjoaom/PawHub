package pucmg.ti4.backend.features.procedimento

import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile
import pucmg.ti4.backend.features.procedimento.dto.ProcedimentoRequestDTO
import pucmg.ti4.backend.features.procedimento.dto.ProcedimentoResponseDTO

@RestController
@RequestMapping("/procedimentos")
class ProcedimentoController(
    private val procedimentoService: ProcedimentoService
) {


    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('PROCEDURE_VIEW')")
    fun listar(): ResponseEntity<List<ProcedimentoResponseDTO>> =
        ResponseEntity.ok(procedimentoService.listar())


    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('PROCEDURE_VIEW')")
    fun buscarPorId(@PathVariable id: Long): ResponseEntity<ProcedimentoResponseDTO> =
        ResponseEntity.ok(procedimentoService.buscarPorId(id))


    @GetMapping("/animal/{animalId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('PROCEDURE_VIEW')")
    fun buscarPorAnimal(@PathVariable animalId: Long): ResponseEntity<List<ProcedimentoResponseDTO>> =
        ResponseEntity.ok(procedimentoService.buscarPorAnimal(animalId))


    @PostMapping(consumes = ["multipart/form-data"])
    @PreAuthorize("hasRole('ADMIN') or hasRole('PROCEDURE_EDIT')")
    fun cadastrar(
        @RequestPart("dados") dto: ProcedimentoRequestDTO,
        @RequestPart(value = "arquivo", required = false) arquivo: MultipartFile?
    ): ResponseEntity<ProcedimentoResponseDTO> {
        return ResponseEntity.status(201)
            .body(procedimentoService.cadastrar(dto, arquivo))
    }

    @PutMapping("/{id}", consumes = ["multipart/form-data"])
    @PreAuthorize("hasRole('ADMIN') or hasRole('PROCEDURE_EDIT')")
    fun atualizar(
        @PathVariable id: Long,
        @RequestPart("dados") dto: ProcedimentoRequestDTO,
        @RequestPart(value = "arquivo", required = false) arquivo: MultipartFile?
    ): ResponseEntity<ProcedimentoResponseDTO> =
        ResponseEntity.ok(procedimentoService.atualizar(id, dto, arquivo))


    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('PROCEDURE_EDIT')")
    fun deletar(@PathVariable id: Long): ResponseEntity<Void> {
        procedimentoService.deletar(id)
        return ResponseEntity.noContent().build()
    }
}

