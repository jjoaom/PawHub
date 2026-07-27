// UserDao.kt
package pucmg.ti4.backend.features.auth.user

import org.springframework.stereotype.Component

@Component
class UserDao(private val repository: UserRepository) {
    fun save(user: UserEntity): UserEntity = repository.save(user)

    fun findByEmail(email: String): UserEntity =
        repository.findByEmail(email) ?: throw UserNotFoundException(email)

    fun findById(id: Long): UserEntity =
        repository.findById(id).orElseThrow { UserNotFoundException(id) }

    fun existsByEmail(email: String): Boolean = repository.existsByEmail(email)

    fun deleteById(id: Long) {
        if (!repository.existsById(id)) throw UserNotFoundException(id)
        repository.deleteById(id)
    }

    fun findAll(): List<UserEntity> =
        repository.findAll()


    fun findFcmTokenById(id: Long): String? =
        repository.findById(id).orElse(null)?.fcmToken

    fun limparFcmToken(token: String) {
        repository.findAll()
            .filter { it.fcmToken == token }
            .forEach {
                it.fcmToken = null
                repository.save(it)
            }
    }
    fun findAllFcmTokens(): List<String> =   // ← método novo
        repository.findAll()
            .mapNotNull { it.fcmToken }
            .filter { it.isNotBlank() }
}

class UserNotFoundException : RuntimeException {
    constructor(email: String) : super("User not found: $email")
    constructor(id: Long) : super("User not found: id=$id")
}