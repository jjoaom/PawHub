package pucmg.ti4.backend.features.auth.user

import org.springframework.security.access.AccessDeniedException
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.stereotype.Service
import org.slf4j.LoggerFactory
import pucmg.ti4.backend.features.auth.ChangePasswordRequest
import pucmg.ti4.backend.features.auth.CreateUserRequest
import pucmg.ti4.backend.features.auth.UpdateUserRequest
import pucmg.ti4.backend.features.auth.UserResponse
import pucmg.ti4.backend.features.auth.permission.Permissions
import pucmg.ti4.backend.features.auth.toResponse
import pucmg.ti4.backend.features.auth.email.InviteService
import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException

@Service
class UserService(
    private val userDao: UserDao,
    private val passwordEncoder: PasswordEncoder,
    private val inviteService: InviteService
) {

    private val log = LoggerFactory.getLogger(UserService::class.java)

    fun atualizarFcmToken(id: Long, token: String) {
        val user = userDao.findById(id)
        user.fcmToken = token
        userDao.save(user)
    }

    fun create(request: CreateUserRequest): UserResponse {
    if (userDao.existsByEmail(request.email))
        throw EmailAlreadyInUseException(request.email)

    val permissions = if (request.permissions.isNotEmpty())
        Permissions.fromNames(request.permissions)
    else emptySet()

    val user = UserEntity(
        name = request.name,
        email = request.email,
        password = "",        // sem senha até o usuário definir pelo convite
        active = false,       // bloqueado até ativar via convite
        permissions = permissions.toMutableSet()
    )

    val saved = userDao.save(user)
    inviteService.sendInvite(saved)   // dispara o email
    return saved.toResponse()
}

    fun findById(id: Long): UserResponse = userDao.findById(id).toResponse()

    fun getAll(): List<UserResponse> =
        userDao.findAll().map(UserEntity::toResponse)

    fun findByEmail(email: String): UserResponse = userDao.findByEmail(email).toResponse()
    fun update(id: Long, currentUser: UserDetails, request: UpdateUserRequest): UserResponse {
        log.info("UserService.update called: id={}, by={}, perms={} ", id, currentUser.username, request.permissions)

        try {
            val user = userDao.findById(id)
        val isAdmin = currentUser.authorities
            .any { it.authority == "ROLE_${Permissions.ADMIN.name}" }

        val emailWillChange = request.email != null && request.email != user.email
        val activeWillChange = request.active != null && request.active != user.active
        val permissionsWillChange = request.permissions != null && request.permissions != user.permissions.map { it.name }.toSet()

        if (UltimateUser.isProtected(user) &&
            (emailWillChange || activeWillChange)
        ) {
            throw ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Ultimate admin nao permite alterar email ou status"
            )
        }

        if (!isAdmin && (request.active != null || request.permissions != null)) {
            throw ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Somente administradores podem alterar status ou permissoes"
            )
        }

        request.name?.let { user.name = it }
        request.active?.let { user.active = it }

        request.email?.let {
            if (it != user.email && userDao.existsByEmail(it))
                throw EmailAlreadyInUseException(it)
            user.email = it
        }

        request.password?.let {
            user.password = passwordEncoder.encode(it).toString()
        }

        request.permissions?.let {
            user.permissions = Permissions.fromNames(it).toMutableSet()
        }

            return userDao.save(user).toResponse()
        } catch (e: Exception) {
            log.error("Erro ao atualizar usuário id={}", id, e)
            throw e
        }
    }

    fun changePassword(
        id: Long,
        currentUser: UserDetails,
        request: ChangePasswordRequest
    ) {

        val user = userDao.findById(id)

        val isAdmin = currentUser.authorities
            .any { it.authority == "ROLE_${Permissions.ADMIN.name}" }

        val isSelf = currentUser.username == user.email

        if (!isAdmin && !isSelf) {
            throw AccessDeniedException("Access denied")
        }

        if (!isAdmin) {

            val matches = passwordEncoder.matches(
                request.currentPassword,
                user.password
            )

            if (!matches) {
                throw InvalidPasswordException()
            }
        }

        user.password =
            passwordEncoder.encode(request.newPassword).toString()

        userDao.save(user)
    }

    fun delete(id: Long) {
        val user = userDao.findById(id)

        if (UltimateUser.isProtected(user)) {
            throw ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Ultimate admin nao pode ser deletado"
            )
        }

        userDao.deleteById(id)
    }
}


class EmailAlreadyInUseException(email: String) : RuntimeException("Email already in use: $email")
class InvalidPasswordException : RuntimeException("Invalid password")