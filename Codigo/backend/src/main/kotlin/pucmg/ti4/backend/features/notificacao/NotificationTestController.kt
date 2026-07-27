package pucmg.ti4.backend.features.notificacao

import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/test")
class NotificationTestController(private val scheduler: NotificationScheduler) {

    @GetMapping("/notificacoes")
    fun testarNotificacoes(): ResponseEntity<String> {
        scheduler.verificarEventos()
        return ResponseEntity.ok("Notificações disparadas!")
    }
}
