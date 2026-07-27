package pucmg.ti4.backend.features.notificacao

import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.messaging.FirebaseMessagingException
import com.google.firebase.messaging.Message
import com.google.firebase.messaging.MessagingErrorCode
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import pucmg.ti4.backend.features.auth.user.UserDao

@Service
class NotificationService(
    private val userDao: UserDao
) {
    private val log = LoggerFactory.getLogger(NotificationService::class.java)

    fun enviarPush(token: String, titulo: String, corpo: String) {
        try {
            val message = Message.builder()
                .setToken(token)
                .putData("title", titulo)
                .putData("body", corpo)
                .build()

            FirebaseMessaging.getInstance().send(message)
            log.info("Push enviado para token: {}...", token.take(20))
        } catch (e: FirebaseMessagingException) {
            if (e.messagingErrorCode == MessagingErrorCode.UNREGISTERED) {
                log.warn("Token inválido, removendo do banco: {}...", token.take(20))
                userDao.limparFcmToken(token)
            } else {
                log.warn("Falha ao enviar push para token {}...: {}", token.take(20), e.message)
            }
        }
    }

    fun enviarParaTodos(titulo: String, corpo: String): Int {
        val tokens = userDao.findAllFcmTokens()
        tokens.forEach { enviarPush(it, titulo, corpo) }
        return tokens.size
    }
}