package pucmg.ti4.backend.features.anexo

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.stereotype.Repository
import org.springframework.transaction.annotation.Transactional

@Repository
interface AnexoRepository : JpaRepository<AnexoEntity, Long> {

    // Busca todos os anexos de uma entidade específica (ex: todos os anexos da vacina 3)
    fun findByEntidadeAndEntidadeId(entidade: String, entidadeId: Long): List<AnexoEntity>

    // Busca anexos de vários IDs ao mesmo tempo — evita N+1 queries na listagem de animais
    fun findByEntidadeAndEntidadeIdIn(entidade: String, entidadeIds: List<Long>): List<AnexoEntity>

    // Deleta todos os anexos de uma entidade (útil ao deletar uma vacina, animal, etc.)
    @Modifying
    @Transactional
    fun deleteByEntidadeAndEntidadeId(entidade: String, entidadeId: Long)
}