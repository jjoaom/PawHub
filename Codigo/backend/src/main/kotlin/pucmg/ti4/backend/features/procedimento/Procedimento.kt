package pucmg.ti4.backend.features.procedimento

import jakarta.persistence.*
import java.time.LocalDate
import java.time.LocalTime
import pucmg.ti4.backend.features.animal.AnimalEntity

@Entity
@Table(name = "procedimentos")
data class ProcedimentoEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @Column(nullable = false)
    var dataProcedimento: LocalDate,

    @Column(nullable = false)
    var horario: LocalTime,

    @Column(nullable = false)
    var localProcedimento: String,

    @Column(nullable = false, columnDefinition = "TEXT")
    var descricao: String,

    var dataRetorno: LocalDate? = null,

    var horarioRetorno: LocalTime? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "animal_id", nullable = false)
    var animal: AnimalEntity
)