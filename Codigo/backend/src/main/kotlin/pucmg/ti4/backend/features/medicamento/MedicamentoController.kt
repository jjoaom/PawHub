package pucmg.ti4.backend.features.medicamento

import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import jakarta.validation.Valid
import pucmg.ti4.backend.features.medicamento.dto.MedicamentoRequestDTO
import pucmg.ti4.backend.features.medicamento.dto.MedicamentoResponseDTO

@RestController
@RequestMapping("/medicamentos")
class MedicamentoController(
    private val medicamentoService: MedicamentoService
) {

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('MEDICATION_VIEW')")
    fun listar(): ResponseEntity<List<MedicamentoResponseDTO>> =
        ResponseEntity.ok(medicamentoService.listar())

    @GetMapping("/animal/{animalId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MEDICATION_VIEW')")
    fun buscarPorAnimal(@PathVariable animalId: Long): ResponseEntity<List<MedicamentoResponseDTO>> =
        ResponseEntity.ok(medicamentoService.buscarPorAnimal(animalId))

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MEDICATION_VIEW')")
    fun buscarPorId(@PathVariable id: Long): ResponseEntity<MedicamentoResponseDTO> =
        ResponseEntity.ok(medicamentoService.buscarPorId(id))

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('MEDICATION_EDIT')")
    fun cadastrar(@Valid @RequestBody dto: MedicamentoRequestDTO): ResponseEntity<MedicamentoResponseDTO> {
        return ResponseEntity.status(201).body(medicamentoService.cadastrar(dto))
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MEDICATION_EDIT')")
    fun atualizar(
        @PathVariable id: Long,
        @Valid @RequestBody dto: MedicamentoRequestDTO
    ): ResponseEntity<MedicamentoResponseDTO> {
        return ResponseEntity.ok(medicamentoService.atualizar(id, dto))
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MEDICATION_EDIT')")
    fun deletar(@PathVariable id: Long): ResponseEntity<Void> {
        medicamentoService.deletar(id)
        return ResponseEntity.noContent().build()
    }
}