package pucmg.ti4.backend.features.auth.user

import jakarta.persistence.*
import org.hibernate.annotations.CreationTimestamp
import org.hibernate.annotations.UpdateTimestamp
import pucmg.ti4.backend.features.auth.permission.Permissions
import pucmg.ti4.backend.features.auth.token.UserTokenEntity
import java.time.Instant

@Entity
@Table(name = "users")
class UserEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @Column(nullable = false)
    var name: String = "",

    @Column(nullable = false, unique = true)
    var email: String = "",

    @Column(nullable = false)
    var password: String = "",

    @Column(nullable = false)
    var active: Boolean = true,

    @Column(name = "is_ultimate", nullable = false, columnDefinition = "boolean default false")
    var isUltimate: Boolean = false,

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "user_permissions_enum",
        joinColumns = [JoinColumn(name = "user_id")]
    )
    @Column(name = "permission", nullable = false)
    @Enumerated(EnumType.STRING)
    var permissions: MutableSet<Permissions> = mutableSetOf(),

    @Column(nullable = true)       
    var fcmToken: String? = null, 

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    var createdAt: Instant? = null,

    @UpdateTimestamp
    @Column(nullable = false)
    var updatedAt: Instant? = null,

    @OneToMany(mappedBy = "user", cascade = [CascadeType.REMOVE], orphanRemoval = true)
    var tokens: MutableList<UserTokenEntity> = mutableListOf()
)