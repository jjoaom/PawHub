package pucmg.ti4.backend.features.auth.token

import org.springframework.data.jpa.repository.JpaRepository

interface UserTokenRepository : JpaRepository<UserTokenEntity, Long> {

    fun findByToken(token: String): UserTokenEntity?

    fun findByTokenAndPurpose(token: String, purpose: TokenPurpose): UserTokenEntity?
}