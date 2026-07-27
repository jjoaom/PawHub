package pucmg.ti4.backend.features.perfilcomportamental

import org.springframework.data.jpa.repository.JpaRepository

interface PerfilComportamentalRepository : JpaRepository<PerfilComportamentalEntity, Long> {
    fun findByAnimal_Id(animalId: Long): PerfilComportamentalEntity?
    fun existsByAnimal_Id(animalId: Long): Boolean
    fun deleteByAnimal_Id(animalId: Long)
    fun findByAnimalId(animalId: Long): PerfilComportamentalEntity?

}
