package pucmg.ti4.backend.features.auth.permission

enum class Permissions(val description: String) {
    // USERS
    USER_VIEW("Visualizar usuários"),
    USER_EDIT("Criar, atualizar e excluir usuários"),

    // ANIMAIS
    ANIMAL_VIEW("Visualizar animais"),
    ANIMAL_EDIT("Criar, atualizar e excluir animais"),

    // VACINAS
    VACCINE_VIEW("Visualizar vacinas"),
    VACCINE_EDIT("Criar, atualizar e excluir vacinas"),

    // PROCEDIMENTO
    PROCEDURE_VIEW("Visualizar procedimentos"),
    PROCEDURE_EDIT("Criar, atualizar e excluir procedimentos"),

    // MEDICAMENTOS
    MEDICATION_VIEW("Visualizar medicamentos"),
    MEDICATION_EDIT("Criar, atualizar e excluir medicamentos"),

    // CONSULTAS
    APPOINTMENT_VIEW("Visualizar consultas"),
    APPOINTMENT_EDIT("Criar, atualizar e excluir consultas"),

    // ADMIN
    ADMIN("Administrador");

    companion object {
        fun fromNames(names: Set<String>): Set<Permissions> {
            val permissions = names.mapNotNull { valueOfOrNull(it) }.toSet()
            val missing = names - permissions.map { it.name }.toSet()

            if (missing.isNotEmpty()) {
                throw PermissionNotFoundException(missing)
            }

            return permissions
        }

        fun valueOfOrNull(name: String): Permissions? =
            values().firstOrNull { it.name == name }
    }
}

class PermissionNotFoundException(names: Set<String>)
    : RuntimeException("Permissions not found: ${names.joinToString()}")