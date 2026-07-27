package pucmg.ti4.backend.features.auth.jwt

import io.jsonwebtoken.Jwts
import jakarta.servlet.http.HttpServletRequest
import org.springframework.beans.factory.annotation.Value
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.stereotype.Service
import java.util.*
import org.slf4j.LoggerFactory

@Service
class JwtService(private val secretProvider: JwtSecretProvider) {

    private val log = LoggerFactory.getLogger(JwtService::class.java)

    @Value("\${jwt.expirationMs:3600000}")
    private var expirationMs: Long = 0

    fun generateToken(username: String, roles: Set<String>): String {
        val now = Date()
        return Jwts.builder()
            .subject(username)
            .claim("roles", roles)
            .issuedAt(now)
            .expiration(Date(now.time + expirationMs))
            .signWith(secretProvider.currentKey())
            .compact()
    }

    fun generateRefreshToken(username: String, roles: Set<String>): String {
        val now = Date()
        return Jwts.builder()
            .subject(username)
            .claim("roles", roles)
            .issuedAt(now)
            .expiration(Date(now.time + 7 * 24 * 60 * 60 * 1000))
            .signWith(secretProvider.currentKey())
            .compact()
    }

    fun extractUsername(token: String): String =
        extractAllClaims(token).subject

    fun isTokenValid(token: String, user: UserDetails): Boolean =
        extractUsername(token) == user.username && !isTokenExpired(token)

    private fun isTokenExpired(token: String): Boolean =
        extractAllClaims(token).expiration.before(Date())

    private fun extractAllClaims(token: String) = try {
        Jwts.parser()
            .verifyWith(secretProvider.currentKey())
            .build()
            .parseSignedClaims(token)
            .payload
    } catch (e: Exception) {
        secretProvider.allKeys().drop(1).forEach { key ->
            try {
                return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .payload
            } catch (_: Exception) { }
        }
        log.error("Falha ao validar token: {}", e.message, e)
        throw e
    }

    fun extractTokenFromCookies(request: HttpServletRequest, cookieName: String): String? =
        request.cookies?.firstOrNull { it.name == cookieName }?.value
}