package pucmg.ti4.backend.features.auth.token

import jakarta.persistence.*
import pucmg.ti4.backend.features.auth.user.UserEntity
import java.time.Instant
import java.util.UUID

enum class TokenPurpose {
    ACCOUNT_INVITE,
    PASSWORD_RESET
}

@Entity
@Table(name = "user_tokens")
class UserTokenEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @Column(nullable = false, unique = true)
    val token: String = UUID.randomUUID().toString(),

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val purpose: TokenPurpose,

    @Column(nullable = false)
    val expiresAt: Instant,

    @Column
    var usedAt: Instant? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    val user: UserEntity
)