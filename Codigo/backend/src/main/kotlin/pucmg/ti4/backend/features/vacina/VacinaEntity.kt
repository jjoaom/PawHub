package pucmg.ti4.backend.features.vacina

import jakarta.persistence.*
import java.time.LocalDate
import pucmg.ti4.backend.features.vacina.enums.DoseVacina
import pucmg.ti4.backend.features.animal.AnimalEntity

@Entity
@Table(name = "vacinas")
class VacinaEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    var name: String? = null,
    var description: String? = null,
    var species: String? = null,

    @Column(name = "local_aplicacao")   // ← mantém o nome da coluna no banco
    var localAplicacao: String? = null,

    @Column(name = "data_aplicacao")    // ← mantém o nome da coluna no banco
    var dataAplicacao: LocalDate? = null,

    @Enumerated(EnumType.STRING)
    var dosagem: DoseVacina? = null,

    @Column(name = "data_inicial")      // ← mantém o nome da coluna no banco
    var dataInicial: LocalDate? = null,

    @Column(name = "data_proxima")      // ← mantém o nome da coluna no banco
    var dataProxima: LocalDate? = null,

    var ciclos: Int? = 0,

    @ManyToMany
    @JoinTable(
        name = "vacina_animal",
        joinColumns = [JoinColumn(name = "vacina_id")],
        inverseJoinColumns = [JoinColumn(name = "animal_id")]
    )
    var animais: MutableList<AnimalEntity> = mutableListOf()
)