package pucmg.ti4.backend.features.vacina

import jakarta.persistence.EntityManager
import jakarta.persistence.PersistenceContext
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import pucmg.ti4.backend.features.animal.AnimalRepository
import pucmg.ti4.backend.features.anexo.AnexoService
import pucmg.ti4.backend.features.vacina.dto.VacinaRequestDTO
import pucmg.ti4.backend.features.vacina.dto.VacinaResponseDTO
import pucmg.ti4.backend.features.vacina.dto.AnimalResumoDTO

@Service
class VacinaService(
    private val vacinaRepository: VacinaRepository,
    private val animalRepository: AnimalRepository,
    private val anexoService: AnexoService
) {

    @PersistenceContext
    private lateinit var entityManager: EntityManager

    companion object {
        const val ENTIDADE = "vacina"
    }

    @Transactional(readOnly = true)
    fun listar(): List<VacinaResponseDTO> {
        val vacinas = entityManager.createQuery(
            "SELECT DISTINCT v FROM VacinaEntity v LEFT JOIN FETCH v.animais",
            VacinaEntity::class.java
        ).resultList
        return vacinas.map { toDTO(it) }
    }

    @Transactional(readOnly = true)
    fun buscarPorId(id: Long): VacinaResponseDTO {
        val vacinas = entityManager.createQuery(
            "SELECT v FROM VacinaEntity v LEFT JOIN FETCH v.animais WHERE v.id = :id",
            VacinaEntity::class.java
        ).setParameter("id", id).resultList

        val vacina = vacinas.firstOrNull()
            ?: throw RuntimeException("Vacina não encontrada")
        return toDTO(vacina)
    }

    @Transactional(readOnly = true)
    fun buscarPorAnimal(animalId: Long): List<VacinaResponseDTO> {
        val vacinas = entityManager.createQuery(
            "SELECT DISTINCT v FROM VacinaEntity v JOIN FETCH v.animais a WHERE a.id = :animalId",
            VacinaEntity::class.java
        ).setParameter("animalId", animalId).resultList
        return vacinas.map { toDTO(it) }
    }

    @Transactional
    fun cadastrar(dto: VacinaRequestDTO): VacinaResponseDTO {
        val animais = animalRepository.findAllById(dto.animaisIds)

        val vacina = VacinaEntity(
            name = dto.name,
            description = dto.description,
            species = dto.species,
            dosagem = dto.dosagem,
            localAplicacao = dto.local_aplicacao,
            dataAplicacao = dto.data_aplicacao,
            dataInicial = dto.data_inicial,
            dataProxima = dto.data_proxima,
            ciclos = dto.ciclos,
            animais = animais.toMutableList()
        )

        entityManager.persist(vacina)
        entityManager.flush()

        val saved = entityManager.createQuery(
            "SELECT v FROM VacinaEntity v LEFT JOIN FETCH v.animais WHERE v.id = :id",
            VacinaEntity::class.java
        ).setParameter("id", vacina.id).resultList.first()

        return toDTO(saved)
    }

    @Transactional
    fun atualizar(id: Long, dto: VacinaRequestDTO): VacinaResponseDTO {
        val vacinas = entityManager.createQuery(
            "SELECT v FROM VacinaEntity v LEFT JOIN FETCH v.animais WHERE v.id = :id",
            VacinaEntity::class.java
        ).setParameter("id", id).resultList

        val vacina = vacinas.firstOrNull()
            ?: throw RuntimeException("Vacina não encontrada")

        val animais = animalRepository.findAllById(dto.animaisIds)

        vacina.name = dto.name
        vacina.description = dto.description
        vacina.species = dto.species
        vacina.dosagem = dto.dosagem
        vacina.localAplicacao = dto.local_aplicacao
        vacina.dataAplicacao = dto.data_aplicacao
        vacina.dataInicial = dto.data_inicial
        vacina.dataProxima = dto.data_proxima
        vacina.ciclos = dto.ciclos
        vacina.animais = animais.toMutableList()

        entityManager.merge(vacina)
        entityManager.flush()

        return toDTO(vacina)
    }

    @Transactional
    fun deletar(id: Long) {
        val vacina = entityManager.find(VacinaEntity::class.java, id)
            ?: throw RuntimeException("Vacina não encontrada")

        anexoService.deletarTodosAnexos(ENTIDADE, id)
        entityManager.remove(vacina)
    }

    private fun toDTO(v: VacinaEntity): VacinaResponseDTO {
        val anexos = v.id?.let { anexoService.listarAnexos(ENTIDADE, it) } ?: emptyList()

        return VacinaResponseDTO(
            id = v.id,
            name = v.name,
            description = v.description,
            species = v.species,
            dosagem = v.dosagem?.name,
            local_aplicacao = v.localAplicacao,   
            data_aplicacao = v.dataAplicacao,     
            data_inicial = v.dataInicial,        
            data_proxima = v.dataProxima,         
            ciclos = v.ciclos,
            animais = v.animais.map {
                AnimalResumoDTO(
                    id = it.id,
                    nome = it.nome
                )
            },
            anexos = anexos
        )
    }
}