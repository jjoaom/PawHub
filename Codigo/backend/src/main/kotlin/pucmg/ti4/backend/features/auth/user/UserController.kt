package pucmg.ti4.backend.features.auth.user

import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import pucmg.ti4.backend.features.auth.CreateUserRequest
import pucmg.ti4.backend.features.auth.UpdateUserRequest
import pucmg.ti4.backend.features.auth.UserResponse
import org.slf4j.LoggerFactory

@RestController
@RequestMapping("/users")
class UserController(private val userService: UserService) {

    private val log = LoggerFactory.getLogger(UserController::class.java)
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    fun create(@RequestBody request: CreateUserRequest): ResponseEntity<UserResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(userService.create(request))

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    fun findById(@PathVariable id: Long): ResponseEntity<UserResponse> = ResponseEntity.ok(userService.findById(id))

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    fun getUsers(): ResponseEntity<List<UserResponse>> =
        ResponseEntity.ok(userService.getAll())

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or @userSecurity.isSelf(authentication, #id)")
    fun update(
        @PathVariable id: Long,
        @RequestBody request: UpdateUserRequest,
        @AuthenticationPrincipal currentUser: UserDetails?
    ): ResponseEntity<UserResponse> {
        log.debug("PUT /users/{} called by {}", id, currentUser?.username)

        if (currentUser == null) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário não autenticado")
        }

        return ResponseEntity.ok(userService.update(id, currentUser, request))
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    fun delete(@PathVariable id: Long): ResponseEntity<Void> {
        userService.delete(id)
        return ResponseEntity.noContent().build()
    }

    @PutMapping("/{id}/fcm-token")
    @PreAuthorize("hasRole('ADMIN') or @userSecurity.isSelf(authentication, #id)")
    fun atualizarFcmToken(
        @PathVariable id: Long,
        @RequestBody body: Map<String, String>
    ): ResponseEntity<Void> {
        userService.atualizarFcmToken(id, body["token"] ?: return ResponseEntity.badRequest().build())
        return ResponseEntity.noContent().build()
    }

}