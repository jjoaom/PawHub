package pucmg.ti4.backend.features.medicamento

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import java.time.LocalDate

@Repository
interface MedicamentoRepository : JpaRepository<MedicamentoEntity, Long> {

    @Query("SELECT m FROM MedicamentoEntity m WHERE m.quantidadeEstoque < :limite")
    fun findByEstoqueBaixo(@Param("limite") limite: Int): List<MedicamentoEntity>

    @Query("SELECT m FROM MedicamentoEntity m WHERE m.dataInicial <= :data AND m.dataFinal >= :data")
    fun findByDataVigente(@Param("data") data: LocalDate): List<MedicamentoEntity>

    @Query("SELECT m FROM MedicamentoEntity m WHERE m.formaFarmaceutica = :forma")
    fun findByFormaFarmaceutica(@Param("forma") forma: String): List<MedicamentoEntity>

    fun findByNomeContainingIgnoreCase(nome: String): List<MedicamentoEntity>

    fun findByDataInicialIn(datas: List<LocalDate>): List<MedicamentoEntity>

    @Query("SELECT DISTINCT m FROM MedicamentoEntity m JOIN m.animais a WHERE a.id = :animalId")
    fun findByAnimalId(@Param("animalId") animalId: Long): List<MedicamentoEntity>
}