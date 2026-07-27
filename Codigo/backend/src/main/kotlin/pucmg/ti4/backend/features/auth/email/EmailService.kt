package pucmg.ti4.backend.features.auth.email

import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.mail.javamail.JavaMailSender
import org.springframework.mail.javamail.MimeMessageHelper
import org.springframework.stereotype.Service
import org.thymeleaf.TemplateEngine
import org.thymeleaf.context.Context

@Service
class EmailService(
    private val mailSender: JavaMailSender,
    private val templateEngine: TemplateEngine,
    @Value("\${mail.from}") private val from: String,
    @Value("\${app.url}") private val appUrl: String
) {

    private val log = LoggerFactory.getLogger(EmailService::class.java)

    fun sendInvite(toEmail: String, nome: String, token: String) {
        val ctx = Context().apply {
            setVariable("nome", nome)
            setVariable("link", "$appUrl/setup-password?token=$token")
            setVariable("logoUrl", "$appUrl/logos/logo-title-light.png")
        }
        val body = templateEngine.process("invite", ctx)
        send(toEmail, "Bem-vindo ao PetCare — configure seu acesso", body)
    }

    fun sendPasswordReset(toEmail: String, nome: String, token: String) {
        val ctx = Context().apply {
            setVariable("nome", nome)
            setVariable("link", "$appUrl/reset-password?token=$token")
            setVariable("logoUrl", "$appUrl/logos/logo-title-light.png")
        }
        val body = templateEngine.process("password-reset", ctx)
        send(toEmail, "PetCare — redefinição de senha", body)
    }

    private fun send(to: String, subject: String, htmlBody: String) {
        try {
            val message = mailSender.createMimeMessage()
            MimeMessageHelper(message, true, "UTF-8").apply {
                setFrom(from)
                setTo(to)
                setSubject(subject)
                setText(htmlBody, true)
            }
            mailSender.send(message)
            log.info("Email enviado para {}: {}", to, subject)
        } catch (e: Exception) {
            log.error("Falha ao enviar email para {}: {}", to, e.message, e)
            throw e
        }
    }
}