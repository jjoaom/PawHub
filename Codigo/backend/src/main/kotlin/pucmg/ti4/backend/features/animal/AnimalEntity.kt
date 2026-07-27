package pucmg.ti4.backend.features.animal

import jakarta.persistence.*
import java.time.LocalDate
import java.time.LocalDateTime
import pucmg.ti4.backend.features.animal.enums.AnimalEspecie
import pucmg.ti4.backend.features.animal.enums.AnimalFase
import pucmg.ti4.backend.features.animal.enums.AnimalSex
import pucmg.ti4.backend.features.animal.enums.AnimalSize
import pucmg.ti4.backend.features.animal.enums.AnimalStatus
import pucmg.ti4.backend.features.consulta.ConsultaEntity
import pucmg.ti4.backend.features.perfilcomportamental.PerfilComportamentalEntity
import pucmg.ti4.backend.features.procedimento.ProcedimentoEntity

@Entity
@Table(name = "animais")
class AnimalEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    var nome: String,
    var dataNascimento: LocalDate,
    @Enumerated(EnumType.STRING)
    var sexo: AnimalSex,

    @Enumerated(EnumType.STRING)
    var especie: AnimalEspecie,

    @Enumerated(EnumType.STRING)
    var faseAnimal: AnimalFase,

    @Enumerated(EnumType.STRING)
    var porteAnimal: AnimalSize,

    @Enumerated(EnumType.STRING)
    var status: AnimalStatus,

    var cor: String? = null,
    var peso: Double? = null,
    var observacao: String? = null,

    @Column(name = "data_cadastro", nullable = false, updatable = false)
    var dataCadastro: LocalDateTime? = null

) {
    @PrePersist
    fun preencherDataCadastro() {
        if (dataCadastro == null) {
            dataCadastro = LocalDateTime.now()
        }
    }

    @OneToOne(mappedBy = "animal", cascade = [CascadeType.ALL], orphanRemoval = true)
    var perfilComportamental: PerfilComportamentalEntity? = null

    @OneToMany(mappedBy = "animal")
    var procedimentos: MutableList<ProcedimentoEntity> = mutableListOf()

    @OneToMany(mappedBy = "animal")
    var consultas: MutableList<ConsultaEntity> = mutableListOf()
}
