package pucmg.ti4.backend.features.perfilcomportamental

import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import org.springframework.security.access.prepost.PreAuthorize
import pucmg.ti4.backend.features.perfilcomportamental.dto.PerfilComportamentalRequestDTO
import pucmg.ti4.backend.features.perfilcomportamental.dto.PerfilComportamentalResponseDTO

@RestController
@RequestMapping("/perfis-comportamentais")
class PerfilComportamentalController(
    private val perfilService: PerfilComportamentalService
) {

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANIMAL_EDIT')")
    fun listar(): ResponseEntity<List<PerfilComportamentalResponseDTO>> =
        ResponseEntity.ok(perfilService.listar())

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANIMAL_EDIT')")
    fun buscarPorId(@PathVariable id: Long): ResponseEntity<PerfilComportamentalResponseDTO> =
        ResponseEntity.ok(perfilService.buscarPorId(id))

    @GetMapping("/animal/{idAnimal}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANIMAL_EDIT')")
    fun buscarPorAnimal(@PathVariable idAnimal: Long): ResponseEntity<PerfilComportamentalResponseDTO> =
        ResponseEntity.ok(perfilService.buscarPorAnimal(idAnimal))



    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANIMAL_VIEW')")
    fun cadastrar(@RequestBody dto: PerfilComportamentalRequestDTO): ResponseEntity<PerfilComportamentalResponseDTO> =
        ResponseEntity.status(201).body(perfilService.cadastrar(dto))

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANIMAL_VIEW')")
    fun atualizar(
        @PathVariable id: Long,
        @RequestBody dto: PerfilComportamentalRequestDTO
    ): ResponseEntity<PerfilComportamentalResponseDTO> =
        ResponseEntity.ok(perfilService.atualizar(id, dto))

    @PutMapping("/animal/{idAnimal}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANIMAL_VIEW')")
    fun atualizarPorAnimal(
        @PathVariable idAnimal: Long,
        @RequestBody dto: PerfilComportamentalRequestDTO
    ): ResponseEntity<PerfilComportamentalResponseDTO> =
        ResponseEntity.ok(perfilService.atualizarPorAnimal(idAnimal, dto))

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANIMAL_VIEW')")
    fun deletar(@PathVariable id: Long): ResponseEntity<Void> {
        perfilService.deletar(id)
        return ResponseEntity.noContent().build()
    }
}