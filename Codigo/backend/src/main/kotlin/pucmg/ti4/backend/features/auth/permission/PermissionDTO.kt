package pucmg.ti4.backend.features.auth.permission

fun Permissions.toResponse() = PermissionResponse(
    name = name,
    description = description
)