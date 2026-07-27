package pucmg.ti4.backend.features.procedimento

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.multipart.MultipartFile
import pucmg.ti4.backend.features.animal.AnimalRepository
import pucmg.ti4.backend.features.anexo.AnexoService
import pucmg.ti4.backend.features.procedimento.dto.ProcedimentoRequestDTO
import pucmg.ti4.backend.features.procedimento.dto.ProcedimentoResponseDTO

@Service
class ProcedimentoService(
    private val procedimentoRepository: ProcedimentoRepository,
    private val animalRepository: AnimalRepository,
    private val anexoService: AnexoService
) {

    companion object {
        private const val ENTIDADE = "procedimento"
    }

    //listar procedimentos

    fun listar(): List<ProcedimentoResponseDTO> {
        val procedimentos = procedimentoRepository.findAll()
        return enriquecerComAnexos(procedimentos)
    }

    fun buscarPorId(id: Long): ProcedimentoResponseDTO {
        val procedimento = buscarEntidade(id)
        val anexo = anexoService.listarAnexos(ENTIDADE, id).firstOrNull()
        return toResponseDTO(procedimento, anexo)
    }

    fun buscarPorAnimal(animalId: Long): List<ProcedimentoResponseDTO> {
        val procedimentos = procedimentoRepository.findByAnimalId(animalId)
        return enriquecerComAnexos(procedimentos)
    }

    //criar procedimentos

    @Transactional
    fun cadastrar(dto: ProcedimentoRequestDTO, arquivo: MultipartFile?): ProcedimentoResponseDTO {
        val animal = animalRepository.findById(dto.animalId)
            .orElseThrow { NoSuchElementException("Animal ${dto.animalId} não encontrado.") }

        val procedimento = ProcedimentoEntity(
            dataProcedimento = dto.dataProcedimento,
            horario = dto.horario,
            localProcedimento = dto.localProcedimento,
            descricao = dto.descricao,
            dataRetorno = dto.dataRetorno,
            horarioRetorno = dto.horarioRetorno,
            animal = animal
        )

        val salvo = procedimentoRepository.save(procedimento)

        val anexo = arquivo?.takeIf { !it.isEmpty }
            ?.let { anexoService.salvarAnexo(ENTIDADE, requireNotNull(salvo.id) { "ID do procedimento não gerado" }, it) }

        return toResponseDTO(salvo, anexo)
    }

    //atualizar procedimentos

    @Transactional
    fun atualizar(
        id: Long,
        dto: ProcedimentoRequestDTO,
        arquivo: MultipartFile?
    ): ProcedimentoResponseDTO {
        val procedimento = buscarEntidade(id)

        val animal = animalRepository.findById(dto.animalId)
            .orElseThrow { NoSuchElementException("Animal ${dto.animalId} não encontrado.") }

        procedimento.dataProcedimento = dto.dataProcedimento
        procedimento.horario = dto.horario
        procedimento.localProcedimento = dto.localProcedimento
        procedimento.descricao = dto.descricao
        procedimento.dataRetorno = dto.dataRetorno
        procedimento.horarioRetorno = dto.horarioRetorno
        procedimento.animal = animal

        val salvo = procedimentoRepository.save(procedimento)

        // Se foi enviado um novo arquivo, substitui o anexo anterior
        val anexo = if (arquivo != null && !arquivo.isEmpty) {
            anexoService.substituirAnexoPrincipal(ENTIDADE, requireNotNull(salvo.id) { "ID do procedimento não gerado" }, arquivo)
        } else {
            anexoService.listarAnexos(ENTIDADE, requireNotNull(salvo.id) { "ID do procedimento não gerado" }).firstOrNull()
        }

        return toResponseDTO(salvo, anexo)
    }

    //deletar procedimentos

    @Transactional
    fun deletar(id: Long) {
        if (!procedimentoRepository.existsById(id)) {
            throw NoSuchElementException("Procedimento $id não encontrado.")
        }
        // Remove o anexo vinculado antes de deletar o procedimento
        anexoService.deletarTodosAnexos(ENTIDADE, id)
        procedimentoRepository.deleteById(id)
    }


    @Transactional
    fun deletarPorAnimal(animalId: Long) {
        val procedimentos = procedimentoRepository.findByAnimalId(animalId)
        procedimentos.forEach { p ->
            anexoService.deletarTodosAnexos(ENTIDADE, requireNotNull(p.id) { "ID do procedimento não pode ser nulo" })
        }
        procedimentoRepository.deleteByAnimalId(animalId)
    }

    //exececoes privadas

    private fun buscarEntidade(id: Long): ProcedimentoEntity =
        procedimentoRepository.findById(id)
            .orElseThrow { NoSuchElementException("Procedimento $id não encontrado.") }

    /**
     * Busca todos os anexos dos procedimentos em uma única query (sem N+1)
     * e monta a lista de DTOs.
     */
    private fun enriquecerComAnexos(
        procedimentos: List<ProcedimentoEntity>
    ): List<ProcedimentoResponseDTO> {
        if (procedimentos.isEmpty()) return emptyList()

        val ids = procedimentos.mapNotNull { it.id }

        val anexosPorProcedimento = anexoService
            .listarAnexosPorIds(ENTIDADE, ids)
            .groupBy { it.entidadeId }

        return procedimentos.map { p ->
            val anexo = anexosPorProcedimento[p.id]?.firstOrNull()
            toResponseDTO(p, anexo)
        }
    }

    private fun toResponseDTO(
        p: ProcedimentoEntity,
        anexo: pucmg.ti4.backend.features.anexo.dto.AnexoResumoDTO?
    ) = ProcedimentoResponseDTO(
        id = requireNotNull(p.id) { "ID do procedimento não pode ser nulo" },
        dataProcedimento = p.dataProcedimento,
        horario = p.horario,
        localProcedimento = p.localProcedimento,
        descricao = p.descricao,
        dataRetorno = p.dataRetorno,
        horarioRetorno = p.horarioRetorno,
        animalId = requireNotNull(p.animal.id) { "ID do animal no procedimento não pode ser nulo" },
        anexo = anexo
    )
}