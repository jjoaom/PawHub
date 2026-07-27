package pucmg.ti4.backend.features.consulta

import org.springframework.data.jpa.repository.JpaRepository
import java.time.LocalDate

interface ConsultaRepository : JpaRepository<ConsultaEntity, Long> {

    fun findByAnimalId(animalId: Long): List<ConsultaEntity>

    fun deleteByAnimalId(animalId: Long)

    fun findByDataConsultaIn(datas: List<LocalDate>): List<ConsultaEntity>
}