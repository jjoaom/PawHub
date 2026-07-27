package pucmg.ti4.backend.features.medicamento

import jakarta.persistence.EntityManager
import jakarta.persistence.PersistenceContext
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import pucmg.ti4.backend.features.animal.AnimalRepository
import pucmg.ti4.backend.features.medicamento.dto.MedicamentoRequestDTO
import pucmg.ti4.backend.features.medicamento.dto.MedicamentoResponseDTO
import pucmg.ti4.backend.features.medicamento.dto.AnimalResumoDTO
import pucmg.ti4.backend.features.medicamento.enums.MedicamentoType

@Service
class MedicamentoService(
    private val medicamentoRepository: MedicamentoRepository,
    private val animalRepository: AnimalRepository
) {

    @PersistenceContext
    private lateinit var entityManager: EntityManager

    @Transactional(readOnly = true)
    fun listar(): List<MedicamentoResponseDTO> {
        val medicamentos = entityManager.createQuery(
            "SELECT DISTINCT m FROM MedicamentoEntity m LEFT JOIN FETCH m.animais",
            MedicamentoEntity::class.java
        ).resultList
        return medicamentos.map { toDTO(it) }
    }

    @Transactional(readOnly = true)
    fun buscarPorId(id: Long): MedicamentoResponseDTO {
        val medicamentos = entityManager.createQuery(
            "SELECT m FROM MedicamentoEntity m LEFT JOIN FETCH m.animais WHERE m.id = :id",
            MedicamentoEntity::class.java
        ).setParameter("id", id).resultList

        val medicamento = medicamentos.firstOrNull()
            ?: throw MedicamentoNaoEncontradoException(id)
        return toDTO(medicamento)
    }

    @Transactional(readOnly = true)
    fun buscarPorAnimal(animalId: Long): List<MedicamentoResponseDTO> {
        val medicamentos = entityManager.createQuery(
            "SELECT DISTINCT m FROM MedicamentoEntity m JOIN FETCH m.animais a WHERE a.id = :animalId",
            MedicamentoEntity::class.java
        ).setParameter("animalId", animalId).resultList
        return medicamentos.map { toDTO(it) }
    }

    @Transactional
    fun cadastrar(dto: MedicamentoRequestDTO): MedicamentoResponseDTO {
        validarDatas(dto.dataInicial, dto.dataFinal)
        val animais = animalRepository.findAllById(dto.animaisIds)
        val doseUnica = dto.doseUnica || (dto.dataInicial == dto.dataFinal && dto.intervaloHoras == 24)
        val dataFinal = if (doseUnica) dto.dataInicial else dto.dataFinal
        val intervaloHoras = if (doseUnica) 24 else dto.intervaloHoras

        val medicamento = MedicamentoEntity(
            nome = dto.nome,
            dose = dto.dose,
            observacao = dto.observacao,
            quantidadeEstoque = dto.quantidadeEstoque,
            formaFarmaceutica = dto.formaFarmaceutica,
            doseUnica = doseUnica,
            horarioInicial = dto.horarioInicial,
            intervaloHoras = intervaloHoras,
            dataInicial = dto.dataInicial,
            dataFinal = dataFinal,
            animais = animais.toMutableList()
        )

        entityManager.persist(medicamento)
        entityManager.flush()

        val saved = entityManager.createQuery(
            "SELECT m FROM MedicamentoEntity m LEFT JOIN FETCH m.animais WHERE m.id = :id",
            MedicamentoEntity::class.java
        ).setParameter("id", medicamento.id).resultList.first()

        return toDTO(saved)
    }

    @Transactional
    fun atualizar(id: Long, dto: MedicamentoRequestDTO): MedicamentoResponseDTO {
        val medicamentos = entityManager.createQuery(
            "SELECT m FROM MedicamentoEntity m LEFT JOIN FETCH m.animais WHERE m.id = :id",
            MedicamentoEntity::class.java
        ).setParameter("id", id).resultList

        val medicamento = medicamentos.firstOrNull()
            ?: throw MedicamentoNaoEncontradoException(id)

        validarDatas(dto.dataInicial, dto.dataFinal)
        val animais = animalRepository.findAllById(dto.animaisIds)
        val doseUnica = dto.doseUnica || (dto.dataInicial == dto.dataFinal && dto.intervaloHoras == 24)
        val dataFinal = if (doseUnica) dto.dataInicial else dto.dataFinal
        val intervaloHoras = if (doseUnica) 24 else dto.intervaloHoras

        medicamento.apply {
            nome = dto.nome
            dose = dto.dose
            observacao = dto.observacao
            quantidadeEstoque = dto.quantidadeEstoque
            formaFarmaceutica = dto.formaFarmaceutica
            this.doseUnica = doseUnica
            horarioInicial = dto.horarioInicial
            this.intervaloHoras = intervaloHoras
            dataInicial = dto.dataInicial
            this.dataFinal = dataFinal
            this.animais = animais.toMutableList()
        }
        entityManager.merge(medicamento)
        entityManager.flush()

        val updated = entityManager.createQuery(
            "SELECT m FROM MedicamentoEntity m LEFT JOIN FETCH m.animais WHERE m.id = :id",
            MedicamentoEntity::class.java
        ).setParameter("id", id).resultList.first()

        return toDTO(updated)
    }

    @Transactional
    fun removerAnimal(animalId: Long) {
        val medicamentos = medicamentoRepository.findByAnimalId(animalId)
        medicamentos.forEach { medicamento ->
            medicamento.animais.removeAll { it.id == animalId }
        }
    }

    @Transactional
    fun deletar(id: Long) {
        val medicamento = medicamentoRepository.findById(id)
            .orElseThrow { MedicamentoNaoEncontradoException(id) }
        medicamentoRepository.delete(medicamento)
    }

    private fun toDTO(medicamento: MedicamentoEntity): MedicamentoResponseDTO {
        return MedicamentoResponseDTO(
            id = medicamento.id,
            nome = medicamento.nome,
            dose = medicamento.dose,
            observacao = medicamento.observacao,
            quantidadeEstoque = medicamento.quantidadeEstoque,
            formaFarmaceutica = medicamento.formaFarmaceutica.name,
            doseUnica = medicamento.doseUnica,
            horarioInicial = medicamento.horarioInicial,
            intervaloHoras = medicamento.intervaloHoras,
            dataInicial = medicamento.dataInicial,
            dataFinal = medicamento.dataFinal,
            animais = medicamento.animais.map { animal ->
                AnimalResumoDTO(
                    id = animal.id,
                    nome = animal.nome
                )
            }
        )
    }

    private fun validarDatas(dataInicial: java.time.LocalDate, dataFinal: java.time.LocalDate) {
        if (dataFinal.isBefore(dataInicial)) {
            throw IllegalArgumentException("Data final não pode ser anterior à data inicial")
        }
    }
}

class MedicamentoNaoEncontradoException(id: Long) : 
    RuntimeException("Medicamento com ID $id não encontrado")