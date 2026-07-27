package pucmg.ti4.backend.features.anexo

import jakarta.persistence.*

@Entity
@Table(
    name = "anexos",
    indexes = [
        Index(name = "idx_anexo_entidade", columnList = "entidade, entidade_id")
    ]
)
class AnexoEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    // "vacina" | "medicamento" | "procedimento" ...
    @Column(nullable = false, length = 50)
    var entidade: String,

    // ID do registro dono desse anexo
    @Column(name = "entidade_id", nullable = false)
    var entidadeId: Long,

    // Nome original do arquivo enviado pelo usuário
    @Column(nullable = false)
    var nomeArquivo: String,

    // Ex: "application/pdf", "image/jpeg", "image/png"
    @Column(nullable = false, length = 100)
    var tipoMime: String,

    // O arquivo em si guardado como BLOB (bytea no Postgres)
    @Lob
    @Column(name = "arquivo",nullable = false, columnDefinition = "LONGBLOB")
    var blob: ByteArray
)