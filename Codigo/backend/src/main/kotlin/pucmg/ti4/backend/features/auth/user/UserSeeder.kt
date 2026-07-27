package pucmg.ti4.backend.features.auth.user

import org.springframework.boot.CommandLineRunner
import org.springframework.core.annotation.Order
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component
import pucmg.ti4.backend.features.auth.permission.Permissions

@Component
@Order(2)
class UserSeeder(
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder
) : CommandLineRunner {

    override fun run(vararg args: String) {

        createAdmin()
        createDefaultUser()
    }

    private fun createAdmin() {
        val email = UltimateUser.ADMIN_EMAIL
        val existing = userRepository.findByEmail(email)
        val adminPermissions = enumValues<Permissions>().toSet()

        if (existing != null) {
            val updatedPermissions = existing.permissions.toMutableSet().apply {
                addAll(adminPermissions)
            }

            if (!existing.isUltimate) {
                existing.isUltimate = true
            }

            existing.permissions = updatedPermissions
            userRepository.save(existing)
            return
        }

        val admin = UserEntity(
            name = "Administrador",
            email = email,
            password = requireNotNull(passwordEncoder.encode("senha123")),
            active = true,
            isUltimate = true,
            permissions = adminPermissions.toMutableSet()
        )

        userRepository.save(admin)
    }

    private fun createDefaultUser() {

        val email = "user@resgatocao.com"
        val permissions = enumValues<Permissions>()
            .filterNot { it == Permissions.ADMIN }
            .toSet()

        val existing = userRepository.findByEmail(email)
        if (existing != null) {
            existing.permissions = existing.permissions.toMutableSet().apply {
                addAll(permissions)
            }
            existing.active = true
            userRepository.save(existing)
            return
        }

        val user = UserEntity(
            name = "Usuário Teste",
            email = email,
            password = requireNotNull(passwordEncoder.encode("senha123")),
            active = true,
            permissions = permissions.toMutableSet()
        )

        userRepository.save(user)
    }
}