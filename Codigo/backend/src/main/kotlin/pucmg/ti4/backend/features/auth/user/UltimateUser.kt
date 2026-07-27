package pucmg.ti4.backend.features.auth.user

// Usuario Admin Universal. Não pode ser deletado
object UltimateUser {
    const val ADMIN_EMAIL = "admin@resgatocao.com"

    fun isProtected(user: UserEntity): Boolean =
        user.isUltimate || user.email.equals(ADMIN_EMAIL, ignoreCase = true)
}
