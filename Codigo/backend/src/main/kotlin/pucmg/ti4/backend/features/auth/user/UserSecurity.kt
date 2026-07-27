package pucmg.ti4.backend.features.auth.user

import org.springframework.security.core.Authentication
import org.springframework.stereotype.Component

@Component("userSecurity")
class UserSecurity(
    private val userDao: UserDao
) {
    fun isSelf(authentication: Authentication?, id: Long): Boolean {
        if (authentication == null || !authentication.isAuthenticated) return false

        val currentEmail = authentication.name
        val user = runCatching { userDao.findById(id) }.getOrNull() ?: return false

        return user.email == currentEmail
    }
}
