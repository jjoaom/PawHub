package pucmg.ti4.backend.features.consulta

import jakarta.persistence.*
import pucmg.ti4.backend.features.animal.AnimalEntity
import java.time.LocalDate
import java.time.LocalTime

@Entity
@Table(name = "consultas")
class ConsultaEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "animal_id", nullable = false)
    val animal: AnimalEntity,

    @Column(name = "data_consulta", nullable = false)
    val dataConsulta: LocalDate,

    @Column(name = "horario_consulta", nullable = false)
    val horarioConsulta: LocalTime,

    @Column(name = "local_consulta")
    val localConsulta: String? = null,

    @Column(name = "nome_veterinario", nullable = false)
    val nomeVeterinario: String,

    @Column(name = "nome_responsavel", nullable = false)
    val nomeResponsavel: String
)