package pucmg.ti4.backend.features.perfilcomportamental

import jakarta.persistence.CollectionTable
import jakarta.persistence.Column
import jakarta.persistence.ElementCollection
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.FetchType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.OneToOne
import jakarta.persistence.Table
import jakarta.persistence.UniqueConstraint
import pucmg.ti4.backend.features.animal.AnimalEntity

@Entity
@Table(
    name = "perfis_comportamentais",
    uniqueConstraints = [UniqueConstraint(name = "uk_perfis_comportamentais_animal", columnNames = ["animal_id"])]
)
class PerfilComportamentalEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "animal_id", nullable = false, unique = true)
    var animal: AnimalEntity,

    @Column(nullable = false, columnDefinition = "TEXT")
    var personalidade: String,

    @Column(name = "dica_ong", columnDefinition = "TEXT")
    var dicaOng: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(name = "status_pessoas", nullable = false)
    var statusPessoas: StatusCompatibilidade = StatusCompatibilidade.NAO_TESTADO,

    @Column(name = "descricao_pessoas", columnDefinition = "TEXT")
    var descricaoPessoas: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(name = "status_criancas", nullable = false)
    var statusCriancas: StatusCompatibilidade = StatusCompatibilidade.NAO_TESTADO,

    @Column(name = "descricao_criancas", columnDefinition = "TEXT")
    var descricaoCriancas: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(name = "status_caes", nullable = false)
    var statusCaes: StatusCompatibilidade = StatusCompatibilidade.NAO_TESTADO,

    @Column(name = "descricao_caes", columnDefinition = "TEXT")
    var descricaoCaes: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(name = "status_gatos", nullable = false)
    var statusGatos: StatusCompatibilidade = StatusCompatibilidade.NAO_TESTADO,

    @Column(name = "descricao_gatos", columnDefinition = "TEXT")
    var descricaoGatos: String? = null,

    var energia: String? = null,
    var vocalizacao: String? = null,
    var passeios: String? = null,

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "perfil_comportamental_gosta_de",
        joinColumns = [JoinColumn(name = "perfil_id")]
    )
    @Column(name = "descricao", nullable = false)
    var gostaDe: MutableList<String> = mutableListOf(),

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "perfil_comportamental_nao_gosta_de",
        joinColumns = [JoinColumn(name = "perfil_id")]
    )
    @Column(name = "descricao", nullable = false)
    var naoGostaDe: MutableList<String> = mutableListOf()
)
