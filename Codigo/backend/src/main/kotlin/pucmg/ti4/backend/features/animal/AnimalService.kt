package pucmg.ti4.backend.features.animal

import org.springframework.context.annotation.Lazy
import org.springframework.stereotype.Service
import java.time.LocalDate
import java.time.Period
import pucmg.ti4.backend.features.animal.dto.AnimalComFotoDTO
import pucmg.ti4.backend.features.animal.dto.AnimalResumoDTO
import pucmg.ti4.backend.features.animal.enums.AnimalEspecie
import pucmg.ti4.backend.features.animal.enums.AnimalFase
import pucmg.ti4.backend.features.animal.enums.FaseInfo
import pucmg.ti4.backend.features.anexo.AnexoService
import pucmg.ti4.backend.features.vacina.VacinaRepository
import pucmg.ti4.backend.features.procedimento.ProcedimentoService
import pucmg.ti4.backend.features.consulta.ConsultaService
import org.springframework.transaction.annotation.Transactional
import pucmg.ti4.backend.features.medicamento.MedicamentoService
import pucmg.ti4.backend.features.perfilcomportamental.PerfilComportamentalEntity

@Service
class AnimalService(
    private val animalRepository: AnimalRepository,
    private val anexoService: AnexoService,
    private val vacinaRepository: VacinaRepository,
    @Lazy private val procedimentoService: ProcedimentoService,
    @Lazy private val consultaService: ConsultaService,
    @Lazy private val medicamentoService: MedicamentoService
) {

    @Transactional
    fun criarAnimal(animal: AnimalEntity): AnimalEntity {
        animal.perfilComportamental = PerfilComportamentalEntity(
            animal = animal,
            personalidade = ""
        )
        return animalRepository.save(animal)
    }

    fun buscarPorId(id: Long): AnimalEntity =
        animalRepository.findById(id)
            .orElseThrow { RuntimeException("Animal não encontrado") }

    fun buscarAnimalComFoto(id: Long): AnimalComFotoDTO {
        val animal = buscarPorId(id)
        val animalId = requireNotNull(animal.id) { "ID do animal não pode ser nulo" }
        val urlFoto = anexoService
            .listarAnexos("animal", animalId)
            .firstOrNull()
            ?.urlDownload
        return AnimalComFotoDTO(animal = AnimalResumoDTO(animal), urlFoto = urlFoto)
    }

    fun calcularIdade(animal: AnimalEntity): Int {
        return Period.between(animal.dataNascimento, LocalDate.now()).years
    }

    fun listarFasesPorEspecie(especie: AnimalEspecie): List<FaseInfo> {
        return especie.fases
    }

    fun validarFase(especie: AnimalEspecie, fase: AnimalFase) {
        val fasesValidas = AnimalEspecie.fasesValidas(especie)
        if (fase !in fasesValidas) {
            throw IllegalArgumentException("Fase inválida para a espécie")
        }
    }

    @Transactional
    fun atualizarAnimal(id: Long, animalAtualizado: AnimalEntity): AnimalEntity {
        val existente = animalRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Animal não encontrado") }

        existente.nome = animalAtualizado.nome
        existente.dataNascimento = animalAtualizado.dataNascimento
        existente.sexo = animalAtualizado.sexo
        existente.especie = animalAtualizado.especie
        existente.faseAnimal = animalAtualizado.faseAnimal
        existente.porteAnimal = animalAtualizado.porteAnimal
        existente.status = animalAtualizado.status
        existente.cor = animalAtualizado.cor
        existente.peso = animalAtualizado.peso
        existente.observacao = animalAtualizado.observacao

        return animalRepository.save(existente)
    }

    fun listarTodosAnimais(): List<AnimalComFotoDTO> {
        val animais = animalRepository.findAll()

        val ids = animais.mapNotNull { it.id }

        val anexosPorAnimal = anexoService
            .listarAnexosPorIds("animal", ids)
            .groupBy { it.entidadeId }

        return animais.map { animal ->
            val urlFoto = anexosPorAnimal[animal.id]?.firstOrNull()?.urlDownload
            AnimalComFotoDTO(animal = AnimalResumoDTO(animal), urlFoto = urlFoto)
        }
    }

    @Transactional
    fun deletarAnimal(id: Long) {
        val animal = animalRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Animal não encontrado") }

        val animalId = requireNotNull(animal.id) { "ID do animal não pode ser nulo" }

        procedimentoService.deletarPorAnimal(animalId)
        consultaService.excluirPorAnimal(animalId)
        vacinaRepository.deleteVacinaAnimalByAnimalId(animalId)
        anexoService.deletarTodosAnexos("animal", animalId)
        medicamentoService.removerAnimal(animalId)
        animalRepository.delete(animal)
    }
}
