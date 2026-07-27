package pucmg.ti4.backend.features.animal

import org.springframework.data.jpa.repository.JpaRepository

interface AnimalRepository : JpaRepository<AnimalEntity, Long>