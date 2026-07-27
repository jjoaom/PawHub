package pucmg.ti4.backend.features.auth.email

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import pucmg.ti4.backend.features.auth.token.TokenPurpose
import pucmg.ti4.backend.features.auth.token.UserTokenDao
import pucmg.ti4.backend.features.auth.token.UserTokenEntity
import pucmg.ti4.backend.features.auth.user.UserDao
import pucmg.ti4.backend.features.auth.user.UserEntity
import java.time.Instant

@Service
class InviteService(
    private val userTokenDao: UserTokenDao,
    private val emailService: EmailService,
    private val userDao: UserDao
) {

    @Transactional
    fun sendInvite(user: UserEntity) {
        val token = UserTokenEntity(
            purpose = TokenPurpose.ACCOUNT_INVITE,
            expiresAt = Instant.now().plusSeconds(72 * 60 * 60),
            user = user
        )
        userTokenDao.save(token)
        emailService.sendInvite(user.email, user.name, token.token)
    }

    @Transactional
    fun sendPasswordReset(email: String) {
        val user = userDao.findByEmail(email)
        val token = UserTokenEntity(
            purpose = TokenPurpose.PASSWORD_RESET,
            expiresAt = Instant.now().plusSeconds(15 * 60),
            user = user
        )
        userTokenDao.save(token)
        emailService.sendPasswordReset(user.email, user.name, token.token)
    }

    @Transactional
    fun activateAccount(token: String, newPassword: String, passwordEncoder: (String) -> String) {
        val entity = userTokenDao.validate(token, TokenPurpose.ACCOUNT_INVITE)
        val user = entity.user
        user.password = passwordEncoder(newPassword)
        user.active = true
        userDao.save(user)
        userTokenDao.markAsUsed(entity)
    }

    @Transactional
    fun resetPassword(token: String, newPassword: String, passwordEncoder: (String) -> String) {
        val entity = userTokenDao.validate(token, TokenPurpose.PASSWORD_RESET)
        val user = entity.user
        user.password = passwordEncoder(newPassword)
        userDao.save(user)
        userTokenDao.markAsUsed(entity)
    }
}