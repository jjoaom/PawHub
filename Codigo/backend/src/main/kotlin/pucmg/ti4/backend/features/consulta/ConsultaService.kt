package pucmg.ti4.backend.features.consulta

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.multipart.MultipartFile
import pucmg.ti4.backend.features.anexo.AnexoService
import pucmg.ti4.backend.features.anexo.dto.AnexoResumoDTO
import pucmg.ti4.backend.features.animal.AnimalRepository
import pucmg.ti4.backend.features.consulta.dto.ConsultaRequestDTO
import pucmg.ti4.backend.features.consulta.dto.ConsultaResponseDTO

@Service
class ConsultaService(
    private val consultaRepository: ConsultaRepository,
    private val animalRepository: AnimalRepository,
    private val anexoService: AnexoService
) {

    companion object {
        private const val ENTIDADE = "consulta"
    }

    // ----- CRIAR -----

    @Transactional
    fun criarConsulta(dto: ConsultaRequestDTO, arquivo: MultipartFile?): ConsultaResponseDTO {
        validarDTO(dto)

        val animal = animalRepository.findById(dto.animalId)
            .orElseThrow { NoSuchElementException("Animal ${dto.animalId} não encontrado.") }

        val consulta = ConsultaEntity(
            animal = animal,
            dataConsulta = dto.dataConsulta,
            horarioConsulta = dto.horarioConsulta,
            localConsulta = dto.localConsulta?.trim()?.takeIf { it.isNotBlank() },
            nomeVeterinario = dto.nomeVeterinario.trim(),
            nomeResponsavel = dto.nomeResponsavel.trim()
        )

        val salva = consultaRepository.save(consulta)

        // Salva o documento anexado, se enviado
        arquivo?.let { anexoService.salvarAnexo(ENTIDADE, requireNotNull(salva.id) { "ID da consulta não gerado" }, it) }

        return toResponseDTO(salva)
    }

    // ----- BUSCAR -----

    fun buscarPorId(id: Long): ConsultaResponseDTO {
        val consulta = consultaRepository.findById(id)
            .orElseThrow { NoSuchElementException("Consulta $id não encontrada.") }
        return toResponseDTO(consulta)
    }

    fun listarTodas(): List<ConsultaResponseDTO> {
        val consultas = consultaRepository.findAll()
        if (consultas.isEmpty()) return emptyList()

        // Busca todos os anexos de uma vez para evitar N+1
        val ids = consultas.mapNotNull { it.id }
        val anexosPorConsulta = anexoService
            .listarAnexosPorIds(ENTIDADE, ids)
            .groupBy { it.entidadeId }

        return consultas.map { consulta ->
            toResponseDTO(
                consulta,
                anexosPorConsulta[consulta.id] ?: emptyList()
            )
        }
    }

    fun buscarPorAnimal(animalId: Long): List<ConsultaResponseDTO> {
        val consultas = consultaRepository.findByAnimalId(animalId)
        if (consultas.isEmpty()) return emptyList()

        val ids = consultas.mapNotNull { it.id }
        val anexosPorConsulta = anexoService
            .listarAnexosPorIds(ENTIDADE, ids)
            .groupBy { it.entidadeId }

        return consultas.map { consulta ->
            toResponseDTO(
                consulta,
                anexosPorConsulta[consulta.id] ?: emptyList()
            )
        }
    }

    // ----- ATUALIZAR -----

    @Transactional
    fun atualizarConsulta(id: Long, dto: ConsultaRequestDTO, arquivo: MultipartFile?): ConsultaResponseDTO {
        validarDTO(dto)

        val consultaExistente = consultaRepository.findById(id)
            .orElseThrow { NoSuchElementException("Consulta $id não encontrada.") }

        val animal = animalRepository.findById(dto.animalId)
            .orElseThrow { NoSuchElementException("Animal ${dto.animalId} não encontrado.") }

        val consultaAtualizada = ConsultaEntity(
            id = consultaExistente.id,
            animal = animal,
            dataConsulta = dto.dataConsulta,
            horarioConsulta = dto.horarioConsulta,
            localConsulta = dto.localConsulta?.trim()?.takeIf { it.isNotBlank() },
            nomeVeterinario = dto.nomeVeterinario.trim(),
            nomeResponsavel = dto.nomeResponsavel.trim()
        )

        val salva = consultaRepository.save(consultaAtualizada)

        // Se um novo arquivo foi enviado, substitui o anterior
        arquivo?.let { anexoService.substituirAnexoPrincipal(ENTIDADE, requireNotNull(salva.id) { "ID da consulta não gerado" }, it) }

        return toResponseDTO(salva)
    }

    // ----- EXCLUIR -----

    @Transactional
    fun excluirConsulta(id: Long) {
        if (!consultaRepository.existsById(id)) {
            throw NoSuchElementException("Consulta $id não encontrada.")
        }
        // Remove os anexos vinculados antes de deletar a consulta
        anexoService.deletarTodosAnexos(ENTIDADE, id)
        consultaRepository.deleteById(id)
    }

    /**
     * Exclui todas as consultas (e seus anexos) vinculadas a um animal.
     * Chamado pelo AnimalService antes de deletar o animal.
     */
    @Transactional
    fun excluirPorAnimal(animalId: Long) {
        val consultas = consultaRepository.findByAnimalId(animalId)
        consultas.forEach { consulta ->
            anexoService.deletarTodosAnexos(ENTIDADE, requireNotNull(consulta.id) { "ID da consulta não pode ser nulo" })
        }
        consultaRepository.deleteByAnimalId(animalId)
    }

    // ----- HELPERS -----

    private fun validarDTO(dto: ConsultaRequestDTO) {
        require(dto.nomeVeterinario.isNotBlank()) { "Nome do veterinário não pode ser vazio." }
        require(dto.nomeResponsavel.isNotBlank()) { "Nome do responsável não pode ser vazio." }
    }

    private fun toResponseDTO(
        consulta: ConsultaEntity,
        anexos: List<AnexoResumoDTO> = anexoService.listarAnexos(ENTIDADE, requireNotNull(consulta.id) { "ID da consulta não pode ser nulo" })
    ): ConsultaResponseDTO {
        return ConsultaResponseDTO(
            id = requireNotNull(consulta.id) { "ID da consulta não pode ser nulo" },
            animalId = requireNotNull(consulta.animal.id) { "ID do animal na consulta não pode ser nulo" },
            nomeAnimal = consulta.animal.nome,
            dataConsulta = consulta.dataConsulta,
            horarioConsulta = consulta.horarioConsulta,
            localConsulta = consulta.localConsulta,
            nomeVeterinario = consulta.nomeVeterinario,
            nomeResponsavel = consulta.nomeResponsavel,
            anexos = anexos
        )
    }
}