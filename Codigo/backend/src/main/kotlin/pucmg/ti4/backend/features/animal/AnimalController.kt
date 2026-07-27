package pucmg.ti4.backend.features.animal

import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import pucmg.ti4.backend.features.animal.dto.AnimalComFotoDTO
import pucmg.ti4.backend.features.animal.dto.AnimalResumoDTO
import pucmg.ti4.backend.features.animal.enums.AnimalEspecie
import pucmg.ti4.backend.features.animal.enums.AnimalFase
import pucmg.ti4.backend.features.animal.enums.FaseInfo

@RestController
@RequestMapping("/animais")
class AnimalController(
    private val animalService: AnimalService
) {

    @PostMapping("/criarAnimal")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANIMAL_EDIT')")
    fun criarAnimal(@RequestBody animal: AnimalEntity): ResponseEntity<AnimalResumoDTO> {
        val salvo = animalService.criarAnimal(animal)
        return ResponseEntity.status(201).body(AnimalResumoDTO(salvo))
    }

    @PostMapping("/calcular-idade")
    fun calcularIdade(@RequestBody animal: AnimalEntity): ResponseEntity<Int> {
        return ResponseEntity.ok(animalService.calcularIdade(animal))
    }

    @GetMapping("/fases/{especie}")
    fun listarFases(@PathVariable especie: AnimalEspecie): ResponseEntity<List<FaseInfo>> {
        return ResponseEntity.ok(animalService.listarFasesPorEspecie(especie))
    }

    @GetMapping("/validar-fase")
    fun validarFase(@RequestParam especie: AnimalEspecie, @RequestParam fase: AnimalFase): ResponseEntity<String> {
        animalService.validarFase(especie, fase)
        return ResponseEntity.ok("Fase válida para a espécie")
    }

    @GetMapping("/{id}")
    fun buscarPorId(@PathVariable id: Long): ResponseEntity<AnimalResumoDTO> {
        return ResponseEntity.ok(AnimalResumoDTO(animalService.buscarPorId(id)))
    }

    @GetMapping("/{id}/detalhes")
    fun buscarAnimalComFoto(@PathVariable id: Long): ResponseEntity<AnimalComFotoDTO> {
        return ResponseEntity.ok(animalService.buscarAnimalComFoto(id))
    }

    @GetMapping
    fun listarTodosAnimais(): ResponseEntity<List<AnimalComFotoDTO>> {
        return ResponseEntity.ok(animalService.listarTodosAnimais())
    }

    @PutMapping("/{id}")
    fun atualizarAnimal(@PathVariable id: Long, @RequestBody animal: AnimalEntity): ResponseEntity<AnimalResumoDTO> {
        return ResponseEntity.ok(AnimalResumoDTO(animalService.atualizarAnimal(id, animal)))
    }

    @DeleteMapping("/{id}")
    fun deletarAnimal(@PathVariable id: Long): ResponseEntity<String> {
        animalService.deletarAnimal(id)
        return ResponseEntity.ok("Animal deletado com sucesso")
    }
}
