package pucmg.ti4.backend.features.vacina

import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import pucmg.ti4.backend.features.vacina.dto.VacinaRequestDTO
import pucmg.ti4.backend.features.vacina.dto.VacinaResponseDTO

@RestController
@RequestMapping("/vacinas")
class VacinaController(
    private val vacinaService: VacinaService
) {

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    fun listar(): ResponseEntity<List<VacinaResponseDTO>> =
        ResponseEntity.ok(vacinaService.listar())

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    fun buscarPorId(@PathVariable id: Long): ResponseEntity<VacinaResponseDTO> =
        ResponseEntity.ok(vacinaService.buscarPorId(id))

    @GetMapping("/animal/{animalId}")
    @PreAuthorize("isAuthenticated()")
    fun buscarPorAnimal(@PathVariable animalId: Long): ResponseEntity<List<VacinaResponseDTO>> =
        ResponseEntity.ok(vacinaService.buscarPorAnimal(animalId))

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    fun cadastrar(@RequestBody dto: VacinaRequestDTO): ResponseEntity<VacinaResponseDTO> {
        return ResponseEntity.status(201).body(vacinaService.cadastrar(dto))
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    fun atualizar(@PathVariable id: Long, @RequestBody dto: VacinaRequestDTO): ResponseEntity<VacinaResponseDTO> {
        return ResponseEntity.ok(vacinaService.atualizar(id, dto))
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    fun deletar(@PathVariable id: Long): ResponseEntity<Void> {
        vacinaService.deletar(id)
        return ResponseEntity.noContent().build()
    }
}











// package pucmg.ti4.backend.features.vacina

// import tools.jackson.module.kotlin.jacksonObjectMapper
// import org.springframework.http.ResponseEntity
// import org.springframework.web.bind.annotation.*
// import org.springframework.web.multipart.MultipartFile
// import pucmg.ti4.backend.features.vacina.dto.VacinaRequestDTO
// import pucmg.ti4.backend.features.vacina.dto.VacinaResponseDTO

// @RestController
// @RequestMapping("/vacinas")
// class VacinaController(
//     private val vacinaService: VacinaService
// ) {

//     // Jackson 3.x já suporta LocalDate nativamente, sem módulos extras
//     private val objectMapper = jacksonObjectMapper()

//     @GetMapping
//     fun listar(): ResponseEntity<List<VacinaResponseDTO>> =
//         ResponseEntity.ok(vacinaService.listar())

//     @GetMapping("/{id}")
//     fun buscarPorId(@PathVariable id: Long): ResponseEntity<VacinaResponseDTO> =
//         ResponseEntity.ok(vacinaService.buscarPorId(id))

//     @GetMapping("/animal/{animalId}")
//     fun buscarPorAnimal(@PathVariable animalId: Long): ResponseEntity<List<VacinaResponseDTO>> =
//         ResponseEntity.ok(vacinaService.buscarPorAnimal(animalId))

//     @PostMapping
//     fun cadastrar(
//         @RequestParam("dados") dadosJson: String,
//         @RequestParam(value = "anexos", required = false) anexos: List<MultipartFile>?
//     ): ResponseEntity<VacinaResponseDTO> {
//         val dto = objectMapper.readValue(dadosJson, VacinaRequestDTO::class.java)
//         return ResponseEntity.status(201).body(vacinaService.cadastrar(dto, anexos ?: emptyList()))
//     }

//     @PutMapping("/{id}")
//     fun atualizar(
//         @PathVariable id: Long,
//         @RequestParam("dados") dadosJson: String,
//         @RequestParam(value = "anexos", required = false) anexos: List<MultipartFile>?
//     ): ResponseEntity<VacinaResponseDTO> {
//         val dto = objectMapper.readValue(dadosJson, VacinaRequestDTO::class.java)
//         return ResponseEntity.ok(vacinaService.atualizar(id, dto, anexos ?: emptyList()))
//     }

//     @DeleteMapping("/{id}")
//     fun deletar(@PathVariable id: Long): ResponseEntity<Void> {
//         vacinaService.deletar(id)
//         return ResponseEntity.noContent().build()
//     }
// }