package pucmg.ti4.backend.features.medicamento
import pucmg.ti4.backend.features.medicamento.enums.MedicamentoType

import jakarta.persistence.*
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Positive
import jakarta.validation.constraints.NotNull
import java.time.LocalDate
import java.time.LocalTime
import pucmg.ti4.backend.features.animal.AnimalEntity

@Entity
@Table(name = "medicamentos")
data class MedicamentoEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @field:NotBlank
    var nome: String,

    @field:NotBlank
    var dose: String,

    var observacao: String? = null,

    @field:Positive
    var quantidadeEstoque: Int,

    @field:NotNull
    @Enumerated(EnumType.STRING)
    var formaFarmaceutica: MedicamentoType,

    var doseUnica: Boolean = false,

    @field:NotNull
    var horarioInicial: LocalTime,

    @field:Positive
    var intervaloHoras: Int,

    @field:NotNull
    var dataInicial: LocalDate,

    @field:NotNull
    var dataFinal: LocalDate,

    @ManyToMany
    @JoinTable(
        name = "medicamento_animal",
        joinColumns = [JoinColumn(name = "medicamento_id")],
        inverseJoinColumns = [JoinColumn(name = "animal_id")]
    )
    var animais: MutableList<AnimalEntity> = mutableListOf()
)