package pucmg.ti4.backend.features.procedimento

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDate

@Repository
interface ProcedimentoRepository : JpaRepository<ProcedimentoEntity, Long> {

    // Busca todos os procedimentos vinculados a um animal
    fun findByAnimalId(animalId: Long): List<ProcedimentoEntity>

    // Deleta todos os procedimentos de um animal (usado antes de deletar o animal)
    fun deleteByAnimalId(animalId: Long)

    // Busca procedimentos pela data do procedimento (usado no scheduler de notificações)
    fun findByDataProcedimentoIn(datas: List<LocalDate>): List<ProcedimentoEntity>

    // Busca procedimentos pela data de retorno (usado no scheduler de notificações)
    fun findByDataRetornoIn(datas: List<LocalDate>): List<ProcedimentoEntity>
}
