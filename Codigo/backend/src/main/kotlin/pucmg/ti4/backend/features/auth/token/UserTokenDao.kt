package pucmg.ti4.backend.features.auth.token

import org.springframework.http.HttpStatus
import org.springframework.stereotype.Component
import org.springframework.web.server.ResponseStatusException
import java.time.Instant

@Component
class UserTokenDao(
    private val userTokenRepository: UserTokenRepository
) {

    fun save(token: UserTokenEntity): UserTokenEntity =
        userTokenRepository.save(token)

    fun findByTokenAndPurpose(token: String, purpose: TokenPurpose): UserTokenEntity =
        userTokenRepository.findByTokenAndPurpose(token, purpose)
            ?: throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Token inválido")

    fun isExpired(token: UserTokenEntity): Boolean =
        token.expiresAt.isBefore(Instant.now())

    fun isUsed(token: UserTokenEntity): Boolean =
        token.usedAt != null

    fun markAsUsed(token: UserTokenEntity): UserTokenEntity {
        token.usedAt = Instant.now()
        return userTokenRepository.save(token)
    }

    fun validate(token: String, purpose: TokenPurpose): UserTokenEntity {
        val entity = findByTokenAndPurpose(token, purpose)
        if (isUsed(entity)) throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Token já utilizado")
        if (isExpired(entity)) throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Token expirado")
        return entity
    }
}