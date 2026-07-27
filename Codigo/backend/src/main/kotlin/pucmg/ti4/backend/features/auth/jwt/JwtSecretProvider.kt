package pucmg.ti4.backend.features.auth.jwt

import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import javax.crypto.SecretKey
import io.jsonwebtoken.security.Keys

@Component
class JwtSecretProvider(
    @Value("\${jwt.secret}") current: String,
    @Value("\${jwt.secret.previous}") previous: String
) {
    private val keys: List<SecretKey> = listOfNotNull(
        Keys.hmacShaKeyFor(current.toByteArray()),
        previous.takeIf { it.isNotBlank() }?.let { Keys.hmacShaKeyFor(it.toByteArray()) }
    )

    fun currentKey(): SecretKey = keys.first()
    fun allKeys(): List<SecretKey> = keys
}