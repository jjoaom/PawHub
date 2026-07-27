package pucmg.ti4.backend.features.perfilcomportamental

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException
import pucmg.ti4.backend.features.animal.AnimalRepository
import pucmg.ti4.backend.features.perfilcomportamental.dto.ComportamentoGeralDTO
import pucmg.ti4.backend.features.perfilcomportamental.dto.ItemComportamentoDTO
import pucmg.ti4.backend.features.perfilcomportamental.dto.PerfilComportamentalRequestDTO
import pucmg.ti4.backend.features.perfilcomportamental.dto.PerfilComportamentalResponseDTO
import pucmg.ti4.backend.features.perfilcomportamental.dto.SocializacaoDTO


@Service
class PerfilComportamentalService(
    private val perfilRepository: PerfilComportamentalRepository,
    private val animalRepository: AnimalRepository

) {

    @Transactional(readOnly = true)
    fun listar(): List<PerfilComportamentalResponseDTO> =
        perfilRepository.findAll().map { toDTO(it) }

    @Transactional(readOnly = true)
    fun buscarPorId(id: Long): PerfilComportamentalResponseDTO {
        val perfil = perfilRepository.findById(id)
            .orElseThrow { naoEncontrado("Perfil comportamental com ID $id nao encontrado") }

        return toDTO(perfil)
    }

    @Transactional(readOnly = true)
    fun buscarPorAnimal(animalId: Long): PerfilComportamentalResponseDTO {
        val perfil = perfilRepository.findByAnimal_Id(animalId)
            ?: throw naoEncontrado("Perfil comportamental do animal $animalId nao encontrado")

        return toDTO(perfil)
    }



    @Transactional
    fun cadastrar(dto: PerfilComportamentalRequestDTO): PerfilComportamentalResponseDTO {
        if (perfilRepository.existsByAnimal_Id(dto.idAnimal)) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "Animal ja possui perfil comportamental cadastrado")
        }

        val animal = animalRepository.findById(dto.idAnimal)
            .orElseThrow { naoEncontrado("Animal nao encontrado") }

        val perfil = PerfilComportamentalEntity(
            animal = animal,
            personalidade = dto.personalidade.trim(),
            dicaOng = dto.dicaOng?.trim(),
        )

        aplicarDTO(perfil, dto)

        return toDTO(perfilRepository.save(perfil))
    }

    @Transactional
    fun atualizar(id: Long, dto: PerfilComportamentalRequestDTO): PerfilComportamentalResponseDTO {
        val perfil = perfilRepository.findById(id)
            .orElseThrow { naoEncontrado("Perfil comportamental com ID $id nao encontrado") }

        atualizarAnimalSeNecessario(perfil, dto.idAnimal)
        aplicarDTO(perfil, dto)

        return toDTO(perfilRepository.save(perfil))
    }

    @Transactional
    fun atualizarPorAnimal(animalId: Long, dto: PerfilComportamentalRequestDTO): PerfilComportamentalResponseDTO {
        val perfil = perfilRepository.findByAnimal_Id(animalId)
            ?: throw naoEncontrado("Perfil comportamental do animal $animalId nao encontrado")

        aplicarDTO(perfil, dto.copy(idAnimal = animalId))

        return toDTO(perfilRepository.save(perfil))
    }

    @Transactional
    fun deletar(id: Long) {
        if (!perfilRepository.existsById(id)) {
            throw naoEncontrado("Perfil comportamental com ID $id nao encontrado")
        }

        perfilRepository.deleteById(id)
    }

    private fun atualizarAnimalSeNecessario(perfil: PerfilComportamentalEntity, animalId: Long) {
        if (perfil.animal.id == animalId) return

        if (perfilRepository.existsByAnimal_Id(animalId)) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "Animal ja possui perfil comportamental cadastrado")
        }

        perfil.animal = animalRepository.findById(animalId)
            .orElseThrow { naoEncontrado("Animal nao encontrado") }
    }

    private fun aplicarDTO(perfil: PerfilComportamentalEntity, dto: PerfilComportamentalRequestDTO) {
        val socializacao = dto.socializacao
        val comportamentoGeral = dto.comportamentoGeral

        perfil.personalidade = dto.personalidade.trim()
        perfil.dicaOng = dto.dicaOng?.trim()
        perfil.statusPessoas = socializacao.pessoas.status
        perfil.descricaoPessoas = socializacao.pessoas.descricao?.trim()
        perfil.statusCriancas = socializacao.criancas.status
        perfil.descricaoCriancas = socializacao.criancas.descricao?.trim()
        perfil.statusCaes = socializacao.caes.status
        perfil.descricaoCaes = socializacao.caes.descricao?.trim()
        perfil.statusGatos = socializacao.gatos.status
        perfil.descricaoGatos = socializacao.gatos.descricao?.trim()
        perfil.energia = comportamentoGeral.energia?.trim()
        perfil.vocalizacao = comportamentoGeral.vocalizacao?.trim()
        perfil.passeios = comportamentoGeral.passeios?.trim()
        perfil.gostaDe.clear()
        perfil.gostaDe.addAll(dto.gostaDe.map { it.trim() }.filter { it.isNotBlank() }.distinct())
        perfil.naoGostaDe.clear()
        perfil.naoGostaDe.addAll(dto.naoGostaDe.map { it.trim() }.filter { it.isNotBlank() }.distinct())
    }

    private fun toDTO(perfil: PerfilComportamentalEntity): PerfilComportamentalResponseDTO =
        PerfilComportamentalResponseDTO(
            id = perfil.id,
            idAnimal = requireNotNull(perfil.animal.id) { "ID do animal no perfil não pode ser nulo" },
            personalidade = perfil.personalidade,
            dicaOng = perfil.dicaOng,
            socializacao = SocializacaoDTO(
                pessoas = ItemComportamentoDTO(perfil.statusPessoas, perfil.descricaoPessoas.orEmpty()),
                criancas = ItemComportamentoDTO(perfil.statusCriancas, perfil.descricaoCriancas.orEmpty()),
                caes = ItemComportamentoDTO(perfil.statusCaes, perfil.descricaoCaes.orEmpty()),
                gatos = ItemComportamentoDTO(perfil.statusGatos, perfil.descricaoGatos.orEmpty())
            ),
            comportamentoGeral = ComportamentoGeralDTO(
                energia = perfil.energia.orEmpty(),
                vocalizacao = perfil.vocalizacao.orEmpty(),
                passeios = perfil.passeios.orEmpty()
            ),
            gostaDe = perfil.gostaDe.toList(),
            naoGostaDe = perfil.naoGostaDe.toList()
        )

    private fun naoEncontrado(mensagem: String) =
        ResponseStatusException(HttpStatus.NOT_FOUND, mensagem)
}