package pucmg.ti4.backend.shared.config

import jakarta.servlet.http.HttpServletRequest
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus.BAD_REQUEST
import org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR
import org.springframework.http.HttpStatus.UNAUTHORIZED
import org.springframework.http.ResponseEntity
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.security.access.AccessDeniedException
import org.springframework.validation.FieldError
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.server.ResponseStatusException
import java.time.Instant

data class ErrorResponse(
    val timestamp: String = Instant.now().toString(),
    val status: Int,
    val error: String,
    val message: String,
    val path: String
)

@RestControllerAdvice
class GlobalExceptionHandler {

    companion object {
        private val log = LoggerFactory.getLogger(GlobalExceptionHandler::class.java)
    }

    @ExceptionHandler(MethodArgumentNotValidException::class)
    fun handleValidation(ex: MethodArgumentNotValidException, request: HttpServletRequest): ResponseEntity<ErrorResponse> {
        val messages = ex.bindingResult.allErrors.joinToString("; ") {
            (it as? FieldError)?.let { field -> "${field.field}: ${field.defaultMessage ?: ""}" } ?: (it.defaultMessage ?: "")
        }
        return ResponseEntity.status(BAD_REQUEST).body(
            ErrorResponse(
                status = BAD_REQUEST.value(),
                error = "Validation Error",
                message = messages,
                path = request.requestURI
            )
        )
    }

    @ExceptionHandler(HttpMessageNotReadableException::class)
    fun handleMalformedBody(ex: HttpMessageNotReadableException, request: HttpServletRequest): ResponseEntity<ErrorResponse> {
        return ResponseEntity.status(BAD_REQUEST).body(
            ErrorResponse(
                status = BAD_REQUEST.value(),
                error = "Malformed Request",
                message = "Corpo da requisição inválido ou mal formatado",
                path = request.requestURI
            )
        )
    }

    @ExceptionHandler(AccessDeniedException::class)
    fun handleAccessDenied(ex: AccessDeniedException, request: HttpServletRequest): ResponseEntity<ErrorResponse> {
        return ResponseEntity.status(UNAUTHORIZED).body(
            ErrorResponse(
                status = UNAUTHORIZED.value(),
                error = "Access Denied",
                message = "Acesso negado",
                path = request.requestURI
            )
        )
    }

    @ExceptionHandler(ResponseStatusException::class)
    fun handleResponseStatus(ex: ResponseStatusException, request: HttpServletRequest): ResponseEntity<ErrorResponse> {
        return ResponseEntity.status(ex.statusCode).body(
            ErrorResponse(
                status = ex.statusCode.value(),
                error = ex.statusCode.toString(),
                message = ex.reason ?: "Erro na requisição",
                path = request.requestURI
            )
        )
    }

    @ExceptionHandler(Exception::class)
    fun handleGeneral(ex: Exception, request: HttpServletRequest): ResponseEntity<ErrorResponse> {
        log.error("Erro não tratado em {}: {}", request.requestURI, ex.message, ex)
        return ResponseEntity.status(INTERNAL_SERVER_ERROR).body(
            ErrorResponse(
                status = INTERNAL_SERVER_ERROR.value(),
                error = "Internal Server Error",
                message = "Ocorreu um erro interno no servidor",
                path = request.requestURI
            )
        )
    }
}
