package pucmg.ti4.backend.features.auth

import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.http.HttpHeaders
import org.springframework.http.ResponseCookie
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.web.bind.annotation.*
import pucmg.ti4.backend.features.auth.refreshToken.RefreshTokenNotFoundException
import pucmg.ti4.backend.features.auth.email.InviteService
import org.springframework.security.crypto.password.PasswordEncoder

@RestController
@RequestMapping("/auth")
class AuthController(
    private val authService: AuthService,
    @Value($$"${cookie.secure}") private val isSecure: Boolean,
    private val inviteService: InviteService,
    private val passwordEncoder: PasswordEncoder
) {

    companion object {
        private const val REFRESH_COOKIE = "refresh_token"
        private const val REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60
    }

    @PostMapping("/login")
    fun login(
        @RequestBody request: LoginRequest,
        response: HttpServletResponse
    ): ResponseEntity<AuthResponse> {
        val (authResponse, rawRefreshToken) = authService.login(request)
        setRefreshCookie(response, rawRefreshToken)
        return ResponseEntity.ok(authResponse)
    }

    @PostMapping("/refresh")
    fun refresh(
        request: HttpServletRequest,
        response: HttpServletResponse
    ): ResponseEntity<AuthResponse> {
        return try {
            val rawRefreshToken = extractRefreshCookie(request)
            val (authResponse, newRawRefreshToken) = authService.refresh(rawRefreshToken)
            setRefreshCookie(response, newRawRefreshToken)
            ResponseEntity.ok(authResponse)
        } catch (e: RefreshTokenNotFoundException) {
            ResponseEntity.status(401).build()
        }
    }

    @PostMapping("/logout")
    fun logout(
        request: HttpServletRequest,
        response: HttpServletResponse
    ): ResponseEntity<Void> {
        return try {
            val rawRefreshToken = extractRefreshCookie(request)
            authService.logout(rawRefreshToken)
            clearRefreshCookie(response)
            ResponseEntity.noContent().build()
        } catch (e: RefreshTokenNotFoundException) {
            clearRefreshCookie(response)
            ResponseEntity.noContent().build()
        }
    }

    @GetMapping("/me")
    fun me(
        request: HttpServletRequest,
        @AuthenticationPrincipal currentUser: UserDetails?
    ): ResponseEntity<MeResponse> {
        if (currentUser != null) {
            return ResponseEntity.ok(authService.me(currentUser))
        }

        val authHeader = request.getHeader("Authorization")
        val bearerToken = authHeader?.takeIf { it.startsWith("Bearer ") }?.substring(7)
            ?: return ResponseEntity.status(401).build()

        return try {
            val username = authService.extractUsername(bearerToken)
            ResponseEntity.ok(authService.meByEmail(username))
        } catch (_: Exception) {
            ResponseEntity.status(401).build()
        }
    }

    private fun setRefreshCookie(response: HttpServletResponse, token: String) {
        val cookie = ResponseCookie.from(REFRESH_COOKIE, token)
            .httpOnly(true)
            .secure(isSecure)
            .path("/")
            .maxAge(REFRESH_TOKEN_MAX_AGE.toLong())
            .sameSite("Strict")
            .build()
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString())
    }

    private fun clearRefreshCookie(response: HttpServletResponse) {
        val cookie = ResponseCookie.from(REFRESH_COOKIE, "")
            .httpOnly(true)
            .secure(isSecure)
            .path("/")
            .maxAge(0)
            .sameSite("Strict")
            .build()
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString())
    }

    private fun extractRefreshCookie(request: HttpServletRequest): String =
        request.cookies
            ?.firstOrNull { it.name == REFRESH_COOKIE }
            ?.value
            ?: throw RefreshTokenNotFoundException()

    @PostMapping("/setup-password")
    fun setPassword(@RequestBody request: SetPasswordRequest): ResponseEntity<Void> {
        inviteService.activateAccount(request.token, request.password) { passwordEncoder.encode(it)!! }
        return ResponseEntity.noContent().build()
    }

    @PostMapping("/reset-password")
    fun resetPassword(@RequestBody request: ResetPasswordRequest): ResponseEntity<Void> {
        inviteService.resetPassword(request.token, request.password) { passwordEncoder.encode(it)!! }
        return ResponseEntity.noContent().build()
    }

    @PostMapping("/forgot-password")
    fun forgotPassword(
        @RequestBody request: ForgotPasswordRequest
    ): ResponseEntity<Void> {
        inviteService.sendPasswordReset(request.email)
        return ResponseEntity.noContent().build()
    }


    }
