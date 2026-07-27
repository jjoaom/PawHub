package pucmg.ti4.backend.features.vacina

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDate




@Repository
interface VacinaRepository : JpaRepository<VacinaEntity, Long> {

    @Query("SELECT v FROM VacinaEntity v JOIN v.animais a WHERE a.id = :animalId")
    fun findByAnimalId(animalId: Long): List<VacinaEntity>

    // @Query("SELECT v FROM VacinaEntity v LEFT JOIN FETCH v.animais WHERE v.dataProxima IN :datas")
    // fun findByDataProximaIn(@Param("datas") datas: List<LocalDate>): List<VacinaEntity>

    @Modifying
    @Transactional
    @Query("DELETE FROM vacina_animal WHERE animal_id = :animalId", nativeQuery = true)
    fun deleteVacinaAnimalByAnimalId(@Param("animalId") animalId: Long)

    @Query("SELECT v FROM VacinaEntity v LEFT JOIN FETCH v.animais WHERE v.dataAplicacao IN :datas")
    fun findByDataAplicacaoIn(@Param("datas") datas: List<LocalDate>): List<VacinaEntity>
}