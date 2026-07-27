package pucmg.ti4.backend.features.notificacao

import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

data class EnviarNotificacaoRequest(
    val titulo: String,
    val corpo: String
)

@RestController
@RequestMapping("/notificacoes")
class NotificationController(
    private val notificationService: NotificationService,
    private val notificationScheduler: NotificationScheduler
) {

    // Dispara o scheduler manualmente (mesmo comportamento do agendamento das 8h)
    @PostMapping("/disparar")
    fun dispararAgendadas(): ResponseEntity<Map<String, String>> {
        notificationScheduler.verificarEventos()
        return ResponseEntity.ok(mapOf("status" to "Notificações agendadas disparadas"))
    }

    // Envia uma notificação customizada para todos os usuários com token
    @PostMapping("/enviar-todos")
    fun enviarParaTodos(
        @RequestBody request: EnviarNotificacaoRequest
    ): ResponseEntity<Map<String, Any>> {
        val enviadas = notificationService.enviarParaTodos(request.titulo, request.corpo)
        return ResponseEntity.ok(mapOf(
            "status" to "ok",
            "enviadas" to enviadas
        ))
    }
}